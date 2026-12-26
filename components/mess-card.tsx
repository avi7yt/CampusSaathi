import Link from "next/link";
import type { MessSummary } from "@/lib/data/types";
import { FoodMark } from "./food-mark";
import { MessPhoto } from "./mess-photo";
import { MonthlyChange } from "./monthly-change";
import { Rating } from "./rating";

/** The stretched "after" area makes the whole card tappable. */
const cardLink =
  "after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink";

const statusLabels = { full: "Full", closed: "Closed" };

/** One mess. A row on a phone, and a taller card with the photo on top on a laptop. */
export function MessCard({ mess }: { mess: MessSummary }) {
  return (
    <article className="group relative grid h-full grid-cols-[7rem_1fr] gap-x-4 gap-y-3 sm:grid-cols-1 sm:grid-rows-[auto_auto_1fr] sm:gap-y-0">
      <div className="relative">
        <MessPhoto
          mess={mess}
          sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 112px"
          className="rounded-2xl max-sm:h-full sm:aspect-[4/3] sm:rounded-b-none"
        />
        {mess.status !== "active" && (
          <p className="absolute top-2 left-2 rounded-lg bg-ink px-2 py-1 text-sm leading-4 font-medium text-white">
            {statusLabels[mess.status]}
          </p>
        )}
        {mess.isSponsored && mess.status === "active" && (
          <p className="absolute top-2 left-2 rounded-lg bg-surface px-2 py-1 text-sm leading-4 font-medium">
            Sponsored
          </p>
        )}
      </div>

      {/* Under the whole row on a phone, joined to the photo on a laptop. */}
      <MonthlyChange
        change={mess.monthlyChange}
        className="min-h-11 rounded-2xl px-4 py-1 max-sm:order-last max-sm:col-span-2 sm:rounded-t-none"
      />

      <div className="flex min-w-0 flex-col gap-2 sm:pt-4">
        <h3 className="text-lg leading-6 wrap-break-word underline-offset-4 group-hover:underline sm:text-xl">
          <Link href={`/messes/${mess.slug}`} className={cardLink}>
            {mess.name}
          </Link>
        </h3>

        <Rating rating={mess.rating} reviewCount={mess.reviewCount} />

        <p className="truncate text-soft max-sm:hidden">
          {mess.dishes.join(", ")}
        </p>

        {/* Pushed to the bottom, so prices line up across a row of cards. */}
        <div className="mt-auto flex flex-col gap-1 sm:border-t sm:border-line sm:pt-3">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
            {mess.priceConfirmed ? (
              <p className="tabular-nums">
                <span className="text-lg font-semibold">
                  ₹{mess.monthlyPrice.toLocaleString("en-IN")}
                </span>{" "}
                a month
              </p>
            ) : (
              <p className="text-lg font-medium">Price being checked</p>
            )}
            <p className="text-soft tabular-nums">{mess.distanceKm} km away</p>
          </div>
          <ul className="flex flex-wrap gap-x-4 text-soft">
            <li className="flex items-center gap-2">
              <FoodMark isVeg={mess.isVegOnly} />
              {mess.isVegOnly ? "Pure veg" : "Non-veg available"}
            </li>
            {mess.hasTiffin && <li>Tiffin delivery</li>}
          </ul>
        </div>
      </div>
    </article>
  );
}

/** A short row for the "better" and "worse" lists, where the change matters most. */
export function MessRow({
  mess,
  isLarge = false,
}: {
  mess: MessSummary;
  /** For a list of one, so it fills the same space as two rows. */
  isLarge?: boolean;
}) {
  return (
    <article className="group relative flex items-center gap-4 rounded-2xl bg-surface p-2">
      <div className="relative shrink-0">
        <MessPhoto
          mess={mess}
          sizes={isLarge ? "(min-width: 1024px) 216px, 96px" : "96px"}
          className={`size-24 rounded-lg ${isLarge ? "lg:size-54" : ""}`}
        />
        {mess.status === "full" && (
          <p className="absolute top-1 left-1 rounded-sm bg-ink px-2 py-1 text-sm leading-4 font-medium text-white">
            Full
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-lg leading-6 underline-offset-4 group-hover:underline">
          <Link href={`/messes/${mess.slug}`} className={cardLink}>
            {mess.name}
          </Link>
        </h3>
        <MonthlyChange
          change={mess.monthlyChange}
          isShort
          className="w-fit rounded-lg px-2 py-0.5"
        />
        <Rating rating={mess.rating} reviewCount={mess.reviewCount} />
      </div>
    </article>
  );
}
