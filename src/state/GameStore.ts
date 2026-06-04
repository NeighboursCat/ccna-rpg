import type { GameState } from "../types/index.js";
import { cloneState, createInitialState } from "./gameState.js";
import { loadState, saveState } from "./storage.js";

type Listener = (state: GameState) => void;

class GameStore {
  private state: GameState;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = loadState();
  }

  getState(): GameState {
    return this.state;
  }

  dispatch(update: (state: GameState) => GameState): void {
    const next = update(cloneState(this.state));
    this.state = next;
    saveState(this.state);
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  reset(): void {
    this.state = createInitialState();
    saveState(this.state);
    this.listeners.forEach((fn) => fn(this.state));
  }
}

export const store = new GameStore();
