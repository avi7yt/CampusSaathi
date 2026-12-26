import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safePath } from "@/lib/safe-path";
import { createStudentClient } from "@/lib/supabase/server";

/** Google sends the student here with a code that works once. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = encodeURIComponent(safePath(searchParams.get("next")));
  const code = searchParams.get("code");

  if (!code) {
    const isCancelled = searchParams.get("error") === "access_denied";
    redirect(
      `/login?message=${isCancelled ? "cancelled" : "failed"}&next=${next}`,
    );
  }

  const supabase = await createStudentClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  // The login page sends them on, after the 18+ tick if it is their first time.
  redirect(`/login?${error ? "message=failed&" : ""}next=${next}`);
}
