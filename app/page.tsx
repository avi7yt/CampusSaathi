import Image from "next/image";
import Link from "next/link";
import { buttonClass } from "@/components/button";
import { CategoryTabs } from "@/components/category-tabs";
import { Chip } from "@/components/chip";
import { Icon } from "@/components/icons";
import { MessCard, MessRow } from "@/components/mess-card";
import { SearchForm } from "@/components/search-form";
import { siteConfig } from "@/lib/config";
import { getMesses, getMonthlyMovers } from "@/lib/data/messes";
import type { MessSummary } from "@/lib/data/types";
import { messesHref, noFilters } from "@/lib/filters";

// This page is the same for everyone, so we keep a ready copy and make a new
// one at most every 5 minutes.
export const revalidate = 300;

const dishes = [
  { name: "Thali", photo: "thali" },
  { name: "Paratha", photo: "paratha" },
  { name: "Rajma chawal", photo: "rajma-chawal" },
  { name: "Chole bhature", photo: "chole-bhature" },
  { name: "Biryani", photo: "biryani" },
  { name: "Masala dosa", photo: "dosa" },
  { name: "Idli", photo: "idli" },
  { name: "Paneer", photo: "paneer" },
];

const rules = [
  {
    title: "Only students who paid",
    text: "Each review needs a payment screenshot, mess card or receipt. We check it before the rating counts.",
  },
  {
    title: "One student, one voice",
    text: "Rating the same mess many times does not count more than rating it once.",
  },
  {
    title: "No guessing",
    text: "Until 5 different students rate a mess, we show “New” and no rating.",
  },
  {
    title: "Money cannot move the list",
    text: "A mess that pays is always marked “Sponsored”. The order of the other messes stays the same.",
  },
];

const section = "mx-auto w-full max-w-6xl px-4";
const heading = "text-2xl leading-tight sm:text-3xl";

export default async function Home() {
  const [{ messes }, { better, worse }] = await Promise.all([
    getMesses(noFilters),
    getMonthlyMovers(),
  ]);
  const { college } = siteConfig;

  return (
    <>
      <CategoryTabs />

      <section className="overflow-clip bg-haldi">
        <div className="mx-auto grid max-w-6xl grid-cols-1 px-4 lg:min-h-[31rem] lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <div className="relative z-10 flex min-w-0 flex-col gap-5 pt-9 lg:justify-center lg:py-14">
            <h1 className="max-w-[13ch] text-[2.5rem] leading-[1.05] tracking-[-0.02em] sm:text-6xl sm:tracking-[-0.03em]">
              {siteConfig.headline}
            </h1>
            <p className="max-w-[44ch] text-lg">
              Ratings from students who really paid, near {college.shortName}.
              See if the food got better or worse this month.
            </p>
            <div className="max-w-xl">
              <SearchForm />
            </div>
            <ul className="rail -mx-4 gap-2 px-4 lg:flex-wrap">
              <li className="flex">
                <Chip href={messesHref({ food: "veg" })}>Pure veg</Chip>
              </li>
              <li className="flex">
                <Chip href={messesHref({ near: true })}>Under 1 km</Chip>
              </li>
              <li className="flex">
                <Chip href={messesHref({ tiffin: true })}>Tiffin delivery</Chip>
              </li>
              <li className="flex">
                <Chip href={messesHref({ maxPrice: 3000 })}>Up to ₹3,000</Chip>
              </li>
            </ul>
          </div>

          {/* The plate is bigger than its space and runs off the bottom edge. */}
          <div className="relative h-56 sm:h-80 lg:h-auto">
            <Image
              src="/photos/hero-thali.webp"
              alt="A steel thali with rice, roti, papad, curd and small bowls of dal and sabzi"
              width={1200}
              height={1082}
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 660px, (min-width: 640px) 560px, 105vw"
              className="animate-serve absolute top-8 left-1/2 -ml-[52vw] w-[104vw] max-w-none sm:-ml-[280px] sm:w-[560px] lg:top-10 lg:left-0 lg:ml-0 lg:w-[660px]"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="dishes" className={`${section} pt-12`}>
        <h2 id="dishes" className={heading}>
          What do you want to eat?
        </h2>
        <ul className="rail -mx-4 mt-6 gap-5 px-4 pb-2 lg:mx-0 lg:justify-between lg:gap-2 lg:px-0">
          {dishes.map(({ name, photo }) => (
            <li key={name} className="shrink-0">
              <Link
                href={messesHref({ query: name })}
                className="flex w-24 flex-col items-center gap-3 rounded-2xl text-center leading-tight font-medium underline-offset-4 hover:underline lg:w-28"
              >
                <Image
                  src={`/dishes/${photo}.webp`}
                  alt=""
                  width={240}
                  height={240}
                  sizes="112px"
                  className="size-24 rounded-full object-cover lg:size-28"
                />
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className={`${section} grid gap-4 pt-14 lg:grid-cols-2`}>
        <Movers
          title="Food got better this month"
          empty="No mess went up by 0.2 or more this month."
          messes={better}
          className="bg-up-bg"
        />
        <Movers
          title="Food got worse this month"
          empty="No mess went down by 0.2 or more this month."
          messes={worse}
          className="bg-down-bg"
        />
      </div>

      <section aria-labelledby="near" className={`${section} py-14`}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <h2 id="near" className={heading}>
            Nearest to {college.shortName}
          </h2>
          <Link href="/messes" className={`${buttonClass("secondary")} group`}>
            See all messes
            <Icon
              name="arrow"
              className="transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>
        <ul className="mt-6 grid gap-8 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {messes.slice(0, 3).map((mess) => (
            // Two columns on a tablet, so the third card would sit alone.
            <li key={mess.slug} className="sm:max-lg:nth-3:hidden">
              <MessCard mess={mess} />
            </li>
          ))}
        </ul>
      </section>

      <section id="ratings" aria-labelledby="rules" className="bg-haldi-soft">
        <div
          className={`${section} grid gap-8 py-14 lg:grid-cols-[1fr_1.6fr] lg:gap-16`}
        >
          <div>
            <h2 id="rules" className={heading}>
              How ratings stay honest
            </h2>
            <p className="mt-3 max-w-[40ch] text-lg text-soft">
              The main rating uses this month and the two before it, so old
              praise cannot hide bad food today.
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {rules.map(({ title, text }) => (
              <div key={title}>
                <dt className="text-lg font-semibold">{title}</dt>
                <dd className="mt-1 text-soft">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}

function Movers({
  title,
  empty,
  messes,
  className,
}: {
  title: string;
  empty: string;
  messes: MessSummary[];
  className: string;
}) {
  return (
    <section className={`min-w-0 rounded-3xl p-2 ${className}`}>
      <div className="p-3">
        <h2 className="text-xl leading-tight sm:text-2xl">{title}</h2>
        <p className="mt-1">Compared with last month</p>
      </div>
      {messes.length > 0 ? (
        <ul className="mt-1 grid gap-2">
          {messes.map((mess) => (
            <li key={mess.slug}>
              <MessRow mess={mess} isLarge={messes.length === 1} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-3 pb-3">{empty}</p>
      )}
    </section>
  );
}
