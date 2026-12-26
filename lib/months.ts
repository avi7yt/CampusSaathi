// Dates on this site always follow India time, wherever the server is.

const inIndia = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...options });

/** A month as "2026-12". 0 is this month, 1 is last month. */
export function monthsAgo(count: number, now = new Date()) {
  const parts = inIndia({ year: "numeric", month: "numeric" }).formatToParts(
    now,
  );
  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  return monthBefore(
    `${get("year")}-${String(get("month")).padStart(2, "0")}`,
    count,
  );
}

/** The month "count" months before this one. January goes back to December. */
export function monthBefore(month: string, count: number) {
  const [year, number] = month.split("-").map(Number);
  // The Date constructor handles January minus 1 for us.
  return new Date(Date.UTC(year, number - 1 - count, 1))
    .toISOString()
    .slice(0, 7);
}

/** "2026-12" becomes "December 2026", or "Dec" when short. */
export function formatMonth(month: string, style: "long" | "short" = "long") {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    month: style,
    year: style === "long" ? "numeric" : undefined,
  });
}

/** The day of the week in India right now, such as "Monday". */
export function todayInIndia(now = new Date()) {
  return inIndia({ weekday: "long" }).format(now);
}
