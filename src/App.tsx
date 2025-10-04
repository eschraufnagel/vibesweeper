import { useEffect, useMemo, useState } from "react";
import { Board } from "./components/Board";
import { MenuBar, type MenuAction } from "./components/MenuBar";
import { StatusBar } from "./components/StatusBar";
import { TopPanel } from "./components/TopPanel";
import { AboutDialog } from "./components/dialogs/AboutDialog";
import { CustomGameDialog } from "./components/dialogs/CustomGameDialog";
import { HelpDialog } from "./components/dialogs/HelpDialog";
import { SettingsDialog } from "./components/dialogs/SettingsDialog";
import { StatsDialog } from "./components/dialogs/StatsDialog";
import { useSound } from "./hooks/useSound";
import { GameProvider, useGame } from "./state/GameProvider";
import "./styles/window.css";
import styles from "./App.module.css";

const FIRST_RUN_KEY = "vibesweeper:first-run";

const AppContent = () => {
  const { state, config, flagsRemaining, actions } = useGame();
  const [focusedCell, setFocusedCell] = useState<{ x: number; y: number } | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFirstRun, setShowFirstRun] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const { playSound } = useSound(state.settings.soundEnabled);

  useEffect(() => {
    if (!focusedCell) {
      setFocusedCell({ x: Math.floor(config.width / 2), y: Math.floor(config.height / 2) });
    }
  }, [config.height, config.width, focusedCell]);

  useEffect(() => {
    const handleVisibility = () => {
      actions.recordFocusState(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [actions]);

  useEffect(() => {
    if (state.settings.highContrast) {
      document.body.classList.add(styles.highContrastBody);
    } else {
      document.body.classList.remove(styles.highContrastBody);
    }
  }, [state.settings.highContrast]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const seen = window.localStorage.getItem(FIRST_RUN_KEY);
    if (!seen) {
      setShowFirstRun(true);
      window.localStorage.setItem(FIRST_RUN_KEY, "seen");
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const handleResize = () => {
      setIsNarrow(window.innerWidth < 400);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const statusMessage = useMemo(() => {
    switch (state.status) {
      case "won":
        return "Congratulations! You won.";
      case "lost":
        return "Boom! You hit a mine.";
      case "in-progress":
        return "Game in progress.";
      case "ready":
      default:
        return "Ready";
    }
  }, [state.status]);

  const handleMenuAction = (action: MenuAction) => {
    switch (action.type) {
      case "new":
        actions.newGame();
        break;
      case "difficulty":
        actions.newGame(action.difficulty);
        break;
      case "custom":
        setShowCustom(true);
        break;
      case "toggleSound":
        actions.setSettings({ soundEnabled: !state.settings.soundEnabled });
        break;
      case "toggleMarks":
        actions.setSettings({ questionMarksEnabled: !state.settings.questionMarksEnabled });
        break;
      case "showStats":
        setShowStats(true);
        break;
      case "showHelp":
        setShowHelp(true);
        break;
      case "showAbout":
        setShowAbout(true);
        break;
      case "exit":
        window.close();
        break;
      default:
        break;
    }
  };

  const handleReveal = (x: number, y: number) => {
    actions.revealCell(x, y);
    playSound("click");
  };

  const handleFlag = (x: number, y: number) => {
    actions.toggleFlag(x, y);
    playSound("flag");
  };

  const handleChord = (x: number, y: number) => {
    actions.chordCell(x, y);
    playSound("click");
  };

  useEffect(() => {
    if (state.status === "lost") {
      playSound("explosion");
    } else if (state.status === "won") {
      playSound("win");
    }
  }, [playSound, state.status]);

  const dismissFirstRun = () => setShowFirstRun(false);
  const compactLayout = state.settings.compactMode || isNarrow;

  return (
    <div className={styles.container} data-compact={compactLayout ? "true" : "false"}>
      <div className="window">
        <div className="window__titlebar">
          <span>VibeSweeper</span>
          <button type="button" className="winButton" onClick={() => setShowSettings(true)}>
            Settings
          </button>
        </div>
        <div className="window__content">
          <MenuBar
            selectedDifficulty={state.difficulty}
            soundEnabled={state.settings.soundEnabled}
            questionMarksEnabled={state.settings.questionMarksEnabled}
            onAction={handleMenuAction}
          />
          <TopPanel
            flagsRemaining={flagsRemaining}
            timerSeconds={state.elapsedSeconds}
            status={state.status}
            onReset={() => actions.restart()}
          />
          <Board
            board={state.board}
            status={state.status}
            focusedCell={focusedCell}
            onFocusCell={setFocusedCell}
            onReveal={handleReveal}
            onFlag={handleFlag}
            onChord={handleChord}
            compact={compactLayout}
          />
          <StatusBar message={statusMessage} />
          {showFirstRun ? (
            <div className={styles.banner}>
              <span>Tip: first tap is safe. Long press to place flags on touch devices.</span>
              <button type="button" className="winButton" onClick={dismissFirstRun}>
                Got it
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <CustomGameDialog
        open={showCustom}
        initialConfig={state.customDifficulty}
        onClose={() => setShowCustom(false)}
        onSubmit={(config) => {
          actions.newGame("custom", { ...config });
          setShowCustom(false);
        }}
      />
      <StatsDialog
        open={showStats}
        statistics={state.statistics}
        onClose={() => setShowStats(false)}
        onReset={() => {
          actions.resetStatistics();
          setShowStats(false);
        }}
      />
      <HelpDialog open={showHelp} onClose={() => setShowHelp(false)} />
      <AboutDialog open={showAbout} onClose={() => setShowAbout(false)} />
      <SettingsDialog
        open={showSettings}
        settings={state.settings}
        onUpdate={actions.setSettings}
        onClose={() => setShowSettings(false)}
      />
    </div>
  );
};

const App = () => (
  <GameProvider>
    <AppContent />
  </GameProvider>
);

export default App;
