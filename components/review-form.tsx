"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { sendReview, startUpload } from "@/app/review/actions";
import type { MyReview, ReviewHistory } from "@/lib/data/account";
import { clearDraft, readDraft, saveDraft } from "@/lib/review-draft";
import {
  alreadyRated,
  checkProof,
  checkReview,
  maxReviewLength,
  proofTypes,
  type ReviewErrors,
  type ReviewField,
} from "@/lib/review-form";
import { Button, buttonClass } from "./button";
import { Choice } from "./choice";
import { fieldClass } from "./field";
import { Icon } from "./icons";
import { scoreLabels } from "./score-bars";

type ReviewFormProps = {
  messes: { slug: string; name: string }[];
  chosenMess?: string;
  /** This month and the two before it. */
  months: { value: string; label: string }[];
  /** Null when nobody is logged in. */
  history: ReviewHistory | null;
  /** A review that was not accepted, to correct. Its mess and month stay. */
  fix?: MyReview;
};

export function ReviewForm({
  messes,
  chosenMess,
  months,
  history,
  fix,
}: ReviewFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const shouldFocus = useRef(false);
  // Locks at once. The grey button comes a moment later, and a fast second tap
  // could get in before it.
  const isLocked = useRef(false);
  // A photo that is already uploaded, so "Send" again does not repeat it.
  const uploaded = useRef<{ file: File; path: string } | null>(null);
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [textLength, setTextLength] = useState(fix?.body?.length ?? 0);
  const [hasFailed, setHasFailed] = useState(false);
  const [hasDraft, setHasDraft] = useState(false);
  const [mess, setMess] = useState(chosenMess ?? "");
  const [month, setMonth] = useState(fix?.month ?? "");
  const [sent, setSent] = useState<{
    mess: string;
    result: "published" | "checking";
  } | null>(null);
  const [isSending, startSending] = useTransition();

  const isLoggedIn = history !== null;
  const hasProof =
    history?.proofs.some(
      (proof) => proof.mess === mess && proof.month === month,
    ) ?? false;
  const asksPhoto = isLoggedIn && !hasProof;

  // Put back the answers from before the login.
  useEffect(() => {
    const form = formRef.current;
    const draft = fix ? null : readDraft();
    // Answers about one mess must not move to another one.
    if (!form || !draft || (chosenMess && draft.mess !== chosenMess)) return;

    for (const [name, value] of Object.entries(draft)) {
      const field = form.elements.namedItem(name);
      if (
        field instanceof RadioNodeList ||
        field instanceof HTMLSelectElement ||
        field instanceof HTMLTextAreaElement
      ) {
        field.value = value;
      }
    }
    const answers = new FormData(form);
    setMess(String(answers.get("mess") ?? ""));
    setMonth(String(answers.get("month") ?? ""));
    setTextLength(String(answers.get("body")).length);
    setHasDraft(true);
    // Only once, when the form opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After a failed check, go to the first field that needs a change.
  useEffect(() => {
    const isBad = (field: Element) =>
      field instanceof HTMLElement &&
      "name" in field &&
      errors[field.name as ReviewField] !== undefined;
    const first = [...(formRef.current?.elements ?? [])].find(isBad);
    if (first && shouldFocus.current) (first as HTMLElement).focus();
    shouldFocus.current = false;
  }, [errors]);

  function showErrors(next: ReviewErrors) {
    shouldFocus.current = true;
    setErrors(next);
  }

  /** The answers wait in this tab, and the form opens again after the login. */
  function goToLogin(form: FormData) {
    if (!fix) saveDraft(form);
    const page = fix ? `/review?fix=${fix.id}` : `/review?mess=${mess}`;
    router.push(`/login?next=${encodeURIComponent(page)}`);
  }

  function send(form: FormData) {
    const chosen = form.get("proof");
    const file = chosen instanceof File && chosen.size > 0 ? chosen : null;
    const found: ReviewErrors = {
      ...checkReview(form, {
        messes: messes.map(({ slug }) => slug),
        months: months.map(({ value }) => value),
      }).errors,
    };
    const proofError = asksPhoto ? checkProof(file) : undefined;
    if (proofError) found.proof = proofError;
    if (history?.ratedThisWeek.includes(mess)) found.mess = alreadyRated;
    if (Object.keys(found).length > 0) return showErrors(found);
    if (!isLoggedIn) return goToLogin(form);

    // The photo goes straight to our private storage, not with the answers.
    form.delete("proof");
    isLocked.current = true;
    setHasFailed(false);
    startSending(async () => {
      try {
        if (asksPhoto && file) {
          if (uploaded.current?.file !== file) {
            const upload = await startUpload({
              type: file.type,
              size: file.size,
            });
            if ("needsLogin" in upload) return goToLogin(form);
            if ("error" in upload) return showErrors({ proof: upload.error });

            const answer = await fetch(upload.url, {
              method: "PUT",
              headers: { "content-type": file.type },
              body: file,
            });
            if (!answer.ok) throw new Error("The photo was not uploaded");
            uploaded.current = { file, path: upload.path };
          }
          form.set("photoPath", uploaded.current.path);
        }

        const result = await sendReview(form);
        if ("needsLogin" in result) return goToLogin(form);
        if ("errors" in result) {
          uploaded.current = null;
          return showErrors(result.errors);
        }
        uploaded.current = null;
        clearDraft();
        setSent({ mess, result: result.sent });
      } catch {
        setHasFailed(true);
      } finally {
        isLocked.current = false;
      }
    });
  }

  if (sent) {
    return (
      <Sent
        slug={sent.mess}
        isPublished={sent.result === "published"}
        onAgain={
          fix
            ? undefined
            : () => {
                setTextLength(0);
                setMess(chosenMess ?? "");
                setMonth("");
                setHasDraft(false);
                setSent(null);
              }
        }
      />
    );
  }

  const errorId = (field: ReviewField) =>
    errors[field] ? `${field}-error` : undefined;

  return (
    <>
      <h1 lang="hi-Latn" className="text-3xl leading-tight sm:text-4xl">
        Aaj ka khana kaisa tha?
      </h1>
      <p className="mt-2 text-lg text-soft">
        Rate the mess you paid for. We never show your name.
      </p>

      {fix && (
        <div className="mt-6 rounded-2xl bg-haldi-soft p-4">
          <p className="font-semibold">Your review was not accepted</p>
          {fix.reason && <p>Reason: {fix.reason}</p>}
          <p>Change what is wrong and send it again. You can do this once.</p>
        </div>
      )}
      {hasDraft && (
        <p role="status" className="mt-6 rounded-2xl bg-haldi-soft p-4">
          Your answers are still here.
          {asksPhoto &&
            " Add the photo now, even if you chose it before. Browsers do not let us keep it."}
        </p>
      )}

      <form
        ref={formRef}
        method="post"
        // Our own messages are clearer than the browser's.
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (!isLocked.current) send(new FormData(event.currentTarget));
        }}
        onChange={(event) => {
          const { name } = event.target as unknown as { name: ReviewField };
          if (errors[name]) setErrors({ ...errors, [name]: undefined });
          if (!fix) saveDraft(new FormData(event.currentTarget));
        }}
        className="mt-8 flex flex-col gap-8"
      >
        {fix ? (
          <div>
            <p className="font-semibold">{fix.messName}</p>
            <p className="text-soft">{months[0].label}</p>
            <input type="hidden" name="fix" value={fix.id} />
            <input type="hidden" name="mess" value={fix.messSlug} />
            <input type="hidden" name="month" value={fix.month} />
            <FieldError field="mess" errors={errors} />
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="mess" className="font-semibold">
                Which mess?
              </label>
              <div className="relative mt-2">
                <select
                  id="mess"
                  name="mess"
                  required
                  defaultValue={chosenMess ?? ""}
                  onChange={(event) => setMess(event.target.value)}
                  aria-invalid={!!errors.mess}
                  aria-describedby={errorId("mess")}
                  className={`${fieldClass} min-h-12 w-full cursor-pointer appearance-none rounded-xl pr-10 pl-4`}
                >
                  <option value="" disabled>
                    Choose a mess
                  </option>
                  {messes.map(({ slug, name }) => (
                    <option key={slug} value={slug}>
                      {name}
                    </option>
                  ))}
                </select>
                <Icon
                  name="chevron"
                  size="small"
                  className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
                />
              </div>
              <FieldError field="mess" errors={errors} />
            </div>

            <fieldset>
              <legend className="font-semibold">When did you eat there?</legend>
              <div
                className="mt-2 grid gap-2 sm:grid-cols-3"
                onChange={(event) =>
                  setMonth((event.target as HTMLInputElement).value)
                }
              >
                {months.map(({ value, label }) => (
                  <Choice
                    key={value}
                    name="month"
                    value={value}
                    errorId={errorId("month")}
                  >
                    {label}
                  </Choice>
                ))}
              </div>
              <FieldError field="month" errors={errors} />
            </fieldset>
          </>
        )}

        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-xl">Your ratings</h2>
            <p className="text-soft">1 is very bad and 5 is very good.</p>
          </div>
          {scoreLabels.map(({ key, label }) => (
            <fieldset key={key}>
              <legend className="font-semibold">{label}</legend>
              <div className="mt-2 grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <Choice
                    key={score}
                    name={key}
                    value={String(score)}
                    errorId={errorId(key)}
                    defaultChecked={fix?.scores[key] === score}
                    className="tabular-nums"
                  >
                    {score}
                    <span className="sr-only"> out of 5</span>
                  </Choice>
                ))}
              </div>
              <FieldError field={key} errors={errors} />
            </fieldset>
          ))}
        </div>

        <div>
          <label htmlFor="body" className="font-semibold">
            Tell other students more{" "}
            <span className="font-normal text-soft">(optional)</span>
          </label>
          <textarea
            id="body"
            name="body"
            rows={4}
            maxLength={maxReviewLength}
            defaultValue={fix?.body ?? undefined}
            onChange={(event) => setTextLength(event.target.value.length)}
            aria-invalid={!!errors.body}
            aria-describedby={`body-help ${errorId("body") ?? ""}`}
            className={`${fieldClass} mt-2 block w-full rounded-xl px-4 py-3`}
          />
          <p
            id="body-help"
            className="mt-1 flex flex-wrap justify-between gap-x-4 text-soft"
          >
            <span>Do not write names or phone numbers.</span>
            <span className="tabular-nums">
              {textLength} of {maxReviewLength}
            </span>
          </p>
          <FieldError field="body" errors={errors} />
        </div>

        {asksPhoto ? (
          <div>
            <label htmlFor="proof" className="font-semibold">
              Photo that shows you paid
            </label>
            <p id="proof-help" className="text-soft">
              A payment screenshot, mess card or receipt. JPG, PNG or WebP, up to
              5 MB.
            </p>
            <p id="proof-warning" className="mt-3 rounded-xl bg-haldi-soft p-4">
              <strong className="font-semibold">
                Hide your bank details first.
              </strong>{" "}
              Cover the account number, UPI ID and phone number. Leave the mess
              name, amount and date.
            </p>
            <input
              id="proof"
              name="proof"
              type="file"
              required
              accept={proofTypes.join(",")}
              aria-invalid={!!errors.proof}
              aria-describedby={`proof-help proof-warning ${errorId("proof") ?? ""}`}
              onChange={(event) => {
                // Say what is wrong now, not after the whole form is filled.
                event.stopPropagation();
                const photo = event.target.files?.[0];
                setErrors({
                  ...errors,
                  proof: photo ? checkProof(photo) : undefined,
                });
              }}
              className={`${fieldClass} mt-3 block w-full cursor-pointer rounded-xl p-1.5 text-soft file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border-0 file:bg-ink file:px-4 file:font-medium file:text-white`}
            />
            <FieldError field="proof" errors={errors} />
          </div>
        ) : (
          <div>
            <p className="font-semibold">Photo that shows you paid</p>
            <p className="text-soft">
              {hasProof
                ? "You already sent one for this mess and month, so you do not need a new one."
                : "You add it after you log in. A payment screenshot, mess card or receipt is enough."}
            </p>
          </div>
        )}

        <div>
          {hasFailed && (
            <p role="alert" className="mb-3 rounded-xl bg-down-bg p-4 text-down">
              Your review was not sent. Check your internet and tap Send again.
              Your answers are still here.
            </p>
          )}
          <Button
            type="submit"
            disabled={isSending}
            className="w-full sm:w-auto"
          >
            {isSending && (
              <Icon name="loading" className="motion-safe:animate-spin" />
            )}
            {isSending
              ? "Sending"
              : isLoggedIn
                ? "Send review"
                : "Log in to send"}
          </Button>
        </div>
      </form>
    </>
  );
}

