import Phaser from "phaser";

const T = 32;
const CHAR_DIR = "/assets/tilesets/moderninteriors-win/2_Characters/Character_Generator/0_Premade_Characters/32x32";
const TILE_BASE = "assets/tilesets/moderninteriors-win/1_Interiors/16x16";

export const CHAR_COUNT = 20;

// All sheets the map editor uses — must match editor.html SHEETS
const TILE_SHEETS: Array<{ key: string; path: string }> = [
  { key: "s-floors",     path: `${TILE_BASE}/Room_Builder_subfiles/Room_Builder_Floors_16x16.png` },
  { key: "s-walls",      path: `${TILE_BASE}/Room_Builder_subfiles/Room_Builder_Walls_16x16.png` },
  { key: "s-3d-walls",   path: `${TILE_BASE}/Room_Builder_subfiles/Room_Builder_3d_walls_16x16.png` },
  { key: "s-doors",      path: `${TILE_BASE}/Room_Builder_subfiles/Room_Builder_Arched_Entryways_16x16.png` },
  { key: "s-classroom",  path: `${TILE_BASE}/Theme_Sorter/5_Classroom_and_library_16x16.png` },
  { key: "s-generic",    path: `${TILE_BASE}/Theme_Sorter/1_Generic_16x16.png` },
  { key: "s-living",     path: `${TILE_BASE}/Theme_Sorter/2_LivingRoom_16x16.png` },
  { key: "s-bedroom",    path: `${TILE_BASE}/Theme_Sorter/4_Bedroom_16x16.png` },
  { key: "s-kitchen",    path: `${TILE_BASE}/Theme_Sorter/12_Kitchen_16x16.png` },
  { key: "s-conference", path: `${TILE_BASE}/Theme_Sorter/13_Conference_Hall_16x16.png` },
];

// editor key → BootScene texture key
const EDITOR_TO_TEX: Record<string, string> = {
  floors: "s-floors", walls: "s-walls", "3d-walls": "s-3d-walls",
  doors: "s-doors", classroom: "s-classroom", generic: "s-generic",
  living: "s-living", bedroom: "s-bedroom", kitchen: "s-kitchen",
  conference: "s-conference",
};

function generateTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists("floor-wood")) return;

  const fl = scene.make.graphics({ x: 0, y: 0 }, false);
  fl.fillStyle(0x5c3d2e); fl.fillRect(0, 0, T, T);
  fl.lineStyle(1, 0x4a3022, 0.4);
  for (let i = 0; i < 3; i++) fl.lineBetween(0, 4 + i * 12, T, 4 + i * 12);
  fl.generateTexture("floor-wood", T, T); fl.destroy();

  const pi = scene.make.graphics({ x: 0, y: 0 }, false);
  pi.fillStyle(0x4a4a44); pi.fillRect(6, 0, 20, T);
  pi.fillStyle(0x5a5a50); pi.fillRect(4, 0, 24, 4); pi.fillRect(5, 4, 22, 2);
  pi.generateTexture("deco-pillar", T, T); pi.destroy();

  const ba = scene.make.graphics({ x: 0, y: 0 }, false);
  ba.fillStyle(0x2a4a6b); ba.fillRect(8, 0, 16, 24);
  ba.fillStyle(0xd6b85f, 0.8); ba.fillCircle(16, 8, 3);
  ba.fillStyle(0x2a4a6b); ba.fillTriangle(8, 24, 24, 24, 16, T);
  ba.generateTexture("deco-banner", T, T); ba.destroy();

  const ca = scene.make.graphics({ x: 0, y: 0 }, false);
  ca.fillStyle(0x2a1a0a); ca.fillRect(12, 18, 8, 4); ca.fillRect(14, 10, 4, 10);
  ca.fillStyle(0xd6b85f, 0.9); ca.fillCircle(16, 7, 3);
  ca.fillStyle(0xfff8c0, 0.7); ca.fillCircle(16, 6, 2);
  ca.generateTexture("deco-candle", T, T); ca.destroy();

  const p = scene.make.graphics({ x: 0, y: 0 }, false);
  p.fillStyle(0x4d8cff); p.fillRect(8, 14, 16, 14);
  p.fillStyle(0xf2d2ac); p.fillCircle(16, 10, 7);
  p.fillStyle(0x3a1a08); p.fillRect(9, 4, 14, 5);
  p.fillStyle(0x1a1a1a); p.fillCircle(14, 9, 1); p.fillCircle(18, 9, 1);
  p.fillStyle(0x2a2a3a); p.fillRect(9, 26, 6, 6); p.fillRect(17, 26, 6, 6);
  p.generateTexture("char-fallback", 32, 32); p.destroy();
}

