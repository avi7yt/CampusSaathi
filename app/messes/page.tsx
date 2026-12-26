import type { Metadata } from "next";
import Link from "next/link";
import { AddressSelect } from "@/components/address-select";
import { buttonClass } from "@/components/button";
import { Chip } from "@/components/chip";
import { MessCard } from "@/components/mess-card";
import { SearchForm } from "@/components/search-form";
import { TextLink } from "@/components/text-link";
import { siteConfig } from "@/lib/config";
import { getSavedSlugs } from "@/lib/data/account";
import { countMesses, getMesses } from "@/lib/data/messes";
import type { MessFilters } from "@/lib/data/types";
import { messesHref, priceSteps, readFilters } from "@/lib/filters";
import { getStudent, requireStudent } from "@/lib/student";

export const metadata: Metadata = {
  title: `Messes near ${siteConfig.college.shortName}`,
};

const sorts: { value: MessFilters["sort"]; label: string }[] = [
  { value: "nearest", label: "Nearest" },
  { value: "rating", label: "Highest rated" },
  { value: "price", label: "Lowest price" },
];

export default async function MessesPage({
  searchParams,
}: PageProps<"/messes">) {
  const filters = readFilters(await searchParams);
  const student = filters.saved
    ? await requireStudent(messesHref({}, filters))
    : await getStudent();
  const saved = student?.isAdult ? await getSavedSlugs() : [];
  const { sponsored, messes } = await getMesses(filters, saved);
  const all = [...sponsored, ...messes];

  /** The same list with one thing changed. */
  const change = (changes: Partial<MessFilters>) =>
    messesHref(changes, filters);
  const hasFilters = change({ sort: "nearest" }) !== "/messes";

  const chips = await Promise.all(
    [
      {
        label: "Pure veg",
        selected: filters.food === "veg",
        changes: { food: filters.food === "veg" ? null : "veg" } as const,
      },
      {
        label: "Non-veg",
        selected: filters.food === "nonveg",
        changes: { food: filters.food === "nonveg" ? null : "nonveg" } as const,
      },
      {
        label: "Tiffin delivery",
        selected: filters.tiffin,
        changes: { tiffin: !filters.tiffin },
      },
      {
        label: "Under 1 km",
        selected: filters.near,
        changes: { near: !filters.near },
      },
      {
        label: "Saved",
        selected: filters.saved,
        changes: { saved: !filters.saved },
      },
    ].map(async ({ label, selected, changes }) => ({
      label,
      selected,
      href: change(changes),
      // Without a login we do not know what they saved.
      count:
        label === "Saved" && !student?.isAdult
          ? undefined
          : await countMesses({ ...filters, ...changes }, saved),
    })),
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-16">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <h1 className="text-3xl leading-tight">
          Messes near {siteConfig.college.shortName}
        </h1>
        <div className="w-full md:max-w-md">
          <SearchForm filters={filters} />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <ul
          aria-label="Filters"
          className="rail -mx-4 gap-2 px-4 py-1 lg:mx-0 lg:px-0"
        >
          {chips.map(({ label, ...chip }) => (
            <li key={label} className="flex">
              <Chip {...chip} keepScroll>
                {label}
              </Chip>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 sm:gap-5">
          <AddressSelect
            label="Price"
            value={String(filters.maxPrice ?? "any")}
            options={[
              { value: "any", label: "Any price", href: change({ maxPrice: null }) },
              ...priceSteps.map((step) => ({
                value: String(step),
                label: `Up to ₹${step.toLocaleString("en-IN")}`,
                href: change({ maxPrice: step }),
              })),
            ]}
          />
          <AddressSelect
            label="Sort by"
            value={filters.sort}
            options={sorts.map((sort) => ({
              ...sort,
              href: change({ sort: sort.value }),
            }))}
          />
        </div>
      </div>

      <div className="mt-6 flex min-h-11 flex-wrap items-center gap-x-4 border-t border-line pt-4">
        <p role="status" className="text-soft">
          {all.length} {all.length === 1 ? "mess" : "messes"}
          {filters.query && ` for “${filters.query}”`}
        </p>
        {hasFilters && all.length > 0 && (
          <TextLink href="/messes">Clear filters</TextLink>
        )}
      </div>

      {all.length > 0 ? (
        <ul className="mt-4 grid gap-8 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3">
          {all.map((mess) => (
            <li key={mess.slug}>
              <MessCard mess={mess} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 flex flex-col items-start gap-3 rounded-3xl bg-haldi-soft p-8">
          <h2 className="text-2xl">
            {filters.saved && saved.length === 0
              ? "You have no saved messes yet"
              : "No mess matches this"}
          </h2>
          <p>
            {filters.saved && saved.length === 0
              ? "Open a mess you like and tap “Save this mess”. It will wait for you here."
              : "Try another dish, or remove the filters to see every mess."}
          </p>
          <Link href="/messes" className={`${buttonClass()} mt-2`}>
            Clear filters
          </Link>
        </div>
      )}
    </div>
  );
}
