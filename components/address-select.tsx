"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { fieldClass } from "./field";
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
        className={`${fieldClass} min-h-11 rounded-xl min-w-0 cursor-pointer appearance-none pr-10 pl-4 font-medium max-sm:w-full`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <Icon
        name={isPending ? "loading" : "chevron"}
        size="small"
        className={`pointer-events-none absolute right-3 ${isPending ? "motion-safe:animate-spin" : ""}`}
      />
    </label>
  );
}
