import type { MonthlyChange as Change } from "@/lib/data/types";
import { Icon } from "./icons";

const styles = {
  up: { word: "Up", color: "bg-up-bg text-up" },
  down: { word: "Down", color: "bg-down-bg text-down" },
  steady: { word: "Steady", color: "bg-wash text-ink" },
};

type MonthlyChangeProps = {
  change: Change | null;
  /** Leaves out "vs last month" where a title already says it. */
  isShort?: boolean;
  className?: string;
};

/**
 * Compares this month with last month, in words as well as colour. This is
 * what makes the site different, so every mess shows it in a coloured band.
 */
export function MonthlyChange({
  change,
  isShort = false,
  className = "",
}: MonthlyChangeProps) {
  if (!change) {
    return (
      <p
        className={`flex items-center bg-wash text-sm leading-4 text-soft ${className}`}
      >
        Monthly change appears after 5 students rate in each month
      </p>
    );
  }

  const { word, color } = styles[change.direction];

  return (
    <p className={`flex items-center gap-2 tabular-nums ${color} ${className}`}>
      <Icon name={change.direction} className="size-4" />
      <span>
        <span className="font-semibold">
          {word}
          {change.direction !== "steady" && ` ${change.amount.toFixed(1)}`}
        </span>
        <span className={isShort ? "sr-only" : undefined}> vs last month</span>
      </span>
    </p>
  );
}
