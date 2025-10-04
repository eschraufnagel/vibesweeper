import { useState } from "react";
import type { GameStatus } from "../lib/types";
import styles from "./FaceButton.module.css";

interface FaceButtonProps {
  status: GameStatus;
  onClick: () => void;
}

const getFace = (status: GameStatus, pressed: boolean) => {
  if (pressed) {
    return ":o";
  }
  switch (status) {
    case "won":
      return "B)";
    case "lost":
      return "x(";
    case "in-progress":
      return ":)";
    default:
      return ":)";
  }
};

export const FaceButton = ({ status, onClick }: FaceButtonProps) => {
  const [pressed, setPressed] = useState(false);

  return (
    <button
      type="button"
      className={`${styles.button} ${pressed ? styles.buttonPressed : ""}`}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      onClick={onClick}
      aria-label="Restart game"
    >
      <span className={styles.face}>{getFace(status, pressed)}</span>
    </button>
  );
};
