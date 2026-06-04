import type { GameState } from "../types/index.js";
import { AVATAR_PRESETS, createInitialState } from "./gameState.js";

const STORAGE_KEY = "ccna-rpg-state";
const STATE_VERSION = 2;

export function loadState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw);
    return migrateState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveState(state: GameState): void {
  state.lastSaved = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function hasSavedState(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

function migrateState(raw: Record<string, unknown>): GameState {
  // V1 migration: old prototype format with avatarId instead of avatar
  if (!raw.version || (raw.version as number) < 2) {
    return migrateFromV1(raw);
  }
  return raw as unknown as GameState;
}

function migrateFromV1(raw: Record<string, unknown>): GameState {
  const base = createInitialState();

  // Migrate player
  const player = raw.player as Record<string, unknown> | undefined;
  if (player?.name) {
    base.player.name = String(player.name);
  }

  // Migrate avatar: avatarId → AvatarConfig
  const avatarId = player?.avatarId as string | undefined;
  const preset = AVATAR_PRESETS.find((p) => p.id === avatarId);
  if (preset) {
    base.player.avatar = preset.avatar;
  }

  // Migrate inventory
  const inventory = raw.inventory as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(inventory)) {
    base.inventory = inventory.map((item) => ({
      id: String(item.id ?? ""),
      name: String(item.name ?? ""),
      description: String(item.description ?? ""),
      category: (item.category as GameState["inventory"][0]["category"]) ?? "key_item",
      questItem: Boolean(item.questItem),
      quantity: Number(item.quantity ?? 1),
      price: Number(item.price ?? 0),
      placeableInHomelab: Boolean(item.placeableInHomelab),
      specs: item.specs as Record<string, string> | undefined,
      textureKey: item.textureKey as string | undefined,
    }));
  }

  // Migrate quest progress
  const questProgress = raw.questProgress as Record<string, unknown> | undefined;
  if (questProgress) {
    for (const [key, value] of Object.entries(questProgress)) {
      const progress = value as Record<string, unknown>;
      if (progress && typeof progress.completed === "boolean") {
        base.questProgress[key] = {
          completed: Boolean(progress.completed),
          objectives: (progress.objectives as Record<string, boolean>) ?? {},
        };
      }
    }
  }

  // Migrate quest state
  base.activeQuestId = (raw.activeQuestId as string) ?? base.activeQuestId;
  base.completedQuestIds = (raw.completedQuestIds as string[]) ?? [];

  // Set version to current
  base.version = STATE_VERSION;
  return base;
}