function FieldError({
  field,
  errors,
}: {
  field: ReviewField;
  errors: ReviewErrors;
}): ReactNode {
  return (
    errors[field] && (
      <p id={`${field}-error`} className="mt-2 font-medium text-down">
        {errors[field]}
      </p>
    )
  );
}

function Sent({
  slug,
  isPublished,
  onAgain,
}: {
  slug: string;
  isPublished: boolean;
  /** Missing after a correction. */
  onAgain?: () => void;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  // The form is gone, so move the reader to the new message.
  useEffect(() => {
    titleRef.current?.focus();
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="py-8">
      <h1
        ref={titleRef}
        tabIndex={-1}
        className="text-3xl leading-tight outline-hidden sm:text-4xl"
      >
        {isPublished ? "Your rating is published" : "Thank you, we got it"}
      </h1>
      <p className="mt-3 text-lg text-soft">
        {isPublished
          ? "We checked your photo for this month before, so your new rating counts now. Your name is not shown."
          : "Your review is being checked. Only you can see it until we approve it. You can follow it on your account page."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/account" className={buttonClass()}>
          See my reviews
        </Link>
        <Link href={`/messes/${slug}`} className={buttonClass("secondary")}>
          Back to the mess
        </Link>
        {onAgain && (
          <Button variant="secondary" onClick={onAgain}>
            Rate another mess
          </Button>
        )}
      </div>
    </div>
  );
}
