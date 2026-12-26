"use server";

import { refresh, revalidatePath } from "next/cache";
import { getMyReviews } from "@/lib/data/account";
import { saveFix, saveReview } from "@/lib/data/changes";
import { getMessChoices } from "@/lib/data/messes";
import { createUpload, deleteProof, readFingerprint } from "@/lib/data/proofs";
import { monthsAgo } from "@/lib/months";
import {
  alreadyRated,
  checkProof,
  checkReview,
  type ReviewErrors,
} from "@/lib/review-form";
import { getStudent } from "@/lib/student";

// Anyone can call these from outside our form, so trust nothing they send.

/** Step 1, only with a photo: where the browser can put it. */
export async function startUpload(photo: {
  type: string;
  size: number;
}): Promise<
  { needsLogin: true } | { error: string } | { path: string; url: string }
> {
  const student = await getStudent();
  if (!student?.isAdult) return { needsLogin: true };

  const type = String(photo?.type);
  const error = checkProof({ type, size: Number(photo?.size) });
  if (error) return { error };

  return (
    (await createUpload(student.id, type)) ?? {
      error: "You added many photos today. Please try again tomorrow",
    }
  );
}

export type SendResult =
  | { needsLogin: true }
  | { errors: ReviewErrors }
  | { sent: "published" | "checking" };

/** Step 2: checks everything again and saves the review. */
export async function sendReview(form: FormData): Promise<SendResult> {
  if (!(form instanceof FormData)) throw new Error("Wrong request");
  const student = await getStudent();
  if (!student?.isAdult) return { needsLogin: true };

  // A review that was not accepted, sent again. Its mess and month stay.
  const fixId = form.get("fix");
  const old = fixId
    ? (await getMyReviews()).find(({ id, canFix }) => id === fixId && canFix)
    : null;
  if (old === undefined) {
    return { errors: { mess: "You can correct a review only once" } };
  }

  const { review, errors } = checkReview(
    form,
    old
      ? { messes: [old.messSlug], months: [old.month] }
      : {
          messes: (await getMessChoices()).map(({ slug }) => slug),
          months: [0, 1, 2].map((count) => monthsAgo(count)),
        },
  );
  if (errors) return { errors };

  const path = form.get("photoPath");
  let photo = null;
  if (typeof path === "string" && path) {
    const fingerprint = await readFingerprint(path);
    if (!fingerprint) {
      await deleteProof(path);
      return {
        errors: { proof: "We cannot open this photo. Choose another one" },
      };
    }
    photo = { path, fingerprint };
  }

  const result = old
    ? await saveFix(old.id, review, photo)
    : await saveReview(review, photo);

  if (result === "proof_needed") {
    return { errors: { proof: "Add a photo that shows you paid" } };
  }
  if (result === "already_rated" || result === "not_fixable") {
    if (photo) await deleteProof(photo.path);
    return { errors: { mess: alreadyRated } };
  }

  if (result === "published") revalidatePath("/");
  // The form then knows about this review, for "Rate another mess".
  else if (!old) refresh();
  return { sent: result };
}
