import { redirect } from "next/navigation";
import { cache } from "react";
import { createStudentClient } from "./supabase/server";

/**
 * Who is logged in, or null. getClaims checks that the login pass is real,
 * so nobody can write a fake one.
 */
export const getStudent = cache(async () => {
  const supabase = await createStudentClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  const { sub: id, email } = data.claims;
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("is_adult_confirmed")
    .eq("user_id", id)
    .maybeSingle();
  if (error) throw error;

  return {
    id,
    email: email ?? "",
    isAdult: profile?.is_adult_confirmed === true,
  };
});

/** The login page, which then opens this page. */
export const loginHref = (path: string) =>
  `/login?next=${encodeURIComponent(path)}`;

/** For pages that need an account. Sends other people to log in first. */
export async function requireStudent(path: string) {
  const student = await getStudent();
  if (!student?.isAdult) redirect(loginHref(path));
  return student;
}
