export type DifficultyKey = "beginner" | "intermediate" | "expert" | "custom";

export interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  width: number;
  height: number;
  mines: number;
}

export interface CustomDifficultyConfig {
  width: number;
  height: number;
  mines: number;
}

export type CellState = "hidden" | "revealed" | "flagged" | "question";

export interface CellModel {
  id: string;
  x: number;
  y: number;
  hasMine: boolean;
  adjacentMines: number;
  state: CellState;
}

export type BoardModel = CellModel[][];

export type GameStatus = "idle" | "ready" | "in-progress" | "won" | "lost" | "paused";

export interface GameStatisticsEntry {
  bestTime: number | null;
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  longestStreak: number;
}

export type StatisticsMap = Record<DifficultyKey, GameStatisticsEntry>;

export interface GameSettings {
  soundEnabled: boolean;
  questionMarksEnabled: boolean;
  compactMode: boolean;
  highContrast: boolean;
}

export interface PersistedState {
  difficulty: DifficultyKey;
  customDifficulty: CustomDifficultyConfig;
  board: BoardModel | null;
  boardPrimed: boolean;
  status: GameStatus;
  elapsedSeconds: number;
  flagsPlaced: number;
  actions: number;
  startedAt: number | null;
  settings: GameSettings;
  statistics: StatisticsMap;
}
