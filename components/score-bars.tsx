import type { Scores } from "@/lib/data/types";

export const scoreLabels: { key: keyof Scores; label: string }[] = [
  { key: "taste", label: "Taste" },
  { key: "hygiene", label: "Hygiene" },
  { key: "quantity", label: "Quantity" },
  { key: "value", label: "Value for money" },
];

/** The four separate scores, each with a bar and its number. */
export function ScoreBars({ scores }: { scores: Scores }) {
  return (
    <dl className="flex max-w-md flex-col gap-4">
      {scoreLabels.map(({ key, label }) => (
        <div key={key}>
          <div className="flex justify-between">
            <dt>{label}</dt>
            <dd className="font-semibold tabular-nums">
              {scores[key].toFixed(1)}
              <span className="sr-only"> out of 5</span>
            </dd>
          </div>
          <div
            aria-hidden="true"
            className="mt-1 h-2 overflow-hidden rounded-full bg-line"
          >
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${(scores[key] / 5) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </dl>
  );
}
