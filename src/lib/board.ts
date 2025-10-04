import type { BoardModel, CellModel } from "./types";

const NEIGHBOR_OFFSETS = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1]
] as const;

export const createEmptyBoard = (width: number, height: number): BoardModel => {
  const board: BoardModel = [];
  for (let y = 0; y < height; y += 1) {
    const row: CellModel[] = [];
    for (let x = 0; x < width; x += 1) {
      row.push({
        id: `${x}-${y}`,
        x,
        y,
        hasMine: false,
        adjacentMines: 0,
        state: "hidden",
      });
    }
    board.push(row);
  }
  return board;
};

export const cloneBoard = (board: BoardModel): BoardModel =>
  board.map((row) => row.map((cell) => ({ ...cell })));

export const getNeighbors = (board: BoardModel, cell: CellModel): CellModel[] => {
  const { x, y } = cell;
  return NEIGHBOR_OFFSETS.reduce<CellModel[]>((acc, [dx, dy]) => {
    const nx = x + dx;
    const ny = y + dy;
    if (ny >= 0 && ny < board.length && nx >= 0 && nx < board[0].length) {
      acc.push(board[ny][nx]);
    }
    return acc;
  }, []);
};

export const placeMines = (
  board: BoardModel,
  mineCount: number,
  safeCells: Set<string>,
): BoardModel => {
  const height = board.length;
  const width = board[0].length;
  const totalCells = width * height;

  if (mineCount >= totalCells) {
    throw new Error("Mine count cannot exceed total cells");
  }

  const available: string[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const key = `${x}:${y}`;
      if (!safeCells.has(key)) {
        available.push(key);
      }
    }
  }

  if (available.length < mineCount) {
    safeCells.clear();
    available.length = 0;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const key = `${x}:${y}`;
        if (!safeCells.has(key)) {
          available.push(key);
        }
      }
    }
  }

  for (let i = available.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }

  const selected = new Set(available.slice(0, mineCount));
  const next = cloneBoard(board);

  selected.forEach((key) => {
    const [sx, sy] = key.split(":").map((value) => Number.parseInt(value, 10));
    next[sy][sx].hasMine = true;
  });

  return calculateAdjacency(next);
};

export const calculateAdjacency = (board: BoardModel): BoardModel => {
  const next = cloneBoard(board);
  for (const row of next) {
    for (const cell of row) {
      if (cell.hasMine) {
        cell.adjacentMines = -1;
        continue;
      }
      const neighbors = getNeighbors(next, cell);
      cell.adjacentMines = neighbors.reduce(
        (count, neighbor) => count + (neighbor.hasMine ? 1 : 0),
        0,
      );
    }
  }
  return next;
};

export const revealFlood = (board: BoardModel, start: CellModel): BoardModel => {
  const next = cloneBoard(board);
  const queue: CellModel[] = [next[start.y][start.x]];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current || current.state === "revealed" || current.state === "flagged") {
      continue;
    }

    current.state = "revealed";

    if (current.adjacentMines === 0 && !current.hasMine) {
      const neighbors = getNeighbors(next, current);
      for (const neighbor of neighbors) {
        if (neighbor.state === "hidden" || neighbor.state === "question") {
          queue.push(neighbor);
        }
      }
    }
  }

  return next;
};

export const revealAllMines = (board: BoardModel): BoardModel => {
  const next = cloneBoard(board);
  for (const row of next) {
    for (const cell of row) {
      if (cell.hasMine) {
        cell.state = "revealed";
      }
    }
  }
  return next;
};

export const countFlags = (board: BoardModel): number => {
  return board.flat().filter((cell) => cell.state === "flagged").length;
};

export const countHiddenNonMineCells = (board: BoardModel): number => {
  return board
    .flat()
    .filter((cell) => !cell.hasMine)
    .filter((cell) => cell.state !== "revealed").length;
};

export const countNeighborFlags = (board: BoardModel, cell: CellModel): number => {
  return getNeighbors(board, cell).filter((neighbor) => neighbor.state === "flagged").length;
};

export const applyToCell = (
  board: BoardModel,
  x: number,
  y: number,
  updater: (cell: CellModel) => CellModel,
): BoardModel => {
  const next = cloneBoard(board);
  next[y][x] = updater(next[y][x]);
  return next;
};

export const toggleCellMark = (cell: CellModel, questionMarksEnabled: boolean): CellModel => {
  if (cell.state === "hidden") {
    return { ...cell, state: "flagged" };
  }

  if (cell.state === "flagged") {
    return { ...cell, state: questionMarksEnabled ? "question" : "hidden" };
  }

  if (cell.state === "question") {
    return { ...cell, state: "hidden" };
  }

  return cell;
};