/**
 * Pre-crop each tile used in the map into its own 32×32 texture.
 * Called once in create() after all assets are loaded.
 */
export function bakeTileTextures(scene: Phaser.Scene): void {
  let tileDefs: Record<string, { sheet: string; col: number; row: number }> | null = null;
  try {
    const json = scene.cache.json.get("academy-map");
    if (json?.tileDefs) tileDefs = json.tileDefs;
  } catch { /* no map */ }

  if (!tileDefs) return;

  for (const [gidStr, def] of Object.entries(tileDefs)) {
    const texKey = `tile_${gidStr}`;
    if (scene.textures.exists(texKey)) continue;

    const sheetKey = EDITOR_TO_TEX[def.sheet];
    if (!sheetKey) continue;

    const srcTex = scene.textures.get(sheetKey);
    if (!srcTex) continue;

    const src = srcTex.getSourceImage() as CanvasImageSource;
    if (!src) continue;

    // Crop 16×16 from source, draw at 32×32 (2× upscale)
    const ct = scene.textures.createCanvas(texKey, 32, 32);
    const ctx = ct.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, def.col * 16, def.row * 16, 16, 16, 0, 0, 32, 32);
    ct.refresh();
  }
}

export class BootScene extends Phaser.Scene {
  constructor() { super({ key: "BootScene" }); }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor("#0a0a08");

    const barW = 320; const barH = 22;
    const barX = (width - barW) / 2; const barY = height / 2;
    this.add.rectangle(width / 2, barY + barH / 2, barW, barH, 0x1e2520).setStrokeStyle(1, 0x4a4a4a);
    const fill = this.add.rectangle(barX + 2, barY + 2, 0, barH - 4, 0xd6b85f).setOrigin(0, 0);

    this.add.text(width / 2, barY - 40, "CCNA RPG", {
      fontFamily: "Inter, sans-serif", fontSize: "22px", color: "#d6b85f", fontStyle: "bold",
    }).setOrigin(0.5);

    const st = this.add.text(width / 2, barY + 40, "Loading...", {
      fontFamily: "Inter, sans-serif", fontSize: "11px", color: "#8a8a7a",
    }).setOrigin(0.5);

    this.load.on("progress", (v: number) => { fill.width = (barW - 4) * v; });

    let total = 0; let loaded = 0;
    const count = () => { total++; };
    const onfile = () => { loaded++; st.setText(`Loading... ${loaded}/${total}`); };

    // Characters
    for (let i = 1; i <= CHAR_COUNT; i++) {
      count();
      this.load.image(`char-${String(i).padStart(2, "0")}`, `${CHAR_DIR}/Premade_Character_32x32_${String(i).padStart(2, "0")}.png`);
    }

    // Map JSON (editor export)
    count(); this.load.json("academy-map", "/assets/maps/academy.json");

    // Tile sheets
    for (const s of TILE_SHEETS) { count(); this.load.image(s.key, s.path); }

    this.load.on("filecomplete", onfile);
  }

  create(): void {
    generateTextures(this);
    bakeTileTextures(this);
    this.time.delayedCall(300, () => this.scene.start("TitleScene"));
  }
}
