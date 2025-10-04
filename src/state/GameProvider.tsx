/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import {
  applyToCell,
  countFlags,
  countHiddenNonMineCells,
  countNeighborFlags,
  createEmptyBoard,
  getNeighbors,
  placeMines,
  revealAllMines,
  revealFlood,
  toggleCellMark,
} from "../lib/board";
import { createInitialState, loadPersistedState, persistState } from "../lib/persistence";
import type {
  BoardModel,
  CustomDifficultyConfig,
  DifficultyConfig,
  DifficultyKey,
  GameSettings,
  GameStatisticsEntry,
  GameStatus,
  PersistedState,
} from "../lib/types";
import {
  DEFAULT_STATISTICS,
  DIFFICULTIES,
  MAX_CUSTOM_HEIGHT,
  MAX_CUSTOM_WIDTH,
  MAX_MINE_RATIO,
  MIN_CUSTOM_HEIGHT,
  MIN_CUSTOM_WIDTH,
  MIN_MINE_RATIO,
} from "./constants";

interface GameState {
  board: BoardModel;
  boardPrimed: boolean;
  difficulty: DifficultyKey;
  customDifficulty: CustomDifficultyConfig;
  status: GameStatus;
  elapsedSeconds: number;
  flagsPlaced: number;
  actions: number;
  startedAt: number | null;
  settings: GameSettings;
  statistics: Record<DifficultyKey, GameStatisticsEntry>;
}

const deriveDifficultyConfig = (
  difficulty: DifficultyKey,
  custom: CustomDifficultyConfig,
): DifficultyConfig => {
  if (difficulty === "custom") {
    return { key: "custom", label: "Custom", ...custom };
  }
  return DIFFICULTIES[difficulty];
};

const sanitizeCustomDifficulty = (config: CustomDifficultyConfig): CustomDifficultyConfig => {
  const width = Math.min(Math.max(config.width, MIN_CUSTOM_WIDTH), MAX_CUSTOM_WIDTH);
  const height = Math.min(Math.max(config.height, MIN_CUSTOM_HEIGHT), MAX_CUSTOM_HEIGHT);
  const cellCount = width * height;
  const minMines = Math.ceil(cellCount * MIN_MINE_RATIO);
  const maxMines = Math.floor(cellCount * MAX_MINE_RATIO);
  const mines = Math.min(Math.max(config.mines, minMines), maxMines);
  return { width, height, mines };
};

const hydrateState = (): GameState => {
  const persisted = loadPersistedState();
  const baseCustom: CustomDifficultyConfig = persisted.customDifficulty ?? {
    width: MIN_CUSTOM_WIDTH,
    height: MIN_CUSTOM_HEIGHT,
    mines: Math.ceil(MIN_CUSTOM_WIDTH * MIN_CUSTOM_HEIGHT * MIN_MINE_RATIO),
  };

  const custom = sanitizeCustomDifficulty(baseCustom);
  const config = deriveDifficultyConfig(persisted.difficulty, custom);
  const board = persisted.board ?? createEmptyBoard(config.width, config.height);
  const flagsPlaced = countFlags(board);

  return {
    board,
    boardPrimed: persisted.boardPrimed && Boolean(persisted.board),
    difficulty: persisted.difficulty,
    customDifficulty: custom,
    status: persisted.status,
    elapsedSeconds: persisted.elapsedSeconds,
    flagsPlaced,
    actions: persisted.actions,
    startedAt: persisted.startedAt,
    settings: persisted.settings,
    statistics: persisted.statistics,
  };
};

const reducer = (state: GameState, partial: Partial<GameState>): GameState => ({
  ...state,
  ...partial,
});

const initialState = (() => {
  const base = createInitialState();
  const board = createEmptyBoard(DIFFICULTIES.beginner.width, DIFFICULTIES.beginner.height);
  const initial: GameState = {
    board,
    boardPrimed: false,
    difficulty: base.difficulty,
    customDifficulty: base.customDifficulty,
    status: base.status,
    elapsedSeconds: base.elapsedSeconds,
    flagsPlaced: 0,
    actions: 0,
    startedAt: base.startedAt,
    settings: base.settings,
    statistics: base.statistics,
  };
  return initial;
})();

