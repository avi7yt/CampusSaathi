"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type Ref } from "react";
import {
  askContact,
  reportPrice,
  setSaved,
  type ContactAnswer,
} from "@/app/messes/actions";
import { whatsappMessage, type Channel } from "@/lib/contact";
import { Button, buttonClass } from "./button";
import { Dialog, DialogBox } from "./dialog";
import { fieldClass } from "./field";
import { Icon } from "./icons";
import { textLinkClass } from "./text-link";

type MessProps = { slug: string; messName: string };

/** The answer to a tap, or "failed" when the internet did not work. */
type Answer = Exclude<ContactAnswer, { login: string }> | "failed";

/** Asks for the number once, however fast the button is tapped. */
function useContact(slug: string) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isLocked = useRef(false);
  const [asking, setAsking] = useState<Channel | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [channel, setChannel] = useState<Channel>("whatsapp");

  async function ask(chosen: Channel) {
    if (isLocked.current) return;
    isLocked.current = true;
    setAsking(chosen);
    setChannel(chosen);
    try {
      const result = await askContact(slug, chosen);
      if ("login" in result) {
        router.push(result.login);
        return;
      }
      setAnswer(result);
      // The box stays open behind WhatsApp, in case the app does not open.
      dialogRef.current?.showModal();
      if ("link" in result) window.location.assign(result.link);
    } catch {
      setAnswer("failed");
      dialogRef.current?.showModal();
    } finally {
      isLocked.current = false;
      setAsking(null);
    }
  }

  return { ask, asking, dialogRef, answer, channel };
}

/** WhatsApp and Call. */
export function ContactButtons({ slug, messName }: MessProps) {
  const { ask, asking, dialogRef, answer, channel } = useContact(slug);

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        disabled={asking !== null}
        aria-haspopup="dialog"
        onClick={() => ask("whatsapp")}
      >
        <BusyIcon name="message" isBusy={asking === "whatsapp"} />
        {asking === "whatsapp" ? "Opening" : "WhatsApp"}
      </Button>
      <Button
        variant="secondary"
        disabled={asking !== null}
        aria-haspopup="dialog"
        onClick={() => ask("call")}
      >
        <BusyIcon name="phone" isBusy={asking === "call"} />
        {asking === "call" ? "Opening" : "Call"}
      </Button>
      <ContactDialog
        ref={dialogRef}
        answer={answer}
        channel={channel}
        messName={messName}
      />
    </div>
  );
}

/** Finishes the tap of a student who had to log in first. */
export function ContactAfterLogin({
  slug,
  messName,
  channel: wanted,
}: MessProps & { channel: Channel }) {
  const { ask, dialogRef, answer, channel } = useContact(slug);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    // Clean the address, so going back does not open WhatsApp again.
    window.history.replaceState(null, "", `/messes/${slug}`);
    void ask(wanted);
  });

  return (
    <ContactDialog
      ref={dialogRef}
      answer={answer}
      channel={channel}
      messName={messName}
    />
  );
}

function ContactDialog({
  ref,
  answer,
  channel,
  messName,
}: {
  ref: Ref<HTMLDialogElement>;
  answer: Answer | null;
  channel: Channel;
  messName: string;
}) {
  const app = channel === "whatsapp" ? "WhatsApp" : "phone";

  if (answer !== null && answer !== "failed" && "link" in answer) {
    return (
      <DialogBox
        ref={ref}
        title={channel === "whatsapp" ? "Opening WhatsApp" : `Call ${messName}`}
        closeVariant="secondary"
      >
        {channel === "whatsapp" ? (
          <>
            <p>This message is ready. You can change it before you send it.</p>
            <p className="mt-3 rounded-xl bg-wash p-4 text-ink">
              {whatsappMessage(messName)}
            </p>
          </>
        ) : (
          <p className="text-2xl font-semibold text-ink tabular-nums">
            {answer.number.replace(/^(\+91)(\d{5})(\d{5})$/, "$1 $2 $3")}
          </p>
        )}
        <a href={answer.link} className={`${buttonClass()} mt-5 w-full`}>
          {channel === "whatsapp" ? "Open WhatsApp" : "Call now"}
        </a>
      </DialogBox>
    );
  }

  const [title, text] =
    answer === "failed"
      ? ["That did not work", "Check your internet and try again."]
      : answer?.problem === "limit"
        ? [
            "That is enough for today",
            "You can contact 20 different messes in one day. Please try again tomorrow.",
          ]
        : [
            `No ${app} number yet`,
            `We do not have a ${app} number for this mess.`,
          ];
  return (
    <DialogBox ref={ref} title={title}>
      <p>{text}</p>
    </DialogBox>
  );
}

