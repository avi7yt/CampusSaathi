"use client";

import { useId, useRef, type ReactNode } from "react";
import { Button } from "./button";

type DialogProps = {
  /** What the student taps to open the dialog. */
  trigger: ReactNode;
  triggerClassName?: string;
  title: string;
  children: ReactNode;
};

/**
 * A button that opens a pop-up box. It uses the browser's own <dialog>, which
 * keeps keyboard focus inside, closes with Esc and returns focus to the button.
 * On a phone it sits at the bottom of the screen, near the thumb.
 */
export function Dialog({
  trigger,
  triggerClassName,
  title,
  children,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className={triggerClassName}
        onClick={() => dialogRef.current?.showModal()}
      >
        {trigger}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        // A tap on the dark area lands on the <dialog> itself, not on its content.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-3xl bg-surface text-left text-base font-normal text-ink backdrop:bg-ink/60 sm:mb-auto sm:rounded-3xl"
      >
        <div className="flex flex-col gap-3 p-6">
          <h2 id={titleId} className="text-2xl leading-tight">
            {title}
          </h2>
          <div className="text-soft">{children}</div>
          <Button onClick={close} className="mt-3">
            Close
          </Button>
        </div>
      </dialog>
    </>
  );
}
