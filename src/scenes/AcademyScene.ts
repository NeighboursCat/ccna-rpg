import Phaser from "phaser";
import { store } from "../state/GameStore.js";
import { completeObjective } from "../state/gameState.js";
import { getMentorLine } from "../utils/helpers.js";
import { parseTiledJson } from "./TiledMapLoader.js";

const TILE = 32;
const DEFAULT_COLS = 40;
const DEFAULT_ROWS = 30;

// Logical tile IDs
const T = {
  VOID: 0, WOOD: 1, STONE: 2, CARPET: 3, CHECKERED: 4,
  WALL: 10, WALL_TOP: 11, WALL_PANEL: 12, WALL_BOOKS: 13,
  DOOR_DOUBLE: 20, DOOR_SINGLE: 21,
  FURN_DESK: 30, FURN_CHAIR: 31, FURN_TABLE: 32, FURN_PODIUM: 33,
  DECO_WINDOW: 40, DECO_CANDLE: 41, DECO_PILLAR: 42, DECO_BANNER: 43, DECO_PLANT: 44,
} as const;

const WALKABLE_IDS = new Set([T.WOOD, T.STONE, T.CARPET, T.CHECKERED, T.DOOR_DOUBLE, T.DOOR_SINGLE]);

// Hardcoded fallback map (used when no Tiled JSON exists)
function buildFallbackMap(): number[][] {
  const map: number[][] = [];
  for (let row = 0; row < DEFAULT_ROWS; row++) map[row] = new Array(DEFAULT_COLS).fill(T.VOID);
  for (let row = 2; row < 28; row++)
    for (let col = 2; col < 38; col++)
      map[row][col] = (col >= 12 && col <= 26 && row >= 14 && row <= 16) ? T.CARPET : T.WOOD;
  for (let row = 26; row < 30; row++)
    for (let col = 14; col < 26; col++) map[row][col] = T.STONE;
  for (let row = 3; row < 25; row++)
    for (let col = 3; col < 11; col++) map[row][col] = T.CHECKERED;
  for (let row = 3; row < 25; row++)
    for (let col = 29; col < 37; col++) map[row][col] = T.CARPET;
  for (let c = 0; c < DEFAULT_COLS; c++) {
    if (c < 14 || c > 25) { map[29][c] = T.WALL; map[28][c] = T.WALL; }
  }
  for (let r = 0; r < DEFAULT_ROWS; r++) { map[r][0] = T.WALL; map[r][1] = T.WALL; }
  for (let r = 0; r < DEFAULT_ROWS; r++) { map[r][38] = T.WALL; map[r][39] = T.WALL; }
  for (let c = 0; c < DEFAULT_COLS; c++) { map[0][c] = T.WALL; map[1][c] = T.WALL; }
  for (let r = 26; r < 28; r++) { map[r][13] = T.WALL; map[r][26] = T.WALL; }
  for (let r = 3; r < 25; r++) { map[r][11] = T.WALL_PANEL; map[r][28] = T.WALL_PANEL; }
  map[18][11] = T.DOOR_SINGLE; map[18][28] = T.DOOR_SINGLE;
  map[3][11] = T.DOOR_SINGLE; map[3][28] = T.DOOR_SINGLE;
  map[1][8] = T.DECO_WINDOW; map[1][14] = T.DECO_WINDOW;
  map[1][20] = T.DECO_WINDOW; map[1][26] = T.DECO_WINDOW; map[1][32] = T.DECO_WINDOW;
  map[8][13] = T.DECO_PILLAR; map[8][26] = T.DECO_PILLAR;
  map[22][13] = T.DECO_PILLAR; map[22][26] = T.DECO_PILLAR;
  map[2][8] = T.DECO_BANNER; map[2][19] = T.DECO_BANNER; map[2][30] = T.DECO_BANNER;
  for (const r of [5, 10, 15, 20]) { map[r][2] = T.DECO_CANDLE; map[r][37] = T.DECO_CANDLE; }
  map[27][15] = T.DECO_PLANT; map[27][24] = T.DECO_PLANT;
  for (let row = 6; row < 18; row += 4)
    for (let col = 4; col < 10; col += 3) { map[row][col] = T.FURN_DESK; map[row + 1][col] = T.FURN_CHAIR; }
  map[4][6] = T.FURN_PODIUM; map[4][7] = T.FURN_PODIUM;
  for (let col = 4; col < 10; col++) map[3][col] = T.WALL_BOOKS;
  for (let row = 6; row < 18; row += 5) {
    map[row][30] = T.FURN_TABLE; map[row][31] = T.FURN_TABLE;
    map[row + 1][30] = T.FURN_CHAIR; map[row + 1][32] = T.FURN_CHAIR;
  }
  for (let col = 30; col < 36; col++) map[3][col] = T.WALL_BOOKS;
  map[15][17] = T.FURN_TABLE; map[15][18] = T.FURN_TABLE; map[15][19] = T.FURN_TABLE;
  return map;
}

