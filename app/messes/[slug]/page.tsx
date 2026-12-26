import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { buttonClass } from "@/components/button";
import { FoodMark } from "@/components/food-mark";
import { Icon } from "@/components/icons";
import {
  ContactAfterLogin,
  ContactButtons,
  PriceReport,
  SaveButton,
} from "@/components/mess-actions";
import { MessPhoto } from "@/components/mess-photo";
import { MonthlyChange } from "@/components/monthly-change";
import { Rating } from "@/components/rating";
import { RatingChart } from "@/components/rating-chart";
import { ReviewList } from "@/components/review-list";
import { ScoreBars } from "@/components/score-bars";
import { TextLink } from "@/components/text-link";
import { WeeklyMenu } from "@/components/weekly-menu";
import { siteConfig } from "@/lib/config";
import { isChannel } from "@/lib/contact";
import { getSavedSlugs } from "@/lib/data/account";
import { getMess } from "@/lib/data/messes";
import type { MessDetail } from "@/lib/data/types";
import { formatMonth } from "@/lib/months";
import { getStudent } from "@/lib/student";

type Props = PageProps<"/messes/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const mess = await getMess((await params).slug);
  if (!mess) return { title: "Page not found" };

  return {
    title: mess.name,
    description: `Rating, monthly change, price and weekly menu of ${mess.name}, ${mess.distanceKm} km from ${siteConfig.college.shortName}.`,
  };
}

export default async function MessPage({ params, searchParams }: Props) {
  const mess = await getMess((await params).slug);
  if (!mess) notFound();
  // Set when a student tapped WhatsApp or Call and had to log in first.
  const { contact } = await searchParams;

  const isClosed = mess.status === "closed";
  const lastReview = mess.reviews[0];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-2 pb-16">
      <TextLink href="/messes">
        <Icon name="back" size="small" />
        All messes
      </TextLink>

      <div className="mt-2 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[1fr_20rem] lg:grid-rows-[auto_1fr]">
        <header>
          <MessPhoto
            mess={mess}
            isMain
            sizes="(min-width: 1152px) 752px, (min-width: 1024px) 65vw, 100vw"
            className="aspect-[4/3] rounded-t-2xl sm:aspect-[2/1]"
          />
          <MonthlyChange
            change={mess.monthlyChange}
            className="min-h-11 rounded-b-2xl px-4 py-2"
          />

          <h1 className="mt-5 text-3xl leading-tight wrap-break-word sm:text-4xl">
            {mess.name}
          </h1>
          <div className="mt-3">
            <Rating rating={mess.rating} reviewCount={mess.reviewCount} />
          </div>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-soft">
            <li className="flex items-center gap-2">
              <FoodMark isVeg={mess.isVegOnly} />
              {mess.isVegOnly ? "Pure veg" : "Non-veg available"}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="pin" size="small" />
              {mess.distanceKm} km away, {mess.area}
            </li>
            <li>{mess.hasTiffin ? "Tiffin delivery" : "No tiffin delivery"}</li>
          </ul>

          {isClosed && (
            <Notice title="This mess is closed">
              You cannot join it now. Its old reviews stay here.
            </Notice>
          )}
          {mess.status === "full" && (
            <Notice title="This mess is full right now">
              You can still ask them when a place opens.
            </Notice>
          )}
        </header>

        <aside
          aria-label="Price and contact"
          className="lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="rounded-2xl border border-line p-5 lg:sticky lg:top-6">
            <Prices mess={mess} />
            {!isClosed && (
              <div className="mt-5 flex flex-col gap-2">
                <div className="max-lg:hidden">
                  <ContactButtons slug={mess.slug} messName={mess.name} />
                </div>
                {/* The page does not wait for this. */}
                <Suspense
                  fallback={<SaveButton slug={mess.slug} isSaved={null} />}
                >
                  <SavedState slug={mess.slug} />
                </Suspense>
              </div>
            )}
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-12">
          <Section title="Food rating by month">
            {mess.months.some(({ rating }) => rating !== null) ? (
              <RatingChart months={mess.months} />
            ) : (
              <p className="text-soft">
                The chart starts when 5 students rate in the same month.
              </p>
            )}
            {mess.monthlyChange === null && lastReview && (
              <p className="mt-4">
                Last review: {formatMonth(lastReview.month)}
              </p>
            )}
          </Section>

          <Section title="What students rate">
            {mess.scores ? (
              <ScoreBars scores={mess.scores} />
            ) : (
              <p className="text-soft">
                Separate scores appear after 5 students rate this mess.
              </p>
            )}
          </Section>

          {!isClosed && (
            <Section title="Weekly menu">
              {mess.menu.length > 0 ? (
                <WeeklyMenu menu={mess.menu} />
              ) : (
                <p className="text-soft">We do not have this menu yet.</p>
              )}
            </Section>
          )}

          <Section title="Reviews">
            {mess.reviews.length > 0 ? (
              <>
                {mess.reviews.length < mess.reviewCount && (
                  <p className="-mt-2 mb-4 text-soft">
                    The newest {mess.reviews.length} of {mess.reviewCount}
                  </p>
                )}
                <ReviewList reviews={mess.reviews} />
              </>
            ) : (
              <p className="text-soft">
                No reviews yet. If you ate here, you can be the first.
              </p>
            )}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link
                href={`/review?mess=${mess.slug}`}
                className={buttonClass("secondary")}
              >
                Rate this mess
              </Link>
              <TextLink href="/#ratings">How ratings stay honest</TextLink>
            </div>
          </Section>
        </div>
      </div>

      {/* Always near the thumb on a phone. The body leaves room for it. */}
      {!isClosed && (
        <div
          data-bottom-bar
          className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-surface p-3 lg:hidden"
        >
          <div className="mx-auto max-w-md">
            <ContactButtons slug={mess.slug} messName={mess.name} />
          </div>
        </div>
      )}
      {!isClosed && isChannel(contact) && (
        <ContactAfterLogin
          slug={mess.slug}
          messName={mess.name}
          channel={contact}
        />
      )}
    </div>
  );
}

