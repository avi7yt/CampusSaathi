import { z } from "zod";

// The checks for the review form. The browser runs them for a quick answer, and
// the server runs them again, because a browser can be tricked.

export const maxReviewLength = 400;
export const maxProofBytes = 5 * 1024 * 1024;
export const proofTypes = ["image/jpeg", "image/png", "image/webp"];

export const alreadyRated =
  "You already rated this mess this week. You can rate it again from Monday";

export type ReviewField =
  | "mess"
  | "month"
  | "taste"
  | "hygiene"
  | "quantity"
  | "value"
  | "body"
  | "proof";

export type ReviewErrors = Partial<Record<ReviewField, string>>;

const score = (label: string) => {
  const message = `Rate ${label} from 1 to 5`;
  return z.string(message).regex(/^[1-5]$/, message).transform(Number);
};

/** Checks everything except the photo. */
export function checkReview(
  form: FormData,
  allowed: { messes: string[]; months: string[] },
) {
  const schema = z.object({
    mess: z.string("Choose a mess").refine(
      (slug) => allowed.messes.includes(slug),
      "Choose a mess",
    ),
    month: z.string("Choose the month you ate there").refine(
      (month) => allowed.months.includes(month),
      "Choose the month you ate there",
    ),
    taste: score("taste"),
    hygiene: score("hygiene"),
    quantity: score("quantity"),
    value: score("value for money"),
    body: z
      .string("Write your review as text")
      // Forms send a new line as two characters. The counter shows it as one.
      .transform((text) => text.replaceAll("\r\n", "\n").trim())
      .pipe(
        z
          .string()
          .max(maxReviewLength, `Use ${maxReviewLength} characters or fewer`),
      )
      .transform((text) => text || null),
  });

  const result = schema.safeParse(Object.fromEntries(form));
  if (result.success) return { review: result.data, errors: null };

  const errors: ReviewErrors = {};
  for (const { path, message } of result.error.issues) {
    // Keep only the first problem of each field.
    errors[path[0] as ReviewField] ??= message;
  }
  return { review: null, errors };
}

/** What is wrong with the photo, or undefined when it is fine. */
export function checkProof(file: { type: string; size: number } | null) {
  if (!file || file.size === 0) return "Add a photo that shows you paid";
  if (!proofTypes.includes(file.type)) {
    return "This file will not work. Choose a JPG, PNG or WebP photo";
  }
  if (file.size > maxProofBytes) {
    const size = (file.size / 1024 / 1024).toFixed(1);
    return `This photo is ${size} MB. Choose one of 5 MB or less, or take a screenshot of it`;
  }
}
