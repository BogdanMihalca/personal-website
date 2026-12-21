"use client";

import type { PassBook } from "@/lib/iss-passes";
import { countdown, useNextPass } from "./use-pass";

/** The time until the next pass one can see */
export function Countdown({ book }: { book?: PassBook }) {
  const { left } = useNextPass(book);
  if (left === null) return <span aria-hidden>{countdown(left)}</span>;
  return (
    <span role="timer" aria-label="Time until the pass">
      {countdown(left)}
    </span>
  );
}
