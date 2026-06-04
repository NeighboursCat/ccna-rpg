// Build 32x32 combined tileset from LimeZu 16x16 Room Builder sheets
// Uses pngjs (pure JS, no native deps) for 2x nearest-neighbor upscale
// Output: public/assets/maps/tileset-32.png + tileset-32.json + walkable.json + ccna-tiles.tsx

import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { PNG } from "pngjs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE = resolve(__dirname, "../public/assets/tilesets/moderninteriors-win/1_Interiors/16x16");

const SHEETS = [
  { file: "Room_Builder_subfiles/Room_Builder_Floors_16x16.png",          key: "floors" },
  { file: "Room_Builder_subfiles/Room_Builder_Walls_16x16.png",           key: "walls" },
  { file: "Room_Builder_subfiles/Room_Builder_3d_walls_16x16.png",       key: "3d-walls" },
  { file: "Room_Builder_subfiles/Room_Builder_Arched_Entryways_16x16.png", key: "doors" },
  // Classroom themed
  { file: "Theme_Sorter/5_Classroom_and_library_16x16.png",  key: "classroom" },
  { file: "Theme_Sorter/1_Generic_16x16.png",                key: "generic" },
];

const T = 16;    // source tile size
const DS = 32;   // display tile size (2x upscale)
const COLS = 20; // tiles per row in output sheet

function loadPNG(path) {
  return PNG.sync.read(readFileSync(path));
}

function scale2x(src, sx, sy) {
  // Extract 16x16 from src, return 32x32 RGBA buffer (nearest-neighbor)
  const out = Buffer.alloc(DS * DS * 4);
  for (let y = 0; y < T; y++) {
    for (let x = 0; x < T; x++) {
      const si = ((sy + y) * src.width + (sx + x)) * 4;
      const r = src.data[si];
      const g = src.data[si + 1];
      const b = src.data[si + 2];
      const a = src.data[si + 3];
      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const di = ((y * 2 + dy) * DS + (x * 2 + dx)) * 4;
          out[di] = r;
          out[di + 1] = g;
          out[di + 2] = b;
          out[di + 3] = a;
        }
      }
    }
  }
  return out;
}

async function main() {
  const outDir = resolve(__dirname, "../public/assets/maps");
  mkdirSync(outDir, { recursive: true });

  // Load all sheets
  const loaded = [];
  for (const s of SHEETS) {
    const png = loadPNG(resolve(BASE, s.file));
    loaded.push({ key: s.key, png, cols: Math.floor(png.width / T), rows: Math.floor(png.height / T) });
    console.log(`${s.key}: ${loaded[loaded.length - 1].cols}x${loaded[loaded.length - 1].rows} tiles`);
  }

  // Build tile list
  const tiles = []; // { key, col, row, sheetIdx }
  for (let i = 0; i < loaded.length; i++) {
    const s = loaded[i];
    for (let r = 0; r < s.rows; r++) {
      for (let c = 0; c < s.cols; c++) {
        tiles.push({ key: s.key, col: c, row: r, sheetIdx: i });
      }
    }
  }

  const totalTiles = tiles.length;
  const outCols = COLS;
  const outRows = Math.ceil(totalTiles / outCols);

  // Create output PNG
  const out = new PNG({ width: outCols * DS, height: outRows * DS });

  for (let i = 0; i < totalTiles; i++) {
    const tile = tiles[i];
    const sheet = loaded.find(s => s.key === tile.key);
    if (!sheet) continue;
    const scaled = scale2x(sheet.png, tile.col * T, tile.row * T);
    const ox = (i % outCols) * DS;
    const oy = Math.floor(i / outCols) * DS;
    // Copy 32x32 to output (row by row)
    for (let dy = 0; dy < DS; dy++) {
      const srcRow = dy * DS * 4;
      const dstRow = ((oy + dy) * out.width + ox) * 4;
      for (let dx = 0; dx < DS; dx++) {
        const si = srcRow + dx * 4;
        const di = dstRow + dx * 4;
        out.data[di] = scaled[si];
        out.data[di + 1] = scaled[si + 1];
        out.data[di + 2] = scaled[si + 2];
        out.data[di + 3] = scaled[si + 3];
      }
    }
  }

  const pngBuf = PNG.sync.write(out);
  const pngPath = resolve(outDir, "tileset-32.png");
  writeFileSync(pngPath, pngBuf);
  console.log(`Wrote tileset-32.png (${outCols}x${outRows}, ${totalTiles} tiles)`);

  // Metadata: frame index → { key, col, row }
  const frames = {};
  for (let i = 0; i < tiles.length; i++) {
    frames[i] = { key: tiles[i].key, col: tiles[i].col, row: tiles[i].row };
  }
  writeFileSync(resolve(outDir, "tileset-32.json"), JSON.stringify({ tileSize: DS, cols: outCols, rows: outRows, totalTiles, frames }, null, 2));
  console.log("Wrote tileset-32.json");

  // Walkability: floors + doors
  const walkable = [];
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i].key === "floors" || tiles[i].key === "doors") walkable.push(i);
  }
  writeFileSync(resolve(outDir, "walkable.json"), JSON.stringify(walkable));
  console.log(`Walkable: ${walkable.length} tiles`);

  // TSX for Tiled
  const tsx = `<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.11.2" name="ccna-tiles" tilewidth="${DS}" tileheight="${DS}" tilecount="${totalTiles}" columns="${outCols}">
  <image source="tileset-32.png" width="${outCols * DS}" height="${outRows * DS}"/>
</tileset>`;
  writeFileSync(resolve(outDir, "ccna-tiles.tsx"), tsx);
  console.log("Wrote ccna-tiles.tsx");

  // Instructions
  console.log(`
=== TILED SETUP ===
1. Open Tiled
2. New Map:
   - Orientation: Orthogonal
   - Tile size: 32 x 32
   - Map size: 40 x 30
3. Add Tileset: "ccna-tiles.tsx" (via "Add External Tileset")
4. Paint your map
5. File → Export As → academy.json (JSON format)
6. Save to: public/assets/maps/academy.json
  `);
}

main().catch(err => { console.error(err); process.exit(1); });
