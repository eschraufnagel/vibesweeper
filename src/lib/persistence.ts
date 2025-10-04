import { DEFAULT_CUSTOM_DIFFICULTY, DEFAULT_SETTINGS, DEFAULT_STATISTICS, STORAGE_KEYS } from "../state/constants";
import type { PersistedState } from "./types";

export const createInitialState = (): PersistedState => ({
  difficulty: "beginner",
  customDifficulty: { ...DEFAULT_CUSTOM_DIFFICULTY },
  board: null,
  boardPrimed: false,
  status: "ready",
  elapsedSeconds: 0,
  flagsPlaced: 0,
  actions: 0,
  startedAt: null,
  settings: { ...DEFAULT_SETTINGS },
  statistics: DEFAULT_STATISTICS()
});

export const loadPersistedState = (): PersistedState => {
  if (typeof window === "undefined") {
    return createInitialState();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.STATE);
    if (!raw) {
      return createInitialState();
    }

    const parsed = JSON.parse(raw) as PersistedState;
    return {
      ...createInitialState(),
      ...parsed,
      customDifficulty: parsed.customDifficulty ?? { ...DEFAULT_CUSTOM_DIFFICULTY },
      settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
      statistics: { ...DEFAULT_STATISTICS(), ...parsed.statistics },
      boardPrimed: Boolean(parsed.boardPrimed)
    };
  } catch (error) {
    console.warn("Failed to load persisted state", error);
    return createInitialState();
  }
};

export const persistState = (state: PersistedState): void => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(STORAGE_KEYS.STATE, serialized);
  } catch (error) {
    console.warn("Failed to persist state", error);
  }
};
