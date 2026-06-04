/**
 * Generates a combined tileset PNG from LimeZu Modern Interiors sheets.
 * Run once:  npx tsx scripts/generate-tileset.ts
 *
 * Output: public/assets/maps/ccna-tileset.png
 * Each tile is 16×16. Row 0 = tile IDs 1..N-1 (in TILE_MAP order).
 * USER CAN NOW LOAD THIS IN TILED AND SEE THE ACTUAL TILES.
 */

import { createCanvas, loadImage } from "canvas";
import * as fs from "fs";
import * as path from "path";

const PUBLIC = path.resolve("public");

interface TileDef {
  sheet: string;
  cropX: number;
  cropY: number;
}

const TILE_MAP: Record<number, TileDef> = {
  // Floors
  1:  { sheet: "sheet-floors",    cropX: 0,   cropY: 0 },
  2:  { sheet: "sheet-floors",    cropX: 16,  cropY: 0 },
  3:  { sheet: "sheet-floors",    cropX: 32,  cropY: 0 },
  4:  { sheet: "sheet-floors",    cropX: 48,  cropY: 0 },
  // Walls
  10: { sheet: "sheet-walls",     cropX: 0,   cropY: 0 },
  11: { sheet: "sheet-3d-walls",  cropX: 0,   cropY: 0 },
  12: { sheet: "sheet-3d-walls",  cropX: 16,  cropY: 0 },
  13: { sheet: "sheet-classroom", cropX: 48,  cropY: 0 },
  // Doors
  20: { sheet: "sheet-doors",     cropX: 0,   cropY: 0 },
  21: { sheet: "sheet-doors",     cropX: 32,  cropY: 0 },
  // Furniture
  30: { sheet: "sheet-classroom", cropX: 0,   cropY: 32 },
  31: { sheet: "sheet-classroom", cropX: 16,  cropY: 32 },
  32: { sheet: "sheet-classroom", cropX: 32,  cropY: 32 },
  33: { sheet: "sheet-classroom", cropX: 48,  cropY: 32 },
  // Decorative
  40: { sheet: "sheet-generic",   cropX: 0,   cropY: 0 },
  41: { sheet: "sheet-generic",   cropX: 16,  cropY: 0 },
  42: { sheet: "sheet-generic",   cropX: 32,  cropY: 0 },
  43: { sheet: "sheet-generic",   cropX: 48,  cropY: 0 },
  44: { sheet: "sheet-generic",   cropX: 64,  cropY: 0 },
};

const SHEET_PATHS: Record<string, string> = {
  "sheet-floors":    "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Floors_16x16.png",
  "sheet-walls":     "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Walls_16x16.png",
  "sheet-3d-walls":  "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_3d_walls_16x16.png",
  "sheet-classroom": "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Theme_Sorter/5_Classroom_and_library_16x16.png",
  "sheet-generic":   "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Theme_Sorter/1_Generic_16x16.png",
  "sheet-doors":     "assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Arched_Entryways_16x16.png",
};

async function main() {
  const tileEntries = Object.entries(TILE_MAP).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
  const count = tileEntries.length;

  // Load all sheets
  const sheetCache = new Map<string, any>();
  for (const [key, relPath] of Object.entries(SHEET_PATHS)) {
    const fullPath = path.join(PUBLIC, relPath);
    if (!fs.existsSync(fullPath)) {
      console.error(`MISSING: ${fullPath}`);
      process.exit(1);
    }
    sheetCache.set(key, await loadImage(fullPath));
  }

  // Create combined image: tiles in a single row, each 16×16
  const T = 16;
  const canvas = createCanvas(count * T, T);
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < tileEntries.length; i++) {
    const [idStr, def] = tileEntries[i];
    const src = sheetCache.get(def.sheet);
    ctx.drawImage(src, def.cropX, def.cropY, T, T, i * T, 0, T, T);
  }

  // Save
  const outDir = path.join(PUBLIC, "assets", "maps");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "ccna-tileset.png");
  const buf = canvas.toBuffer("image/png");
  fs.writeFileSync(outPath, buf);
  console.log(`Wrote ${count} tiles → ${outPath}`);

  // Print tile index for Tiled setup
  console.log("\nTile index (column in Tiled):");
  for (let i = 0; i < tileEntries.length; i++) {
    const [idStr] = tileEntries[i];
    console.log(`  Col ${i} = tile ID ${idStr}`);
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
