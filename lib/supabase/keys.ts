// The two Supabase values from .env.local. Both are safe for the public to see.
// Next.js needs the full names written out like this.

export function supabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Add NEXT_PUBLIC_SUPABASE_URL to .env.local");
  return url;
}

export function supabaseKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!key) {
    throw new Error("Add NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to .env.local");
  }
  return key;
}

/** Scripts on the page cannot read the login, and it travels only over https. */
export const loginCookies = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};
