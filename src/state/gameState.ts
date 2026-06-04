import type {
  AvatarConfig,
  AvatarPreset,
  Flashcard,
  FlashcardSet,
  GameState,
  InventoryItem,
  Quest,
  QuestProgress,
} from "../types/index.js";

// === Avatar Presets ===

function makeDefaultAvatar(accent: string): AvatarConfig {
  return {
    bodyType: "male",
    skinTone: "#f2d2ac",
    hairStyle: "short",
    hairColor: "#4a3520",
    clothingTop: "tunic",
    clothingTopColor: accent,
    clothingBottom: "pants",
    clothingBottomColor: "#3a3a3a",
    accessories: [],
  };
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  {
    id: "apprentice-blue",
    name: "Blue Apprentice",
    accent: "#4d8cff",
    avatar: makeDefaultAvatar("#4d8cff"),
  },
  {
    id: "apprentice-green",
    name: "Green Apprentice",
    accent: "#2faa72",
    avatar: makeDefaultAvatar("#2faa72"),
  },
  {
    id: "apprentice-red",
    name: "Red Apprentice",
    accent: "#d45b5b",
    avatar: makeDefaultAvatar("#d45b5b"),
  },
  {
    id: "apprentice-violet",
    name: "Violet Apprentice",
    accent: "#8e68d8",
    avatar: makeDefaultAvatar("#8e68d8"),
  },
];

// === Quest Definitions ===

export const QUESTS: Record<string, Quest> = {
  "prologue-enroll": {
    id: "prologue-enroll",
    title: "Enroll at the Network Academy",
    description:
      "Create your profile, meet the Senior Network Instructor, and learn the basics of the academy.",
    nextQuestId: "day1-network-devices",
    objectives: [
      { id: "createProfile", label: "Create your student profile" },
      { id: "enterAcademy", label: "Enter the academy hall" },
      {
        id: "speakToSenior",
        label: "Speak to the Senior Network Instructor",
      },
      { id: "openInventory", label: "Open your inventory" },
      { id: "storePurchase", label: "Buy your first item in the Store" },
      {
        id: "homelabPlace",
        label: "Place your first device in the Homelab",
      },
    ],
  },
  "day1-network-devices": {
    id: "day1-network-devices",
    title: "Day 1: Network Devices",
    description:
      "Learn to identify routers, switches, firewalls, servers, clients, and access points.",
    nextQuestId: "day2-interfaces-cables",
    objectives: [
      { id: "meetSenior", label: "Meet the Senior Network Instructor" },
      { id: "inspectDevices", label: "Inspect the academy network devices" },
      {
        id: "solveScenarios",
        label: "Match devices to practical scenarios",
      },
    ],
  },
  "day2-interfaces-cables": {
    id: "day2-interfaces-cables",
    title: "Day 2: Interfaces and Cables",
    description:
      "Learn about network interfaces, UTP Ethernet cables, console cables, and fiber optic cables.",
    nextQuestId: null,
    objectives: [
      {
        id: "visitShop",
        label: "Visit the Cable Shop and talk to the shopkeeper",
      },
      {
        id: "buyUTP",
        label: "Buy a UTP Ethernet cable for client-to-switch connection",
      },
      {
        id: "buyConsole",
        label: "Buy a console cable for direct switch access",
      },
      {
        id: "examineFiber",
        label: "Examine fiber optic cable at the shop",
      },
      {
        id: "connectClient",
        label: "Connect a client to the switch using UTP Ethernet cable",
      },
      {
        id: "connectConsole",
        label: "Connect to the switch for local management using console cable",
      },
    ],
  },
};

// === Item Catalog ===

