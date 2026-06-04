import Phaser from "phaser";
import { SHEET_PATHS, CHAR_PATHS, TILE_MAP } from "../state/tileMapping.js";

function generateTileTextures(scene: Phaser.Scene): void {
  for (const [idStr, def] of Object.entries(TILE_MAP)) {
    const key = `tile_${idStr}`;
    if (scene.textures.exists(key)) continue;
    const src = scene.textures.get(def.sheet).getSourceImage() as CanvasImageSource;
    const ct = scene.textures.createCanvas(key, 32, 32);
    const ctx = ct.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, def.cropX, def.cropY, 16, 16, 0, 0, 32, 32);
    ct.refresh();
  }
}

function generateMenuTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists("floor-wood")) return;
  const T = 32;

  // Wood floor
  const wood = scene.make.graphics({ x: 0, y: 0 }, false);
  wood.fillStyle(0x5c3d2e); wood.fillRect(0, 0, T, T);
  wood.lineStyle(1, 0x4a3022, 0.4);
  for (let i = 0; i < 3; i++) wood.lineBetween(0, 4 + i * 12, T, 4 + i * 12);
  wood.generateTexture("floor-wood", T, T); wood.destroy();

  // Pillar
  const pillar = scene.make.graphics({ x: 0, y: 0 }, false);
  pillar.fillStyle(0x4a4a44); pillar.fillRect(6, 0, 20, T);
  pillar.fillStyle(0x5a5a50); pillar.fillRect(4, 0, 24, 4);
  pillar.fillRect(5, 4, 22, 2);
  pillar.generateTexture("deco-pillar", T, T); pillar.destroy();

  // Banner
  const banner = scene.make.graphics({ x: 0, y: 0 }, false);
  banner.fillStyle(0x2a4a6b); banner.fillRect(8, 0, 16, 24);
  banner.fillStyle(0xd6b85f, 0.8); banner.fillCircle(16, 8, 3);
  banner.lineStyle(1, 0xd6b85f, 0.8);
  banner.lineBetween(16, 11, 16, 16);
  banner.lineBetween(16, 14, 10, 18);
  banner.lineBetween(16, 14, 22, 18);
  banner.fillStyle(0x2a4a6b); banner.fillTriangle(8, 24, 24, 24, 16, T);
  banner.generateTexture("deco-banner", T, T); banner.destroy();

  // Candle
  const candle = scene.make.graphics({ x: 0, y: 0 }, false);
  candle.fillStyle(0x2a1a0a); candle.fillRect(12, 18, 8, 4);
  candle.fillRect(14, 10, 4, 10);
  candle.fillStyle(0xd6b85f, 0.9); candle.fillCircle(16, 7, 3);
  candle.fillStyle(0xfff8c0, 0.7); candle.fillCircle(16, 6, 2);
  candle.generateTexture("deco-candle", T, T); candle.destroy();

  // Player character (32x32)
  const player = scene.make.graphics({ x: 0, y: 0 }, false);
  player.fillStyle(0x4d8cff); player.fillRect(8, 14, 16, 14);
  player.fillStyle(0xf2d2ac); player.fillCircle(16, 10, 7);
  player.fillStyle(0x3a1a08); player.fillRect(9, 4, 14, 5);
  player.fillStyle(0x1a1a1a); player.fillCircle(14, 9, 1); player.fillCircle(18, 9, 1);
  player.fillStyle(0x2a2a3a); player.fillRect(9, 26, 6, 6); player.fillRect(17, 26, 6, 6);
  player.generateTexture("char-player", 32, 32); player.destroy();
}

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor("#0a0a08");

    // Progress bar
    const barW = 320; const barH = 22;
    const barX = (width - barW) / 2; const barY = height / 2;

    const bg = this.add.rectangle(width / 2, barY + barH / 2, barW, barH, 0x1e2520);
    bg.setStrokeStyle(1, 0x4a4a4a);
    const fill = this.add.rectangle(barX + 2, barY + 2, 0, barH - 4, 0xd6b85f);
    fill.setOrigin(0, 0);

    // Title
    this.add.text(width / 2, barY - 40, "CCNA RPG", {
      fontFamily: "Inter, sans-serif", fontSize: "22px", color: "#d6b85f", fontStyle: "bold",
    }).setOrigin(0.5);

    const statusText = this.add.text(width / 2, barY + 40, "Loading tiles...", {
      fontFamily: "Inter, sans-serif", fontSize: "11px", color: "#8a8a7a",
    }).setOrigin(0.5);

    this.load.on("progress", (v: number) => { fill.width = (barW - 4) * v; });

    // Load tile sheets
    let total = 0; let loaded = 0;
    for (const [key, path] of Object.entries(SHEET_PATHS)) {
      total++;
      this.load.image(key, path);
    }
    for (const [key, path] of Object.entries(CHAR_PATHS)) {
      total++;
      this.load.image(key, path);
    }

    this.load.on("filecomplete", () => {
      loaded++;
      statusText.setText(`Loading... ${loaded}/${total}`);
    });

    this.load.on("complete", () => {
      statusText.setText("Ready");
    });
  }

  create(): void {
    generateMenuTextures(this);
    generateTileTextures(this);
    this.time.delayedCall(300, () => this.scene.start("TitleScene"));
  }
}
