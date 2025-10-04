import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  createEmptyBoard,
  placeMines,
  revealFlood,
  countHiddenNonMineCells,
} from "./board";

const makeBoard = () => createEmptyBoard(5, 5);

describe("board helpers", () => {
  let randomSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    randomSpy = vi.spyOn(Math, "random").mockImplementation(() => 0.1);
  });

  afterEach(() => {
    randomSpy.mockRestore();
  });

  it("creates an empty board with given dimensions", () => {
    const board = createEmptyBoard(3, 2);
    expect(board).toHaveLength(2);
    expect(board[0]).toHaveLength(3);
    expect(board.flat().every((cell) => cell.state === "hidden")).toBe(true);
  });

  it("avoids placing mines in the safe zone", () => {
    const board = makeBoard();
    const safe = new Set<string>(["2:2", "1:2", "3:2", "2:1", "2:3"]);
    const seeded = placeMines(board, 5, safe);
    for (const key of safe) {
      const [x, y] = key.split(":").map(Number);
      expect(seeded[y][x].hasMine).toBe(false);
    }
  });

  it("reveals empty regions with flood fill", () => {
    const board = makeBoard();
    const seeded = placeMines(board, 3, new Set(["0:0"]));
    const revealed = revealFlood(seeded, seeded[0][0]);
    expect(countHiddenNonMineCells(revealed)).toBeLessThan(countHiddenNonMineCells(seeded));
  });
});
