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
  /** Only messes the logged-in student saved. */
  saved: boolean;
  maxPrice: number | null;
  sort: "nearest" | "rating" | "price";
};

/** The four things a student rates from 1 to 5. */
export type Scores = {
  taste: number;
  hygiene: number;
  quantity: number;
  value: number;
};

export type MonthRating = {
  /** Year and month, such as "2026-12". */
  month: string;
  /** Null when fewer than 5 different students rated that month. */
  rating: number | null;
};

export type MenuDay = {
  day: string;
  /** Null when the mess is closed for that meal. */
  lunch: string | null;
  dinner: string | null;
};

export type Review = {
  id: string;
  /** The month the student ate there, such as "2026-12". */
  month: string;
  scores: Scores;
  body: string | null;
  ownerReply: string | null;
};

/** Everything the mess page shows. */
export type MessDetail = MessSummary & {
  weeklyPrice: number | null;
  trialPrice: number | null;
  refundRule: string | null;
  closedDays: string | null;
  /** Null when fewer than 5 different students rated in the period. */
  scores: Scores | null;
  /** The last 4 months, oldest first. The last one is this month. */
  months: MonthRating[];
  /** Monday first. Empty when we do not have the menu. */
  menu: MenuDay[];
  /** The newest reviews first. */
  reviews: Review[];
};
