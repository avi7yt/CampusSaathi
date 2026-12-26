import type { ReactNode } from "react";

type ChoiceProps = {
  name: string;
  value: string;
  children: ReactNode;
  /** The id of the error text, while there is one. */
  errorId?: string;
  defaultChecked?: boolean;
  className?: string;
};

/**
 * One option of a group where you pick one. It is a normal radio button under
 * the box, so the arrow keys and screen readers work. When picked, it turns
 * yellow with a thick black border, so colour is not the only sign.
 */
export function Choice({
  name,
  value,
  children,
  errorId,
  defaultChecked,
  className = "",
}: ChoiceProps) {
  return (
    <label
      className={`group relative flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-edge bg-surface px-2 font-medium transition-colors hover:border-ink hover:bg-wash has-checked:border-ink has-checked:bg-haldi has-checked:font-semibold has-checked:inset-ring has-checked:inset-ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink ${className}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        required
        defaultChecked={defaultChecked}
        aria-describedby={errorId}
        className="sr-only"
      />
      {children}
    </label>
  );
}
