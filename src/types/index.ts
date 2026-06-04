// === Player ===

export interface AvatarConfig {
  bodyType: "male" | "female";
  skinTone: string;
  hairStyle: string;
  hairColor: string;
  clothingTop: string;
  clothingTopColor: string;
  clothingBottom: string;
  clothingBottomColor: string;
  accessories: string[];
}

export interface PlayerProfile {
  name: string;
  avatar: AvatarConfig;
}

// === Inventory ===

export type ItemCategory =
  | "cable"
  | "device"
  | "connector"
  | "consumable"
  | "key_item";

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  questItem: boolean;
  quantity: number;
  price: number;
  placeableInHomelab: boolean;
  specs?: Record<string, string>;
  textureKey?: string;
}

// === Quests ===

export interface QuestObjective {
  id: string;
  label: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  nextQuestId: string | null;
  objectives: QuestObjective[];
}

export interface QuestProgress {
  completed: boolean;
  objectives: Record<string, boolean>;
}

// === Homelab ===

export interface HomelabDevice {
  instanceId: string;
  itemId: string;
  gridX: number;
  gridY: number;
  rotation: 0 | 90 | 180 | 270;
  flipped: boolean;
}

export interface CableConnection {
  id: string;
  cableItemId: string;
  fromDeviceInstanceId: string;
  fromPort: string;
  toDeviceInstanceId: string;
  toPort: string;
}

// === Flashcards ===

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  setId: string;
  lastReviewed: number | null;
  difficulty: 1 | 2 | 3 | 4 | 5 | null;
}

export interface FlashcardSet {
  id: string;
  name: string;
  isPreset: boolean;
  cardIds: string[];
}

// === Dialogue ===

export interface DialogueNode {
  id: string;
  speaker: string;
  text: string;
  condition?: (state: GameState) => boolean;
  choices?: DialogueChoice[];
  nextId?: string;
  onEnter?: (state: GameState) => GameState;
}

export interface DialogueChoice {
  text: string;
  nextId: string;
  condition?: (state: GameState) => boolean;
}

// === Root State ===

export interface GameState {
  player: PlayerProfile;
  inventory: InventoryItem[];
  activeQuestId: string | null;
  completedQuestIds: string[];
  questProgress: Record<string, QuestProgress>;
  academyCredits: number;
  homelabDevices: HomelabDevice[];
  homelabConnections: CableConnection[];
  flashcards: Record<string, Flashcard>;
  flashcardSets: Record<string, FlashcardSet>;
  version: number;
  lastSaved: string;
}

// === Avatar presets (simple selection before full creator) ===

export interface AvatarPreset {
  id: string;
  name: string;
  accent: string;
  avatar: AvatarConfig;
}
