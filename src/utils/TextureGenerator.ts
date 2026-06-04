import Phaser from "phaser";

const TILE = 32;

/**
 * Generates all pixel-art tile textures at runtime.
 * No external assets needed — everything drawn with Phaser Graphics.
 */
export function generateTextures(scene: Phaser.Scene): void {
  generateFloorTiles(scene);
  generateWallTiles(scene);
  generateFurnitureTiles(scene);
  generateDoorTiles(scene);
  generateDecorativeTiles(scene);
  generateCharacterTiles(scene);
}

// ─── Floor tiles ───

function generateFloorTiles(scene: Phaser.Scene): void {
  // Wood floor (main hall)
  const wood = scene.make.graphics({ x: 0, y: 0 }, false);
  wood.fillStyle(0x5c3d2e);
  wood.fillRect(0, 0, TILE, TILE);
  // Plank lines
  wood.lineStyle(1, 0x4a3022, 0.4);
  for (let i = 0; i < 3; i++) {
    const y = 4 + i * 12;
    wood.lineBetween(0, y, TILE, y);
  }
  // Wood grain noise
  for (let i = 0; i < 6; i++) {
    const gx = Math.floor(Math.random() * TILE);
    const gy = Math.floor(Math.random() * TILE);
    wood.fillStyle(0x6b4a38, 0.3);
    wood.fillRect(gx, gy, 1, 2);
  }
  wood.generateTexture("floor-wood", TILE, TILE);
  wood.destroy();

  // Stone floor (entryway)
  const stone = scene.make.graphics({ x: 0, y: 0 }, false);
  stone.fillStyle(0x5a5a55);
  stone.fillRect(0, 0, TILE, TILE);
  stone.lineStyle(1, 0x4a4a44, 0.5);
  // Stone block pattern
  stone.strokeRect(0, 0, 16, 16);
  stone.strokeRect(16, 0, 16, 16);
  stone.strokeRect(0, 16, 16, 16);
  stone.strokeRect(16, 16, 16, 16);
  // Variation
  stone.fillStyle(0x666660, 0.25);
  stone.fillRect(0, 0, 8, 8);
  stone.fillRect(20, 10, 6, 6);
  stone.generateTexture("floor-stone", TILE, TILE);
  stone.destroy();

  // Carpet (warm area)
  const carpet = scene.make.graphics({ x: 0, y: 0 }, false);
  carpet.fillStyle(0x3d2b1a);
  carpet.fillRect(0, 0, TILE, TILE);
  // Carpet texture
  for (let y = 2; y < TILE; y += 6) {
    carpet.fillStyle(0x4a3522, 0.5);
    carpet.fillRect(0, y, TILE, 2);
    carpet.fillStyle(0x302018, 0.3);
    carpet.fillRect(0, y + 2, TILE, 1);
  }
  // Border
  carpet.lineStyle(1, 0x8b6914, 0.4);
  carpet.strokeRect(1, 1, TILE - 2, TILE - 2);
  carpet.generateTexture("floor-carpet", TILE, TILE);
  carpet.destroy();

  // Checkered floor (store area)
  const check = scene.make.graphics({ x: 0, y: 0 }, false);
  check.fillStyle(0x3a3028);
  check.fillRect(0, 0, TILE, TILE);
  check.fillStyle(0x5a4a3a, 0.6);
  check.fillRect(0, 0, 16, 16);
  check.fillRect(16, 16, 16, 16);
  check.generateTexture("floor-checkered", TILE, TILE);
  check.destroy();
}

// ─── Wall tiles ───

