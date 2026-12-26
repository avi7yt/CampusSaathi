import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { loginCookies, supabaseKey, supabaseUrl } from "./keys";

/**
 * Reads and writes as the student who is logged in. The login is kept in
 * cookies, so make a new client for each request and never share one.
 */
export async function createStudentClient() {
  const store = await cookies();

  return createServerClient(supabaseUrl(), supabaseKey(), {
    cookieOptions: loginCookies,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (changes) => {
        try {
          for (const { name, value, options } of changes) {
            store.set(name, value, options);
          }
        } catch {
          // Pages cannot set cookies. proxy.ts already did it for them.
        }
      },
    },
  });
}
