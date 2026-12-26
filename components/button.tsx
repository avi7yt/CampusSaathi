import type { ComponentProps } from "react";

const base =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2 text-base font-medium whitespace-nowrap transition-[background-color,border-color,scale] disabled:cursor-not-allowed disabled:border-line disabled:bg-line disabled:text-soft not-disabled:active:scale-[0.98]";

const variants = {
  primary: "bg-ink text-white not-disabled:hover:bg-ink-hover",
  secondary:
    "border border-edge bg-surface text-ink not-disabled:hover:border-ink not-disabled:hover:bg-wash",
};

export type ButtonVariant = keyof typeof variants;

/** The button look on its own, so a link can look like a button too. */
export function buttonClass(variant: ButtonVariant = "primary") {
  return `${base} ${variants[variant]}`;
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({
  variant,
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${buttonClass(variant)} ${className}`}
      {...props}
    />
  );
}
