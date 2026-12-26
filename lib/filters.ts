import type { MessFilters } from "./data/types";

// Turns the web address into filters and back, so a filtered list can be shared.

export const noFilters: MessFilters = {
  query: "",
  food: null,
  tiffin: false,
  near: false,
  saved: false,
  maxPrice: null,
  sort: "nearest",
};

export const priceSteps = [2500, 3000, 3500];

type SearchParams = Record<string, string | string[] | undefined>;

/** Reads the address. Anything unknown or wrong is ignored. */
export function readFilters(params: SearchParams): MessFilters {
  const get = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) ?? "";
  };
  const food = get("food");
  const sort = get("sort");
  const maxPrice = Number(get("max"));

  return {
    query: get("q").trim().slice(0, 60),
    food: food === "veg" || food === "nonveg" ? food : null,
    tiffin: get("tiffin") === "1",
    near: get("near") === "1",
    saved: get("saved") === "1",
    maxPrice: priceSteps.includes(maxPrice) ? maxPrice : null,
    sort: sort === "rating" || sort === "price" ? sort : "nearest",
  };
}

/** The address of the list page with these filters on. */
export function messesHref(changes: Partial<MessFilters>, from = noFilters) {
  const filters = { ...from, ...changes };
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.food) params.set("food", filters.food);
  if (filters.tiffin) params.set("tiffin", "1");
  if (filters.near) params.set("near", "1");
  if (filters.saved) params.set("saved", "1");
  if (filters.maxPrice) params.set("max", String(filters.maxPrice));
  if (filters.sort !== "nearest") params.set("sort", filters.sort);

  const search = params.toString();
  return search ? `/messes?${search}` : "/messes";
}