const GameContext = createContext<{
  state: GameState;
  config: DifficultyConfig;
  flagsRemaining: number;
  actions: {
    newGame: (difficulty?: DifficultyKey, customConfig?: CustomDifficultyConfig) => void;
    restart: () => void;
    revealCell: (x: number, y: number) => void;
    toggleFlag: (x: number, y: number) => void;
    chordCell: (x: number, y: number) => void;
    setSettings: (settings: Partial<GameSettings>) => void;
    resetStatistics: () => void;
    importStatistics: (stats: Record<DifficultyKey, GameStatisticsEntry>) => void;
    recordFocusState: (focused: boolean) => void;
  };
}>({
  state: initialState,
  config: DIFFICULTIES.beginner,
  flagsRemaining: DIFFICULTIES.beginner.mines,
  actions: {
    newGame: () => undefined,
    restart: () => undefined,
    revealCell: () => undefined,
    toggleFlag: () => undefined,
    chordCell: () => undefined,
    setSettings: () => undefined,
    resetStatistics: () => undefined,
    importStatistics: () => undefined,
    recordFocusState: () => undefined,
  },
});

export const GameProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, undefined, hydrateState);
  const lastFocusRef = useRef(true);
  const config = useMemo(() => deriveDifficultyConfig(state.difficulty, state.customDifficulty), [
    state.customDifficulty,
    state.difficulty,
  ]);

  const flagsRemaining = useMemo(() => config.mines - state.flagsPlaced, [config.mines, state.flagsPlaced]);

  useEffect(() => {
    const toPersist: PersistedState = {
      difficulty: state.difficulty,
      customDifficulty: state.customDifficulty,
      board: state.board,
      boardPrimed: state.boardPrimed,
      status: state.status,
      elapsedSeconds: state.elapsedSeconds,
      flagsPlaced: state.flagsPlaced,
      actions: state.actions,
      startedAt: state.startedAt,
      settings: state.settings,
      statistics: state.statistics,
    };
    persistState(toPersist);
  }, [state]);

  useEffect(() => {
    if (state.status !== "in-progress" || !state.startedAt || !lastFocusRef.current) {
      return;
    }

    const interval = window.setInterval(() => {
      const seconds = Math.floor((Date.now() - (state.startedAt ?? 0)) / 1000);
      if (seconds !== state.elapsedSeconds) {
        dispatch({ elapsedSeconds: seconds });
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [state.elapsedSeconds, state.startedAt, state.status]);

  useEffect(() => {
    const visibilityHandler = () => {
      const focused = document.visibilityState === "visible";
      lastFocusRef.current = focused;
      if (!focused && state.status === "in-progress" && state.startedAt) {
        const seconds = Math.floor((Date.now() - state.startedAt) / 1000);
        dispatch({ elapsedSeconds: seconds });
      }
    };

    document.addEventListener("visibilitychange", visibilityHandler);
    return () => document.removeEventListener("visibilitychange", visibilityHandler);
  }, [state.startedAt, state.status]);

  const ensurePrimedBoard = useCallback(
    (x: number, y: number): BoardModel => {
      if (state.boardPrimed) {
        return state.board;
      }

      const safeCells = new Set<string>();
      safeCells.add(`${x}:${y}`);
      const centerCell = state.board[y][x];
      for (const neighbor of getNeighbors(state.board, centerCell)) {
        safeCells.add(`${neighbor.x}:${neighbor.y}`);
      }

      const seededBoard = placeMines(state.board, config.mines, safeCells);
      dispatch({
        board: seededBoard,
        boardPrimed: true,
        status: state.status === "ready" ? "in-progress" : state.status,
        startedAt: state.startedAt ?? Date.now(),
      });
      return seededBoard;
    },
    [config.mines, state.board, state.boardPrimed, state.startedAt, state.status],
  );

const finishGame = useCallback(
  (status: GameStatus, elapsedSeconds: number, board: BoardModel, actionsCount: number) => {
      const difficultyKey = state.difficulty;
      const statistics = { ...state.statistics };
      const entry: GameStatisticsEntry = { ...statistics[difficultyKey] };

      entry.gamesPlayed += 1;
      if (status === "won") {
        entry.gamesWon += 1;
        entry.currentStreak += 1;
        entry.longestStreak = Math.max(entry.longestStreak, entry.currentStreak);
        if (!entry.bestTime || elapsedSeconds < entry.bestTime) {
          entry.bestTime = elapsedSeconds;
        }
      } else {
        entry.currentStreak = 0;
      }

      statistics[difficultyKey] = entry;
      dispatch({
        board,
        statistics,
        status,
        elapsedSeconds,
        startedAt: null,
        actions: actionsCount,
      });
    },
    [state.difficulty, state.statistics],
  );

  const revealCell = useCallback(
    (x: number, y: number) => {
      if (state.status === "won" || state.status === "lost") {
        return;
      }

      const currentBoard = ensurePrimedBoard(x, y);
      const target = currentBoard[y]?.[x];
      if (!target || target.state === "flagged") {
        return;
      }

      const elapsedSeconds = state.startedAt
        ? Math.max(state.elapsedSeconds, Math.floor((Date.now() - state.startedAt) / 1000))
        : state.elapsedSeconds;

      if (target.hasMine) {
        const revealed = revealAllMines(currentBoard);
        finishGame("lost", elapsedSeconds, revealed, state.actions + 1);
        return;
      }

      const updatedBoard = revealFlood(currentBoard, target);
      const hidden = countHiddenNonMineCells(updatedBoard);
      const actions = state.actions + 1;

      if (hidden === 0) {
        finishGame("won", elapsedSeconds, updatedBoard, actions);
      } else {
        dispatch({
          board: updatedBoard,
          status: "in-progress",
          elapsedSeconds,
          actions,
        });
      }
    },
    [ensurePrimedBoard, finishGame, state.actions, state.elapsedSeconds, state.startedAt, state.status],
  );

  const toggleFlag = useCallback(
    (x: number, y: number) => {
      if (state.status === "won" || state.status === "lost") {
        return;
      }
      const cell = state.board[y]?.[x];
      if (!cell || cell.state === "revealed") {
        return;
      }

      const board = applyToCell(state.board, x, y, (current) =>
        toggleCellMark(current, state.settings.questionMarksEnabled),
      );
      const flagsPlaced = countFlags(board);
      dispatch({ board, flagsPlaced, actions: state.actions + 1 });
    },
    [state.actions, state.board, state.settings.questionMarksEnabled, state.status],
  );

  const chordCell = useCallback(
    (x: number, y: number) => {
      const cell = state.board[y]?.[x];
      if (!cell || cell.state !== "revealed" || cell.adjacentMines <= 0) {
        return;
      }

      const flagged = countNeighborFlags(state.board, cell);
      if (flagged !== cell.adjacentMines) {
        return;
      }

      let board = state.board;
      for (const neighbor of getNeighbors(state.board, cell)) {
        if (neighbor.state === "hidden" || neighbor.state === "question") {
          board = revealFlood(board, neighbor);
        }
      }

      const hidden = countHiddenNonMineCells(board);
      const elapsedSeconds = state.startedAt
        ? Math.max(state.elapsedSeconds, Math.floor((Date.now() - state.startedAt) / 1000))
        : state.elapsedSeconds;

      if (hidden === 0) {
        finishGame("won", elapsedSeconds, board, state.actions + 1);
        return;
      }

      dispatch({ board, actions: state.actions + 1, elapsedSeconds });
    },
    [finishGame, state.actions, state.board, state.elapsedSeconds, state.startedAt],
  );

  const newGame = useCallback(
    (difficulty?: DifficultyKey, customConfig?: CustomDifficultyConfig) => {
      const nextDifficulty = difficulty ?? state.difficulty;
      const nextCustom = sanitizeCustomDifficulty(customConfig ?? state.customDifficulty);
      const nextConfig = deriveDifficultyConfig(nextDifficulty, nextCustom);
      const board = createEmptyBoard(nextConfig.width, nextConfig.height);

      dispatch({
        difficulty: nextDifficulty,
        customDifficulty: nextCustom,
        board,
        boardPrimed: false,
        status: "ready",
        elapsedSeconds: 0,
        flagsPlaced: 0,
        actions: 0,
        startedAt: null,
      });
    },
    [state.customDifficulty, state.difficulty],
  );

  const restart = useCallback(() => {
    newGame(state.difficulty, state.customDifficulty);
  }, [newGame, state.customDifficulty, state.difficulty]);

  const setSettings = useCallback(
    (settings: Partial<GameSettings>) => {
      dispatch({ settings: { ...state.settings, ...settings } });
    },
    [state.settings],
  );

  const resetStatistics = useCallback(() => {
    dispatch({ statistics: DEFAULT_STATISTICS() });
  }, []);

  const importStatistics = useCallback(
    (stats: Record<DifficultyKey, GameStatisticsEntry>) => {
      dispatch({ statistics: { ...state.statistics, ...stats } });
    },
    [state.statistics],
  );

  const recordFocusState = useCallback(
    (focused: boolean) => {
      lastFocusRef.current = focused;
      if (!focused && state.status === "in-progress" && state.startedAt) {
        const seconds = Math.floor((Date.now() - state.startedAt) / 1000);
        dispatch({ elapsedSeconds: seconds });
      }
    },
    [state.startedAt, state.status],
  );

  const value = useMemo(
    () => ({
      state,
      config,
      flagsRemaining,
      actions: {
        newGame,
        restart,
        revealCell,
        toggleFlag,
        chordCell,
        setSettings,
        resetStatistics,
        importStatistics,
        recordFocusState,
      },
    }),
    [
      chordCell,
      config,
      flagsRemaining,
      importStatistics,
      newGame,
      recordFocusState,
      restart,
      revealCell,
      resetStatistics,
      setSettings,
      state,
      toggleFlag,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
};
