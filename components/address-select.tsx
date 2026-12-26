"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon } from "./icons";

type AddressSelectProps = {
  label: string;
  value: string;
  /** Each choice opens its own address, so the list can be shared. */
  options: { value: string; label: string; href: string }[];
};

/** A drop-down that changes the web address. */
export function AddressSelect({ label, value, options }: AddressSelectProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <label className="relative flex min-w-0 items-center gap-2 whitespace-nowrap max-sm:flex-1">
      <span className="text-soft max-sm:sr-only">{label}</span>
      <select
        value={value}
        aria-busy={isPending}
        onChange={(event) => {
          const next = options.find((o) => o.value === event.target.value);
          if (next) {
            startTransition(() => router.push(next.href, { scroll: false }));
          }
        }}
        className="min-h-11 min-w-0 appearance-none rounded-xl border border-line bg-surface pr-10 pl-4 font-medium transition-colors hover:border-ink max-sm:w-full"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name="chevron"
        className="pointer-events-none absolute right-3 size-4"
      />
    </label>
  );
}
