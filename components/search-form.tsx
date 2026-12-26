import Form from "next/form";
import type { MessFilters } from "@/lib/data/types";
import { Button } from "./button";
import { fieldClass } from "./field";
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
      className={`${fieldClass} flex w-full items-center gap-2 rounded-2xl p-1 pl-4 has-[input:focus]:border-ink has-[input:focus]:ring-2 has-[input:focus]:ring-ink`}
    >
      <Icon name="search" className="text-soft" />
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
        className="search-clear h-11 min-w-0 flex-1 appearance-none bg-transparent caret-ink outline-hidden placeholder:text-soft"
      />
      {filters?.food && <input type="hidden" name="food" value={filters.food} />}
      {filters?.tiffin && <input type="hidden" name="tiffin" value="1" />}
      {filters?.near && <input type="hidden" name="near" value="1" />}
      {filters?.saved && <input type="hidden" name="saved" value="1" />}
      {filters?.maxPrice && (
        <input type="hidden" name="max" value={filters.maxPrice} />
      )}
      {filters && filters.sort !== "nearest" && (
        <input type="hidden" name="sort" value={filters.sort} />
      )}
      <Button type="submit">Search</Button>
    </Form>
  );
}
