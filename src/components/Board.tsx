import { useEffect, useRef } from "react";
import type { BoardModel, CellModel, GameStatus } from "../lib/types";
import styles from "./Board.module.css";

interface BoardProps {
  board: BoardModel;
  status: GameStatus;
  focusedCell: { x: number; y: number } | null;
  onFocusCell: (coords: { x: number; y: number }) => void;
  onReveal: (x: number, y: number) => void;
  onFlag: (x: number, y: number) => void;
  onChord: (x: number, y: number) => void;
  compact: boolean;
}

const getCellContent = (cell: CellModel) => {
  if (cell.state === "flagged") {
    return "F";
  }
  if (cell.state === "question") {
    return "?";
  }
  if (cell.state !== "revealed") {
    return "";
  }
  if (cell.hasMine) {
    return "*";
  }
  return cell.adjacentMines === 0 ? "" : cell.adjacentMines.toString();
};

const getCellLabel = (cell: CellModel) => {
  if (cell.state === "hidden") {
    return "Hidden cell";
  }
  if (cell.state === "flagged") {
    return "Flagged cell";
  }
  if (cell.state === "question") {
    return "Uncertain cell";
  }
  if (cell.hasMine) {
    return "Mine";
  }
  return `${cell.adjacentMines} adjacent mines`;
};

export const Board = ({
  board,
  status,
  focusedCell,
  onFocusCell,
  onReveal,
  onFlag,
  onChord,
  compact,
}: BoardProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusedCell) {
      return;
    }
    const cellId = `cell-${focusedCell.x}-${focusedCell.y}`;
    const element = document.getElementById(cellId);
    if (element) {
      element.focus();
    }
  }, [focusedCell]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!focusedCell) {
      return;
    }
    const { x, y } = focusedCell;
    if (event.key === "ArrowUp") {
      event.preventDefault();
      onFocusCell({ x, y: Math.max(0, y - 1) });
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      onFocusCell({ x, y: Math.min(board.length - 1, y + 1) });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      onFocusCell({ x: Math.max(0, x - 1), y });
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      onFocusCell({ x: Math.min(board[0].length - 1, x + 1), y });
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onReveal(x, y);
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
      event.preventDefault();
      onFlag(x, y);
    }
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLButtonElement>,
    cell: CellModel,
  ) => {
    if (status === "won" || status === "lost") {
      return;
    }

    if (event.pointerType === "touch") {
      event.preventDefault();
      const target = event.currentTarget;
      let longPressTriggered = false;
      const timeout = window.setTimeout(() => {
        onFlag(cell.x, cell.y);
        longPressTriggered = true;
      }, 350);

      const clear = () => {
        window.clearTimeout(timeout);
      };

      const handlePointerUp = (upEvent: PointerEvent) => {
        clear();
        if (!longPressTriggered && upEvent.type === "pointerup" && cell.state !== "flagged") {
          onReveal(cell.x, cell.y);
        }
        target.removeEventListener("pointerup", handlePointerUp);
        target.removeEventListener("pointercancel", handlePointerUp);
      };

      target.addEventListener("pointerup", handlePointerUp, { once: true });
      target.addEventListener("pointercancel", handlePointerUp, { once: true });
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>, cell: CellModel) => {
    event.preventDefault();
    if (status === "won" || status === "lost" || cell.state === "flagged") {
      return;
    }

    if (event.detail === 2 && cell.state === "revealed" && cell.adjacentMines > 0) {
      onChord(cell.x, cell.y);
      return;
    }

    if (event.button === 0) {
      if (cell.state === "revealed" && cell.adjacentMines > 0) {
        onChord(cell.x, cell.y);
      } else {
        onReveal(cell.x, cell.y);
      }
    }
  };

  const handleRightClick = (event: React.MouseEvent<HTMLButtonElement>, cell: CellModel) => {
    event.preventDefault();
    onFlag(cell.x, cell.y);
  };

  return (
    <div
      ref={containerRef}
      className={styles.board}
      role="grid"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Minesweeper board"
      data-compact={compact ? "true" : "false"}
    >
      {board.map((row, rowIndex) => (
        <div key={`row-${rowIndex}`} className={styles.row} role="row">
          {row.map((cell) => {
            const isFocused = focusedCell?.x === cell.x && focusedCell?.y === cell.y;
            const label = getCellLabel(cell);
            const valueClass =
              cell.state === "revealed" && cell.adjacentMines > 0
                ? styles[`cellValue-${cell.adjacentMines}`]
                : "";
            return (
              <button
                key={cell.id}
                id={`cell-${cell.x}-${cell.y}`}
                type="button"
                role="gridcell"
                aria-label={label}
                aria-pressed={cell.state === "revealed"}
                className={`${styles.cell} ${styles[`cellState-${cell.state}`]} ${valueClass}`.trim()}
                tabIndex={isFocused ? 0 : -1}
                onFocus={() => onFocusCell({ x: cell.x, y: cell.y })}
                onPointerDown={(event) => handlePointerDown(event, cell)}
                onClick={(event) => handleClick(event, cell)}
                onContextMenu={(event) => handleRightClick(event, cell)}
              >
                <span className={styles.cellContent}>{getCellContent(cell)}</span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
};
