import Phaser from "phaser";
import { hasSavedState } from "../state/storage.js";

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: "TitleScene" });
  }

  create(): void {
    const { width, height } = this.scale;

    // Floor background with tiles
    if (this.textures.exists("floor-wood")) {
      for (let y = height - 64; y < height; y += 32) {
        for (let x = 0; x < width; x += 32) {
          this.add.image(x + 16, y + 16, "floor-wood").setDepth(0);
        }
      }
    }

    // Dark overlay with soft transition
    const gfx = this.add.graphics();
    gfx.fillStyle(0x0f1210, 1);
    gfx.fillRect(0, 0, width, height - 60);
    // Subtle fade to floor
    gfx.fillStyle(0x0a0a08, 0.7);
    gfx.fillRect(0, height - 60, width, 60);

    // Pillars (left & right)
    const pillarLeft = this.add.sprite(80, height / 2, "deco-pillar");
    pillarLeft.setScale(3.5).setDepth(2);
    const pillarRight = this.add.sprite(width - 80, height / 2, "deco-pillar");
    pillarRight.setScale(3.5).setDepth(2);

    // Banners between pillars
    for (let i = -1; i <= 1; i++) {
      const banner = this.add.sprite(width / 2 + i * 90, 50, "deco-banner");
      banner.setScale(2).setDepth(1);
      banner.setAlpha(0.7);
    }

    // Candles on pillars
    const cLeft = this.add.sprite(80, 160, "deco-candle");
    cLeft.setScale(2).setDepth(3);
    const cRight = this.add.sprite(width - 80, 160, "deco-candle");
    cRight.setScale(2).setDepth(3);

    // Center decorative arch
    gfx.fillStyle(0x24281e, 0.6);
    gfx.fillRoundedRect(width / 2 - 180, height / 2 - 140, 360, 260, 16);
    gfx.lineStyle(2, 0xd6b85f, 0.3);
    gfx.strokeRoundedRect(width / 2 - 180, height / 2 - 140, 360, 260, 16);
    // Inner
    gfx.fillStyle(0x0f1210, 0.8);
    gfx.fillRoundedRect(width / 2 - 160, height / 2 - 120, 320, 220, 12);

    // Gold accent line top
    gfx.fillStyle(0xd6b85f, 0.6);
    gfx.fillRect(width / 2 - 160, height / 2 - 118, 320, 2);

    // Title text
    const title = this.add.text(width / 2, height / 2 - 140, "CCNA RPG", {
      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      fontSize: "56px",
      color: "#d6b85f",
      fontStyle: "bold",
    });
    title.setOrigin(0.5).setDepth(5);

    // Subtitle
    this.add.text(width / 2, height / 2 - 85, "Network Academy", {
      fontFamily: "Inter, sans-serif",
      fontSize: "20px",
      color: "#f6f0df",
    }).setOrigin(0.5).setDepth(5);

    // Flavor text
    this.add.text(width / 2, height / 2 - 50, "A fantasy academy RPG for learning CCNA", {
      fontFamily: "Inter, sans-serif",
      fontSize: "13px",
      color: "#8a8a7a",
    }).setOrigin(0.5).setDepth(5);

    // Buttons
    this.createButton(width / 2, height / 2 + 30, "New Game", () => {
      this.scene.start("CharacterCreationScene");
    }, false);

    if (hasSavedState()) {
      this.createButton(width / 2, height / 2 + 90, "Continue", () => {
        this.scene.start("AcademyScene");
      }, true);
    }

    // Version
    this.add.text(width / 2, height - 20, "v2.0.0  —  Prototype", {
      fontFamily: "Inter, sans-serif",
      fontSize: "10px",
      color: "#4a4a44",
    }).setOrigin(0.5).setDepth(5);
  }

  private createButton(
    x: number, y: number,
    label: string,
    onClick: () => void,
    secondary = false
  ): void {
    const w = 200;
    const h = 44;
    const bg = this.add.rectangle(x, y, w, h, secondary ? 0x1e2520 : 0xd6b85f);
    bg.setStrokeStyle(1, secondary ? 0x3a4540 : 0xa08830);
    bg.setInteractive({ useHandCursor: true });
    bg.setDepth(5);

    const text = this.add.text(x, y, label, {
      fontFamily: "Inter, sans-serif",
      fontSize: "15px",
      color: secondary ? "#e0d8c0" : "#141810",
      fontStyle: "bold",
    }).setOrigin(0.5).setDepth(6);

    bg.on("pointerover", () => {
      bg.fillColor = secondary ? 0x2a3530 : 0xe8cc60;
      bg.setStrokeStyle(1, secondary ? 0x5a6550 : 0xc09040);
    });
    bg.on("pointerout", () => {
      bg.fillColor = secondary ? 0x1e2520 : 0xd6b85f;
      bg.setStrokeStyle(1, secondary ? 0x3a4540 : 0xa08830);
    });
    bg.on("pointerdown", onClick);
  }
}