/** "isSaved" is null while we are still looking. */
export function SaveButton({
  slug,
  isSaved,
}: {
  slug: string;
  isSaved: boolean | null;
}) {
  const router = useRouter();
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function change() {
    setIsBusy(true);
    setHasFailed(false);
    try {
      const { login } = await setSaved(slug, !isSaved);
      if (login) router.push(login);
    } catch {
      setHasFailed(true);
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div>
      <Button
        variant="secondary"
        disabled={isBusy || isSaved === null}
        onClick={change}
        className="w-full"
      >
        {isBusy ? (
          <BusyIcon name="save" isBusy />
        ) : (
          <Icon name="save" isFilled={isSaved === true} />
        )}
        {isSaved ? "Saved (tap to remove)" : "Save this mess"}
      </Button>
      {hasFailed && (
        <p role="alert" className="mt-2 text-down">
          That did not work. Check your internet and try again.
        </p>
      )}
    </div>
  );
}

export function PriceReport({
  slug,
  isOpen,
}: {
  slug: string;
  /** False when the price is already hidden. The thank-you message stays. */
  isOpen: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState<"form" | "sending" | "saved" | "same_price">(
    "form",
  );
  const [error, setError] = useState<string | null>(null);

  async function send(form: FormData) {
    setState("sending");
    setError(null);
    try {
      const answer = await reportPrice(slug, String(form.get("price")));
      if ("login" in answer) router.push(answer.login);
      else if ("result" in answer) return setState(answer.result);
      else setError(answer.error);
    } catch {
      setError("That did not work. Check your internet and try again.");
    }
    setState("form");
  }

  const isDone = state === "saved" || state === "same_price";
  return (
    <Dialog
      title={
        state === "saved"
          ? "Thank you for telling us"
          : state === "same_price"
            ? "That is the price we show"
            : "What price did they ask?"
      }
      trigger={isOpen && "Price is different? Tell us"}
      triggerClassName={`${textLinkClass} cursor-pointer`}
      closeVariant={isDone ? "primary" : "secondary"}
    >
      {isDone ? (
        <p role="status">
          {state === "saved"
            ? "When 2 students report a different price, we hide the old one until we check it."
            : "So nothing needs to change."}
        </p>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (state === "form") send(new FormData(event.currentTarget));
          }}
          className="flex flex-col"
        >
          <label htmlFor="price">
            The price for one month, in rupees. You need to log in to send it.
          </label>
          <input
            id="price"
            name="price"
            type="text"
            inputMode="numeric"
            maxLength={12}
            autoComplete="off"
            aria-invalid={error !== null}
            aria-describedby={error ? "price-error" : undefined}
            className={`${fieldClass} mt-3 min-h-12 rounded-xl px-4 text-ink tabular-nums`}
          />
          {error && (
            <p
              id="price-error"
              role="alert"
              className="mt-2 font-medium text-down"
            >
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={state === "sending"}
            className="mt-5"
          >
            {state === "sending" && <BusyIcon name="loading" isBusy />}
            {state === "sending" ? "Sending" : "Send"}
          </Button>
        </form>
      )}
    </Dialog>
  );
}

function BusyIcon({
  name,
  isBusy,
}: {
  name: "message" | "phone" | "save" | "loading";
  isBusy: boolean;
}) {
  return isBusy ? (
    <Icon name="loading" className="motion-safe:animate-spin" />
  ) : (
    <Icon name={name} />
  );
}
