export const AVATARS = [
  { id: "apprentice-blue", name: "Blue Apprentice", accent: "#4d8cff" },
  { id: "apprentice-green", name: "Green Apprentice", accent: "#2faa72" },
  { id: "apprentice-red", name: "Red Apprentice", accent: "#d45b5b" },
  { id: "apprentice-violet", name: "Violet Apprentice", accent: "#8e68d8" },
];

export const QUESTS = {
  "prologue-enroll": {
    id: "prologue-enroll",
    title: "Enroll at the Network Academy",
    nextQuestId: "day1-network-devices",
    objectives: [
      { id: "createProfile", label: "Create your student profile" },
      { id: "enterAcademy", label: "Enter the academy hall" },
      { id: "speakToSenior", label: "Speak to the Senior Network Instructor" },
      { id: "openInventory", label: "Open your inventory" },
    ],
  },
  "day1-network-devices": {
    id: "day1-network-devices",
    title: "Day 1: Network Devices",
    nextQuestId: null,
    objectives: [
      { id: "meetSenior", label: "Meet the Senior Network Instructor" },
      { id: "inspectDevices", label: "Inspect the academy network devices" },
      { id: "solveScenarios", label: "Match devices to practical scenarios" },
    ],
  },
};

export function createInitialState() {
  return {
    player: {
      name: "",
      avatarId: AVATARS[0].id,
    },
    inventory: [],
    activeQuestId: null,
    questProgress: {
      "prologue-enroll": createQuestProgress("prologue-enroll"),
      "day1-network-devices": createQuestProgress("day1-network-devices"),
    },
  };
}

export function createPlayer(state, { name, avatarId }) {
  const trimmedName = String(name ?? "").trim().slice(0, 24);
  if (!trimmedName) {
    throw new Error("Player name is required.");
  }
  if (!AVATARS.some((avatar) => avatar.id === avatarId)) {
    throw new Error(`Unknown avatar: ${avatarId}`);
  }

  const next = cloneState(state);
  next.player = {
    name: trimmedName,
    avatarId,
  };
  next.activeQuestId = "prologue-enroll";
  next.questProgress["prologue-enroll"].objectives.createProfile = true;
  return updateQuestCompletion(next, "prologue-enroll");
}

export function addItem(state, item) {
  const next = cloneState(state);
  const existing = next.inventory.find((entry) => entry.id === item.id);

  if (existing) {
    existing.quantity += item.quantity ?? 1;
    return next;
  }

  next.inventory.push({
    id: item.id,
    name: item.name,
    description: item.description,
    questItem: Boolean(item.questItem),
    quantity: item.quantity ?? 1,
  });
  return next;
}

export function completeObjective(state, questId, objectiveId) {
  const next = cloneState(state);
  ensureQuestObjective(next, questId, objectiveId);
  next.questProgress[questId].objectives[objectiveId] = true;
  return updateQuestCompletion(next, questId);
}

export function useItemForObjective(state, { questId, objectiveId, itemId }) {
  const hasItem = state.inventory.some((item) => item.id === itemId);
  if (!hasItem) {
    throw new Error(`Inventory item not found: ${itemId}`);
  }
  return completeObjective(state, questId, objectiveId);
}

export function getVisibleObjectives(state, questId) {
  const quest = QUESTS[questId];
  if (!quest) {
    return [];
  }

  const progress = state.questProgress[questId] ?? createQuestProgress(questId);
  return quest.objectives.map((objective) => ({
    ...objective,
    completed: Boolean(progress.objectives[objective.id]),
  }));
}

export function getActiveQuest(state) {
  return state.activeQuestId ? QUESTS[state.activeQuestId] : null;
}

export function getAvatar(avatarId) {
  return AVATARS.find((avatar) => avatar.id === avatarId) ?? AVATARS[0];
}

function createQuestProgress(questId) {
  const quest = QUESTS[questId];
  const objectives = Object.fromEntries(
    quest.objectives.map((objective) => [objective.id, false]),
  );
  return {
    completed: false,
    objectives,
  };
}

function updateQuestCompletion(state, questId) {
  const quest = QUESTS[questId];
  const progress = state.questProgress[questId];
  const completed = quest.objectives.every((objective) => progress.objectives[objective.id]);

  progress.completed = completed;
  if (completed && quest.nextQuestId) {
    state.activeQuestId = quest.nextQuestId;
  }
  return state;
}

function ensureQuestObjective(state, questId, objectiveId) {
  if (!QUESTS[questId]) {
    throw new Error(`Unknown quest: ${questId}`);
  }
  if (!Object.hasOwn(state.questProgress, questId)) {
    state.questProgress[questId] = createQuestProgress(questId);
  }
  if (!Object.hasOwn(state.questProgress[questId].objectives, objectiveId)) {
    throw new Error(`Unknown objective: ${questId}.${objectiveId}`);
  }
}

function cloneState(state) {
  return structuredClone(state);
}