function generateWallTiles(scene: Phaser.Scene): void {
  // Stone wall
  const wall = scene.make.graphics({ x: 0, y: 0 }, false);
  wall.fillStyle(0x3a3a38);
  wall.fillRect(0, 0, TILE, TILE);
  // Brick pattern
  wall.lineStyle(1, 0x2a2a28, 0.6);
  wall.strokeRect(0, 0, 16, 12);
  wall.strokeRect(16, 0, 16, 12);
  wall.strokeRect(8, 12, 16, 12);
  wall.strokeRect(0, 12, 8, 12);
  wall.strokeRect(24, 12, 8, 12);
  wall.strokeRect(0, 24, 16, 8);
  wall.strokeRect(16, 24, 16, 8);
  // Highlight
  wall.fillStyle(0x4a4a48, 0.2);
  wall.fillRect(1, 1, 3, 3);
  wall.fillRect(17, 1, 3, 3);
  wall.generateTexture("wall-stone", TILE, TILE);
  wall.destroy();

  // Wall top (stone + wood trim)
  const wallTop = scene.make.graphics({ x: 0, y: 0 }, false);
  wallTop.fillStyle(0x3a3a38);
  wallTop.fillRect(0, 0, TILE, TILE);
  wallTop.lineStyle(1, 0x2a2a28, 0.6);
  wallTop.strokeRect(0, 0, 16, 12);
  wallTop.strokeRect(16, 0, 16, 12);
  wallTop.strokeRect(8, 12, 16, 12);
  wallTop.strokeRect(0, 12, 8, 12);
  wallTop.strokeRect(24, 12, 8, 12);
  // Wood trim top
  wallTop.fillStyle(0x3d2010, 1);
  wallTop.fillRect(0, 26, TILE, 6);
  wallTop.fillStyle(0x4a2a18, 0.5);
  wallTop.fillRect(0, 26, TILE, 2);
  wallTop.generateTexture("wall-top", TILE, TILE);
  wallTop.destroy();

  // Dark wood panel (academy interior)
  const panel = scene.make.graphics({ x: 0, y: 0 }, false);
  panel.fillStyle(0x2a1810);
  panel.fillRect(0, 0, TILE, TILE);
  // Panel lines
  panel.lineStyle(1, 0x3d2a1a, 0.7);
  panel.strokeRect(2, 2, TILE - 4, TILE - 4);
  panel.strokeRect(4, 4, (TILE - 8) / 2, TILE - 8);
  panel.strokeRect(4 + (TILE - 8) / 2 + 2, 4, (TILE - 8) / 2, TILE - 8);
  // Highlight
  panel.fillStyle(0x3a2818, 0.3);
  panel.fillRect(3, 3, 4, 4);
  panel.generateTexture("wall-panel", TILE, TILE);
  panel.destroy();

  // Bookcase wall
  const books = scene.make.graphics({ x: 0, y: 0 }, false);
  books.fillStyle(0x2a1810);
  books.fillRect(0, 0, TILE, TILE);
  // Shelves
  for (let row = 0; row < 4; row++) {
    books.fillStyle(0x3d2a18, 1);
    books.fillRect(0, row * 8, TILE, 2);
    // Books
    const colors = [0x6b3030, 0x2a5a3a, 0x3a3a6b, 0x6b5a2a, 0x4a3a3a];
    for (let b = 0; b < 4; b++) {
      books.fillStyle(colors[(row + b) % colors.length], 0.9);
      books.fillRect(2 + b * 7, row * 8 + 2, 6, 5);
    }
  }
  books.generateTexture("wall-bookshelf", TILE, TILE);
  books.destroy();
}

// ─── Door tiles ───

function generateDoorTiles(scene: Phaser.Scene): void {
  // Wooden double door
  const door = scene.make.graphics({ x: 0, y: 0 }, false);
  // Door frame
  door.fillStyle(0x2a1a0a, 1);
  door.fillRect(0, 0, TILE, TILE);
  // Left door
  door.fillStyle(0x5a3a1a, 1);
  door.fillRect(2, 1, 13, TILE - 2);
  door.fillStyle(0x6b4a28, 0.5);
  door.fillRect(3, 1, 5, TILE - 2);
  // Right door
  door.fillStyle(0x5a3a1a, 1);
  door.fillRect(17, 1, 13, TILE - 2);
  door.fillStyle(0x6b4a28, 0.5);
  door.fillRect(18, 1, 5, TILE - 2);
  // Handles
  door.fillStyle(0xd6b85f, 1);
  door.fillCircle(14, 16, 2);
  door.fillCircle(18, 16, 2);
  // Arch top
  door.fillStyle(0x2a1a0a, 1);
  door.fillRect(1, 0, TILE - 2, 3);
  door.generateTexture("door-double", TILE, TILE);
  door.destroy();

  // Single door
  const sdoor = scene.make.graphics({ x: 0, y: 0 }, false);
  sdoor.fillStyle(0x2a1a0a, 1);
  sdoor.fillRect(0, 0, TILE, TILE);
  sdoor.fillStyle(0x5a3a1a, 1);
  sdoor.fillRect(2, 1, TILE - 4, TILE - 2);
  sdoor.fillStyle(0x6b4a28, 0.5);
  sdoor.fillRect(3, 1, 8, TILE - 2);
  sdoor.fillStyle(0xd6b85f, 1);
  sdoor.fillCircle(TILE - 6, 16, 2);
  sdoor.generateTexture("door-single", TILE, TILE);
  sdoor.destroy();
}

// ─── Furniture ───

