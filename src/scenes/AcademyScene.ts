import Phaser from "phaser";
import { store } from "../state/GameStore.js";
import { completeObjective } from "../state/gameState.js";
import { getMentorLine } from "../utils/helpers.js";

const TILE = 32;

const TEX: Record<number, string> = {
  1: "tile-floor",
  2: "tile-floor2",
  3: "tile-carpet",
  10: "tile-wall",
  11: "tile-wall-top",
  20: "tile-door",
};

function isWalkable(gid: number): boolean {
  return gid === 1 || gid === 2 || gid === 3 || gid === 20;
}

interface NpcData { col: number; row: number; name: string; tex: string; }

const NPCS: NpcData[] = [
  { col: 19, row: 22, name: "Senior Instructor", tex: "npc-senior" },
];

const MAP_EMPTY: number[][] = [];
for (let r = 0; r < 30; r++) MAP_EMPTY[r] = new Array(40).fill(0);

function buildDefaultMap(): number[][] {
  const m: number[][] = [];
  for (let r = 0; r < 30; r++) {
    m[r] = new Array(40).fill(0);
    for (let c = 0; c < 40; c++) {
      if (r === 0) m[r][c] = 11;                    // top wall
      else if (r === 29) m[r][c] = 10;               // bottom wall
      else if (c === 0 || c === 39) m[r][c] = 10;    // side walls
      else if (r === 1) {                             // top inner wall
        if (c === 19 || c === 20) m[r][c] = 20;       // door
        else m[r][c] = 10;
      }
      else if (r === 28) {                            // bottom inner wall
        if (c >= 18 && c <= 21) m[r][c] = 20;         // main entrance
        else m[r][c] = 10;
      }
      else m[r][c] = (c + r) % 3 === 0 ? 1 : 2;      // floor
    }
  }
  return m;
}

export class AcademyScene extends Phaser.Scene {
  private playerSprite!: Phaser.GameObjects.Image;
  private gridX = 19;
  private gridY = 24;
  private moveTimer = 0;
  private tiles: number[][] = MAP_EMPTY;
  private mapW = 40;
  private mapH = 30;

  constructor() { super({ key: "AcademyScene" }); }

  create(): void {
    this.loadMap();
    this.cameras.main.setBackgroundColor("#0a0a08");
    this.renderTiles();
    this.renderNPCs();

    this.playerSprite = this.add.image(0, 0, "char-player");
    this.playerSprite.setDepth(10);
    this.updatePlayerPosition();

    this.cameras.main.setBounds(0, 0, this.mapW * TILE, this.mapH * TILE);
    this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);

    this.setupInput();
    this.showMentorDialogue();
    this.scene.launch("HUDScene");

    const s = store.getState();
    if (!s.questProgress["prologue-enroll"]?.objectives.enterAcademy) {
      store.dispatch((st) => completeObjective(st, "prologue-enroll", "enterAcademy"));
    }
  }

  private loadMap(): void {
    try {
      const json = this.cache.json.get("academy-map");
      if (!json || !Array.isArray(json.tiles)) {
        this.tiles = buildDefaultMap();
        return;
      }
      this.mapW = json.width ?? 40;
      this.mapH = json.height ?? 30;
      this.tiles = [];
      for (let r = 0; r < this.mapH; r++) {
        this.tiles[r] = [];
        for (let c = 0; c < this.mapW; c++) {
          this.tiles[r][c] = json.tiles[r]?.[c] ?? 0;
        }
      }
    } catch {
      this.tiles = buildDefaultMap();
    }
  }

  private renderTiles(): void {
    for (let row = 0; row < this.mapH; row++) {
      for (let col = 0; col < this.mapW; col++) {
        const gid = this.tiles[row]?.[col] ?? 0;
        const cx = col * TILE + TILE / 2;
        const cy = row * TILE + TILE / 2;
        if (gid === 0) { this.add.rectangle(cx, cy, TILE, TILE, 0x050508).setDepth(-1); continue; }
        const key = TEX[gid];
        if (key && this.textures.exists(key)) {
          this.add.image(cx, cy, key).setDepth(0);
        } else {
          this.add.rectangle(cx, cy, TILE, TILE, gid >= 20 ? 0x5a3a1a : gid >= 10 ? 0x3a3835 : 0x4a3022).setDepth(0);
        }
      }
    }
  }

  private renderNPCs(): void {
    for (const npc of NPCS) {
      const px = npc.col * TILE + TILE / 2;
      const py = npc.row * TILE + TILE / 2;
      if (this.textures.exists(npc.tex)) {
        this.add.image(px, py - 4, npc.tex).setDepth(8);
      } else {
        this.add.rectangle(px, py, 24, 24, 0xd6b85f).setDepth(8);
      }
      this.add.text(px, npc.row * TILE - 8, npc.name, {
        fontFamily: "Inter, sans-serif", fontSize: "7px", color: "#d6b85f",
      }).setOrigin(0.5).setDepth(9);
    }
  }

  private setupInput(): void {
    this.input.keyboard!.on("keydown", (e: KeyboardEvent) => {
      if (this.moveTimer > 0) return;
      const dirs: Record<string, [number, number]> = {
        arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
        arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
      };
      const d = dirs[e.key.toLowerCase()]; if (!d) return;
      const nx = this.gridX + d[0]; const ny = this.gridY + d[1];
      if (nx < 0 || nx >= this.mapW || ny < 0 || ny >= this.mapH) return;
      if (!isWalkable(this.tiles[ny]?.[nx] ?? 0)) return;
      this.gridX = nx; this.gridY = ny;
      this.moveTimer = e.repeat ? 80 : 120;
      this.updatePlayerPosition();
      this.checkNPCProximity();
      this.showMentorDialogue();
    });
    this.input.keyboard!.on("keyup", () => this.moveTimer = 0);
  }

  private updatePlayerPosition(): void {
    this.playerSprite.setPosition(
      this.gridX * TILE + TILE / 2, this.gridY * TILE + TILE / 2 - 8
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
