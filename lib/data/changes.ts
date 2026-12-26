import type { Channel } from "../contact";
import { createStudentClient } from "../supabase/server";
import type { Scores } from "./types";

// Everything a student can change. Each one calls a database function that
// checks the rules again and works only for the student who is logged in.

type Photo = { path: string; fingerprint: string } | null;
type ReviewContent = Scores & { body: string | null };

const content = (review: ReviewContent, photo: Photo) => ({
  p_taste: review.taste,
  p_hygiene: review.hygiene,
  p_quantity: review.quantity,
  p_value: review.value,
  p_body: review.body,
  p_file_path: photo?.path ?? null,
  p_file_hash: photo?.fingerprint ?? null,
});

async function call<Result>(name: string, values: Record<string, unknown>) {
  const supabase = await createStudentClient();
  const { data, error } = await supabase.rpc(name, values);
  if (error) throw error;
  return data as Result;
}

export function saveReview(
  review: ReviewContent & { mess: string; month: string },
  photo: Photo,
) {
  return call<"published" | "checking" | "already_rated" | "proof_needed">(
    "submit_review",
    {
      p_mess: review.mess,
      p_month: `${review.month}-01`,
      ...content(review, photo),
    },
  );
}

/** Sends a review that was not accepted one more time. */
export function saveFix(id: string, review: ReviewContent, photo: Photo) {
  return call<"checking" | "proof_needed" | "not_fixable">("fix_review", {
    p_review: id,
    ...content(review, photo),
  });
}

export function saveMess(slug: string, isSaved: boolean) {
  return call<void>("save_mess", { p_mess: slug, p_is_saved: isSaved });
}

/** Gives a contact number and notes it as an enquiry. */
export async function fetchContact(slug: string, channel: Channel) {
  const [row] = await call<
    { answer: "ok" | "no_number" | "limit"; number: string | null }[]
  >("get_contact", { p_mess: slug, p_channel: channel });
  return row;
}

export function savePriceReport(slug: string, price: number) {
  return call<"saved" | "same_price">("report_price", {
    p_mess: slug,
    p_price: price,
  });
}
