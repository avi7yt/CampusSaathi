import type { ReactNode } from "react";

/** A full page with one message, for errors and missing pages. */
export function MessagePage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-4 px-4 py-20 sm:py-28">
      <h1 className="text-4xl leading-tight sm:text-5xl">{title}</h1>
      <p className="max-w-[52ch] text-lg text-soft">{text}</p>
      <div className="mt-2 flex flex-wrap gap-3">{children}</div>
    </div>
  );
}
