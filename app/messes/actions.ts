"use server";

import { refresh, revalidatePath } from "next/cache";
import { contactLink, isChannel, type Channel } from "@/lib/contact";
import { fetchContact, saveMess, savePriceReport } from "@/lib/data/changes";
import { getMess } from "@/lib/data/messes";
import { checkPrice } from "@/lib/price";
import { getStudent, loginHref } from "@/lib/student";

// Anyone can call these from outside our site with any values, so each one
// checks what it gets. The database checks the rules again.

export type ContactAnswer =
  | { login: string }
  | { link: string; number: string }
  | { problem: "no_number" | "limit" };

/** Gives the WhatsApp or phone link, and saves the tap as an enquiry. */
export async function askContact(
  slug: string,
  channel: Channel,
): Promise<ContactAnswer> {
  if (typeof slug !== "string" || !isChannel(channel)) {
    throw new Error("Wrong request");
  }
  if (!(await getStudent())?.isAdult) {
    // The mess page opens the contact when they come back.
    return { login: loginHref(`/messes/${slug}?contact=${channel}`) };
  }

  const [mess, { answer, number }] = await Promise.all([
    getMess(slug),
    fetchContact(slug, channel),
  ]);
  if (!mess || !number || answer !== "ok") {
    return { problem: answer === "limit" ? "limit" : "no_number" };
  }
  return { link: contactLink(channel, number, mess.name), number };
}

/** Saves a mess or removes it from the saved ones. */
export async function setSaved(
  slug: string,
  isSaved: boolean,
): Promise<{ login?: string }> {
  if (typeof slug !== "string") throw new Error("Wrong request");
  if (!(await getStudent())?.isAdult) {
    return { login: loginHref(`/messes/${slug}`) };
  }

  await saveMess(slug, isSaved === true);
  refresh();
  return {};
}

export type PriceAnswer =
  | { login: string }
  | { error: string }
  | { result: "saved" | "same_price" };

export async function reportPrice(
  slug: string,
  typed: string,
): Promise<PriceAnswer> {
  if (typeof slug !== "string") throw new Error("Wrong request");
  if (!(await getStudent())?.isAdult) {
    return { login: loginHref(`/messes/${slug}`) };
  }
  const { price, error } = checkPrice(typed);
  if (error !== null) return { error };

  const result = await savePriceReport(slug, price);
  // The price may be hidden now, here and on the home page.
  revalidatePath("/");
  refresh();
  return { result };
}
