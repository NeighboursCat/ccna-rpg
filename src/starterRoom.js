export const TILE_SIZE = 32;
export const PLAYER_FRAME_WIDTH = 32;
export const PLAYER_FRAME_HEIGHT = 64;
export const PLAYER_SPEED = 150;
export const PLAYER_SPLIT_SHEET_COLUMNS = 24;
export const PLAYER_COMBINED_SHEET_COLUMNS = 56;

export const ROOM_PRESETS = [
  {
    id: 'small-bedroom',
    label: 'Small Bedroom',
    width: 15,
    height: 10,
    cameraZoom: 2,
    useCase: 'Dorm rooms, bedrooms, storage rooms, tiny shops',
  },
  {
    id: 'medium-classroom',
    label: 'Medium Classroom',
    width: 20,
    height: 14,
    cameraZoom: 1,
    useCase: 'Classrooms, labs, shops, quest rooms',
  },
  {
    id: 'large-hub',
    label: 'Large Hub',
    width: 30,
    height: 20,
    cameraZoom: 1,
    useCase: 'Academy halls, library hubs, multi-door connector rooms',
  },
];

export const TILED_ROOM_LAYERS = {
  belowPlayer: ['Floor', 'Walls', 'Furniture'],
  abovePlayer: ['AbovePlayer'],
  collision: 'Collision',
  objects: 'Objects',
};

const GENERIC_HOME_TILESET = {
  name: 'Generic_Home',
  key: 'tiles-generic-home',
  path: '/assets/tilesets/moderninteriors-win/6_Home_Designs/Generic_Home_Designs/32x32/Generic_Home_1_Layer_1_32x32.png',
};

const GENERIC_HOME_LAYER_2_TILESET = {
  name: 'Generic_Home_1_Layer_2_32x32',
  key: 'tiles-generic-home-layer-2',
  path: '/assets/tilesets/moderninteriors-win/6_Home_Designs/Generic_Home_Designs/32x32/Generic_Home_1_Layer_2_32x32.png',
};

const BEDROOM_TILESET = {
  name: '4_Bedroom_32x32',
  key: 'tiles-bedroom',
  path: '/assets/tilesets/moderninteriors-win/1_Interiors/32x32/Theme_Sorter_32x32/4_Bedroom_32x32.png',
};

export const TILED_ROOMS = [
  createTiledRoomConfig({
    id: 'small-room',
    key: 'small-room-map',
    name: 'Small Room',
    presetId: 'small-bedroom',
    path: 'public/assets/maps/small-room.json',
    publicPath: '/assets/maps/small-room.json',
    tilesets: [GENERIC_HOME_TILESET, GENERIC_HOME_LAYER_2_TILESET, BEDROOM_TILESET],
  }),
  createTiledRoomConfig({
    id: 'medium-room',
    key: 'medium-room-map',
    name: 'Medium Classroom',
    presetId: 'medium-classroom',
    path: 'public/assets/maps/medium-room.json',
    publicPath: '/assets/maps/medium-room.json',
    tilesets: [GENERIC_HOME_TILESET, GENERIC_HOME_LAYER_2_TILESET, BEDROOM_TILESET],
  }),
  createTiledRoomConfig({
    id: 'large-room',
    key: 'large-room-map',
    name: 'Large Hub',
    presetId: 'large-hub',
    path: 'public/assets/maps/large-room.json',
    publicPath: '/assets/maps/large-room.json',
    tilesets: [GENERIC_HOME_TILESET, BEDROOM_TILESET],
  }),
  createTiledRoomConfig({
    id: 'starter-room',
    key: 'starter-room-map',
    name: 'Starter Dorm',
    presetId: 'small-bedroom',
    path: 'public/assets/maps/starter-room.json',
    publicPath: '/assets/maps/starter-room.json',
    tilesets: [GENERIC_HOME_TILESET, GENERIC_HOME_LAYER_2_TILESET, BEDROOM_TILESET],
  }),
];

export const TILED_STARTER_ROOM = getTiledRoom('small-room');

function createTiledRoomConfig({
  id,
  key,
  name,
  presetId,
  path,
  publicPath,
  tilesets,
}) {
  return {
    id,
    key,
    name,
    presetId,
    path,
    publicPath,
    tilesets,
    layers: TILED_ROOM_LAYERS,
  };
}

