import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/**
 * Reads what every visitor may see, and knows nothing about who is logged in.
 * Phase 6 adds another client for logged-in students.
 */
export function createPublicClient() {
  if (!url || !key) {
    throw new Error("Add the two Supabase values to .env.local");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
