import { Modal } from "../Modal";
import styles from "./HelpDialog.module.css";

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export const HelpDialog = ({ open, onClose }: HelpDialogProps) => {
  if (!open) {
    return null;
  }

  return (
    <Modal
      title="How to Play"
      onClose={onClose}
      footer={
        <button type="button" className="winButton" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className={styles.content}>
        <p>
          Reveal all safe squares without triggering a mine. Numbers show how many mines touch a
          revealed square.
        </p>
        <h3>Controls</h3>
        <ul>
          <li>Left click or tap: reveal a square.</li>
          <li>Right click or long press: place or remove a flag.</li>
          <li>Double click or chord: reveal surrounding squares when flags match the number.</li>
          <li>Keyboard arrows: move focus. Enter/Space: reveal. Ctrl+F: toggle flag. F2: new game.</li>
        </ul>
        <h3>Tips</h3>
        <ul>
          <li>Your first move is always safe.</li>
          <li>The mine counter shows how many mines remain unflagged.</li>
          <li>Use question marks if you are unsure about a square.</li>
        </ul>
      </div>
    </Modal>
  );
};
