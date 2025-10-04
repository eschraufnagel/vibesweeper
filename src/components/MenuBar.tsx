import { useState } from "react";
import type { DifficultyKey } from "../lib/types";
import styles from "./MenuBar.module.css";

type MenuAction =
  | { type: "new" }
  | { type: "difficulty"; difficulty: DifficultyKey }
  | { type: "custom" }
  | { type: "toggleSound" }
  | { type: "toggleMarks" }
  | { type: "showStats" }
  | { type: "showHelp" }
  | { type: "showAbout" }
  | { type: "exit" };

interface MenuBarProps {
  selectedDifficulty: DifficultyKey;
  soundEnabled: boolean;
  questionMarksEnabled: boolean;
  onAction: (action: MenuAction) => void;
}

const MENU_KEYS = ["game", "help"] as const;
type MenuKey = (typeof MENU_KEYS)[number];

const marker = (active: boolean) => (active ? "[x] " : "[ ] ");

export const MenuBar = ({
  selectedDifficulty,
  soundEnabled,
  questionMarksEnabled,
  onAction,
}: MenuBarProps) => {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);

  const handleMenuToggle = (menu: MenuKey) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const handleMenuBlur = () => {
    setOpenMenu(null);
  };

  const handleSelect = (action: MenuAction) => {
    onAction(action);
    setOpenMenu(null);
  };

  const difficultyLabel = (key: DifficultyKey, text: string) => `${marker(selectedDifficulty === key)}${text}`;

  return (
    <div className={styles.menuBar} role="menubar" aria-label="Minesweeper menu bar">
      <div className={styles.menuGroup} onMouseLeave={handleMenuBlur}>
        <button
          type="button"
          className={`${styles.menuTrigger} ${openMenu === "game" ? styles.menuTriggerActive : ""}`}
          onClick={() => handleMenuToggle("game")}
          aria-haspopup="true"
          aria-expanded={openMenu === "game"}
        >
          Game
        </button>
        {openMenu === "game" ? (
          <div className={styles.menuList} role="menu">
            <button type="button" className={styles.menuItem} role="menuitem" onClick={() => handleSelect({ type: "new" })}>
              New	F2
            </button>
            <div className={styles.menuSeparator} />
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemradio"
              aria-checked={selectedDifficulty === "beginner"}
              onClick={() => handleSelect({ type: "difficulty", difficulty: "beginner" })}
            >
              {difficultyLabel("beginner", "Beginner 9x9 10 mines")}
            </button>
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemradio"
              aria-checked={selectedDifficulty === "intermediate"}
              onClick={() => handleSelect({ type: "difficulty", difficulty: "intermediate" })}
            >
              {difficultyLabel("intermediate", "Intermediate 16x16 40 mines")}
            </button>
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemradio"
              aria-checked={selectedDifficulty === "expert"}
              onClick={() => handleSelect({ type: "difficulty", difficulty: "expert" })}
            >
              {difficultyLabel("expert", "Expert 30x16 99 mines")}
            </button>
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemradio"
              aria-checked={selectedDifficulty === "custom"}
              onClick={() => handleSelect({ type: "custom" })}
            >
              {difficultyLabel("custom", "Custom...")}
            </button>
            <div className={styles.menuSeparator} />
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemcheckbox"
              aria-checked={soundEnabled}
              onClick={() => handleSelect({ type: "toggleSound" })}
            >
              {marker(soundEnabled)}Sound
            </button>
            <button
              type="button"
              className={styles.menuItem}
              role="menuitemcheckbox"
              aria-checked={questionMarksEnabled}
              onClick={() => handleSelect({ type: "toggleMarks" })}
            >
              {marker(questionMarksEnabled)}Marks (?)
            </button>
            <button type="button" className={styles.menuItem} role="menuitem" onClick={() => handleSelect({ type: "showStats" })}>
              Best Times...
            </button>
            <div className={styles.menuSeparator} />
            <button type="button" className={styles.menuItem} role="menuitem" onClick={() => handleSelect({ type: "exit" })}>
              Exit
            </button>
          </div>
        ) : null}
      </div>
      <div className={styles.menuGroup} onMouseLeave={handleMenuBlur}>
        <button
          type="button"
          className={`${styles.menuTrigger} ${openMenu === "help" ? styles.menuTriggerActive : ""}`}
          onClick={() => handleMenuToggle("help")}
          aria-haspopup="true"
          aria-expanded={openMenu === "help"}
        >
          Help
        </button>
        {openMenu === "help" ? (
          <div className={styles.menuList} role="menu">
            <button type="button" className={styles.menuItem} role="menuitem" onClick={() => handleSelect({ type: "showHelp" })}>
              Contents
            </button>
            <button type="button" className={styles.menuItem} role="menuitem" onClick={() => handleSelect({ type: "showAbout" })}>
              About Minesweeper
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export type { MenuAction };
