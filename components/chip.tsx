import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icons";

type ChipProps = {
  href: string;
  selected?: boolean;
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
  keepScroll = false,
  children,
}: ChipProps) {
  return (
    <Link
      href={href}
      scroll={!keepScroll}
      aria-current={selected ? "true" : undefined}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 font-medium whitespace-nowrap transition-colors ${
        selected
          ? "border-ink bg-haldi-soft"
          : "border-line bg-surface hover:border-ink"
      }`}
    >
      {children}
      {selected && (
        <>
          <Icon name="close" className="size-4" />
          <span className="sr-only">(on, tap to remove)</span>
        </>
      )}
    </Link>
  );
}