export const ITEM_CATALOG: Record<string, Omit<InventoryItem, "quantity">> = {
  "student-handbook": {
    id: "student-handbook",
    name: "Student handbook",
    description:
      "A short guide for new academy students. It reminds you to check your objectives and inventory.",
    category: "key_item",
    questItem: true,
    price: 0,
    placeableInHomelab: false,
  },
  "utp-ethernet-cable": {
    id: "utp-ethernet-cable",
    name: "UTP Ethernet Cable",
    description:
      "Unshielded Twisted Pair cable commonly used for LAN endpoint connections. Uses RJ-45 connectors for copper Ethernet.",
    category: "cable",
    questItem: false,
    price: 50,
    placeableInHomelab: true,
    specs: {
      type: "UTP Cat 5e",
      connector: "RJ-45",
      maxLength: "100m",
      use: "Client-to-switch LAN connections",
    },
  },
  "console-cable": {
    id: "console-cable",
    name: "Console Cable",
    description:
      "Used for direct local management access to routers and switches. Connects to the console port for out-of-band configuration.",
    category: "cable",
    questItem: false,
    price: 75,
    placeableInHomelab: true,
    specs: {
      type: "RS-232 / USB",
      connector: "RJ-45 console + DB-9/USB",
      use: "Direct local device management",
    },
  },
  "fiber-optic-cable": {
    id: "fiber-optic-cable",
    name: "Fiber Optic Cable",
    description:
      "Uses light for data transmission. Often used for longer distance or high bandwidth links between buildings or campuses.",
    category: "cable",
    questItem: false,
    price: 120,
    placeableInHomelab: true,
    specs: {
      type: "Single-mode / Multi-mode",
      connector: "LC / SC",
      maxLength: "Up to 40km (single-mode)",
      use: "Long distance, high bandwidth links",
    },
  },
  "rj45-connector": {
    id: "rj45-connector",
    name: "RJ-45 Connector",
    description:
      "The standard connector commonly associated with copper Ethernet cabling. Used to terminate UTP cables.",
    category: "connector",
    questItem: false,
    price: 25,
    placeableInHomelab: false,
    specs: {
      type: "8P8C",
      standard: "T568A / T568B",
      use: "Terminating copper Ethernet cables",
    },
  },
  "catalyst-2960": {
    id: "catalyst-2960",
    name: "Catalyst 2960 Switch",
    description:
      "A Layer 2 switch that connects devices within the same LAN. Forwards frames based on MAC addresses.",
    category: "device",
    questItem: false,
    price: 400,
    placeableInHomelab: true,
    specs: {
      ports: "24x 10/100 + 2x Gigabit SFP",
      type: "Layer 2 managed switch",
      forwarding: "MAC address-based frame forwarding",
    },
  },
  "router-isr-4321": {
    id: "router-isr-4321",
    name: "Router ISR 4321",
    description:
      "Connects different networks and forwards traffic between them based on IP addresses.",
    category: "device",
    questItem: false,
    price: 600,
    placeableInHomelab: true,
    specs: {
      ports: "2x Gigabit Ethernet + 1x console",
      type: "Integrated Services Router",
      forwarding: "IP address-based packet forwarding",
    },
  },
};

// === Initial State ===

export function createInitialState(): GameState {
  return {
    player: {
      name: "",
      avatar: AVATAR_PRESETS[0].avatar,
    },
    inventory: [],
    activeQuestId: null,
    completedQuestIds: [],
    questProgress: {
      "prologue-enroll": createQuestProgress("prologue-enroll"),
      "day1-network-devices": createQuestProgress("day1-network-devices"),
      "day2-interfaces-cables": createQuestProgress("day2-interfaces-cables"),
    },
    academyCredits: 500,
    homelabDevices: [],
    homelabConnections: [],
    flashcards: {},
    flashcardSets: {},
    version: 2,
    lastSaved: new Date().toISOString(),
  };
}

// === Player Actions ===

export function createPlayer(
  state: GameState,
  params: { name: string; avatar: AvatarConfig }
): GameState {
  const trimmedName = String(params.name ?? "").trim().slice(0, 24);
  if (!trimmedName) {
    throw new Error("Player name is required.");
  }

  const next = cloneState(state);
  next.player = { name: trimmedName, avatar: params.avatar };
  next.activeQuestId = "prologue-enroll";
  next.questProgress["prologue-enroll"].objectives.createProfile = true;
  return updateQuestCompletion(next, "prologue-enroll");
}

// === Inventory Actions ===

