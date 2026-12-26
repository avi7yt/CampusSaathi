import type { MonthlyChange, MonthRating, Scores } from "./data/types";
import { monthBefore } from "./months";

// The rating rules from ROADMAP.md, as small functions with no database.
// In Phase 5 the database does this work, and must give the same answers.

export type RatedReview = {
  studentId: string;
  /** The month the student ate there, such as "2026-12". */
  month: string;
  scores: Scores;
  isApproved: boolean;
  isProofApproved: boolean;
};

/** With fewer students than this we show no rating. */
const minStudents = 5;

const average = (numbers: number[]) =>
  numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

// Computers store 4.1 - 3.9 as 0.19999999999999973. This cleans that up, so a
// change of exactly 0.2 counts as 0.2.
const clean = (number: number) => Number(number.toFixed(6));

const toOneDecimal = (number: number) => Math.round(clean(number * 10)) / 10;

/** The score of one review: the average of its four scores. */
export function reviewScore({ taste, hygiene, quantity, value }: Scores) {
  return average([taste, hygiene, quantity, value]);
}

/** Only approved reviews with approved proof, from the given months. */
function reviewsThatCount(reviews: RatedReview[], months: string[]) {
  return reviews.filter(
    (review) =>
      review.isApproved &&
      review.isProofApproved &&
      months.includes(review.month),
  );
}

/**
 * One student has one voice: first the average of each student's own reviews,
 * then the average of the students. Null when fewer than 5 students rated.
 */
function averageOfStudents(reviews: RatedReview[]) {
  const scoresByStudent = new Map<string, number[]>();
  for (const { studentId, scores } of reviews) {
    const own = scoresByStudent.get(studentId) ?? [];
    scoresByStudent.set(studentId, [...own, reviewScore(scores)]);
  }

  if (scoresByStudent.size < minStudents) return null;
  return average([...scoresByStudent.values()].map(average));
}

/** The main rating: this month and the two before it. */
export function getRating(reviews: RatedReview[], thisMonth: string) {
  const counted = reviewsThatCount(
    reviews,
    [0, 1, 2].map((count) => monthBefore(thisMonth, count)),
  );
  const rating = averageOfStudents(counted);

  return {
    rating: rating === null ? null : toOneDecimal(rating),
    reviewCount: counted.length,
  };
}

/** The last 4 months for the chart, oldest first. */
export function getMonthRatings(
  reviews: RatedReview[],
  thisMonth: string,
): MonthRating[] {
  return [3, 2, 1, 0].map((count) => {
    const month = monthBefore(thisMonth, count);
    const rating = averageOfStudents(reviewsThatCount(reviews, [month]));
    return { month, rating: rating === null ? null : toOneDecimal(rating) };
  });
}

/**
 * This month compared with last month. Null when either month has fewer than 5
 * students. It compares the exact averages, not the rounded ones on the page.
 */
export function getMonthlyChange(
  reviews: RatedReview[],
  thisMonth: string,
): MonthlyChange | null {
  const now = averageOfStudents(reviewsThatCount(reviews, [thisMonth]));
  const before = averageOfStudents(
    reviewsThatCount(reviews, [monthBefore(thisMonth, 1)]),
  );
  if (now === null || before === null) return null;

  const change = clean(now - before);
  return {
    direction: change >= 0.2 ? "up" : change <= -0.2 ? "down" : "steady",
    amount: toOneDecimal(Math.abs(change)),
  };
}

/** A mess with too few students has no rating, so it cannot be Sponsored. */
export function canBeSponsored(rating: number | null) {
  return rating !== null && rating >= 3.5;
}
