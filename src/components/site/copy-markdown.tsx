"use client";

import { useEffect, useRef, useState } from "react";
import { copyLater, noteAsMarkdown, siteAsMarkdown } from "./copy-later";

/** Copies a note as Markdown, or without a path the whole site in brief. */
export function CopyMarkdown({
  path,
  className,
}: {
  path?: string;
  className?: string;
}) {
  const [label, setLabel] = useState("Copy as Markdown");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await copyLater(path ? noteAsMarkdown(path) : siteAsMarkdown());
      setLabel("Copied");
    } catch {
      setLabel("Couldn't copy");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy as Markdown"), 2500);
  }

  return (
    <button type="button" onClick={copy} className={className}>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
