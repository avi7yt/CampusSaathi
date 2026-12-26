import Link from "next/link";
import { siteConfig } from "@/lib/config";
import { Dialog } from "./dialog";
import { Icon, type IconName } from "./icons";

const tab =
  "flex min-h-16 w-full items-center justify-center gap-2 border-b-4 px-1 text-left max-sm:flex-col max-sm:gap-1 max-sm:py-2 max-sm:text-center sm:justify-start sm:pr-6 sm:pl-0";

const comingSoon: {
  icon: IconName;
  label: string;
  title: string;
  text: string;
}[] = [
  {
    icon: "building",
    label: "PG and flats",
    title: "PG and flats: coming soon",
    text: `Soon you will be able to compare PGs and flats near ${siteConfig.college.shortName} here.`,
  },
  {
    icon: "people",
    label: "Flatmates",
    title: "Flatmates: coming soon",
    text: `Soon you will be able to find a flatmate near ${siteConfig.college.shortName} here. Phone numbers will be shared only when both of you agree.`,
  },
];

/** The three parts of the site. Only Mess is open in version 1. */
export function CategoryTabs() {
  return (
    <nav aria-label="Parts of the site" className="border-b border-line">
      <ul className="mx-auto grid max-w-6xl grid-cols-3 px-4 sm:flex sm:gap-4">
        <li>
          <Link
            href="/messes"
            className={`${tab} border-haldi font-semibold`}
          >
            <Icon name="bowl" />
            Mess
          </Link>
        </li>
        {comingSoon.map(({ icon, label, title, text }) => (
          <li key={label}>
            <Dialog
              title={title}
              triggerClassName={`${tab} border-transparent text-soft transition-colors hover:text-ink`}
              trigger={
                <>
                  <Icon name={icon} />
                  <span className="leading-tight font-medium">
                    {label}
                    <span className="block text-sm font-normal">
                      Coming soon
                    </span>
                  </span>
                </>
              }
            >
              <p>{text}</p>
            </Dialog>
          </li>
        ))}
      </ul>
    </nav>
  );
}
