"use client";

import type { PassBook } from "@/lib/iss-passes";
import { Countdown } from "../countdown";
import { passTime, useNextPass } from "../use-pass";

/** The same pass as in the status bar, with the same countdown */
export function NextPass({ book }: { book: PassBook }) {
  const { pass } = useNextPass(book);
  if (!pass) return null;
  return (
    <p className="label mt-4 text-muted">
      Next ISS pass {passTime(pass)} ·{" "}
      <span className="whitespace-nowrap text-ink">
        <Countdown book={book} />
      </span>
    </p>
  );
}
