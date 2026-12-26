import { siteConfig } from "@/lib/config";

/** A bowl with a tick above it (a checked mess), next to the site name. */
export function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-semibold">
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-8 shrink-0">
        <rect width="32" height="32" rx="9" className="fill-haldi" />
        <path d="M6 17h20a10 10 0 0 1-20 0Z" className="fill-ink" />
        <path
          d="m11.5 9.5 3.3 3.3 6-6.3"
          className="fill-none stroke-ink"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {siteConfig.name}
    </span>
  );
}
