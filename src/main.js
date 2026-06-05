import Phaser from 'phaser';

import {
  PLAYER_ANIMATIONS,
  PLAYER_FRAME_HEIGHT,
  PLAYER_FRAME_WIDTH,
  PLAYER_SPEED,
  getCollisionRects,
  getCollisionTileIndexes,
  getCameraFitZoom,
  getInitialRoom,
  getObjectProperties,
  getPlayerSpawn,
  getPlayerVelocity,
} from './starterRoom.js';

const ACTIVE_TILED_ROOM = getInitialRoom(globalThis.location?.search);

class StarterRoomScene extends Phaser.Scene {
  constructor() {
    super('starter-room');
  }

  preload() {
    this.load.tilemapTiledJSON(ACTIVE_TILED_ROOM.key, ACTIVE_TILED_ROOM.publicPath);
    this.load.json(`${ACTIVE_TILED_ROOM.key}-raw`, ACTIVE_TILED_ROOM.publicPath);
    ACTIVE_TILED_ROOM.tilesets.forEach((tileset) => {
      this.load.image(tileset.key, tileset.path);
    });
    this.load.spritesheet('player-combined', '/assets/characters/player1.png', {
      frameWidth: PLAYER_FRAME_WIDTH,
      frameHeight: PLAYER_FRAME_HEIGHT,
    });
    this.load.spritesheet('player-idle', '/assets/characters/player1/idle.png', {
      frameWidth: PLAYER_FRAME_WIDTH,
      frameHeight: PLAYER_FRAME_HEIGHT,
    });
    this.load.spritesheet('player-walk', '/assets/characters/player1/walk.png', {
      frameWidth: PLAYER_FRAME_WIDTH,
      frameHeight: PLAYER_FRAME_HEIGHT,
    });
  }

  create() {
    this.createTiledRoom();
    this.createCollisions();
    this.createPlayer();
    this.createAbovePlayerLayers();
    this.createObjectMarkers();
    this.createHud();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D');

    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setZoom(
      getCameraFitZoom({
        viewportWidth: this.scale.width,
        viewportHeight: this.scale.height,
        mapWidth: this.worldWidth,
        mapHeight: this.worldHeight,
      })
    );
  }

  update() {
    const velocity = getPlayerVelocity({
      left: this.cursors.left.isDown || this.keys.A.isDown,
      right: this.cursors.right.isDown || this.keys.D.isDown,
      up: this.cursors.up.isDown || this.keys.W.isDown,
      down: this.cursors.down.isDown || this.keys.S.isDown,
    });

    this.player.setVelocity(velocity.x, velocity.y);
    this.updatePlayerAnimation(velocity);
  }

  createTiledRoom() {
    this.map = this.make.tilemap({ key: ACTIVE_TILED_ROOM.key });
    this.tilesets = ACTIVE_TILED_ROOM.tilesets.map((tileset) =>
      this.map.addTilesetImage(tileset.name, tileset.key)
    );

    this.worldWidth = this.map.widthInPixels;
    this.worldHeight = this.map.heightInPixels;
    this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
    this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);

    this.belowPlayerLayers = ACTIVE_TILED_ROOM.layers.belowPlayer.map((layerName) =>
      this.map.createLayer(layerName, this.tilesets)
    );
    this.collisionLayer = this.map.createLayer(ACTIVE_TILED_ROOM.layers.collision, this.tilesets);
    const rawMap = this.cache.json.get(`${ACTIVE_TILED_ROOM.key}-raw`);
    const collisionData = rawMap.layers.find(
      (layer) => layer.name === ACTIVE_TILED_ROOM.layers.collision
    );
    this.collisionLayer.setCollision(getCollisionTileIndexes(collisionData));
    this.collisionLayer.setVisible(false);
    this.collisionRects = getCollisionRects(collisionData, {
      tileWidth: this.map.tileWidth,
      tileHeight: this.map.tileHeight,
    });
  }

  createCollisions() {
    this.blockers = this.physics.add.staticGroup();

    this.collisionRects.forEach((rect) => {
      const blocker = this.add.zone(rect.x, rect.y, rect.width, rect.height);
      this.physics.add.existing(blocker, true);
      this.blockers.add(blocker);
    });
  }

  createPlayer() {
    const spawn = this.getObjectPosition('PlayerSpawn') ?? getPlayerSpawn();

    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'player-idle', 18);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(18, 22);
    this.player.body.setOffset(7, 38);

    this.physics.add.collider(this.player, this.blockers);
    this.lastDirection = 'down';
    this.createPlayerAnimations();
  }

  createAbovePlayerLayers() {
    this.abovePlayerLayers = ACTIVE_TILED_ROOM.layers.abovePlayer.map((layerName) =>
      this.map.createLayer(layerName, this.tilesets)
    );
  }

  createObjectMarkers() {
    this.objectLayer = this.map.getObjectLayer(ACTIVE_TILED_ROOM.layers.objects);
    this.interactables = this.objectLayer.objects.filter((object) => object.type !== 'spawn');

    this.interactables.forEach((object) => {
      const properties = getObjectProperties(object);
      const label = properties.label ?? object.name;

      if (!label) return;

      const text = this.add.text(object.x + 2, object.y - 11, label, {
        color: '#f8fafc',
        fontFamily: 'monospace',
        fontSize: '8px',
        backgroundColor: 'rgba(15, 23, 42, 0.68)',
        padding: { left: 3, right: 3, top: 1, bottom: 1 },
      });
      text.setDepth(50);
    });
  }

  getObjectPosition(name) {
    const object = this.map.getObjectLayer(ACTIVE_TILED_ROOM.layers.objects).objects.find(
      (item) => item.name === name
    );

    if (!object) return null;

    return {
      x: object.x,
      y: object.y,
    };
  }

  createPlayerAnimations() {
    PLAYER_ANIMATIONS.forEach((animation) => {
      this.anims.create({
        key: animation.key,
        frames: this.anims.generateFrameNumbers(animation.texture, {
          start: animation.start,
          end: animation.end,
        }),
        frameRate: animation.frameRate,
        repeat: animation.repeat,
      });
    });
  }

  updatePlayerAnimation(velocity) {
    if (velocity.x === 0 && velocity.y === 0) {
      this.player.play(`idle-${this.lastDirection}`, true);
      return;
    }

    if (Math.abs(velocity.x) > Math.abs(velocity.y)) {
      this.lastDirection = velocity.x > 0 ? 'right' : 'left';
      this.player.play(velocity.x > 0 ? 'walk-right' : 'walk-left', true);
      return;
    }

    this.lastDirection = velocity.y > 0 ? 'down' : 'up';
    this.player.play(velocity.y > 0 ? 'walk-down' : 'walk-up', true);
  }

  createHud() {
    const label = this.add.text(10, 10, `${ACTIVE_TILED_ROOM.name} | speed ${PLAYER_SPEED}`, {
      color: '#f8fafc',
      fontFamily: 'monospace',
      fontSize: '10px',
      backgroundColor: 'rgba(15, 23, 42, 0.72)',
      padding: { left: 6, right: 6, top: 4, bottom: 4 },
    });

    label.setScrollFactor(0);
  }
}

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0d1117',
  width: 960,
  height: 640,
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
  scene: StarterRoomScene,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
});
