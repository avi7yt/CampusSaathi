import type { Review, Scores } from "@/lib/data/types";
import { formatMonth } from "@/lib/months";
import { RatingBox } from "./rating";
import { scoreLabels } from "./score-bars";

const average = (scores: Scores) =>
  (scores.taste + scores.hygiene + scores.quantity + scores.value) / 4;

/** Reviews and owner replies. We never show who wrote a review. */
export function ReviewList({ reviews }: { reviews: Review[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {reviews.map((review) => (
        <li key={review.id} className="flex flex-col gap-3 py-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <RatingBox rating={average(review.scores)} />
            <p>
              <span className="font-semibold">Verified customer</span>{" "}
              <span className="text-soft">
                ate here in {formatMonth(review.month)}
              </span>
            </p>
          </div>
          {review.body && (
            <p className="max-w-[65ch] wrap-break-word whitespace-pre-line">
              {review.body}
            </p>
          )}
          <ul className="flex flex-wrap gap-x-4 text-soft tabular-nums">
            {scoreLabels.map(({ key, label }) => (
              <li key={key}>
                {label} {review.scores[key]}
                <span className="sr-only"> out of 5</span>
              </li>
            ))}
          </ul>
          {review.ownerReply && (
            <div className="max-w-[65ch] rounded-xl bg-wash p-4">
              <p className="font-semibold">Reply from the owner</p>
              <p className="mt-1 wrap-break-word whitespace-pre-line">
                {review.ownerReply}
              </p>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
