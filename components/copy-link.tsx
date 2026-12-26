"use client";

import { useState } from "react";
import { Button } from "./button";
import { fieldClass } from "./field";

/** Shows a link and copies it. If copying is blocked, it can be selected. */
export function CopyLink({ link }: { link: string }) {
  const [isCopied, setIsCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setIsCopied(true);
    } catch {
      document.querySelector<HTMLInputElement>("#page-link")?.select();
    }
  }

  return (
    <div>
      <label htmlFor="page-link" className="font-semibold">
        Link to this page
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="page-link"
          readOnly
          value={link}
          onFocus={(event) => event.target.select()}
          className={`${fieldClass} min-h-11 min-w-0 flex-1 rounded-xl px-4`}
        />
        <Button variant="secondary" onClick={copy}>
          {isCopied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p role="status" className="sr-only">
        {isCopied && "Link copied"}
      </p>
    </div>
  );
}
