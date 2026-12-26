import { cache } from "react";
import { canBeSponsored } from "../ratings";
import { fetchMess, fetchMesses } from "./database";
import type { MessFilters, MessSummary } from "./types";

// Pages read messes only through this file.

/** All messes, read once for each page view. */
const loadMesses = cache(fetchMesses);

/** Full and closed messes always go to the end. */
const openFirst = (a: MessSummary, b: MessSummary) =>
  Number(a.status !== "active") - Number(b.status !== "active");

const sorters = {
  nearest: (a, b) => a.distanceKm - b.distanceKm,
  // Messes without a rating yet come after the rated ones.
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
  // Messes whose price is being checked come after the ones with a price.
  price: (a, b) =>
    Number(b.priceConfirmed) - Number(a.priceConfirmed) ||
    a.monthlyPrice - b.monthlyPrice,
} satisfies Record<
  MessFilters["sort"],
  (a: MessSummary, b: MessSummary) => number
>;

function matches(mess: MessSummary, filters: MessFilters, saved: string[]) {
  const query = filters.query.toLowerCase();
  const text = [mess.name, ...mess.dishes].join("\n").toLowerCase();

  return (
    text.includes(query) &&
    (filters.food === null || mess.isVegOnly === (filters.food === "veg")) &&
    (!filters.tiffin || mess.hasTiffin) &&
    (!filters.near || mess.distanceKm < 1) &&
    (!filters.saved || saved.includes(mess.slug)) &&
    (filters.maxPrice === null ||
      (mess.priceConfirmed && mess.monthlyPrice <= filters.maxPrice))
  );
}

/**
 * Messes that match the filters, in the order the student chose. "saved" is the
 * list of messes this student saved.
 */
export async function getMesses(
  filters: MessFilters,
  saved: string[] = [],
): Promise<{ sponsored: MessSummary[]; messes: MessSummary[] }> {
  const found = (await loadMesses())
    .filter((mess) => matches(mess, filters, saved))
    .sort((a, b) => openFirst(a, b) || sorters[filters.sort](a, b));

  // At most 2 Sponsored messes, only if they are open, have enough reviews and
  // are rated 3.5 or higher. They are taken out of the list below, so no mess
  // is shown twice, and the order of the others does not change.
  const sponsored = found
    .filter(
      (mess) =>
        mess.isSponsored &&
        mess.status === "active" &&
        canBeSponsored(mess.rating),
    )
    .slice(0, 2);

  return {
    sponsored,
    messes: found.filter((mess) => !sponsored.includes(mess)),
  };
}

/**
 * Everything about one mess, or null if the link is wrong. "cache" means the
 * page and its title share one lookup.
 */
export const getMess = cache(fetchMess);

/** Chosen messes, in the same order as the slugs. */
export async function getMessesBySlug(slugs: string[]) {
  const messes = await loadMesses();
  return slugs.flatMap((slug) => messes.find((m) => m.slug === slug) ?? []);
}

/** Every mess a student can choose in the review form, in A to Z order. */
export async function getMessChoices() {
  return (await loadMesses())
    .map(({ slug, name }) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** How many messes match, for the number on each filter. */
export async function countMesses(
  filters: MessFilters,
  saved: string[] = [],
): Promise<number> {
  return (await loadMesses()).filter((mess) => matches(mess, filters, saved))
    .length;
}

/** The messes whose food changed the most this month, biggest change first. */
export async function getMonthlyMovers() {
  const messes = await loadMesses();
  const movers = (direction: "up" | "down") =>
    messes
      .filter(
        (mess) =>
          mess.status !== "closed" && mess.monthlyChange?.direction === direction,
      )
      .sort(
        (a, b) =>
          (b.monthlyChange?.amount ?? 0) - (a.monthlyChange?.amount ?? 0),
      )
      .slice(0, 3);

  return { better: movers("up"), worse: movers("down") };
}
