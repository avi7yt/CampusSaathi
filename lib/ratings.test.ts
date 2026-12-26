import { describe, expect, test } from "vitest";
import {
  canBeSponsored,
  getMonthlyChange,
  getMonthRatings,
  getRating,
  reviewScore,
  type RatedReview,
} from "./ratings";

const thisMonth = "2026-12";
const lastMonth = "2026-11";

/** A review that counts, with the same score in all four parts. */
function review(
  studentId: string,
  score: number,
  month = thisMonth,
  changes: Partial<RatedReview> = {},
): RatedReview {
  return {
    studentId,
    month,
    scores: { taste: score, hygiene: score, quantity: score, value: score },
    isApproved: true,
    isProofApproved: true,
    ...changes,
  };
}

/** One review each from different students, such as a1, a2, a3. */
const students = (scores: number[], month = thisMonth) =>
  scores.map((score, index) => review(`a${index + 1}`, score, month));

test("the score of a review is the average of its four scores", () => {
  expect(reviewScore({ taste: 5, hygiene: 4, quantity: 3, value: 2 })).toBe(3.5);
});

describe("main rating", () => {
  test("4 students are too few, so there is no rating", () => {
    expect(getRating(students([5, 5, 5, 5]), thisMonth)).toEqual({
      rating: null,
      reviewCount: 4,
    });
  });

  test("5 students are enough", () => {
    expect(getRating(students([5, 4, 4, 4, 3]), thisMonth)).toEqual({
      rating: 4,
      reviewCount: 5,
    });
  });

  test("many reviews from one student do not make 5 students", () => {
    const reviews = [
      ...students([5, 5, 5]),
      review("a1", 5),
      review("a1", 5),
      review("a1", 5),
    ];
    expect(getRating(reviews, thisMonth)).toEqual({
      rating: null,
      reviewCount: 6,
    });
  });

  test("one student rating many times still has one voice", () => {
    const angry = Array.from({ length: 20 }, () => review("angry", 1));
    const reviews = [...students([5, 5, 5, 5]), ...angry];
    // (5 + 5 + 5 + 5 + 1) / 5. Without the rule it would be 1.7.
    expect(getRating(reviews, thisMonth)).toEqual({
      rating: 4.2,
      reviewCount: 24,
    });
  });

  test("a student's own reviews are averaged first", () => {
    const reviews = [...students([4, 4, 4, 4]), review("b", 5), review("b", 1)];
    expect(getRating(reviews, thisMonth).rating).toBe(3.8);
  });

  test("uses this month and the two before it, and nothing else", () => {
    const reviews = [
      review("a", 4, "2026-12"),
      review("b", 4, "2026-11"),
      review("c", 4, "2026-10"),
      review("d", 4, "2026-10"),
      review("e", 4, "2026-10"),
      review("f", 1, "2026-09"),
      review("g", 1, "2027-01"),
    ];
    expect(getRating(reviews, thisMonth)).toEqual({ rating: 4, reviewCount: 5 });
  });

  test("in January it looks back into last year", () => {
    const reviews = students([3, 3, 3, 3, 3], "2026-11");
    expect(getRating(reviews, "2027-01").rating).toBe(3);
    expect(getRating(reviews, "2027-02").rating).toBeNull();
  });

  test("ignores reviews without approval or approved proof", () => {
    const reviews = [
      ...students([4, 4, 4, 4]),
      review("b", 1, thisMonth, { isApproved: false }),
      review("c", 1, thisMonth, { isProofApproved: false }),
    ];
    expect(getRating(reviews, thisMonth)).toEqual({
      rating: null,
      reviewCount: 4,
    });
  });

  test("no reviews at all", () => {
    expect(getRating([], thisMonth)).toEqual({ rating: null, reviewCount: 0 });
  });
});

describe("monthly change", () => {
  const change = (before: number[], now: number[]) =>
    getMonthlyChange(
      [...students(before, lastMonth), ...students(now)],
      thisMonth,
    );

  test("no last month, so no change", () => {
    expect(change([], [4, 4, 4, 4, 4])).toBeNull();
  });

  test("fewer than 5 students in either month, so no change", () => {
    expect(change([4, 4, 4, 4], [2, 2, 2, 2, 2])).toBeNull();
    expect(change([4, 4, 4, 4, 4], [2, 2, 2, 2])).toBeNull();
  });

  test("exactly 0.2 more is up", () => {
    expect(change([4, 4, 4, 4, 4], [4, 4, 4, 4, 5])).toEqual({
      direction: "up",
      amount: 0.2,
    });
  });

  test("exactly 0.2 less is down", () => {
    expect(change([4, 4, 4, 4, 5], [4, 4, 4, 4, 4])).toEqual({
      direction: "down",
      amount: 0.2,
    });
  });

  test("exactly 0.2 counts even where computer maths gives 0.1999", () => {
    const before = [4, 4, 4, 4, 4, 4, 4, 4, 4, 3]; // 3.9
    const now = [4, 4, 4, 4, 4, 4, 4, 4, 4, 5]; // 4.1
    expect(4.1 - 3.9).toBeLessThan(0.2);
    expect(change(before, now)?.direction).toBe("up");
    expect(change(now, before)?.direction).toBe("down");
  });

  test("less than 0.2 is steady", () => {
    // 4.0 to 4.17
    expect(change([4, 4, 4, 4, 4, 4], [4, 4, 4, 4, 4, 5])?.direction).toBe(
      "steady",
    );
    expect(change([4, 4, 4, 4, 4], [4, 4, 4, 4, 4])).toEqual({
      direction: "steady",
      amount: 0,
    });
  });

  test("one student rating many times has one voice here too", () => {
    const angry = Array.from({ length: 9 }, () => review("a5", 1));
    const reviews = [
      ...students([4, 4, 4, 4, 4], lastMonth),
      ...students([4, 4, 4, 4]),
      ...angry,
    ];
    expect(getMonthlyChange(reviews, thisMonth)).toEqual({
      direction: "down",
      amount: 0.6,
    });
  });
});

test("the chart has 4 months, and leaves out months with too few students", () => {
  const reviews = [
    ...students([3, 3, 3, 3, 4], "2026-10"),
    ...students([5, 5], lastMonth),
    ...students([4, 4, 4, 4, 4]),
  ];
  expect(getMonthRatings(reviews, thisMonth)).toEqual([
    { month: "2026-09", rating: null },
    { month: "2026-10", rating: 3.2 },
    { month: "2026-11", rating: null },
    { month: "2026-12", rating: 4 },
  ]);
});

test("a Sponsored mess needs a rating of 3.5 or higher", () => {
  expect(canBeSponsored(3.5)).toBe(true);
  expect(canBeSponsored(3.4)).toBe(false);
  expect(canBeSponsored(null)).toBe(false);
});
