/**
 * Tiled JSON map loader.
 *
 * Tiled setup (see scripts/generate-tileset.ts):
 *   1. Run: npx tsx scripts/generate-tileset.ts
 *      → public/assets/maps/ccna-tileset.png
 *   2. Tiled → New Tileset → Image: ccna-tileset.png
 *      Tile width: 16, Tile height: 16
 *      Margin: 0, Spacing: 0
 *   3. New Map → Tile size: 16×16 (we render at 2× = 32×32)
 *      Orientation: Orthogonal
 *   4. Paint map. Tile 0 in tileset = our tile ID 1 (wood).
 *      Tile 1 = our tile ID 2 (stone). See console output from script.
 *   5. Export as JSON → public/assets/maps/academy.json
 *
 * GID mapping: GID 0 = VOID, GID N = our tile ID N.
 */

interface TiledLayer {
  data: number[];
  width: number;
  height: number;
  name: string;
}

interface TiledMap {
  width: number;
  height: number;
  tilewidth: number;
  tileheight: number;
  layers: TiledLayer[];
}

export interface ParsedTileMap {
  width: number;
  height: number;
  tiles: number[][];
}

export function parseTiledJson(json: TiledMap): ParsedTileMap {
  const layer = json.layers[0];
  const tiles: number[][] = [];
  for (let row = 0; row < json.height; row++) {
    tiles[row] = new Array(json.width).fill(0);
    for (let col = 0; col < json.width; col++) {
      const gid = layer.data[row * json.width + col];
      tiles[row][col] = gid; // GID = our tile ID (0 = empty/VOID)
    }
  }
  return { width: json.width, height: json.height, tiles };
}
