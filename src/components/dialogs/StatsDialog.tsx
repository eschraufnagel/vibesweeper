import type { DifficultyKey, GameStatisticsEntry, StatisticsMap } from "../../lib/types";
import { Modal } from "../Modal";
import styles from "./StatsDialog.module.css";

interface StatsDialogProps {
  open: boolean;
  statistics: StatisticsMap;
  onClose: () => void;
  onReset: () => void;
}

const difficultyLabels: Record<DifficultyKey, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  expert: "Expert",
  custom: "Custom",
};

const renderEntry = (entry: GameStatisticsEntry) => {
  if (entry.bestTime == null) {
    return "--";
  }
  return `${entry.bestTime}s`;
};

export const StatsDialog = ({ open, statistics, onClose, onReset }: StatsDialogProps) => {
  if (!open) {
    return null;
  }

  return (
    <Modal
      title="Best Times"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="winButton" onClick={onReset}>
            Reset Scores
          </button>
          <button type="button" className="winButton" onClick={onClose}>
            Close
          </button>
        </>
      }
    >
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Difficulty</th>
            <th>Best Time</th>
            <th>Games</th>
            <th>Wins</th>
            <th>Win %</th>
            <th>Streak</th>
          </tr>
        </thead>
        <tbody>
          {(Object.keys(difficultyLabels) as DifficultyKey[]).map((key) => {
            const entry = statistics[key];
            const winPct = entry.gamesPlayed ? Math.round((entry.gamesWon / entry.gamesPlayed) * 100) : 0;
            return (
              <tr key={key}>
                <td>{difficultyLabels[key]}</td>
                <td>{renderEntry(entry)}</td>
                <td>{entry.gamesPlayed}</td>
                <td>{entry.gamesWon}</td>
                <td>{winPct}%</td>
                <td>
                  {entry.currentStreak}/{entry.longestStreak}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Modal>
  );
};
