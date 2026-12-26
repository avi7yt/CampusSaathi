// The shape of the data the pages use. Supabase will return the same shape in Phase 5.

export type MessStatus = "active" | "full" | "closed";

export type MonthlyChange = {
  direction: "up" | "down" | "steady";
  /** Size of the change, always a positive number. */
  amount: number;
};

export type MessSummary = {
  slug: string;
  name: string;
  area: string;
  distanceKm: number;
  isVegOnly: boolean;
  /** The best-known dishes first. Search looks in here too. */
  dishes: string[];
  /** Null until a photo exists. The page then shows a drawn thali. */
  photo: { src: string; alt: string } | null;
  hasTiffin: boolean;
  monthlyPrice: number;
  /** False means the page shows "Price being checked" and hides the price. */
  priceConfirmed: boolean;
  status: MessStatus;
  isSponsored: boolean;
  /** Null when fewer than 5 different students rated in the period. */
  rating: number | null;
  /** Approved reviews in this month and the two before it. */
  reviewCount: number;
  /** Null when either month has fewer than 5 different students. */
  monthlyChange: MonthlyChange | null;
};

export type MessFilters = {
  /** Looks in the mess name and its dishes. */
  query: string;
  food: "veg" | "nonveg" | null;
  tiffin: boolean;
  /** Under 1 km from the college. */
  near: boolean;
  maxPrice: number | null;
  sort: "nearest" | "rating" | "price";
};
