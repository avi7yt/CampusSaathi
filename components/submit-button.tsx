"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button, type ButtonVariant } from "./button";
import { Icon } from "./icons";

/** The button of a form. While the form is sending, it cannot be tapped again. */
export function SubmitButton({
  children,
  pendingText,
  variant,
  className,
}: {
  children: ReactNode;
  /** Such as "Deleting". */
  pendingText: string;
  variant?: ButtonVariant;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <Button
      type="submit"
      disabled={pending}
      variant={variant}
      className={className}
    >
      {pending ? (
        <>
          <Icon name="loading" className="motion-safe:animate-spin" />
          {pendingText}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
