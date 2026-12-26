import { thisWeek } from "../months";
import { createStudentClient } from "../supabase/server";
import { getMessesBySlug } from "./messes";
import type { Scores } from "./types";

export type MyReview = {
  id: string;
  messName: string;
  messSlug: string;
  /** Such as "2026-12". */
  month: string;
  scores: Scores;
  body: string | null;
  status: "pending" | "approved" | "rejected" | "removed";
  /** Why it was not accepted. */
  reason: string | null;
  /** A review that was not accepted can be corrected once. */
  canFix: boolean;
  /** Correcting it needs a new photo, because the old one was refused. */
  needsPhoto: boolean;
};

type ReviewRow = Scores & {
  id: string;
  mess_name: string;
  mess_slug: string;
  meal_month: string;
  body: string | null;
  status: MyReview["status"];
  reject_reason: string | null;
  can_fix: boolean;
  needs_photo: boolean;
};

/** The logged-in student's own reviews, newest first. */
export async function getMyReviews(): Promise<MyReview[]> {
  const supabase = await createStudentClient();
  const { data, error } = await supabase.rpc("get_my_reviews");
  if (error) throw error;

  return (data as ReviewRow[]).map((row) => ({
    id: row.id,
    messName: row.mess_name,
    messSlug: row.mess_slug,
    month: row.meal_month.slice(0, 7),
    scores: {
      taste: row.taste,
      hygiene: row.hygiene,
      quantity: row.quantity,
      value: row.value,
    },
    body: row.body,
    status: row.status,
    reason: row.reject_reason,
    canFix: row.can_fix,
    needsPhoto: row.needs_photo,
  }));
}

/** The links of the messes the logged-in student saved, newest first. */
export async function getSavedSlugs(): Promise<string[]> {
  const supabase = await createStudentClient();
  const { data, error } = await supabase
    .from("saved_messes")
    .select("messes (slug)")
    .order("created_at", { ascending: false });
  if (error) throw error;

  // A saved mess can be hidden later, and then there is nothing to show.
  const rows = data as unknown as { messes: { slug: string } | null }[];
  return rows.flatMap(({ messes }) => messes?.slug ?? []);
}

/** The same messes with everything a card shows. */
export async function getSavedMesses() {
  return getMessesBySlug(await getSavedSlugs());
}

/** What the review form must know about this student before they fill it in. */
export type ReviewHistory = {
  /** Messes they already rated this week. */
  ratedThisWeek: string[];
  /** Messes and months with a photo we can use again. */
  proofs: { mess: string; month: string }[];
};

export async function getReviewHistory(): Promise<ReviewHistory> {
  const supabase = await createStudentClient();
  const [rated, proofs] = await Promise.all([
    supabase
      .from("review_authors")
      .select("messes (slug)")
      .eq("week_start", thisWeek())
      .overrideTypes<{ messes: { slug: string } | null }[], { merge: false }>(),
    supabase
      .from("proofs")
      .select("meal_month, messes (slug)")
      .in("status", ["approved", "pending"])
      .overrideTypes<
        { meal_month: string; messes: { slug: string } | null }[],
        { merge: false }
      >(),
  ]);
  if (rated.error) throw rated.error;
  if (proofs.error) throw proofs.error;

  return {
    ratedThisWeek: rated.data.flatMap(({ messes }) => messes?.slug ?? []),
    proofs: proofs.data.flatMap(({ meal_month, messes }) =>
      messes ? { mess: messes.slug, month: meal_month.slice(0, 7) } : [],
    ),
  };
}