function generateFurnitureTiles(scene: Phaser.Scene): void {
  // Desk
  const desk = scene.make.graphics({ x: 0, y: 0 }, false);
  desk.fillStyle(0x3d2010, 1);
  desk.fillRect(2, 16, 28, 4);
  desk.fillRect(2, 20, 28, 12);
  // Legs
  desk.fillStyle(0x2a1408, 1);
  desk.fillRect(3, 28, 3, 4);
  desk.fillRect(26, 28, 3, 4);
  // Top highlight
  desk.fillStyle(0x5a3a1a, 0.6);
  desk.fillRect(2, 16, 28, 2);
  desk.generateTexture("furn-desk", TILE, TILE);
  desk.destroy();

  // Chair
  const chair = scene.make.graphics({ x: 0, y: 0 }, false);
  // Seat
  chair.fillStyle(0x4a2a12, 1);
  chair.fillRect(6, 20, 20, 6);
  // Back
  chair.fillStyle(0x4a2a12, 1);
  chair.fillRect(6, 8, 4, 14);
  // Legs
  chair.fillStyle(0x1a0a04, 1);
  chair.fillRect(8, 26, 2, 6);
  chair.fillRect(22, 26, 2, 6);
  chair.generateTexture("furn-chair", TILE, TILE);
  chair.destroy();

  // Table (large)
  const table = scene.make.graphics({ x: 0, y: 0 }, false);
  table.fillStyle(0x3d2010, 1);
  table.fillRect(0, 14, 32, 6);
  table.fillRect(0, 20, 32, 12);
  table.fillStyle(0x2a1408, 1);
  table.fillRect(2, 28, 3, 4);
  table.fillRect(27, 28, 3, 4);
  table.fillStyle(0x5a3a1a, 0.6);
  table.fillRect(0, 14, 32, 2);
  table.generateTexture("furn-table", TILE, TILE);
  table.destroy();

  // Podium / Counter
  const podium = scene.make.graphics({ x: 0, y: 0 }, false);
  podium.fillStyle(0x2a1810, 1);
  podium.fillRect(4, 8, 24, 24);
  podium.fillStyle(0x3d2a18, 0.5);
  podium.fillRect(4, 8, 24, 4);
  podium.lineStyle(1, 0x1a0a04, 0.6);
  podium.strokeRect(4, 8, 24, 24);
  podium.generateTexture("furn-podium", TILE, TILE);
  podium.destroy();
}

// ─── Decorative ───

function generateDecorativeTiles(scene: Phaser.Scene): void {
  // Window
  const win = scene.make.graphics({ x: 0, y: 0 }, false);
  win.fillStyle(0x1a2a3a, 1);
  win.fillRect(4, 4, 24, 24);
  // Light from window
  win.fillStyle(0x4a6a8a, 0.4);
  win.fillRect(4, 4, 24, 6);
  win.fillStyle(0x8ab4d6, 0.25);
  win.fillRect(6, 5, 8, 4);
  // Frame
  win.lineStyle(2, 0x3d2a18, 1);
  win.strokeRect(4, 4, 24, 24);
  win.lineBetween(16, 4, 16, 28);
  win.lineBetween(4, 16, 28, 16);
  win.generateTexture("deco-window", TILE, TILE);
  win.destroy();

  // Candle/Sconce
  const candle = scene.make.graphics({ x: 0, y: 0 }, false);
  // Bracket
  candle.fillStyle(0x2a1a0a, 1);
  candle.fillRect(12, 18, 8, 4);
  candle.fillRect(14, 10, 4, 10);
  // Flame
  candle.fillStyle(0xd6b85f, 0.9);
  candle.fillCircle(16, 7, 3);
  candle.fillStyle(0xfff8c0, 0.7);
  candle.fillCircle(16, 6, 2);
  // Glow
  candle.fillStyle(0xd6b85f, 0.12);
  candle.fillCircle(16, 8, 8);
  candle.generateTexture("deco-candle", TILE, TILE);
  candle.destroy();

  // Pillar
  const pillar = scene.make.graphics({ x: 0, y: 0 }, false);
  pillar.fillStyle(0x4a4a44, 1);
  pillar.fillRect(6, 0, 20, 32);
  pillar.lineStyle(1, 0x3a3a34, 0.6);
  pillar.lineBetween(6, 0, 26, 0);
  pillar.lineBetween(6, 10, 26, 10);
  pillar.lineBetween(6, 22, 26, 22);
  pillar.lineBetween(6, 32, 26, 32);
  pillar.lineBetween(6, 0, 6, 32);
  pillar.lineBetween(26, 0, 26, 32);
  // Capital
  pillar.fillStyle(0x5a5a50, 1);
  pillar.fillRect(4, 0, 24, 4);
  pillar.fillRect(5, 4, 22, 2);
  pillar.generateTexture("deco-pillar", TILE, TILE);
  pillar.destroy();

  // Banner/Flag
  const banner = scene.make.graphics({ x: 0, y: 0 }, false);
  banner.fillStyle(0x2a4a6b, 1);
  banner.fillRect(8, 0, 16, 24);
  banner.fillStyle(0xd6b85f, 0.8);
  // Network icon (simplified dot + lines)
  banner.fillCircle(16, 8, 3);
  banner.lineStyle(1, 0xd6b85f, 0.8);
  banner.lineBetween(16, 11, 16, 16);
  banner.lineBetween(16, 14, 10, 18);
  banner.lineBetween(16, 14, 22, 18);
  // Bottom triangle
  banner.fillStyle(0x2a4a6b, 1);
  banner.fillTriangle(8, 24, 24, 24, 16, 32);
  banner.generateTexture("deco-banner", TILE, TILE);
  banner.destroy();

  // Plant
  const plant = scene.make.graphics({ x: 0, y: 0 }, false);
  // Pot
  plant.fillStyle(0x5a3a2a, 1);
  plant.fillRect(10, 24, 12, 8);
  plant.fillRect(8, 22, 16, 4);
  // Leaves
  plant.fillStyle(0x2a5a2a, 1);
  plant.fillCircle(12, 16, 6);
  plant.fillCircle(20, 14, 6);
  plant.fillCircle(16, 10, 6);
  plant.fillStyle(0x3a7a3a, 0.5);
  plant.fillCircle(14, 12, 3);
  plant.generateTexture("deco-plant", TILE, TILE);
  plant.destroy();
}