/** The Save button, once we know if this student saved the mess. */
async function SavedState({ slug }: { slug: string }) {
  const student = await getStudent();
  const saved = student?.isAdult ? await getSavedSlugs() : [];
  return <SaveButton slug={slug} isSaved={saved.includes(slug)} />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 text-2xl leading-tight">{title}</h2>
      {children}
    </section>
  );
}

function Notice({ title, children }: { title: string; children: string }) {
  return (
    <div className="mt-5 rounded-2xl bg-haldi-soft p-4">
      <p className="font-semibold">{title}</p>
      <p>{children}</p>
    </div>
  );
}

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

function Prices({ mess }: { mess: MessDetail }) {
  if (mess.status === "closed") {
    return (
      <>
        <h2 className="text-xl">No longer open</h2>
        <p className="mt-1 text-soft">We removed its prices and menu.</p>
      </>
    );
  }

  const facts = [
    mess.priceConfirmed &&
      mess.weeklyPrice !== null && {
        label: "One week",
        value: rupees(mess.weeklyPrice),
      },
    mess.priceConfirmed &&
      mess.trialPrice !== null && {
        label: "One trial meal",
        value: rupees(mess.trialPrice),
      },
    { label: "Closed on", value: mess.closedDays ?? "Open every day" },
    {
      label: "Refund",
      value: mess.refundRule ?? "Not told to us yet. Ask before you pay.",
    },
  ].filter((fact) => fact !== false);

  return (
    <>
      <h2 className="text-2xl">
        {mess.priceConfirmed ? (
          <>
            {rupees(mess.monthlyPrice)}{" "}
            <span className="text-base font-normal">a month</span>
          </>
        ) : (
          "Price being checked"
        )}
      </h2>
      {!mess.priceConfirmed && (
        <p className="mt-1 text-soft">
          Students told us a different price, so we are asking the mess.
        </p>
      )}
      <dl className="mt-4 flex flex-col gap-3 border-t border-line pt-4">
        {facts.map(({ label, value }) => (
          <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-x-3">
            <dt className="text-soft">{label}</dt>
            <dd className="tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2">
        <PriceReport slug={mess.slug} isOpen={mess.priceConfirmed} />
      </div>
    </>
  );
}
