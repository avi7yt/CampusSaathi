import Link from "next/link";
import type { ComponentProps } from "react";
import { Icon } from "./icons";

/**
 * The look of every text link. It is always underlined, so nobody has to
 * guess, and the line gets thicker under the mouse. It works on white and on
 * the dark footer, and is tall enough to tap.
 */
export const textLinkClass =
  "inline-flex min-h-11 items-center gap-1 font-medium underline decoration-current/40 decoration-1 underline-offset-4 transition-colors hover:decoration-current hover:decoration-2";

type TextLinkProps = ComponentProps<typeof Link> & { href: string };

/** A text link. Links to other websites get a small arrow. */
export function TextLink({
  href,
  className = "",
  children,
  ...props
}: TextLinkProps) {
  return (
    <Link href={href} className={`${textLinkClass} ${className}`} {...props}>
      {children}
      {href.startsWith("http") && <Icon name="external" size="small" />}
    </Link>
  );
}
