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
};

type ReviewRow = Scores & {
  id: string;
  mess_name: string;
  mess_slug: string;
  meal_month: string;
  body: string | null;
  status: MyReview["status"];
  reject_reason: string | null;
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
  }));
}

/** The messes the logged-in student saved, newest first. */
export async function getSavedMesses() {
  const supabase = await createStudentClient();
  const { data, error } = await supabase
    .from("saved_messes")
    .select("messes (slug)")
    .order("created_at", { ascending: false });
  if (error) throw error;

  // A saved mess can be hidden later, and then there is nothing to show.
  const rows = data as unknown as { messes: { slug: string } | null }[];
  return getMessesBySlug(rows.flatMap(({ messes }) => messes?.slug ?? []));
}
