import styles from "./CounterDisplay.module.css";

interface CounterDisplayProps {
  value: number;
  digits?: number;
}

const formatValue = (value: number, digits: number) => {
  const clamp = Math.min(Math.max(value, -(10 ** (digits - 1)) + 1), 10 ** digits - 1);
  if (clamp < 0) {
    const abs = Math.abs(clamp);
    return `-${abs.toString().padStart(digits - 1, "0")}`;
  }
  return clamp.toString().padStart(digits, "0");
};

export const CounterDisplay = ({ value, digits = 3 }: CounterDisplayProps) => {
  const formatted = formatValue(value, digits);
  return (
    <div className={styles.counter} aria-live="polite">
      {formatted.split("").map((char, index) => (
        <span key={`${char}-${index}`} className={styles.digit}>
          {char}
        </span>
      ))}
    </div>
  );
};
