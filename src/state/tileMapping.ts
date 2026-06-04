/**
 * LimeZu Modern Interiors tile mapping (16×16 tiles, 2× upscale).
 *
 * Each entry maps a logical tile type to a crop rectangle on a source spritesheet.
 * Adjust cropX / cropY if the wrong tile appears.
 */

export interface TileDef {
  sheet: string;   // texture key
  cropX: number;   // pixel X offset in source sheet
  cropY: number;   // pixel Y offset in source sheet
}

const F = "sheet-floors";   // Room_Builder_Floors_16x16
const W = "sheet-walls";    // Room_Builder_Walls_16x16
const T = "sheet-3d-walls"; // Room_Builder_3d_walls_16x16
const C = "sheet-classroom";// Theme_Sorter/5_Classroom_and_library_16x16
const G = "sheet-generic";  // Theme_Sorter/1_Generic_16x16
const D = "sheet-doors";    // Room_Builder_Arched_Entryways_16x16

export const TILE_MAP: Record<number, TileDef> = {
  // ─── Floors (Room_Builder_Floors) ───
  1:  { sheet: F, cropX: 0,   cropY: 0 },   // wood
  2:  { sheet: F, cropX: 16,  cropY: 0 },   // stone
  3:  { sheet: F, cropX: 32,  cropY: 0 },   // carpet
  4:  { sheet: F, cropX: 48,  cropY: 0 },   // checkered tile

  // ─── Walls (Room_Builder_Walls + 3d_walls) ───
  10: { sheet: W, cropX: 0,   cropY: 0 },   // stone wall
  11: { sheet: T, cropX: 0,   cropY: 0 },   // 3d wall top
  12: { sheet: T, cropX: 16,  cropY: 0 },   // wood panel wall
  13: { sheet: C, cropX: 48,  cropY: 0 },   // bookshelf

  // ─── Doors (Room_Builder_Arched_Entryways) ───
  20: { sheet: D, cropX: 0,   cropY: 0 },   // double door
  21: { sheet: D, cropX: 32,  cropY: 0 },   // single door

  // ─── Furniture (Classroom_and_library) ───
  30: { sheet: C, cropX: 0,   cropY: 32 },  // desk
  31: { sheet: C, cropX: 16,  cropY: 32 },  // chair
  32: { sheet: C, cropX: 32,  cropY: 32 },  // table
  33: { sheet: C, cropX: 48,  cropY: 32 },  // podium

  // ─── Decorative (Generic) ───
  40: { sheet: G, cropX: 0,   cropY: 0 },   // window
  41: { sheet: G, cropX: 16,  cropY: 0 },   // candle / sconce
  42: { sheet: G, cropX: 32,  cropY: 0 },   // pillar
  43: { sheet: G, cropX: 48,  cropY: 0 },   // banner
  44: { sheet: G, cropX: 64,  cropY: 0 },   // plant
};

export const SHEET_PATHS: Record<string, string> = {
  "sheet-floors":    "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Floors_16x16.png",
  "sheet-walls":     "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Walls_16x16.png",
  "sheet-3d-walls":  "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_3d_walls_16x16.png",
  "sheet-classroom": "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Theme_Sorter/5_Classroom_and_library_16x16.png",
  "sheet-generic":   "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Theme_Sorter/1_Generic_16x16.png",
  "sheet-doors":     "/assets/tilesets/moderninteriors-win/1_Interiors/16x16/Room_Builder_subfiles/Room_Builder_Arched_Entryways_16x16.png",
};

// Character sheets (32×32 — no upscale needed)
export const CHAR_PATHS: Record<string, string> = {
  "premade-01": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_01.png",
  "premade-02": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_02.png",
  "premade-03": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_03.png",
  "premade-04": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_04.png",
  "premade-12": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_12.png",
  "premade-15": "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32/Premade_Character_32x32_15.png",
};
