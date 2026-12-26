import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { buttonClass } from "./button";
import { Icon } from "./icons";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";

export function Header() {
  const { college } = siteConfig;

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="flex min-h-11 items-center">
          <Logo />
        </Link>

        <p className="hidden items-center gap-2 border-l border-line pl-4 text-soft lg:flex">
          <Icon name="pin" />
          {college.name}, {college.city}
        </p>

        <nav aria-label="Main" className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap">
          <NavLink href="/messes" className="hidden sm:flex">
            All messes
          </NavLink>
          <NavLink href="/account" className="flex">
            <Icon name="account" className="sm:hidden" />
            <span className="max-sm:sr-only">Account</span>
          </NavLink>
          <Link href="/review" className={buttonClass()}>
            <span>
              Rate<span className="max-sm:sr-only"> your mess</span>
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
