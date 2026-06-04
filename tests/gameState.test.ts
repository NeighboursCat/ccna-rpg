import test from "node:test";
import assert from "node:assert/strict";

import {
  AVATAR_PRESETS,
  addItem,
  buyItem,
  completeObjective,
  connectCable,
  createFlashcard,
  createFlashcardSet,
  createInitialState,
  createPlayer,
  flipDevice,
  getVisibleObjectives,
  placeDevice,
  removeDevice,
  reviewFlashcard,
  rotateDevice,
  useItemForObjective,
} from "../src/state/gameState.js";

// === createPlayer ===

test("createPlayer trims the name and stores the selected avatar", () => {
  const state = createInitialState();
  const next = createPlayer(state, {
    name: "  Mira  ",
    avatar: AVATAR_PRESETS[1].avatar,
  });

  assert.equal(next.player.name, "Mira");
  assert.deepEqual(next.player.avatar, AVATAR_PRESETS[1].avatar);
  assert.equal(next.activeQuestId, "prologue-enroll");
  assert.equal(
    next.questProgress["prologue-enroll"].objectives.createProfile,
    true
  );
});

test("createPlayer rejects empty names", () => {
  const state = createInitialState();

  assert.throws(
    () =>
      createPlayer(state, {
        name: "   ",
        avatar: AVATAR_PRESETS[0].avatar,
      }),
    /name is required/i
  );
});

// === Inventory ===

test("inventory stores quest items with descriptions", () => {
  const state = addItem(createInitialState(), {
    id: "console-cable",
    name: "Console cable",
    description: "Used for direct local management access to routers and switches.",
    questItem: true,
  });

  assert.equal(state.inventory[0].id, "console-cable");
  assert.equal(state.inventory[0].name, "Console cable");
  assert.equal(state.inventory[0].questItem, true);
  assert.equal(state.inventory[0].quantity, 1);
});

test("adding duplicate item increases quantity", () => {
  let state = createInitialState();
  state = addItem(state, {
    id: "utp-ethernet-cable",
    name: "UTP Ethernet Cable",
    description: "A cable.",
    quantity: 1,
  });
  state = addItem(state, {
    id: "utp-ethernet-cable",
    name: "UTP Ethernet Cable",
    description: "A cable.",
    quantity: 2,
  });

  assert.equal(state.inventory.length, 1);
  assert.equal(state.inventory[0].quantity, 3);
});

// === buyItem ===

test("buyItem deducts credits and adds item to inventory", () => {
  const state = createInitialState();
  const next = buyItem(state, "utp-ethernet-cable");

  assert.equal(next.academyCredits, 450);
  assert.equal(next.inventory[0].id, "utp-ethernet-cable");
  assert.equal(next.inventory[0].quantity, 1);
});

test("buyItem throws when not enough credits", () => {
  const state = createInitialState();
  // Router costs 600, player has 500

  assert.throws(
    () => buyItem(state, "router-isr-4321"),
    /not enough academy credits/i
  );
});

test("buyItem throws for unknown item", () => {
  const state = createInitialState();

  assert.throws(
    () => buyItem(state, "nonexistent-item"),
    /unknown item/i
  );
});

// === useItemForObjective ===

test("using a matching item completes its objective", () => {
  const withPlayer = createPlayer(createInitialState(), {
    name: "Mira",
    avatar: AVATAR_PRESETS[0].avatar,
  });
  const withItem = addItem(withPlayer, {
    id: "student-handbook",
    name: "Student handbook",
    description: "A short guide for new academy students.",
    questItem: true,
  });

  const next = useItemForObjective(withItem, {
    questId: "prologue-enroll",
    objectiveId: "openInventory",
    itemId: "student-handbook",
  });

  assert.equal(
    next.questProgress["prologue-enroll"].objectives.openInventory,
    true
  );
});

// === Prologue completion ===

test("prologue completes after all foundation objectives are done", () => {
  let state = createPlayer(createInitialState(), {
    name: "Mira",
    avatar: AVATAR_PRESETS[0].avatar,
  });

  state = completeObjective(state, "prologue-enroll", "enterAcademy");
  state = completeObjective(state, "prologue-enroll", "speakToSenior");
  state = completeObjective(state, "prologue-enroll", "openInventory");
  state = completeObjective(state, "prologue-enroll", "storePurchase");
  state = completeObjective(state, "prologue-enroll", "homelabPlace");

  assert.equal(state.questProgress["prologue-enroll"].completed, true);
  assert.equal(state.activeQuestId, "day1-network-devices");
  assert.ok(state.completedQuestIds.includes("prologue-enroll"));
});

// === getVisibleObjectives ===

test("visible objectives expose labels and completion state", () => {
  const state = createPlayer(createInitialState(), {
    name: "Mira",
    avatar: AVATAR_PRESETS[0].avatar,
  });

  const objectives = getVisibleObjectives(state, "prologue-enroll");

  assert.deepEqual(
    objectives.map((o) => [o.id, o.label, o.completed]),
    [
      ["createProfile", "Create your student profile", true],
      ["enterAcademy", "Enter the academy hall", false],
      ["speakToSenior", "Speak to the Senior Network Instructor", false],
      ["openInventory", "Open your inventory", false],
      ["storePurchase", "Buy your first item in the Store", false],
      ["homelabPlace", "Place your first device in the Homelab", false],
    ]
  );
});

// === Homelab: placeDevice ===

