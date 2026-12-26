import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { buttonClass } from "./button";
import { Dialog } from "./dialog";
import { Icon } from "./icons";
import { Logo } from "./logo";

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
          <Link
            href="/messes"
            className="hidden min-h-11 items-center rounded-xl px-3 font-medium transition-colors hover:bg-wash sm:flex"
          >
            All messes
          </Link>
          {/* Phase 4 turns this into a link to /review. */}
          <Dialog
            trigger={
              <span>
                Rate<span className="max-sm:sr-only"> your mess</span>
              </span>
            }
            triggerClassName={buttonClass()}
            title="Rating opens soon"
          >
            <p>
              We are still building the review form. Soon you will be able to
              rate taste, hygiene, quantity and value for the mess you paid for.
            </p>
          </Dialog>
        </nav>
      </div>
    </header>
  );
}
