"use server";

import { getMessChoices } from "@/lib/data/messes";
import { monthsAgo } from "@/lib/months";
import { checkReview, type ReviewErrors } from "@/lib/review-form";

/**
 * Checks a review on the server. Nothing is saved yet. Phase 7 adds login, the
 * photo and saving here.
 */
export async function sendReview(
  form: FormData,
): Promise<{ errors: ReviewErrors | null }> {
  // Anyone can call this from outside our form, so trust nothing about it.
  const messes = (await getMessChoices()).map(({ slug }) => slug);
  const { errors } = checkReview(
    form instanceof FormData ? form : new FormData(),
    { messes, months: [0, 1, 2].map((count) => monthsAgo(count)) },
  );
  return { errors };
}
