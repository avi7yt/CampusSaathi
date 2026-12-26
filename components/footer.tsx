import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { photoCredits } from "@/lib/photo-credits";
import { Logo } from "./logo";

const links = [
  { href: "/messes", label: "All messes" },
  { href: "/#ratings", label: "How ratings work" },
];

export function Footer() {
  const { college } = siteConfig;

  return (
    <footer className="bg-ink text-white selection:text-ink">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex max-w-md flex-col gap-3">
            <Logo />
            <p className="text-white/75">
              Mess ratings for students near {college.name}, {college.city}.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-haldi"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-6 border-t border-white/20 pt-4 text-white/75">
          <p>Every mess and rating on this site is made up for testing.</p>
          <details>
            <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4 focus-visible:outline-haldi">
              Photo credits
            </summary>
            <ul className="grid gap-x-6 pt-1 sm:grid-cols-2 lg:grid-cols-3">
              {photoCredits.map((credit) => (
                <li key={credit.href}>
                  <a
                    href={credit.href}
                    className="flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-haldi"
                  >
                    {credit.what} by {credit.by}, {credit.licence}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </footer>
  );
}
