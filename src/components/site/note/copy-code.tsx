"use client";

import { useEffect, useRef, useState } from "react";

/** Copies the code block it sits in */
export function CopyCode() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className="code-copy"
      onClick={async (event) => {
        const code = event.currentTarget.parentElement?.querySelector("pre");
        try {
          await navigator.clipboard.writeText(code?.innerText ?? "");
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(false), 2000);
        } catch {
          // No clipboard here: the code can still be selected by hand
        }
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}
