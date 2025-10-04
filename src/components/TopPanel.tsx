import type { GameStatus } from "../lib/types";
import { CounterDisplay } from "./CounterDisplay";
import { FaceButton } from "./FaceButton";
import styles from "./TopPanel.module.css";

interface TopPanelProps {
  flagsRemaining: number;
  timerSeconds: number;
  status: GameStatus;
  onReset: () => void;
}

export const TopPanel = ({ flagsRemaining, timerSeconds, status, onReset }: TopPanelProps) => {
  return (
    <div className={styles.topPanel}>
      <CounterDisplay value={Math.max(Math.min(flagsRemaining, 999), -99)} />
      <FaceButton status={status} onClick={onReset} />
      <CounterDisplay value={Math.max(Math.min(timerSeconds, 999), 0)} />
    </div>
  );
};