interface NpcData {
  col: number; row: number; textureKey: string; name: string;
}

const NPCS: NpcData[] = [
  { col: 19, row: 22, textureKey: "premade-15", name: "Senior Instructor" },
];

export class AcademyScene extends Phaser.Scene {
  private playerSprite: Phaser.GameObjects.Image | null = null;
  private gridX = 19;
  private gridY = 24;
  private moveTimer = 0;
  private mapData: number[][] = [];
  private mapCols = DEFAULT_COLS;
  private mapRows = DEFAULT_ROWS;

  constructor() { super({ key: "AcademyScene" }); }

  async create(): Promise<void> {
    this.mapData = buildFallbackMap();

    // Try loading Tiled JSON map
    try {
      const res = await fetch("/assets/maps/academy.json");
      if (res.ok) {
        const json = await res.json();
        const parsed = parseTiledJson(json);
        this.mapData = parsed.tiles;
        this.mapCols = parsed.width;
        this.mapRows = parsed.height;
      }
    } catch { /* fallback */ }

    this.cameras.main.setBackgroundColor("#0a0a08");

    this.renderTiles();
    this.renderNPCs();

    // Player
    if (this.textures.exists("premade-01")) {
      this.playerSprite = this.add.image(0, 0, "premade-01");
    } else {
      const g = this.add.graphics();
      g.fillStyle(0x4d8cff); g.fillRect(-14, -14, 28, 28);
      g.generateTexture("fallback-player", 28, 28);
      this.playerSprite = this.add.image(0, 0, "fallback-player");
    }
    this.playerSprite.setDepth(10);
    this.updatePlayerPosition();

    this.cameras.main.setBounds(0, 0, this.mapCols * TILE, this.mapRows * TILE);
    this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);

    this.setupInput();
    this.showMentorDialogue();
    this.scene.launch("HUDScene");

