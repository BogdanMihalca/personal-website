"use client";

import type { PassBook } from "@/lib/iss-passes";
import { countdown, passTime, useNextPass } from "./use-pass";

const SOON = 10 * 60;

/** The pass in the status bar. In the last minutes phones get the countdown. */
export function IssSignal({ book }: { book: PassBook }) {
  const { pass, known, left } = useNextPass(book);
  if (!known) return "ISS data resting";
  if (!pass) return "No ISS pass this week";
  if (left === 0)
    return (
      <span data-iss="over" role="status">
        It&apos;s over you right now. Look up.
      </span>
    );
  const soon = left !== null && left < SOON;
  return (
    <span data-iss={soon ? "soon" : undefined}>
      ISS <span className="max-md:hidden">next </span>pass{" "}
      <span className={soon ? "max-md:hidden" : undefined}>
        {passTime(pass)}
      </span>
      <span className={soon ? undefined : "max-lg:hidden"}>
        <span className={soon ? "max-md:hidden" : undefined}> · </span>
        {countdown(left)}
      </span>
    </span>
  );
}
