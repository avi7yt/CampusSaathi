import type { ReactNode } from "react";

// One small set of line icons, all drawn with the same 1.5px stroke. Use
// size-5 beside labels and size-4 inside small controls.
const paths = {
  search: <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5" />,
  pin: (
    <path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
  ),
  bowl: (
    <path d="M3 11h18a9 9 0 0 1-5.5 8.3V21h-7v-1.7A9 9 0 0 1 3 11Zm5.5-3.5c-1-1.5 1-2.5 0-4.5m4 4.5c-1-1.5 1-2.5 0-4.5m4 4.5c-1-1.5 1-2.5 0-4.5" />
  ),
  building: (
    <path d="M5 21V4.5A1.5 1.5 0 0 1 6.5 3h7A1.5 1.5 0 0 1 15 4.5V21m0-11h2.5a1.5 1.5 0 0 1 1.5 1.5V21M3 21h18M8.5 7.5h3m-3 4h3m-3 4h3" />
  ),
  people: (
    <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9a6 6 0 0 1 12 0m.5-15.7a3.5 3.5 0 0 1 0 6.4M17.5 14.3A6 6 0 0 1 21 20" />
  ),
  arrow: <path d="M5 12h14m-5.5-5.5L19 12l-5.5 5.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  up: <path d="M12 19V5m-6 6 6-6 6 6" />,
  down: <path d="M12 5v14m6-6-6 6-6-6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  steady: <path d="M5 12h14" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({
  name,
  className = "size-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current stroke-[1.5] [&_path]:[vector-effect:non-scaling-stroke] ${className}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}
