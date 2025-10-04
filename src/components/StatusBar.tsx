import styles from "./StatusBar.module.css";

interface StatusBarProps {
  message: string;
}

export const StatusBar = ({ message }: StatusBarProps) => {
  return <div className={styles.statusBar} role="status">{message}</div>;
};
