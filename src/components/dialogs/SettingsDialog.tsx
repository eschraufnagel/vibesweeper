import type { GameSettings } from "../../lib/types";
import { Modal } from "../Modal";
import styles from "./SettingsDialog.module.css";

interface SettingsDialogProps {
  open: boolean;
  settings: GameSettings;
  onUpdate: (settings: Partial<GameSettings>) => void;
  onClose: () => void;
}

export const SettingsDialog = ({ open, settings, onUpdate, onClose }: SettingsDialogProps) => {
  if (!open) {
    return null;
  }

  return (
    <Modal
      title="Settings"
      onClose={onClose}
      footer={
        <button type="button" className="winButton" onClick={onClose}>
          Done
        </button>
      }
    >
      <form className={styles.form} onSubmit={(event) => event.preventDefault()}>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.soundEnabled}
            onChange={(event) => onUpdate({ soundEnabled: event.target.checked })}
          />
          Enable sound effects
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.questionMarksEnabled}
            onChange={(event) => onUpdate({ questionMarksEnabled: event.target.checked })}
          />
          Allow question marks
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.compactMode}
            onChange={(event) => onUpdate({ compactMode: event.target.checked })}
          />
          Compact layout under 400px
        </label>
        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={settings.highContrast}
            onChange={(event) => onUpdate({ highContrast: event.target.checked })}
          />
          High contrast theme
        </label>
      </form>
    </Modal>
  );
};
