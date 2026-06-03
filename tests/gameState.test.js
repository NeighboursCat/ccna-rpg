import test from "node:test";
import assert from "node:assert/strict";

import {
  AVATARS,
  createInitialState,
  addItem,
  completeObjective,
  createPlayer,
  getVisibleObjectives,
  useItemForObjective,
} from "../src/gameState.js";

test("createPlayer trims the name and stores the selected avatar", () => {
  const state = createInitialState();
  const next = createPlayer(state, {
    name: "  Mira  ",
    avatarId: AVATARS[1].id,
  });

  assert.equal(next.player.name, "Mira");
  assert.equal(next.player.avatarId, AVATARS[1].id);
  assert.equal(next.activeQuestId, "prologue-enroll");
  assert.equal(next.questProgress["prologue-enroll"].objectives.createProfile, true);
});

test("createPlayer rejects empty names and unknown avatars", () => {
  const state = createInitialState();

  assert.throws(
    () => createPlayer(state, { name: "   ", avatarId: AVATARS[0].id }),
    /name is required/i,
  );
  assert.throws(
    () => createPlayer(state, { name: "Mira", avatarId: "missing-avatar" }),
    /unknown avatar/i,
  );
});

test("inventory stores quest items with descriptions", () => {
  const state = addItem(createInitialState(), {
    id: "console-cable",
    name: "Console cable",
    description: "Used for direct local management access to routers and switches.",
    questItem: true,
  });

  assert.deepEqual(state.inventory[0], {
    id: "console-cable",
    name: "Console cable",
    description: "Used for direct local management access to routers and switches.",
    questItem: true,
    quantity: 1,
  });
});

test("using a matching item completes its objective", () => {
  const withPlayer = createPlayer(createInitialState(), {
    name: "Mira",
    avatarId: AVATARS[0].id,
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

  assert.equal(next.questProgress["prologue-enroll"].objectives.openInventory, true);
});

test("prologue completes after all foundation objectives are done", () => {
  let state = createPlayer(createInitialState(), {
    name: "Mira",
    avatarId: AVATARS[0].id,
  });

  state = completeObjective(state, "prologue-enroll", "enterAcademy");
  state = completeObjective(state, "prologue-enroll", "speakToSenior");
  state = completeObjective(state, "prologue-enroll", "openInventory");

  assert.equal(state.questProgress["prologue-enroll"].completed, true);
  assert.equal(state.activeQuestId, "day1-network-devices");
});

test("visible objectives expose labels and completion state", () => {
  const state = createPlayer(createInitialState(), {
    name: "Mira",
    avatarId: AVATARS[0].id,
  });

  const objectives = getVisibleObjectives(state, "prologue-enroll");

  assert.deepEqual(
    objectives.map((objective) => [objective.id, objective.label, objective.completed]),
    [
      ["createProfile", "Create your student profile", true],
      ["enterAcademy", "Enter the academy hall", false],
      ["speakToSenior", "Speak to the Senior Network Instructor", false],
      ["openInventory", "Open your inventory", false],
    ],
  );
});
