"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { deleteAllProofs } from "@/lib/data/proofs";
import { safePath } from "@/lib/safe-path";
import { getStudent } from "@/lib/student";
import { createStudentClient } from "@/lib/supabase/server";

/** Opens Google. Google then sends the student to /auth/callback. */
export async function logIn(form: FormData) {
  const next = encodeURIComponent(safePath(form.get("next")));
  const origin = (await headers()).get("origin");

  const supabase = await createStudentClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${next}`,
      // Lets students with two Google accounts choose one.
      queryParams: { prompt: "select_account" },
    },
  });

  redirect(error ? `/login?message=failed&next=${next}` : data.url);
}

export async function confirmAdult(form: FormData) {
  const next = safePath(form.get("next"));
  if (form.get("adult") !== "yes") {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  const supabase = await createStudentClient();
  const { error } = await supabase.rpc("confirm_adult");
  if (error) throw error;
  redirect(next);
}

export async function logOut() {
  const supabase = await createStudentClient();
  // Only this phone or laptop, not the student's other ones.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?message=logged-out");
}

/** Deletes the account of the person who is logged in, and nobody else's. */
export async function deleteAccount() {
  // The photos first. If something fails after that, the student can try again,
  // and no payment photo is left behind without an owner.
  const student = await getStudent();
  if (!student) redirect("/login");
  await deleteAllProofs(student.id);

  const supabase = await createStudentClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login?message=deleted");
}
