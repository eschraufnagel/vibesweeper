import { useState } from "react";
import type { CustomDifficultyConfig } from "../../lib/types";
import {
  MAX_CUSTOM_HEIGHT,
  MAX_CUSTOM_WIDTH,
  MAX_MINE_RATIO,
  MIN_CUSTOM_HEIGHT,
  MIN_CUSTOM_WIDTH,
  MIN_MINE_RATIO,
} from "../../state/constants";
import { Modal } from "../Modal";
import styles from "./CustomGameDialog.module.css";

interface CustomGameDialogProps {
  open: boolean;
  initialConfig: CustomDifficultyConfig;
  onClose: () => void;
  onSubmit: (config: CustomDifficultyConfig) => void;
}

export const CustomGameDialog = ({ open, initialConfig, onClose, onSubmit }: CustomGameDialogProps) => {
  const [width, setWidth] = useState(initialConfig.width);
  const [height, setHeight] = useState(initialConfig.height);
  const [mines, setMines] = useState(initialConfig.mines);

  if (!open) {
    return null;
  }

  const cellCount = width * height;
  const minMines = Math.max(1, Math.ceil(cellCount * MIN_MINE_RATIO));
  const maxMines = Math.min(cellCount - 1, Math.floor(cellCount * MAX_MINE_RATIO));

  const handleSubmit = () => {
    const safeWidth = Math.min(Math.max(width, MIN_CUSTOM_WIDTH), MAX_CUSTOM_WIDTH);
    const safeHeight = Math.min(Math.max(height, MIN_CUSTOM_HEIGHT), MAX_CUSTOM_HEIGHT);
    const safeCellCount = safeWidth * safeHeight;
    const safeMines = Math.min(
      Math.max(mines, Math.ceil(safeCellCount * MIN_MINE_RATIO)),
      Math.floor(safeCellCount * MAX_MINE_RATIO),
    );
    onSubmit({ width: safeWidth, height: safeHeight, mines: safeMines });
    onClose();
  };

  return (
    <Modal
      title="Custom Game"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="winButton" onClick={handleSubmit}>
            OK
          </button>
          <button type="button" className="winButton" onClick={onClose}>
            Cancel
          </button>
        </>
      }
    >
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <label className={styles.field}>
          Width ({MIN_CUSTOM_WIDTH}-{MAX_CUSTOM_WIDTH})
          <input
            type="number"
            min={MIN_CUSTOM_WIDTH}
            max={MAX_CUSTOM_WIDTH}
            value={width}
            onChange={(event) => setWidth(Number(event.target.value))}
          />
        </label>
        <label className={styles.field}>
          Height ({MIN_CUSTOM_HEIGHT}-{MAX_CUSTOM_HEIGHT})
          <input
            type="number"
            min={MIN_CUSTOM_HEIGHT}
            max={MAX_CUSTOM_HEIGHT}
            value={height}
            onChange={(event) => setHeight(Number(event.target.value))}
          />
        </label>
        <label className={styles.field}>
          Mines ({minMines}-{maxMines})
          <input
            type="number"
            min={minMines}
            max={maxMines}
            value={mines}
            onChange={(event) => setMines(Number(event.target.value))}
          />
        </label>
      </form>
    </Modal>
  );
};
