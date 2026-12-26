import { monthsAgo } from "../months";
import type { MenuDay, MessDetail, MessSummary, Review } from "./types";

// MADE-UP DATA. None of these messes or reviews exist. We delete this file
// before launch. Months count back from today, so the samples never look old.

type SampleReview = Omit<Review, "id" | "month"> & { monthsAgo: number };

type SampleDetail = Omit<
  MessDetail,
  keyof MessSummary | "months" | "menu" | "reviews"
> & {
  /** The last 4 months, oldest first. */
  ratings: (number | null)[];
  /** Lunch and dinner, Monday to Sunday. */
  menu: [string | null, string | null][];
  reviews: SampleReview[];
};

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const samples: Record<string, SampleDetail> = {
  "hungry-hathi-mess": {
    weeklyPrice: 900,
    trialPrice: 70,
    refundRule: "Unused days are returned if you tell them 3 days before.",
    closedDays: "Sunday dinner",
    scores: { taste: 3.2, hygiene: 3.1, quantity: 3.9, value: 3.4 },
    ratings: [4.0, 3.7, 3.6, 2.9],
    menu: [
      ["Dal, rice, aloo gobhi, roti", "Kadhi, rice, roti"],
      ["Rajma, rice, salad", "Mix veg, dal, roti"],
      ["Chole, rice, roti", "Egg curry or paneer, roti"],
      ["Dal makhani, rice, roti", "Lauki, dal, roti"],
      ["Veg pulao, raita", "Paneer, dal, roti"],
      ["Aloo puri, curd", "Chicken or veg biryani"],
      ["Special thali with sweet", null],
    ],
    reviews: [
      {
        monthsAgo: 0,
        scores: { taste: 2, hygiene: 3, quantity: 4, value: 2 },
        body: "Dal has become watery since the start of this month. The same sabzi came three days in a row. Quantity is still fine.",
        ownerReply:
          "Our main cook was on leave. A new cook has joined and the menu is back to normal.",
      },
      {
        monthsAgo: 0,
        scores: { taste: 3, hygiene: 2, quantity: 4, value: 3 },
        body: "Plates were not clean twice this week. Biryani on Saturday is still good.",
        ownerReply: null,
      },
      {
        monthsAgo: 1,
        scores: { taste: 4, hygiene: 3, quantity: 4, value: 4 },
        body: "Good food for the price. It gets crowded after 1:30 pm.",
        ownerReply: null,
      },
    ],
  },
  "udta-paratha-rasoi": {
    weeklyPrice: 800,
    trialPrice: 60,
    refundRule: "Money back for unused weeks, not for single days.",
    closedDays: "Sunday",
    scores: { taste: 4.5, hygiene: 4.2, quantity: 4.4, value: 4.1 },
    ratings: [3.9, 4.2, 4.1, 4.6],
    menu: [
      ["Aloo paratha, curd", "Dal, rice, roti"],
      ["Chole, rice, roti", "Gobhi paratha, chutney"],
      ["Paneer paratha, curd", "Mix veg, dal, roti"],
      ["Kadhi, rice, roti", "Aloo paratha, curd"],
      ["Chole bhature", "Dal, jeera rice, roti"],
      ["Mooli paratha, curd", "Paneer, roti, salad"],
      [null, null],
    ],
    reviews: [
      {
        monthsAgo: 0,
        scores: { taste: 5, hygiene: 5, quantity: 4, value: 4 },
        body: "Parathas now come hot and with less oil than before. Best breakfast near the college.",
        ownerReply: "Thank you! We changed the tawa and it made a difference.",
      },
      {
        monthsAgo: 0,
        scores: { taste: 5, hygiene: 4, quantity: 5, value: 4 },
        body: null,
        ownerReply: null,
      },
      {
        monthsAgo: 1,
        scores: { taste: 4, hygiene: 4, quantity: 4, value: 4 },
        body: "Closed on Sunday, so plan for that. Tiffin came on time every day.",
        ownerReply: null,
      },
    ],
  },
  "nayi-thali-house": {
    weeklyPrice: 750,
    trialPrice: 50,
    refundRule: null,
    closedDays: null,
    scores: null,
    ratings: [null, null, null, null],
    menu: [
      ["Dal, rice, aloo matar, roti", "Mix veg, dal, roti"],
      ["Rajma chawal, salad", "Bhindi, dal, roti"],
      ["Kadhi, rice, roti", "Paneer, roti"],
      ["Chole, rice, roti", "Aloo gobhi, dal, roti"],
      ["Dal, jeera rice, roti", "Sev tamatar, roti"],
      ["Veg pulao, raita", "Dal makhani, roti"],
      ["Special thali with kheer", "Khichdi, papad"],
    ],
    reviews: [
      {
        monthsAgo: 0,
        scores: { taste: 4, hygiene: 5, quantity: 3, value: 4 },
        body: "New place and very clean. They could give one more roti.",
        ownerReply: null,
      },
      {
        monthsAgo: 0,
        scores: { taste: 4, hygiene: 4, quantity: 4, value: 4 },
        body: null,
        ownerReply: null,
      },
      {
        monthsAgo: 1,
        scores: { taste: 3, hygiene: 4, quantity: 3, value: 4 },
        body: "Simple home food, a little low on salt.",
        ownerReply: null,
      },
    ],
  },
  "golden-ghee-kitchen": {
    weeklyPrice: 1050,
    trialPrice: 90,
    refundRule: "Unused days move to the next month. No cash refund.",
    closedDays: null,
    scores: { taste: 4.3, hygiene: 4.4, quantity: 3.9, value: 3.8 },
    ratings: [4.1, 4.2, 4.0, 4.1],
    menu: [
      ["Dal fry, rice, sabzi, 4 roti", "Paneer, dal, roti"],
      ["Rajma chawal, curd", "Aloo jeera, dal, roti"],
      ["Kadhi, rice, roti", "Malai kofta, roti"],
      ["Chole, rice, roti", "Mix veg, dal, roti"],
      ["Dal makhani, rice, roti", "Shahi paneer, roti"],
      ["Aloo paratha, curd", "Veg pulao, raita"],
      ["Special thali with sweet", "Khichdi, ghee, papad"],
    ],
    reviews: [
      {
        monthsAgo: 0,
        scores: { taste: 4, hygiene: 5, quantity: 4, value: 4 },
        body: "Costs more than others, but the kitchen is clean and the food is the same every month.",
        ownerReply: null,
      },
      {
        monthsAgo: 1,
        scores: { taste: 4, hygiene: 4, quantity: 4, value: 3 },
        body: "Tasty, but I wish they returned money for the days I went home.",
        ownerReply:
          "We move unused days to your next month. Please tell us before you travel.",
      },
    ],
  },
  "dosa-dost-tiffins": {
    weeklyPrice: 850,
    trialPrice: 60,
    refundRule: "Unused weeks are returned.",
    closedDays: "Tuesday",
    scores: { taste: 4.7, hygiene: 4.5, quantity: 4.3, value: 4.5 },
    ratings: [4.3, 4.5, 4.4, 4.6],
    menu: [
      ["Idli, sambar, chutney", "Masala dosa"],
      [null, null],
      ["Lemon rice, curd", "Uttapam, sambar"],
      ["Sambar rice, papad", "Masala dosa"],
      ["Curd rice, pickle", "Rava dosa, chutney"],
      ["Chicken or veg biryani", "Idli, vada, sambar"],
      ["South Indian thali", "Plain dosa, sambar"],
    ],
    reviews: [
      {
        monthsAgo: 0,
        scores: { taste: 5, hygiene: 5, quantity: 4, value: 5 },
        body: "Crisp dosa every time. I waited two weeks for a place here and it was worth it.",
        ownerReply: null,
      },
      {
        monthsAgo: 1,
        scores: { taste: 5, hygiene: 4, quantity: 4, value: 4 },
        body: "Good change from roti sabzi. Closed on Tuesday.",
        ownerReply: null,
      },
    ],
  },
  "sleepy-samosa-mess": {
    weeklyPrice: null,
    trialPrice: null,
    refundRule: null,
    closedDays: null,
    scores: { taste: 4.0, hygiene: 3.5, quantity: 4.0, value: 3.7 },
    ratings: [3.9, 3.8, null, null],
    menu: [],
    reviews: [
      {
        monthsAgo: 2,
        scores: { taste: 4, hygiene: 3, quantity: 4, value: 4 },
        body: "Samosa and chole were the best part. They stopped serving in the last week.",
        ownerReply: null,
      },
      {
        monthsAgo: 2,
        scores: { taste: 4, hygiene: 4, quantity: 4, value: 3 },
        body: null,
        ownerReply: null,
      },
    ],
  },
};

/** The extra facts for one sample mess, with real month names. */
export function getSampleDetail(slug: string) {
  const { ratings, menu, reviews, ...rest } = samples[slug];

  return {
    ...rest,
    months: ratings.map((rating, index) => ({
      month: monthsAgo(ratings.length - 1 - index),
      rating,
    })),
    menu: menu.map(
      ([lunch, dinner], index): MenuDay => ({
        day: days[index],
        lunch,
        dinner,
      }),
    ),
    reviews: reviews.map(
      ({ monthsAgo: count, ...review }, index): Review => ({
        ...review,
        id: `${slug}-${index + 1}`,
        month: monthsAgo(count),
      }),
    ),
  };
}
