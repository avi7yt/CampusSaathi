import type { Metadata } from "next";
import { ReviewForm } from "@/components/review-form";
import { getMessChoices } from "@/lib/data/messes";
import { formatMonth, monthsAgo } from "@/lib/months";

export const metadata: Metadata = {
  title: "Rate your mess",
  description:
    "Rate the taste, hygiene, quantity and value of the mess you paid for.",
};

export default async function ReviewPage({
  searchParams,
}: PageProps<"/review">) {
  const { mess } = await searchParams;
  const messes = await getMessChoices();

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-8 sm:py-12">
      <ReviewForm
        messes={messes}
        // A wrong mess in the link just leaves the choice empty.
        chosenMess={messes.find(({ slug }) => slug === mess)?.slug}
        months={[0, 1, 2].map((count) => {
          const month = monthsAgo(count);
          return { value: month, label: formatMonth(month) };
        })}
      />
    </div>
  );
}