export const PLAYER_ANIMATIONS = [
  splitRange('idle-right', 'player-idle', 0, 0, 5, { repeat: -1, frameRate: 3 }),
  splitRange('idle-up', 'player-idle', 0, 6, 11, { repeat: -1, frameRate: 3 }),
  splitRange('idle-left', 'player-idle', 0, 12, 17, { repeat: -1, frameRate: 3 }),
  splitRange('idle-down', 'player-idle', 0, 18, 23, { repeat: -1, frameRate: 3 }),
  splitRange('walk-right', 'player-walk', 0, 0, 5),
  splitRange('walk-up', 'player-walk', 0, 6, 11),
  splitRange('walk-left', 'player-walk', 0, 12, 17),
  splitRange('walk-down', 'player-walk', 0, 18, 23),
  combinedRange('sleep', 3, 0, 12, { repeat: -1, frameRate: 5 }),
  combinedRange('sit-down', 4, 0, 2, { repeat: 0, frameRate: 6 }),
  combinedRange('sit-left', 4, 3, 5, { repeat: 0, frameRate: 6 }),
  combinedRange('sit-right', 4, 6, 8, { repeat: 0, frameRate: 6 }),
  combinedRange('sit-up', 4, 9, 11, { repeat: 0, frameRate: 6 }),
  combinedRange('phone', 6, 0, 11, { repeat: -1, frameRate: 6 }),
  combinedRange('push-cart', 7, 14, 25),
  combinedRange('pick-up', 8, 0, 47, { repeat: 0, frameRate: 12 }),
  combinedRange('gift', 10, 44, 45, { repeat: 0, frameRate: 5 }),
  combinedRange('lift', 11, 0, 55, { repeat: 0, frameRate: 12 }),
  combinedRange('throw', 12, 0, 55, { repeat: 0, frameRate: 12 }),
  combinedRange('hit', 13, 0, 23, { repeat: 0, frameRate: 12 }),
  combinedRange('punch', 14, 0, 23, { repeat: 0, frameRate: 12 }),
  combinedRange('stab', 15, 0, 47, { repeat: 0, frameRate: 12 }),
  combinedRange('shoot', 18, 0, 11, { repeat: 0, frameRate: 10 }),
  combinedRange('hurt', 19, 0, 12, { repeat: 0, frameRate: 8 }),
];

export const STARTER_ROOM = {
  name: 'Starter Dorm',
  width: 12,
  height: 8,
  spawnTile: { x: 5, y: 4 },
  blockedSymbols: ['#', 'B', 'D', 'R', 'S', 'T'],
  layout: [
    '############',
    '#.B.....DR.#',
    '#.B.....DR.#',
    '#S.........#',
    '#..........#',
    '#..T..G....#',
    '#..........#',
    '#####..#####',
  ],
};

export const ROOM_DECOR = [
  { id: 'bed', type: 'bed', x: 2, y: 1, width: 1, height: 2 },
  { id: 'bookshelf', type: 'bookshelf', x: 1, y: 3, width: 1, height: 1 },
  { id: 'desk-pc', type: 'deskPc', x: 8, y: 1, width: 1, height: 2 },
  { id: 'network-switch', type: 'networkSwitch', x: 9, y: 1, width: 1, height: 2 },
  { id: 'study-table', type: 'table', x: 3, y: 5, width: 1, height: 1 },
  { id: 'study-rug', type: 'rug', x: 6, y: 5, width: 2, height: 1 },
  { id: 'wall-notes', type: 'notes', x: 5, y: 1, width: 2, height: 1 },
];

