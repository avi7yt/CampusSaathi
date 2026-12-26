import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { loginCookies, supabaseKey, supabaseUrl } from "@/lib/supabase/keys";

/**
 * Runs before the pages that care who is logged in. A login pass lasts about an hour, and
 * this swaps an old one for a new one, so students stay logged in. It does not
 * decide who may see a page. Each page checks that itself.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookieOptions: loginCookies,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (changes, headers) => {
        // For the page we are about to open...
        for (const { name, value } of changes) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        // ...and for the browser to keep.
        for (const { name, value, options } of changes) {
          response.cookies.set(name, value, options);
        }
        for (const [name, value] of Object.entries(headers)) {
          response.headers.set(name, value);
        }
      },
    },
  });
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  matcher: ["/account/:path*", "/login", "/messes/:path*", "/review"],
};
