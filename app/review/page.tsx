import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewForm } from "@/components/review-form";
import { getMyReviews, getReviewHistory } from "@/lib/data/account";
import { getMessChoices } from "@/lib/data/messes";
import { formatMonth, monthsAgo } from "@/lib/months";
import { getStudent, requireStudent } from "@/lib/student";

export const metadata: Metadata = {
  title: "Rate your mess",
  description:
    "Rate the taste, hygiene, quantity and value of the mess you paid for.",
};

export default async function ReviewPage({
  searchParams,
}: PageProps<"/review">) {
  const { mess, fix } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      {typeof fix === "string" ? <FixForm id={fix} /> : <NewForm mess={mess} />}
    </div>
  );
}

async function NewForm({ mess }: { mess: string | string[] | undefined }) {
  const [messes, student] = await Promise.all([getMessChoices(), getStudent()]);

  return (
    <ReviewForm
      messes={messes}
      // A wrong mess in the link just leaves the choice empty.
      chosenMess={messes.find(({ slug }) => slug === mess)?.slug}
      months={[0, 1, 2].map((count) => {
        const month = monthsAgo(count);
        return { value: month, label: formatMonth(month) };
      })}
      history={student?.isAdult ? await getReviewHistory() : null}
    />
  );
}

/** The same form for a review that was not accepted. */
async function FixForm({ id }: { id: string }) {
  await requireStudent(`/review?fix=${encodeURIComponent(id)}`);
  const review = (await getMyReviews()).find((mine) => mine.id === id);
  if (!review?.canFix) notFound();

  const { messSlug, messName, month, needsPhoto } = review;
  return (
    <ReviewForm
      messes={[{ slug: messSlug, name: messName }]}
      chosenMess={messSlug}
      months={[{ value: month, label: formatMonth(month) }]}
      history={{
        ratedThisWeek: [],
        proofs: needsPhoto ? [] : [{ mess: messSlug, month }],
      }}
      fix={review}
    />
  );
}
