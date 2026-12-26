import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { logOut, deleteAccount } from "@/app/login/actions";
import { buttonClass } from "@/components/button";
import { Dialog } from "@/components/dialog";
import { MessRow } from "@/components/mess-card";
import { RatingBox } from "@/components/rating";
import { SubmitButton } from "@/components/submit-button";
import { textLinkClass } from "@/components/text-link";
import {
  getMyReviews,
  getSavedMesses,
  type MyReview,
} from "@/lib/data/account";
import { formatMonth } from "@/lib/months";
import { reviewScore } from "@/lib/ratings";
import { requireStudent } from "@/lib/student";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

const statuses: Record<MyReview["status"], { label: string; text: string }> = {
  pending: {
    label: "Being checked",
    text: "Only you can see it until we approve it.",
  },
  approved: { label: "Published", text: "Everyone can see it, without your name." },
  rejected: { label: "Not accepted", text: "Nobody else can see it." },
  removed: { label: "Removed", text: "We removed it because it broke a rule." },
};

export default async function AccountPage() {
  const student = await requireStudent("/account");
  const [reviews, saved] = await Promise.all([
    getMyReviews(),
    getSavedMesses(),
  ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 py-8 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl leading-tight sm:text-4xl">Your account</h1>
          <p className="mt-1 wrap-anywhere text-soft">{student.email}</p>
        </div>
        <form action={logOut}>
          <SubmitButton variant="secondary" pendingText="Logging out">
            Log out
          </SubmitButton>
        </form>
      </header>

      <Section title="My reviews">
        {reviews.length > 0 ? (
          <ul className="divide-y divide-line border-y border-line">
            {reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </ul>
        ) : (
          <Empty
            text="You have not rated a mess yet. If you paid for one, your rating helps the next student."
            href="/review"
            action="Rate your mess"
          />
        )}
      </Section>

      <Section title="Saved messes">
        {saved.length > 0 ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {saved.map((mess) => (
              <li key={mess.slug}>
                <MessRow mess={mess} />
              </li>
            ))}
          </ul>
        ) : (
          <Empty
            text="You have no saved messes. Save the ones you like, and compare them here."
            href="/messes"
            action="See all messes"
          />
        )}
      </Section>

      <Section title="Delete my account">
        <p className="max-w-[60ch] text-soft">
          This removes your login, saved messes and payment photos.
        </p>
        <Dialog
          title="Delete your account?"
          trigger="Delete my account"
          triggerClassName={`${textLinkClass} cursor-pointer`}
        >
          <p>
            We will delete your login, saved messes, payment photos and any
            review that is not published. You cannot undo this.
          </p>
          <p className="mt-3">
            Your published reviews stay on the site and keep counting, but
            nothing will link them to you any more.
          </p>
          <form action={deleteAccount} className="mt-5 flex flex-col">
            <SubmitButton variant="secondary" pendingText="Deleting">
              Yes, delete my account
            </SubmitButton>
          </form>
        </Dialog>
      </Section>
    </div>
  );
}

function ReviewItem({ review }: { review: MyReview }) {
  const { label, text } = statuses[review.status];

  return (
    <li className="flex flex-col gap-2 py-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <RatingBox rating={reviewScore(review.scores)} />
        <Link href={`/messes/${review.messSlug}`} className={textLinkClass}>
          {review.messName}
        </Link>
        <span className="text-soft">{formatMonth(review.month)}</span>
      </div>
      {review.body && (
        <p className="wrap-break-word whitespace-pre-line">{review.body}</p>
      )}
      <p>
        <span className="rounded-lg bg-wash px-2 py-0.5 font-semibold">
          {label}
        </span>{" "}
        <span className="text-soft">{text}</span>
      </p>
      {review.reason && <p>Reason: {review.reason}</p>}
      {review.canFix && (
        <p className="flex flex-wrap items-center gap-x-4">
          <Link href={`/review?fix=${review.id}`} className={textLinkClass}>
            Correct this review
          </Link>
          <span className="text-soft">You can do this once.</span>
        </p>
      )}
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 text-2xl leading-tight">{title}</h2>
      {children}
    </section>
  );
}

function Empty({
  text,
  href,
  action,
}: {
  text: string;
  href: string;
  action: string;
}) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl bg-wash p-5">
      <p>{text}</p>
      <Link href={href} className={buttonClass("secondary")}>
        {action}
      </Link>
    </div>
  );
}
