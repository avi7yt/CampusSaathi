import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/button";
import { CopyLink } from "@/components/copy-link";
import { GoogleMark } from "@/components/google-mark";
import { SubmitButton } from "@/components/submit-button";
import { siteConfig } from "@/lib/config";
import { findInAppBrowser } from "@/lib/in-app-browser";
import { safePath } from "@/lib/safe-path";
import { getStudent } from "@/lib/student";
import { confirmAdult, deleteAccount, logIn } from "./actions";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

const messages = new Map([
  ["cancelled", "You closed Google before finishing. You can try again."],
  ["failed", "Google login did not work. Please try again."],
  ["logged-out", "You are logged out."],
  ["deleted", "Your account is deleted."],
]);

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = safePath(params.next);
  const student = await getStudent();

  if (student?.isAdult) redirect(next);

  if (student) {
    return (
      <LoginBox title="Are you 18 or older?">
        <p className="text-lg text-soft">
          You are logged in as {student.email}. An account is only for people
          who are 18 or older.
        </p>
        <form action={confirmAdult} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name="adult"
              value="yes"
              required
              className="size-6 shrink-0 cursor-pointer"
            />
            Yes, I am 18 or older
          </label>
          <SubmitButton pendingText="Saving">Continue</SubmitButton>
        </form>
        <form
          action={deleteAccount}
          className="flex flex-col gap-3 border-t border-line pt-6"
        >
          <p className="text-soft">
            Under 18? You can still look at every mess and rating without an
            account. We will delete the one you just made.
          </p>
          <SubmitButton variant="secondary" pendingText="Deleting">
            I am under 18
          </SubmitButton>
        </form>
      </LoginBox>
    );
  }

  const list = await headers();
  const inApp = findInAppBrowser(list.get("user-agent") ?? "");
  const address = `${list.get("host")}/login?next=${encodeURIComponent(next)}`;
  const message =
    typeof params.message === "string" ? messages.get(params.message) : null;

  return (
    <LoginBox title={`Log in to ${siteConfig.name}`}>
      {message && (
        <p role="status" className="rounded-xl bg-haldi-soft p-4">
          {message}
        </p>
      )}
      <p className="text-lg text-soft">
        You need an account to rate a mess, save it or contact it. Looking at
        ratings is always free and needs no login.
      </p>

      {inApp && (
        <div className="flex flex-col gap-4 rounded-2xl bg-haldi-soft p-5">
          <div>
            <h2 className="text-xl">Open this page in your browser</h2>
            <p className="mt-1">
              You are inside another app, and Google does not allow login here.{" "}
              {inApp === "android"
                ? "Open this page in Chrome."
                : "Copy the link and open it in Safari or Chrome."}
            </p>
          </div>
          {inApp === "android" && (
            <a
              href={`intent://${address}#Intent;scheme=https;package=com.android.chrome;end`}
              className={buttonClass()}
            >
              Open in Chrome
            </a>
          )}
          <CopyLink link={`https://${address}`} />
        </div>
      )}

      <form action={logIn} className="flex flex-col">
        <input type="hidden" name="next" value={next} />
        <SubmitButton variant="secondary" pendingText="Opening Google">
          <GoogleMark />
          Continue with Google
        </SubmitButton>
      </form>
      <p className="text-soft">
        Google shares your name, email address and photo with us. Other students
        never see them.
      </p>
    </LoginBox>
  );
}

function LoginBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-10 sm:py-16">
      <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
      {children}
    </div>
  );
}
