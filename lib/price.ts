import { z } from "zod";

const message = "Write the monthly price in rupees, from 100 to 20,000";

const schema = z
  .string(message)
  // People also type "₹3,000" or "3000 rs".
  .transform((text) => text.replace(/₹|,|\s|rs\.?/gi, ""))
  .pipe(z.string().regex(/^\d{1,6}$/, message))
  .transform(Number)
  .pipe(z.number().min(100, message).max(20000, message));

/** Reads the price a student typed. */
export function checkPrice(typed: unknown) {
  const { success, data } = schema.safeParse(typed);
  return success
    ? { price: data, error: null }
    : { price: null, error: message };
}