test("placeDevice moves item from inventory to homelab", () => {
  let state = createInitialState();
  state = addItem(state, {
    id: "catalyst-2960",
    name: "Catalyst 2960 Switch",
    description: "A Layer 2 switch.",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 400,
  });

  state = placeDevice(state, {
    itemId: "catalyst-2960",
    gridX: 2,
    gridY: 3,
  });

  assert.equal(state.homelabDevices.length, 1);
  assert.equal(state.homelabDevices[0].itemId, "catalyst-2960");
  assert.equal(state.homelabDevices[0].gridX, 2);
  assert.equal(state.homelabDevices[0].gridY, 3);
  assert.equal(state.homelabDevices[0].rotation, 0);
  assert.equal(state.homelabDevices[0].flipped, false);
  // Item should be removed from inventory
  assert.equal(
    state.inventory.find((i) => i.id === "catalyst-2960"),
    undefined
  );
});

// === Homelab: rotate / flip ===

test("rotateDevice rotates in 90 degree steps", () => {
  let state = createInitialState();
  state = addItem(state, {
    id: "catalyst-2960",
    name: "Catalyst 2960 Switch",
    description: "A Layer 2 switch.",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 400,
  });
  state = placeDevice(state, { itemId: "catalyst-2960", gridX: 0, gridY: 0 });
  const id = state.homelabDevices[0].instanceId;

  state = rotateDevice(state, id);
  assert.equal(state.homelabDevices[0].rotation, 90);

  state = rotateDevice(state, id);
  assert.equal(state.homelabDevices[0].rotation, 180);

  state = rotateDevice(state, id);
  assert.equal(state.homelabDevices[0].rotation, 270);

  state = rotateDevice(state, id);
  assert.equal(state.homelabDevices[0].rotation, 0);
});

test("flipDevice toggles flipped state", () => {
  let state = createInitialState();
  state = addItem(state, {
    id: "catalyst-2960",
    name: "Catalyst 2960 Switch",
    description: "A Layer 2 switch.",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 400,
  });
  state = placeDevice(state, { itemId: "catalyst-2960", gridX: 0, gridY: 0 });
  const id = state.homelabDevices[0].instanceId;

  state = flipDevice(state, id);
  assert.equal(state.homelabDevices[0].flipped, true);

  state = flipDevice(state, id);
  assert.equal(state.homelabDevices[0].flipped, false);
});

// === Homelab: connectCable ===

test("connectCable creates connection and consumes cable from inventory", () => {
  let state = createInitialState();
  // Add two devices
  state = addItem(state, {
    id: "catalyst-2960",
    name: "Switch",
    description: "Switch",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 400,
  });
  state = addItem(state, {
    id: "router-isr-4321",
    name: "Router",
    description: "Router",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 600,
  });
  // Add cable
  state = addItem(state, {
    id: "utp-ethernet-cable",
    name: "UTP Cable",
    description: "Cable",
    category: "cable",
    questItem: false,
    price: 50,
  });

  state = placeDevice(state, { itemId: "catalyst-2960", gridX: 0, gridY: 0 });
  state = placeDevice(state, { itemId: "router-isr-4321", gridX: 2, gridY: 0 });
  const switchId = state.homelabDevices[0].instanceId;
  const routerId = state.homelabDevices[1].instanceId;

  state = connectCable(state, {
    cableItemId: "utp-ethernet-cable",
    fromDeviceInstanceId: switchId,
    fromPort: "GigabitEthernet0/1",
    toDeviceInstanceId: routerId,
    toPort: "GigabitEthernet0/0",
  });

  assert.equal(state.homelabConnections.length, 1);
  assert.equal(state.homelabConnections[0].cableItemId, "utp-ethernet-cable");
  assert.equal(state.homelabConnections[0].fromPort, "GigabitEthernet0/1");
  assert.equal(state.homelabConnections[0].toPort, "GigabitEthernet0/0");
  // Cable consumed from inventory
  assert.equal(
    state.inventory.find((i) => i.id === "utp-ethernet-cable"),
    undefined
  );
});

// === Homelab: removeDevice ===

test("removeDevice returns device to inventory and removes connections", () => {
  let state = createInitialState();
  state = addItem(state, {
    id: "catalyst-2960",
    name: "Switch",
    description: "Switch",
    category: "device",
    placeableInHomelab: true,
    questItem: false,
    price: 400,
  });
  state = placeDevice(state, { itemId: "catalyst-2960", gridX: 1, gridY: 1 });
  const instanceId = state.homelabDevices[0].instanceId;

  state = removeDevice(state, instanceId);

  assert.equal(state.homelabDevices.length, 0);
  assert.equal(
    state.inventory.find((i) => i.id === "catalyst-2960")?.quantity,
    1
  );
});

// === Flashcards ===

test("createFlashcard adds card to set", () => {
  let state = createInitialState();
  state = createFlashcardSet(state, { name: "Test Set" });
  const setId = Object.keys(state.flashcardSets)[0];

  state = createFlashcard(state, {
    front: "What is a switch?",
    back: "Connects devices within the same LAN.",
    setId,
  });

  const cards = Object.values(state.flashcards);
  assert.equal(cards.length, 1);
  assert.equal(cards[0].front, "What is a switch?");
  assert.equal(cards[0].difficulty, null);
  assert.equal(state.flashcardSets[setId].cardIds.length, 1);
});

test("reviewFlashcard updates difficulty and timestamp", () => {
  let state = createInitialState();
  state = createFlashcardSet(state, { name: "Test" });
  const setId = Object.keys(state.flashcardSets)[0];
  state = createFlashcard(state, {
    front: "Q",
    back: "A",
    setId,
  });
  const cardId = Object.keys(state.flashcards)[0];

  const before = Date.now();
  state = reviewFlashcard(state, { cardId, difficulty: 3 });
  const after = Date.now();

  assert.equal(state.flashcards[cardId].difficulty, 3);
  assert.ok(state.flashcards[cardId].lastReviewed! >= before);
  assert.ok(state.flashcards[cardId].lastReviewed! <= after);
});
