import Phaser from "phaser";
import { store } from "../state/GameStore.js";
import { completeObjective } from "../state/gameState.js";
import { getMentorLine } from "../utils/helpers.js";

const TILE = 32;

interface NpcData { col: number; row: number; name: string; tex: string; }
const NPCS: NpcData[] = [
  { col: 19, row: 22, name: "Senior Instructor", tex: "npc-senior" },
];

// Fallback map — procedural when no JSON loaded
function buildDefaultMap(): number[][] {
  const m: number[][] = [];
  for (let r = 0; r < 30; r++) {
    m[r] = new Array(40).fill(-4); // -4 = default floor
    for (let c = 0; c < 40; c++) {
      if (r === 0) { m[r][c] = -2; continue; }         // top wall
      if (r === 1) { m[r][c] = c === 19 || c === 20 ? -3 : -2; continue; } // inner top: door at center
      if (r === 29) { m[r][c] = c >= 18 && c <= 21 ? -3 : -2; continue; } // bottom: entrance
      if (c === 0 || c === 1 || c === 39 || c === 38) { m[r][c] = -2; continue; } // side walls
    }
  }
  return m;
}

export class AcademyScene extends Phaser.Scene {
  private playerSprite!: Phaser.GameObjects.Image;
  private gridX = 19;
  private gridY = 24;
  private moveTimer = 0;
  private tiles: number[][] = [];
  private tileDefs: Record<string, { sheet: string }> | null = null;
  private mapW = 40;
  private mapH = 30;

  constructor() { super({ key: "AcademyScene" }); }

  create(): void {
    this.loadMap();
    this.cameras.main.setBackgroundColor("#0a0a08");
    this.renderTiles();
    this.renderNPCs();

    // Player sprite — use chosen LimeZu character
    const state = store.getState();
    const ci = state.player.charIndex;
    const charKey = `char-${String(ci + 1).padStart(2, "0")}`;
    if (this.textures.exists(charKey)) {
      this.playerSprite = this.add.image(0, 0, charKey);
    } else if (this.textures.exists("char-fallback")) {
      this.playerSprite = this.add.image(0, 0, "char-fallback");
    } else {
      const g = this.add.graphics(); g.fillStyle(0x4d8cff); g.fillRect(-14, -14, 28, 28);
      g.generateTexture("fb-p", 28, 28); this.playerSprite = this.add.image(0, 0, "fb-p");
    }
    this.playerSprite.setDepth(10);
    this.updatePlayerPosition();

    this.cameras.main.setBounds(0, 0, this.mapW * TILE, this.mapH * TILE);
    this.cameras.main.startFollow(this.playerSprite, true, 0.08, 0.08);

    this.setupInput();
    this.showMentorDialogue();
    this.scene.launch("HUDScene");

    if (!state.questProgress["prologue-enroll"]?.objectives.enterAcademy) {
      store.dispatch((st) => completeObjective(st, "prologue-enroll", "enterAcademy"));
    }
  }

  // ── Map ──

  private loadMap(): void {
    try {
      const json = this.cache.json.get("academy-map");
      if (!json || !Array.isArray(json.tiles)) { this.tiles = buildDefaultMap(); return; }
      this.mapW = json.width ?? 40;
      this.mapH = json.height ?? 30;
      this.tileDefs = json.tileDefs ?? null;
      this.tiles = [];
      for (let r = 0; r < this.mapH; r++) {
        this.tiles[r] = [];
        for (let c = 0; c < this.mapW; c++) {
          this.tiles[r][c] = json.tiles[r]?.[c] ?? 0;
        }
      }
    } catch { this.tiles = buildDefaultMap(); }
  }

  private renderTiles(): void {
    for (let row = 0; row < this.mapH; row++) {
      for (let col = 0; col < this.mapW; col++) {
        const gid = this.tiles[row]?.[col] ?? 0;
        const cx = col * TILE + TILE / 2;
        const cy = row * TILE + TILE / 2;

        // Void
        if (gid === 0) { this.add.rectangle(cx, cy, TILE, TILE, 0x050508).setDepth(-1); continue; }

        // Fallback procedural tiles (negative GIDs)
        if (gid < 0) {
          if (gid === -2) this.drawWall(cx, cy);        // wall
          else if (gid === -3) this.drawDoor(cx, cy);    // door
          else this.drawFloor(cx, cy);                    // floor (-4)
          continue;
        }

        // LimeZu tile — from pre-cropped texture
        const texKey = `tile_${gid}`;
        if (this.textures.exists(texKey)) {
          this.add.image(cx, cy, texKey).setDepth(0);
        } else {
          // Texture not baked yet (sheet not loaded?) — show colored placeholder
          this.add.rectangle(cx, cy, TILE, TILE, 0x3a3835).setDepth(0);
        }
      }
    }
  }

  private drawFloor(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x5c3d2e); g.fillRect(x - 16, y - 16, 32, 32);
    g.lineStyle(1, 0x4a3022, 0.3);
    for (let i = 0; i < 3; i++) g.lineBetween(x - 16, y - 12 + i * 12, x + 16, y - 12 + i * 12);
    g.setDepth(0);
  }

  private drawWall(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x3a3835); g.fillRect(x - 16, y - 16, 32, 32);
    g.lineStyle(1, 0x2a2825, 0.4);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) g.strokeRect(c * 16 + r % 2 * 8 + x - 16, r * 11 + y - 16, 16, 11);
    g.setDepth(0);
  }

  private drawDoor(x: number, y: number): void {
    const g = this.add.graphics();
    g.fillStyle(0x5a3a1a); g.fillRect(x - 16, y - 16, 32, 32);
    g.fillStyle(0xd6b85f); g.fillCircle(x - 2, y, 2); g.fillCircle(x + 2, y, 2);
    g.setDepth(0);
  }

  // ── NPCs ──

  private renderNPCs(): void {
    for (const npc of NPCS) {
      const px = npc.col * TILE + TILE / 2;
      const py = npc.row * TILE + TILE / 2;
      // Use character 15 as NPC (or generated fallback)
      if (this.textures.exists("char-15")) {
        this.add.image(px, py - 4, "char-15").setDepth(8);
      } else if (this.textures.exists(npc.tex)) {
        this.add.image(px, py - 4, npc.tex).setDepth(8);
      } else {
        this.add.rectangle(px, py, 24, 24, 0xd6b85f).setDepth(8);
      }
      this.add.text(px, npc.row * TILE - 10, npc.name, {
        fontFamily: "Inter, sans-serif", fontSize: "7px", color: "#d6b85f",
      }).setOrigin(0.5).setDepth(9);
    }
  }

  // ── Movement ──

  private isWalkable(gid: number): boolean {
    if (gid < 0) return gid === -3 || gid === -4; // fallback: door & floor
    if (gid === 0) return false;
    if (!this.tileDefs) return true; // no defs → everything walkable
    const def = this.tileDefs[gid];
    if (!def) return false;
    return def.sheet === "floors" || def.sheet === "doors";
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
      if (!this.isWalkable(this.tiles[ny]?.[nx] ?? 0)) return;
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