export function addItem(
  state: GameState,
  item: Partial<InventoryItem> & { id: string; name: string; description: string }
): GameState {
  const next = cloneState(state);
  const existing = next.inventory.find((entry) => entry.id === item.id);

  if (existing) {
    existing.quantity += item.quantity ?? 1;
    return next;
  }

  const catalogItem = ITEM_CATALOG[item.id];
  next.inventory.push({
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category ?? catalogItem?.category ?? "key_item",
    questItem: item.questItem ?? catalogItem?.questItem ?? false,
    quantity: item.quantity ?? 1,
    price: item.price ?? catalogItem?.price ?? 0,
    placeableInHomelab:
      item.placeableInHomelab ?? catalogItem?.placeableInHomelab ?? false,
    specs: item.specs ?? catalogItem?.specs,
    textureKey: item.textureKey ?? catalogItem?.textureKey,
  });
  return next;
}

export function buyItem(
  state: GameState,
  itemId: string
): GameState {
  const catalogItem = ITEM_CATALOG[itemId];
  if (!catalogItem) {
    throw new Error(`Unknown item: ${itemId}`);
  }
  if (state.academyCredits < catalogItem.price) {
    throw new Error(
      `Not enough Academy Credits. Need ${catalogItem.price}, have ${state.academyCredits}.`
    );
  }

  let next = cloneState(state);
  next.academyCredits -= catalogItem.price;
  next = addItem(next, { ...catalogItem, quantity: 1 });
  return next;
}

// === Quest Actions ===

export function completeObjective(
  state: GameState,
  questId: string,
  objectiveId: string
): GameState {
  const next = cloneState(state);
  ensureQuestObjective(next, questId, objectiveId);
  next.questProgress[questId].objectives[objectiveId] = true;
  return updateQuestCompletion(next, questId);
}

export function useItemForObjective(
  state: GameState,
  params: { questId: string; objectiveId: string; itemId: string }
): GameState {
  const hasItem = state.inventory.some((item) => item.id === params.itemId);
  if (!hasItem) {
    throw new Error(`Inventory item not found: ${params.itemId}`);
  }
  return completeObjective(state, params.questId, params.objectiveId);
}

// === Quest Queries ===

export function getVisibleObjectives(
  state: GameState,
  questId: string
): Array<{ id: string; label: string; completed: boolean }> {
  const quest = QUESTS[questId];
  if (!quest) return [];

  const progress =
    state.questProgress[questId] ?? createQuestProgress(questId);
  return quest.objectives.map((objective) => ({
    ...objective,
    completed: Boolean(progress.objectives[objective.id]),
  }));
}

export function getActiveQuest(state: GameState): Quest | null {
  return state.activeQuestId ? QUESTS[state.activeQuestId] : null;
}

// === Homelab Actions ===

export function placeDevice(
  state: GameState,
  params: { itemId: string; gridX: number; gridY: number }
): GameState {
  const next = cloneState(state);
  const invIndex = next.inventory.findIndex(
    (item) => item.id === params.itemId && item.placeableInHomelab
  );
  if (invIndex === -1) {
    throw new Error(`Cannot place item in homelab: ${params.itemId}`);
  }

  const item = next.inventory[invIndex];
  if (item.quantity > 1) {
    item.quantity -= 1;
  } else {
    next.inventory.splice(invIndex, 1);
  }

  next.homelabDevices.push({
    instanceId: crypto.randomUUID(),
    itemId: params.itemId,
    gridX: params.gridX,
    gridY: params.gridY,
    rotation: 0,
    flipped: false,
  });
  return next;
}

export function rotateDevice(
  state: GameState,
  instanceId: string
): GameState {
  const next = cloneState(state);
  const device = next.homelabDevices.find(
    (d) => d.instanceId === instanceId
  );
  if (!device) {
    throw new Error(`Device not found: ${instanceId}`);
  }
  device.rotation = ((device.rotation + 90) % 360) as 0 | 90 | 180 | 270;
  return next;
}

export function flipDevice(
  state: GameState,
  instanceId: string
): GameState {
  const next = cloneState(state);
  const device = next.homelabDevices.find(
    (d) => d.instanceId === instanceId
  );
  if (!device) {
    throw new Error(`Device not found: ${instanceId}`);
  }
  device.flipped = !device.flipped;
  return next;
}

