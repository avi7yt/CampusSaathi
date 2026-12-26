"use client";

import { useId, useRef, type ReactNode, type Ref } from "react";
import { Button, type ButtonVariant } from "./button";

type DialogBoxProps = {
  /** Open it with ref.current.showModal(). */
  ref: Ref<HTMLDialogElement>;
  title: string;
  children: ReactNode;
  /** Use "secondary" when the box has its own main button. */
  closeVariant?: ButtonVariant;
};

/**
 * The pop-up box. It uses the browser's own <dialog>, which keeps keyboard focus
 * inside, closes with Esc and returns focus to the button. On a phone it sits at
 * the bottom of the screen, near the thumb.
 */
export function DialogBox({
  ref,
  title,
  children,
  closeVariant,
}: DialogBoxProps) {
  const titleId = useId();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      // A tap on the dark area lands on the <dialog> itself, not on its content.
      onClick={(event) =>
        event.target === event.currentTarget && event.currentTarget.close()
      }
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-3xl bg-surface text-left text-base font-normal text-ink backdrop:bg-ink/60 sm:mb-auto sm:rounded-3xl"
    >
      <div className="flex flex-col gap-3 p-6">
        <h2 id={titleId} className="text-2xl leading-tight">
          {title}
        </h2>
        <div className="text-soft">{children}</div>
        <Button
          variant={closeVariant}
          onClick={(event) => event.currentTarget.closest("dialog")?.close()}
          className="mt-3"
        >
          Close
        </Button>
      </div>
    </dialog>
  );
}

type DialogProps = Omit<DialogBoxProps, "ref"> & {
  /** What the student taps to open the box. Without it, there is no button. */
  trigger: ReactNode;
  triggerClassName?: string;
};

/** A button that opens a pop-up box. */
export function Dialog({ trigger, triggerClassName, ...box }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      {trigger && (
        <button
          type="button"
          aria-haspopup="dialog"
          className={triggerClassName}
          onClick={() => dialogRef.current?.showModal()}
        >
          {trigger}
        </button>
      )}
      <DialogBox ref={dialogRef} {...box} />
    </>
  );
}
