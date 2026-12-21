"use client";

import { useState } from "react";

/** Copies the code block it sits in */
export function CopyCode() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="code-copy"
      onClick={async (event) => {
        const code = event.currentTarget.parentElement?.querySelector("pre");
        try {
          await navigator.clipboard.writeText(code?.innerText ?? "");
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // No clipboard here: the code can still be selected by hand
        }
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
