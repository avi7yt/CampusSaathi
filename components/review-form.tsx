"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { sendReview } from "@/app/review/actions";
import {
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
};

export function ReviewForm({ messes, chosenMess, months }: ReviewFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const shouldFocus = useRef(false);
  // Locks at once. The grey button comes a moment later, and a fast second tap
  // could get in before it.
  const isLocked = useRef(false);
  const [errors, setErrors] = useState<ReviewErrors>({});
  const [textLength, setTextLength] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);
  const [sentMess, setSentMess] = useState<string | null>(null);
  const [isSending, startSending] = useTransition();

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

  function send(form: FormData) {
    const photo = form.get("proof");
    const proofError = checkProof(photo instanceof File ? photo : null);
    const { errors: found } = checkReview(form, {
      messes: messes.map(({ slug }) => slug),
      months: months.map(({ value }) => value),
    });
    if (found || proofError) {
      showErrors({ ...found, ...(proofError && { proof: proofError }) });
      return;
    }

    // The photo stays on the student's phone until we have private storage.
    form.delete("proof");
    isLocked.current = true;
    setHasFailed(false);
    startSending(async () => {
      try {
        const result = await sendReview(form);
        if (result.errors) showErrors(result.errors);
        else setSentMess(String(form.get("mess")));
      } catch {
        setHasFailed(true);
      } finally {
        isLocked.current = false;
      }
    });
  }

  if (sentMess) {
    return (
      <Sent
        slug={sentMess}
        onAgain={() => {
          setTextLength(0);
          setSentMess(null);
        }}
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
        }}
        className="mt-8 flex flex-col gap-8"
      >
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
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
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
            {isSending ? "Sending" : "Send review"}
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

function Sent({ slug, onAgain }: { slug: string; onAgain: () => void }) {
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
        Your review passed every check
      </h1>
      <p className="mt-3 text-lg text-soft">
        We did not save it, and your photo stayed on your device. This site is
        still being built. Once saving works, your review will say “Being
        checked”, and only you will see it until we approve it.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`/messes/${slug}`} className={buttonClass()}>
          Back to the mess
        </Link>
        <Button variant="secondary" onClick={onAgain}>
          Rate another mess
        </Button>
      </div>
    </div>
  );
}
