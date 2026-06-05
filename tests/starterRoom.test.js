import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import { PNG } from 'pngjs';

import {
  PLAYER_ANIMATIONS,
  PLAYER_FRAME_HEIGHT,
  PLAYER_FRAME_WIDTH,
  PLAYER_SPEED,
  ROOM_PRESETS,
  STARTER_ROOM,
  TILED_ROOMS,
  TILED_STARTER_ROOM,
  getInitialRoom,
  getInitialRoomId,
  getRoomPreset,
  getTiledRoom,
  getCollisionRects,
  getCameraFitZoom,
  getCollisionTileIndexes,
  getDecorObjects,
  getBlockedTiles,
  getObjectProperties,
  getTiledObject,
  getTiledTileLayers,
  getPlayerSpawn,
  getPlayerVelocity,
  tileToWorldCenter,
} from '../src/starterRoom.js';

describe('starter room', () => {
  it('uses the full character frame instead of only the hat row', () => {
    assert.equal(PLAYER_FRAME_WIDTH, 32);
    assert.equal(PLAYER_FRAME_HEIGHT, 64);
  });

  it('uses split idle and walk sheets with 24 horizontal frames', () => {
    assert.deepEqual(readPngSize('public/assets/characters/player1/idle.png'), {
      width: 768,
      height: 64,
    });
    assert.deepEqual(readPngSize('public/assets/characters/player1/walk.png'), {
      width: 768,
      height: 64,
    });
  });

  it('loads the exported Tiled starter room contract', () => {
    const map = readJson(TILED_STARTER_ROOM.path);
    const layerNames = getTiledTileLayers(map).map((layer) => layer.name);

    assert.equal(map.width, 15);
    assert.equal(map.height, 10);
    assert.deepEqual(layerNames, [
      'Floor',
      'Walls',
      'Furniture',
      'AbovePlayer',
      'Collision',
    ]);
  });

  it('fits the 15 by 10 Tiled room to the game viewport', () => {
    const zoom = getCameraFitZoom({
      viewportWidth: 960,
      viewportHeight: 640,
      mapWidth: 480,
      mapHeight: 320,
    });

    assert.equal(zoom, 2);
  });

  it('defines Tiled room size presets for common room types', () => {
    assert.deepEqual(getRoomPreset('small-bedroom'), {
      id: 'small-bedroom',
      label: 'Small Bedroom',
      width: 15,
      height: 10,
      cameraZoom: 2,
      useCase: 'Dorm rooms, bedrooms, storage rooms, tiny shops',
    });
    assert.deepEqual(getRoomPreset('medium-classroom'), {
      id: 'medium-classroom',
      label: 'Medium Classroom',
      width: 20,
      height: 14,
      cameraZoom: 1,
      useCase: 'Classrooms, labs, shops, quest rooms',
    });
    assert.deepEqual(getRoomPreset('large-hub'), {
      id: 'large-hub',
      label: 'Large Hub',
      width: 30,
      height: 20,
      cameraZoom: 1,
      useCase: 'Academy halls, library hubs, multi-door connector rooms',
    });
    assert.equal(ROOM_PRESETS.length, 3);
  });

  it('registers the exported Tiled room preset maps', () => {
    assert.deepEqual(
      TILED_ROOMS.map((room) => ({
        id: room.id,
        presetId: room.presetId,
        path: room.path,
      })),
      [
        {
          id: 'small-room',
          presetId: 'small-bedroom',
          path: 'public/assets/maps/small-room.json',
        },
        {
          id: 'medium-room',
          presetId: 'medium-classroom',
          path: 'public/assets/maps/medium-room.json',
        },
        {
          id: 'large-room',
          presetId: 'large-hub',
          path: 'public/assets/maps/large-room.json',
        },
        {
          id: 'starter-room',
          presetId: 'small-bedroom',
          path: 'public/assets/maps/starter-room.json',
        },
      ]
    );

    assert.equal(getTiledRoom('medium-room').name, 'Medium Classroom');
    assert.equal(getTiledRoom('missing-room'), getTiledRoom('small-room'));
    assert.equal(getInitialRoomId('?room=large-room'), 'large-room');
    assert.equal(getInitialRoom('?room=large-room').name, 'Large Hub');
  });

  it('keeps every Tiled preset map on the shared room contract', () => {
    TILED_ROOMS.forEach((room) => {
      const map = readJson(room.path);
      const preset = getRoomPreset(room.presetId);
      const layerNames = getTiledTileLayers(map).map((layer) => layer.name);
      const objectNames = map.layers
        .find((layer) => layer.name === room.layers.objects)
        .objects.map((object) => object.name);

      assert.equal(map.width, preset.width, `${room.id} width does not match its preset`);
      assert.equal(map.height, preset.height, `${room.id} height does not match its preset`);
      assert.deepEqual(layerNames, [
        'Floor',
        'Walls',
        'Furniture',
        'AbovePlayer',
        'Collision',
      ]);
      assert.ok(objectNames.includes('PlayerSpawn'), `${room.id} is missing PlayerSpawn`);
      assert.ok(objectNames.includes('DoorExit'), `${room.id} is missing DoorExit`);
    });
  });

  it('matches Tiled tilesets to loadable image files', () => {
    TILED_ROOMS.forEach((room) => {
      const map = readJson(room.path);
      const configuredTilesets = new Map(
        room.tilesets.map((tileset) => [tileset.name, tileset])
      );

      map.tilesets.forEach((tileset) => {
        const configured = configuredTilesets.get(tileset.name);

        assert.ok(configured, `Missing loader config for ${room.id} tileset ${tileset.name}`);
        assert.ok(fs.existsSync(publicPathToDiskPath(configured.path)));
      });
    });
  });

  it('only treats non-empty Tiled collision cells as solid', () => {
    const map = readJson(TILED_STARTER_ROOM.path);
    const collisionLayer = getTiledTileLayers(map).find((layer) => layer.name === 'Collision');
    const collisionIndexes = getCollisionTileIndexes(collisionLayer);

    assert.ok(collisionIndexes.length > 0);
    assert.ok(collisionIndexes.every((index) => index >= 0));
    assert.equal(collisionIndexes.includes(-1), false);
  });

  it('converts Tiled collision cells into arcade physics rectangles', () => {
    const map = readJson(TILED_STARTER_ROOM.path);
    const collisionLayer = getTiledTileLayers(map).find((layer) => layer.name === 'Collision');
    const rects = getCollisionRects(collisionLayer, {
      tileWidth: map.tilewidth,
      tileHeight: map.tileheight,
    });

    assert.ok(rects.length > 0);
    assert.ok(rects.every((rect) => rect.x % 32 === 16 && rect.y % 32 === 16));
    assert.ok(rects.every((rect) => rect.width === 32 && rect.height === 32));
  });

  it('reads Tiled gameplay objects and custom properties', () => {
    const map = readJson(TILED_STARTER_ROOM.path);
    const spawn = getTiledObject(map, 'PlayerSpawn');
    const door = getTiledObject(map, 'DoorExit');
    const notebook = getTiledObject(map, 'NoteBook');

    assert.equal(spawn.type, 'spawn');
    assert.deepEqual(getObjectProperties(door), {
      label: 'Academy Hall',
      targetMap: 'academy_hall',
      targetSpawn: 'from_dorm',
    });
    assert.deepEqual(getObjectProperties(notebook), {
      interactionId: 'notebook',
      label: 'Notebook',
    });
  });

  it('defines all guide animations for the player sheet', () => {
    const animationKeys = PLAYER_ANIMATIONS.map((animation) => animation.key);

    assert.deepEqual(animationKeys, [
      'idle-right',
      'idle-up',
      'idle-left',
      'idle-down',
      'walk-right',
      'walk-up',
      'walk-left',
      'walk-down',
      'sleep',
      'sit-down',
      'sit-left',
      'sit-right',
      'sit-up',
      'phone',
      'push-cart',
      'pick-up',
      'gift',
      'lift',
      'throw',
      'hit',
      'punch',
      'stab',
      'shoot',
      'hurt',
    ]);
  });

  it('maps movement directions to the correct guide frame groups', () => {
    const byKey = Object.fromEntries(
      PLAYER_ANIMATIONS.map((animation) => [animation.key, animation])
    );

    assert.deepEqual(pickRange(byKey['idle-right']), { start: 0, end: 5 });
    assert.deepEqual(pickRange(byKey['idle-up']), { start: 6, end: 11 });
    assert.deepEqual(pickRange(byKey['idle-left']), { start: 12, end: 17 });
    assert.deepEqual(pickRange(byKey['idle-down']), { start: 18, end: 23 });
    assert.deepEqual(pickRange(byKey['walk-right']), { start: 0, end: 5 });
    assert.deepEqual(pickRange(byKey['walk-up']), { start: 6, end: 11 });
    assert.deepEqual(pickRange(byKey['walk-left']), { start: 12, end: 17 });
    assert.deepEqual(pickRange(byKey['walk-down']), { start: 18, end: 23 });
    assert.equal(byKey['idle-up'].texture, 'player-idle');
    assert.equal(byKey['walk-up'].texture, 'player-walk');
  });

  it('places the player spawn in the walkable center of the room', () => {
    const spawn = getPlayerSpawn();
    const expected = tileToWorldCenter(5, 4);

    assert.deepEqual(spawn, expected);
    assert.equal(STARTER_ROOM.layout[4][5], '.');
  });

  it('lays out a cozy dorm lab with CCNA starter props', () => {
    const decorIds = getDecorObjects().map((object) => object.id);

    assert.equal(STARTER_ROOM.width, 12);
    assert.equal(STARTER_ROOM.height, 8);
    assert.ok(decorIds.includes('bed'));
    assert.ok(decorIds.includes('desk-pc'));
    assert.ok(decorIds.includes('network-switch'));
    assert.ok(decorIds.includes('study-rug'));
  });

  it('marks walls and furniture as blocked tiles', () => {
    const blockedTiles = getBlockedTiles();

    assert.ok(blockedTiles.some((tile) => tile.x === 0 && tile.y === 0 && tile.symbol === '#'));
    assert.ok(blockedTiles.some((tile) => tile.x === 2 && tile.y === 1 && tile.symbol === 'B'));
    assert.ok(blockedTiles.some((tile) => tile.x === 8 && tile.y === 2 && tile.symbol === 'D'));
    assert.ok(blockedTiles.some((tile) => tile.x === 9 && tile.y === 2 && tile.symbol === 'R'));
    assert.ok(blockedTiles.every((tile) => STARTER_ROOM.blockedSymbols.includes(tile.symbol)));
  });

  it('normalizes diagonal movement so the player speed stays consistent', () => {
    const velocity = getPlayerVelocity({ left: true, right: false, up: true, down: false });
    const diagonalSpeed = Math.hypot(velocity.x, velocity.y);

    assert.equal(Math.round(diagonalSpeed), PLAYER_SPEED);
    assert.ok(velocity.x < 0);
    assert.ok(velocity.y < 0);
  });

  it('returns zero velocity when opposite inputs cancel out', () => {
    assert.deepEqual(
      getPlayerVelocity({ left: true, right: true, up: false, down: false }),
      { x: 0, y: 0 }
    );
  });
});

function pickRange(animation) {
  return {
    start: animation.start,
    end: animation.end,
  };
}

function readPngSize(path) {
  const image = PNG.sync.read(fs.readFileSync(path));

  return {
    width: image.width,
    height: image.height,
  };
}

function readJson(path) {
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

function publicPathToDiskPath(path) {
  return `public${path}`;
}
