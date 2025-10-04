import type { DifficultyConfig, DifficultyKey, GameSettings, StatisticsMap } from "../lib/types";

export const DIFFICULTIES: Record<Exclude<DifficultyKey, "custom">, DifficultyConfig> = {
  beginner: { key: "beginner", label: "Beginner", width: 9, height: 9, mines: 10 },
  intermediate: { key: "intermediate", label: "Intermediate", width: 16, height: 16, mines: 40 },
  expert: { key: "expert", label: "Expert", width: 30, height: 16, mines: 99 }
};

export const DEFAULT_CUSTOM_DIFFICULTY = {
  width: 9,
  height: 9,
  mines: 10
};

export const STORAGE_KEYS = {
  STATE: "vibesweeper:state"
} as const;

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  questionMarksEnabled: true,
  compactMode: false,
  highContrast: false
};

export const DEFAULT_STATISTICS = (): StatisticsMap => ({
  beginner: {
    bestTime: null,
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    longestStreak: 0
  },
  intermediate: {
    bestTime: null,
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    longestStreak: 0
  },
  expert: {
    bestTime: null,
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    longestStreak: 0
  },
  custom: {
    bestTime: null,
    gamesPlayed: 0,
    gamesWon: 0,
    currentStreak: 0,
    longestStreak: 0
  }
});

export const MIN_CUSTOM_WIDTH = 8;
export const MAX_CUSTOM_WIDTH = 30;
export const MIN_CUSTOM_HEIGHT = 8;
export const MAX_CUSTOM_HEIGHT = 24;
export const MIN_MINE_RATIO = 0.1;
export const MAX_MINE_RATIO = 0.85;
