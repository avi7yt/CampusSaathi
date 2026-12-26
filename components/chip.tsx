import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";

type ChipProps = {
  href: string;
  selected?: boolean;
  /** How many messes the list will have after a tap. */
  count?: number;
  /** Keep the page where it is, for filters on the list page. */
  keepScroll?: boolean;
  children: ReactNode;
};

/**
 * A filter you can turn on and off. It is a link, so every filtered list has
 * its own address to share. A cross shows "on", not only the colour.
 */
export function Chip({
  href,
  selected = false,
  count,
  keepScroll = false,
  children,
}: ChipProps) {
  return (
    <Link
      href={href}
      scroll={!keepScroll}
      aria-current={selected ? "true" : undefined}
      className={`group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 font-medium whitespace-nowrap transition-[background-color,border-color,scale] active:scale-[0.98] ${
        selected
          ? "border-ink bg-haldi"
          : "border-edge bg-surface hover:border-ink hover:bg-wash"
      }`}
    >
      {children}
      {!selected && count !== undefined && (
        <span className="min-w-6 rounded-md bg-wash px-1 text-center text-sm leading-6 text-soft tabular-nums transition-colors group-hover:bg-surface">
          {count}
          <span className="sr-only">{count === 1 ? " mess" : " messes"}</span>
        </span>
      )}
      {selected && (
        <>
          <Icon name="close" size="small" />
          <span className="sr-only">(on, tap to remove)</span>
        </>
      )}
    </Link>
  );
}
