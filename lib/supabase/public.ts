import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./keys";

/**
 * Reads what every visitor may see, and knows nothing about who is logged in.
 * For logged-in students, use server.ts.
 */
export function createPublicClient() {
  return createClient(supabaseUrl(), supabaseKey(), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
