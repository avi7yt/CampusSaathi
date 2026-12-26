import { Icon } from "./icons";

type RatingProps = { rating: number | null; reviewCount: number };

/** The rating in a coloured box, or "New" when fewer than 5 students rated. */
export function Rating({ rating, reviewCount }: RatingProps) {
  const reviews = `${reviewCount} ${reviewCount === 1 ? "review" : "reviews"}`;

  if (rating === null) {
    return (
      <p className="w-fit rounded-lg bg-haldi-soft px-2 py-0.5 font-semibold">
        New: {reviews}
      </p>
    );
  }

  const color = rating >= 4 ? "bg-good" : rating >= 3 ? "bg-okay" : "bg-down";

  return (
    <p className="flex items-center gap-2 tabular-nums">
      <span
        className={`flex items-center gap-1 rounded-lg px-2 py-0.5 font-semibold text-white ${color}`}
      >
        {rating.toFixed(1)}
        <span className="sr-only"> out of 5</span>
        <Icon name="star" size="small" isFilled />
      </span>
      <span className="text-soft">{reviews}</span>
    </p>
  );
}
