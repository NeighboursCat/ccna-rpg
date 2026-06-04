import Phaser from "phaser";

const T = 32;

function generateTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists("tile-floor")) return;

  // Floor
  const wood = scene.make.graphics({ x: 0, y: 0 }, false);
  wood.fillStyle(0x5c3d2e); wood.fillRect(0, 0, T, T);
  wood.lineStyle(1, 0x4a3022, 0.4);
  for (let i = 0; i < 3; i++) wood.lineBetween(0, 4 + i * 12, T, 4 + i * 12);
  wood.generateTexture("tile-floor", T, T); wood.destroy();

  // Floor variant
  const wood2 = scene.make.graphics({ x: 0, y: 0 }, false);
  wood2.fillStyle(0x6b4a32); wood2.fillRect(0, 0, T, T);
  wood2.lineStyle(1, 0x553820, 0.4);
  for (let i = 0; i < 3; i++) wood2.lineBetween(0, 6 + i * 10, T, 6 + i * 10);
  wood2.generateTexture("tile-floor2", T, T); wood2.destroy();

  // Carpet
  const carpet = scene.make.graphics({ x: 0, y: 0 }, false);
  carpet.fillStyle(0x2a3a4a); carpet.fillRect(0, 0, T, T);
  for (let y = 3; y < T; y += 7) { carpet.fillStyle(0x3a4a5a, 0.4); carpet.fillRect(0, y, T, 2); }
  carpet.lineStyle(1, 0x4a5a6a, 0.3); carpet.strokeRect(1, 1, T - 2, T - 2);
  carpet.generateTexture("tile-carpet", T, T); carpet.destroy();

  // Wall
  const wall = scene.make.graphics({ x: 0, y: 0 }, false);
  wall.fillStyle(0x3a3835); wall.fillRect(0, 0, T, T);
  wall.lineStyle(1, 0x2a2825, 0.5);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) wall.strokeRect(c * 16 + (r % 2) * 8, r * 11, 16, 11);
  wall.generateTexture("tile-wall", T, T); wall.destroy();

  // Wall top
  const wtop = scene.make.graphics({ x: 0, y: 0 }, false);
  wtop.fillStyle(0x3a3835); wtop.fillRect(0, 0, T, T);
  wtop.lineStyle(1, 0x2a2825, 0.5);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) wtop.strokeRect(c * 16 + (r % 2) * 8, r * 11, 16, 11);
  wtop.fillStyle(0x3d2010); wtop.fillRect(0, 24, T, 8);
  wtop.fillStyle(0x4a2a18, 0.5); wtop.fillRect(0, 24, T, 2);
  wtop.generateTexture("tile-wall-top", T, T); wtop.destroy();

  // Door
  const door = scene.make.graphics({ x: 0, y: 0 }, false);
  door.fillStyle(0x3a3835); door.fillRect(0, 0, T, T);
  door.fillStyle(0x5a3a1a); door.fillRect(3, 1, 12, T - 2); door.fillRect(17, 1, 12, T - 2);
  door.fillStyle(0xd6b85f); door.fillCircle(14, 16, 2); door.fillCircle(18, 16, 2);
  door.generateTexture("tile-door", T, T); door.destroy();

  // Title textures
  const pillar = scene.make.graphics({ x: 0, y: 0 }, false);
  pillar.fillStyle(0x4a4a44); pillar.fillRect(6, 0, 20, T);
  pillar.fillStyle(0x5a5a50); pillar.fillRect(4, 0, 24, 4); pillar.fillRect(5, 4, 22, 2);
  pillar.generateTexture("deco-pillar", T, T); pillar.destroy();

  const banner = scene.make.graphics({ x: 0, y: 0 }, false);
  banner.fillStyle(0x2a4a6b); banner.fillRect(8, 0, 16, 24);
  banner.fillStyle(0xd6b85f, 0.8); banner.fillCircle(16, 8, 3);
  banner.fillStyle(0x2a4a6b); banner.fillTriangle(8, 24, 24, 24, 16, T);
  banner.generateTexture("deco-banner", T, T); banner.destroy();

  const candle = scene.make.graphics({ x: 0, y: 0 }, false);
  candle.fillStyle(0x2a1a0a); candle.fillRect(12, 18, 8, 4); candle.fillRect(14, 10, 4, 10);
  candle.fillStyle(0xd6b85f, 0.9); candle.fillCircle(16, 7, 3);
  candle.fillStyle(0xfff8c0, 0.7); candle.fillCircle(16, 6, 2);
  candle.generateTexture("deco-candle", T, T); candle.destroy();

  const floorW = scene.make.graphics({ x: 0, y: 0 }, false);
  floorW.fillStyle(0x5c3d2e); floorW.fillRect(0, 0, T, T);
  floorW.lineStyle(1, 0x4a3022, 0.4);
  for (let i = 0; i < 3; i++) floorW.lineBetween(0, 4 + i * 12, T, 4 + i * 12);
  floorW.generateTexture("floor-wood", T, T); floorW.destroy();

  // Player
  const player = scene.make.graphics({ x: 0, y: 0 }, false);
  player.fillStyle(0x4d8cff); player.fillRect(8, 14, 16, 14);
  player.fillStyle(0xf2d2ac); player.fillCircle(16, 10, 7);
  player.fillStyle(0x3a1a08); player.fillRect(9, 4, 14, 5);
  player.fillStyle(0x1a1a1a); player.fillCircle(14, 9, 1); player.fillCircle(18, 9, 1);
  player.fillStyle(0x2a2a3a); player.fillRect(9, 26, 6, 6); player.fillRect(17, 26, 6, 6);
  player.generateTexture("char-player", 32, 32); player.destroy();

  // NPC Senior
  const npc = scene.make.graphics({ x: 0, y: 0 }, false);
  npc.fillStyle(0x3a2a4a); npc.fillRect(6, 14, 20, 16);
  npc.fillStyle(0xe0c0a0); npc.fillCircle(16, 9, 7);
  npc.fillStyle(0x8a8a8a); npc.fillRect(9, 3, 14, 5);
  npc.fillStyle(0x1a1a1a); npc.fillCircle(13, 9, 2); npc.fillCircle(19, 9, 2);
  npc.fillStyle(0xd6b85f, 0.6); npc.fillRect(6, 14, 20, 2);
  npc.generateTexture("npc-senior", 32, 32); npc.destroy();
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
    this.load.on("complete", () => { st.setText("Ready"); });

    // Try loading map JSON — non-fatal if missing
    this.load.json("academy-map", "/assets/maps/academy.json");
  }

  create(): void {
    generateTextures(this);
    this.time.delayedCall(300, () => this.scene.start("TitleScene"));
  }
}
