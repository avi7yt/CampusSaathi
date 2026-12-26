import Form from "next/form";
import type { MessFilters } from "@/lib/data/types";
import { Icon } from "./icons";

type SearchFormProps = {
  /** Filters already on, so a new search keeps them. */
  filters?: MessFilters;
};

/** Searches by mess name or dish. It works even before JavaScript loads. */
export function SearchForm({ filters }: SearchFormProps) {
  return (
    <Form
      action="/messes"
      role="search"
      className="flex w-full items-center gap-2 rounded-2xl border border-line bg-surface p-1 pl-4 focus-within:border-ink focus-within:ring-2 focus-within:ring-ink"
    >
      <Icon name="search" className="size-5 text-soft" />
      <label htmlFor="q" className="sr-only">
        Search by mess name or dish
      </label>
      <input
        // A new key fills the box again when the address changes.
        key={filters?.query}
        id="q"
        name="q"
        type="search"
        enterKeyHint="search"
        maxLength={60}
        defaultValue={filters?.query}
        placeholder="Mess name or dish"
        className="h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-soft"
      />
      {filters?.food && <input type="hidden" name="food" value={filters.food} />}
      {filters?.tiffin && <input type="hidden" name="tiffin" value="1" />}
      {filters?.near && <input type="hidden" name="near" value="1" />}
      {filters?.maxPrice && (
        <input type="hidden" name="max" value={filters.maxPrice} />
      )}
      {filters && filters.sort !== "nearest" && (
        <input type="hidden" name="sort" value={filters.sort} />
      )}
      <button
        type="submit"
        className="min-h-11 rounded-xl bg-ink px-5 font-medium text-white transition-[background-color,scale] hover:bg-ink/85 active:scale-[0.98]"
      >
        Search
      </button>
    </Form>
  );
}