export function tileToWorldCenter(x, y) {
  return {
    x: x * TILE_SIZE + TILE_SIZE / 2,
    y: y * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function getPlayerSpawn() {
  return tileToWorldCenter(STARTER_ROOM.spawnTile.x, STARTER_ROOM.spawnTile.y);
}

export function getBlockedTiles() {
  return STARTER_ROOM.layout.flatMap((row, y) =>
    [...row].flatMap((symbol, x) =>
      STARTER_ROOM.blockedSymbols.includes(symbol) ? [{ x, y, symbol }] : []
    )
  );
}

export function getDecorObjects() {
  return ROOM_DECOR;
}

export function getTiledTileLayers(map) {
  return map.layers.filter((layer) => layer.type === 'tilelayer');
}

export function getTiledObjectLayer(map, name = TILED_STARTER_ROOM.layers.objects) {
  return map.layers.find((layer) => layer.type === 'objectgroup' && layer.name === name);
}

export function getTiledObject(map, name) {
  const objectLayer = getTiledObjectLayer(map);

  return objectLayer?.objects.find((object) => object.name === name);
}

export function getObjectProperties(object) {
  return Object.fromEntries(
    (object.properties ?? []).map((property) => [property.name, property.value])
  );
}

export function getCollisionTileIndexes(layer) {
  return [...new Set(layer.data.filter((gid) => gid > 0).map((gid) => getTiledLocalTileId(gid)))];
}

export function getUsedTilesetNames(map) {
  const usedGids = new Set(
    getTiledTileLayers(map).flatMap((layer) =>
      layer.data.map((gid) => getCleanTiledGid(gid)).filter((gid) => gid > 0)
    )
  );

  return map.tilesets
    .filter((tileset, index) => {
      const nextTileset = map.tilesets[index + 1];

      return [...usedGids].some((gid) =>
        gid >= tileset.firstgid && (!nextTileset || gid < nextTileset.firstgid)
      );
    })
    .map((tileset) => tileset.name);
}

export function getCollisionRects(layer, { tileWidth, tileHeight }) {
  return layer.data.flatMap((gid, index) => {
    if (gid === 0) return [];

    const tileX = index % layer.width;
    const tileY = Math.floor(index / layer.width);

    return [{
      x: tileX * tileWidth + tileWidth / 2,
      y: tileY * tileHeight + tileHeight / 2,
      width: tileWidth,
      height: tileHeight,
    }];
  });
}

function getTiledLocalTileId(gid) {
  return getCleanTiledGid(gid) - 1;
}

function getCleanTiledGid(gid) {
  const TILED_FLIPPED_HORIZONTALLY_FLAG = 0x80000000;
  const TILED_FLIPPED_VERTICALLY_FLAG = 0x40000000;
  const TILED_FLIPPED_DIAGONALLY_FLAG = 0x20000000;
  const TILED_ROTATED_HEXAGONAL_120_FLAG = 0x10000000;

  return gid
    & ~TILED_FLIPPED_HORIZONTALLY_FLAG
    & ~TILED_FLIPPED_VERTICALLY_FLAG
    & ~TILED_FLIPPED_DIAGONALLY_FLAG
    & ~TILED_ROTATED_HEXAGONAL_120_FLAG;
}

export function getPlayerVelocity(input) {
  let x = 0;
  let y = 0;

  if (input.left) x -= 1;
  if (input.right) x += 1;
  if (input.up) y -= 1;
  if (input.down) y += 1;

  if (x === 0 && y === 0) {
    return { x: 0, y: 0 };
  }

  const length = Math.hypot(x, y);

  return {
    x: (x / length) * PLAYER_SPEED,
    y: (y / length) * PLAYER_SPEED,
  };
}

export function getCameraFitZoom({ viewportWidth, viewportHeight, mapWidth, mapHeight }) {
  const fitZoom = Math.min(viewportWidth / mapWidth, viewportHeight / mapHeight);

  return Math.max(1, Math.floor(fitZoom));
}

export function getRoomPreset(id) {
  return ROOM_PRESETS.find((preset) => preset.id === id);
}

export function getTiledRoom(id = 'small-room') {
  return TILED_ROOMS.find((room) => room.id === id) ?? TILED_ROOMS[0];
}

export function getInitialRoomId(search = '') {
  const params = new URLSearchParams(search);

  return params.get('room') ?? 'small-room';
}

export function getInitialRoom(search = '') {
  return getTiledRoom(getInitialRoomId(search));
}

function splitRange(key, texture, row, startColumn, endColumn, options = {}) {
  return makeAnimation(key, texture, PLAYER_SPLIT_SHEET_COLUMNS, row, startColumn, endColumn, options);
}

function combinedRange(key, row, startColumn, endColumn, options = {}) {
  return makeAnimation(key, 'player-combined', PLAYER_COMBINED_SHEET_COLUMNS, row, startColumn, endColumn, options);
}

function makeAnimation(key, texture, columns, row, startColumn, endColumn, options = {}) {
  return {
    key,
    texture,
    start: row * columns + startColumn,
    end: row * columns + endColumn,
    frameRate: options.frameRate ?? 8,
    repeat: options.repeat ?? -1,
  };
}
