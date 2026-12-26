import type { MonthRating } from "@/lib/data/types";
import { formatMonth } from "@/lib/months";

/**
 * The rating of the last 4 months as bars. This month is black and the others
 * are grey. Each bar has its number, so nobody has to guess its height, and a
 * month with too few students shows an empty box, never a made-up bar.
 */
export function RatingChart({ months }: { months: MonthRating[] }) {
  return (
    <ol className="flex max-w-md">
      {months.map(({ month, rating }, index) => {
        const isNow = index === months.length - 1;

        return (
          <li key={month} className="flex flex-1 flex-col text-center">
            <div
              aria-hidden="true"
              className="flex h-40 flex-col items-center justify-end border-b border-edge px-2"
            >
              {rating === null ? (
                <span className="mb-2 flex h-24 w-full items-center justify-center rounded-lg border border-dashed border-edge px-1 text-sm leading-4 text-soft">
                  Too few ratings
                </span>
              ) : (
                <>
                  <span className="pb-1 font-semibold tabular-nums">
                    {rating.toFixed(1)}
                  </span>
                  {/* 5 out of 5 fills the 128px above the line. */}
                  <span
                    className={`w-12 rounded-t-sm ${isNow ? "bg-ink" : "bg-edge"}`}
                    style={{ height: `${(rating / 5) * 128}px` }}
                  />
                </>
              )}
            </div>
            <span
              aria-hidden="true"
              className={`pt-2 leading-5 ${isNow ? "font-semibold" : "text-soft"}`}
            >
              {formatMonth(month, "short")}
              {isNow && <span className="block text-sm">so far</span>}
            </span>
            <span className="sr-only">
              {formatMonth(month)}
              {isNow && " so far"}:{" "}
              {rating === null
                ? "too few ratings"
                : `${rating.toFixed(1)} out of 5`}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
