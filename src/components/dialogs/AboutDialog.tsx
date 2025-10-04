import { Modal } from "../Modal";
import styles from "./AboutDialog.module.css";

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
}

export const AboutDialog = ({ open, onClose }: AboutDialogProps) => {
  if (!open) {
    return null;
  }

  return (
    <Modal
      title="About VibeSweeper"
      onClose={onClose}
      footer={
        <button type="button" className="winButton" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className={styles.content}>
        <p>VibeSweeper recreates the classic Windows 98 Minesweeper for modern browsers.</p>
        <p>Built with React, TypeScript, and Vite.</p>
        <p>Progressive web app ready for offline play.</p>
      </div>
    </Modal>
  );
};
