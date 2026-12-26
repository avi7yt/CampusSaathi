import { createPublicClient } from "../supabase/public";
import type {
  MessDetail,
  MessStatus,
  MessSummary,
  MonthlyChange,
  MonthRating,
  Scores,
} from "./types";

// Reads messes from Supabase and turns the rows into the shapes in types.ts.

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

/** How many reviews a mess page shows. */
const reviewLimit = 10;

type MessRow = {
  id: string;
  slug: string;
  name: string;
  area: string;
  distance_km: number;
  is_veg_only: boolean;
  has_tiffin: boolean;
  known_dishes: string[];
  photo_path: string | null;
  photo_alt: string | null;
  monthly_price: number;
  price_confirmed: boolean;
  status: MessStatus;
};

/** What the get_mess_ratings function gives back for one mess. */
type RatingRow = {
  mess_id: string;
  rating: number | null;
  review_count: number;
  change_direction: MonthlyChange["direction"] | null;
  change_amount: number | null;
  months: MonthRating[];
  is_sponsored: boolean;
} & { [part in keyof Scores]: number | null };

type DetailRow = MessRow & {
  weekly_price: number | null;
  trial_price: number | null;
  refund_rule: string | null;
  closed_days: string | null;
  menu_items: { weekday: number; meal: "lunch" | "dinner"; dishes: string }[];
  reviews: (Scores & {
    id: string;
    meal_month: string;
    body: string | null;
    owner_replies: { body: string } | null;
  })[];
};

const messColumns =
  "id, slug, name, area, distance_km, is_veg_only, has_tiffin, known_dishes, photo_path, photo_alt, monthly_price, price_confirmed, status";

const detailColumns = `${messColumns}, weekly_price, trial_price, refund_rule, closed_days,
  menu_items (weekday, meal, dishes),
  reviews (id, meal_month, taste, hygiene, quantity, value, body, owner_replies (body))`;

function toSummary(mess: MessRow, rating?: RatingRow): MessSummary {
  return {
    slug: mess.slug,
    name: mess.name,
    area: mess.area,
    distanceKm: mess.distance_km,
    isVegOnly: mess.is_veg_only,
    dishes: mess.known_dishes,
    photo: mess.photo_path
      ? { src: mess.photo_path, alt: mess.photo_alt ?? "" }
      : null,
    hasTiffin: mess.has_tiffin,
    monthlyPrice: mess.monthly_price,
    priceConfirmed: mess.price_confirmed,
    status: mess.status,
    isSponsored: rating?.is_sponsored ?? false,
    rating: rating?.rating ?? null,
    reviewCount: rating?.review_count ?? 0,
    monthlyChange: rating?.change_direction
      ? {
          direction: rating.change_direction,
          amount: rating.change_amount ?? 0,
        }
      : null,
  };
}

async function fetchRatings(supabase: ReturnType<typeof createPublicClient>) {
  const { data, error } = await supabase.rpc("get_mess_ratings");
  // The error page then offers "Try again".
  if (error) throw error;
  return data as RatingRow[];
}

/** Every mess that is not a draft. */
export async function fetchMesses(): Promise<MessSummary[]> {
  const supabase = createPublicClient();
  const [messes, ratings] = await Promise.all([
    supabase
      .from("messes")
      .select(messColumns)
      .order("name")
      .overrideTypes<MessRow[], { merge: false }>(),
    fetchRatings(supabase),
  ]);
  if (messes.error) throw messes.error;

  const ratingOf = new Map(ratings.map((row) => [row.mess_id, row]));
  return messes.data.map((mess) => toSummary(mess, ratingOf.get(mess.id)));
}

/** One mess with its menu and newest reviews, or null if the link is wrong. */
export async function fetchMess(slug: string): Promise<MessDetail | null> {
  const supabase = createPublicClient();
  const [mess, ratings] = await Promise.all([
    supabase
      .from("messes")
      .select(detailColumns)
      .eq("slug", slug)
      .order("published_at", { referencedTable: "reviews", ascending: false })
      .limit(reviewLimit, { referencedTable: "reviews" })
      .maybeSingle()
      .overrideTypes<DetailRow, { merge: false }>(),
    fetchRatings(supabase),
  ]);
  if (mess.error) throw mess.error;
  if (!mess.data) return null;

  const { data } = mess;
  const rating = ratings.find((row) => row.mess_id === data.id);
  const dishesOn = (weekday: number, meal: "lunch" | "dinner") =>
    data.menu_items.find(
      (item) => item.weekday === weekday && item.meal === meal,
    )?.dishes ?? null;

  return {
    ...toSummary(data, rating),
    weeklyPrice: data.weekly_price,
    trialPrice: data.trial_price,
    refundRule: data.refund_rule,
    closedDays: data.closed_days,
    scores:
      rating && rating.taste !== null
        ? {
            taste: rating.taste,
            hygiene: rating.hygiene ?? 0,
            quantity: rating.quantity ?? 0,
            value: rating.value ?? 0,
          }
        : null,
    months: rating?.months ?? [],
    menu:
      data.menu_items.length === 0
        ? []
        : days.map((day, index) => ({
            day,
            lunch: dishesOn(index + 1, "lunch"),
            dinner: dishesOn(index + 1, "dinner"),
          })),
    reviews: data.reviews.map((review) => ({
      id: review.id,
      month: review.meal_month.slice(0, 7),
      scores: {
        taste: review.taste,
        hygiene: review.hygiene,
        quantity: review.quantity,
        value: review.value,
      },
      body: review.body,
      ownerReply: review.owner_replies?.body ?? null,
    })),
  };
}