    const s = store.getState();
    if (!s.questProgress["prologue-enroll"]?.objectives.enterAcademy) {
      store.dispatch((st) => completeObjective(st, "prologue-enroll", "enterAcademy"));
    }
  }

  // ─── Tile rendering with LimeZu crop ───

  private renderTiles(): void {
    const hasLimeZu = this.textures.exists("tile_1");
    if (!hasLimeZu) { this.renderFallbackTiles(); return; }

    for (let row = 0; row < this.mapRows; row++) {
      for (let col = 0; col < this.mapCols; col++) {
        const tileId = this.mapData[row]?.[col] ?? T.VOID;
        if (tileId === T.VOID) {
          this.add.rectangle(col * TILE + TILE / 2, row * TILE + TILE / 2, TILE, TILE, 0x050508).setDepth(-1);
          continue;
        }
        const key = `tile_${tileId}`;
        if (!this.textures.exists(key)) continue;
        const depth = tileId < 10 ? 0 : tileId < 20 ? 3 : tileId < 30 ? 4 : tileId < 40 ? 5 : 4;
        this.add.image(col * TILE + TILE / 2, row * TILE + TILE / 2, key).setDepth(depth);
      }
    }
  }

  private renderFallbackTiles(): void {
    // Quick procedural fallback if LimeZu didn't load
    const gfx = this.add.graphics();
    for (let row = 0; row < this.mapRows; row++) {
      for (let col = 0; col < this.mapCols; col++) {
        const tile = this.mapData[row][col];
        const px = col * TILE; const py = row * TILE;
        if (tile === T.WOOD) { gfx.fillStyle(0x5c3d2e); gfx.fillRect(px, py, TILE, TILE); }
        else if (tile === T.STONE) { gfx.fillStyle(0x5a5a55); gfx.fillRect(px, py, TILE, TILE); }
        else if (tile === T.CARPET) { gfx.fillStyle(0x3d2b1a); gfx.fillRect(px, py, TILE, TILE); }
        else if (tile === T.CHECKERED) { gfx.fillStyle(0x3a3028); gfx.fillRect(px, py, TILE, TILE); }
        else if (tile >= 10 && tile < 20) { gfx.fillStyle(0x3a3a38); gfx.fillRect(px, py, TILE, TILE); }
        else if (tile === T.VOID) { gfx.fillStyle(0x050508); gfx.fillRect(px, py, TILE, TILE); }
      }
    }
  }

  // ─── NPCs ───

  private renderNPCs(): void {
    for (const npc of NPCS) {
      const px = npc.col * TILE + TILE / 2;
      const py = npc.row * TILE + TILE / 2;

      if (this.textures.exists(npc.textureKey)) {
        const sprite = this.add.image(px, py - 4, npc.textureKey);
        sprite.setDepth(8);
      } else {
        const r = this.add.rectangle(px, py, 24, 24, 0xd6b85f);
        r.setDepth(8);
      }

      this.add.text(px, npc.row * TILE - 8, npc.name, {
        fontFamily: "Inter, sans-serif", fontSize: "7px", color: "#d6b85f",
      }).setOrigin(0.5).setDepth(9);
    }
  }

  // ─── Input & Movement ───

  private setupInput(): void {
    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      if (this.moveTimer > 0) return;
      const k = e.key.toLowerCase();
      const dirs: Record<string, [number, number]> = {
        arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
      };
      const d = dirs[k]; if (!d) return;
      const nx = this.gridX + d[0]; const ny = this.gridY + d[1];
      if (nx < 0 || nx >= this.mapCols || ny < 0 || ny >= this.mapRows) return;
      if (!WALKABLE_IDS.has(this.mapData[ny][nx])) return;

      this.gridX = nx; this.gridY = ny;
      this.moveTimer = e.repeat ? 80 : 120;
      this.updatePlayerPosition();
      this.checkNPCProximity();
      this.showMentorDialogue();
    });
    this.input.keyboard!.on("keyup", () => this.moveTimer = 0);
  }

  private updatePlayerPosition(): void {
    this.playerSprite?.setPosition(
      this.gridX * TILE + TILE / 2,
      this.gridY * TILE + TILE / 2 - 8
    );
  }

  private checkNPCProximity(): void {
    for (const npc of NPCS) {
      if (Math.abs(this.gridX - npc.col) <= 1 && Math.abs(this.gridY - npc.row) <= 1) {
        const p = store.getState().questProgress["prologue-enroll"];
        if (p && !p.objectives.speakToSenior) {
          store.dispatch((s) => completeObjective(s, "prologue-enroll", "speakToSenior"));
          this.showMentorDialogue();
        }
      }
    }
  }

  // ─── Mentor dialogue (DOM) ───

  private showMentorDialogue(): void {
    document.querySelector("#mentor-dialogue")?.remove();
    const state = store.getState();
    const progress = state.questProgress["prologue-enroll"];
    if (!progress) return;

    const line = getMentorLine(state.player.name, progress);
    const el = document.createElement("div");
    el.id = "mentor-dialogue";
    el.style.cssText = `position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:100;width:min(580px,calc(100vw - 32px));border:1px solid rgba(214,184,95,0.15);background:rgba(15,18,12,0.94);box-shadow:0 20px 60px rgba(0,0,0,0.5);border-radius:6px;padding:16px 20px;color:#e8ddc0;font-family:Inter,sans-serif;line-height:1.6`;
    el.innerHTML = `<div style="color:#d6b85f;font-size:11px;font-weight:800;letter-spacing:.5px;text-transform:uppercase;margin-bottom:6px">Senior Network Instructor</div><p style="margin:0;font-size:14px">${line}</p>`;
    document.body.appendChild(el);
  }
}