export function connectCable(
  state: GameState,
  params: {
    cableItemId: string;
    fromDeviceInstanceId: string;
    fromPort: string;
    toDeviceInstanceId: string;
    toPort: string;
  }
): GameState {
  const next = cloneState(state);
  const cableItem = next.inventory.find(
    (item) => item.id === params.cableItemId && item.category === "cable"
  );
  if (!cableItem) {
    throw new Error(`Cable not found in inventory: ${params.cableItemId}`);
  }
  if (cableItem.quantity > 1) {
    cableItem.quantity -= 1;
  } else {
    const idx = next.inventory.indexOf(cableItem);
    next.inventory.splice(idx, 1);
  }

  next.homelabConnections.push({
    id: crypto.randomUUID(),
    cableItemId: params.cableItemId,
    fromDeviceInstanceId: params.fromDeviceInstanceId,
    fromPort: params.fromPort,
    toDeviceInstanceId: params.toDeviceInstanceId,
    toPort: params.toPort,
  });
  return next;
}

export function removeDevice(
  state: GameState,
  instanceId: string
): GameState {
  const next = cloneState(state);
  const deviceIndex = next.homelabDevices.findIndex(
    (d) => d.instanceId === instanceId
  );
  if (deviceIndex === -1) {
    throw new Error(`Device not found: ${instanceId}`);
  }
  const device = next.homelabDevices[deviceIndex];
  next.homelabDevices.splice(deviceIndex, 1);

  // Remove all connections to/from this device
  next.homelabConnections = next.homelabConnections.filter(
    (conn) =>
      conn.fromDeviceInstanceId !== instanceId &&
      conn.toDeviceInstanceId !== instanceId
  );

  // Return device to inventory
  return addItem(next, {
    ...ITEM_CATALOG[device.itemId],
    quantity: 1,
  });
}

// === Flashcard Actions ===

export function createFlashcard(
  state: GameState,
  params: { front: string; back: string; setId: string }
): GameState {
  const next = cloneState(state);
  const id = crypto.randomUUID();
  next.flashcards[id] = {
    id,
    front: params.front,
    back: params.back,
    setId: params.setId,
    lastReviewed: null,
    difficulty: null,
  };
  if (next.flashcardSets[params.setId]) {
    next.flashcardSets[params.setId].cardIds.push(id);
  }
  return next;
}

export function createFlashcardSet(
  state: GameState,
  params: { name: string; isPreset?: boolean }
): GameState {
  const next = cloneState(state);
  const id = crypto.randomUUID();
  next.flashcardSets[id] = {
    id,
    name: params.name,
    isPreset: params.isPreset ?? false,
    cardIds: [],
  };
  return next;
}

export function reviewFlashcard(
  state: GameState,
  params: { cardId: string; difficulty: 1 | 2 | 3 | 4 | 5 }
): GameState {
  const next = cloneState(state);
  const card = next.flashcards[params.cardId];
  if (!card) {
    throw new Error(`Flashcard not found: ${params.cardId}`);
  }
  card.lastReviewed = Date.now();
  card.difficulty = params.difficulty;
  return next;
}

// === Internal Helpers ===

function createQuestProgress(questId: string): QuestProgress {
  const quest = QUESTS[questId];
  const objectives: Record<string, boolean> = {};
  for (const objective of quest.objectives) {
    objectives[objective.id] = false;
  }
  return { completed: false, objectives };
}

function updateQuestCompletion(
  state: GameState,
  questId: string
): GameState {
  const quest = QUESTS[questId];
  const progress = state.questProgress[questId];
  const allDone = quest.objectives.every(
    (objective) => progress.objectives[objective.id]
  );

  progress.completed = allDone;
  if (allDone) {
    if (!state.completedQuestIds.includes(questId)) {
      state.completedQuestIds.push(questId);
    }
    if (quest.nextQuestId) {
      state.activeQuestId = quest.nextQuestId;
    }
  }
  return state;
}

function ensureQuestObjective(
  state: GameState,
  questId: string,
  objectiveId: string
): void {
  if (!QUESTS[questId]) {
    throw new Error(`Unknown quest: ${questId}`);
  }
  if (!Object.hasOwn(state.questProgress, questId)) {
    state.questProgress[questId] = createQuestProgress(questId);
  }
  if (
    !Object.hasOwn(state.questProgress[questId].objectives, objectiveId)
  ) {
    throw new Error(`Unknown objective: ${questId}.${objectiveId}`);
  }
}

export function cloneState(state: GameState): GameState {
  return structuredClone(state);
}
