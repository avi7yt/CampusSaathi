"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** A link in the top menu. A yellow line marks the page you are on. */
export function NavLink({
  href,
  className = "",
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  const isCurrent = usePathname() === href;

  return (
    <Link
      href={href}
      aria-current={isCurrent ? "page" : undefined}
      className={`min-h-11 items-center rounded-xl px-3 font-medium underline-offset-8 transition-colors hover:bg-wash ${
        isCurrent ? "underline decoration-haldi decoration-4" : ""
      } ${className}`}
    >
      {children}
    </Link>
  );
}