// ─── Character sprites ───

function generateCharacterTiles(scene: Phaser.Scene): void {
  // Player (32x32)
  const player = scene.make.graphics({ x: 0, y: 0 }, false);
  // Body
  player.fillStyle(0x4d8cff, 1);
  player.fillRect(8, 14, 16, 14);
  // Head
  player.fillStyle(0xf2d2ac, 1);
  player.fillCircle(16, 10, 7);
  // Hair
  player.fillStyle(0x3a1a08, 1);
  player.fillRect(9, 4, 14, 5);
  // Eyes
  player.fillStyle(0x1a1a1a, 1);
  player.fillCircle(14, 9, 1);
  player.fillCircle(18, 9, 1);
  // Legs
  player.fillStyle(0x2a2a3a, 1);
  player.fillRect(9, 26, 6, 6);
  player.fillRect(17, 26, 6, 6);
  player.generateTexture("char-player", 32, 32);
  player.destroy();

  // NPC Senior Instructor (32x32)
  const npcSenior = scene.make.graphics({ x: 0, y: 0 }, false);
  // Robe
  npcSenior.fillStyle(0x3a2a4a, 1);
  npcSenior.fillRect(6, 14, 20, 16);
  // Head
  npcSenior.fillStyle(0xe0c0a0, 1);
  npcSenior.fillCircle(16, 9, 7);
  // Gray hair
  npcSenior.fillStyle(0x8a8a8a, 1);
  npcSenior.fillRect(9, 3, 14, 5);
  // Glasses
  npcSenior.fillStyle(0x1a1a1a, 1);
  npcSenior.fillCircle(13, 9, 2);
  npcSenior.fillCircle(19, 9, 2);
  npcSenior.lineStyle(1, 0x1a1a1a, 1);
  npcSenior.lineBetween(15, 9, 17, 9);
  // Gold trim
  npcSenior.fillStyle(0xd6b85f, 0.6);
  npcSenior.fillRect(6, 14, 20, 2);
  npcSenior.generateTexture("npc-senior", 32, 32);
  npcSenior.destroy();

  // NPC Shopkeeper (32x32)
  const npcShop = scene.make.graphics({ x: 0, y: 0 }, false);
  // Apron body
  npcShop.fillStyle(0x5a4a3a, 1);
  npcShop.fillRect(8, 14, 16, 14);
  // White apron
  npcShop.fillStyle(0xe8e0d0, 1);
  npcShop.fillRect(10, 16, 12, 12);
  // Head
  npcShop.fillStyle(0xf0c090, 1);
  npcShop.fillCircle(16, 9, 7);
  // Brown hair
  npcShop.fillStyle(0x5a3a1a, 1);
  npcShop.fillRect(9, 3, 14, 5);
  // Eyes
  npcShop.fillStyle(0x1a1a1a, 1);
  npcShop.fillCircle(14, 9, 1);
  npcShop.fillCircle(18, 9, 1);
  npcShop.generateTexture("npc-shopkeeper", 32, 32);
  npcShop.destroy();
}
