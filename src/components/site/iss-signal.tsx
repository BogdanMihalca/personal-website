"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/** From start to end, and whether it is dark enough to see it */
export type Overhead = [start: number, end: number, visible: 0 | 1];

const SOON = 2 * 60_000;

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 5000);
  return () => clearInterval(timer);
};

/** The usual line on the next pass, until the ISS really is over the station. */
export function IssSignal({
  overhead,
  children,
}: {
  overhead: Overhead[];
  children: ReactNode;
}) {
  const state = useSyncExternalStore(
    subscribe,
    () => {
      const now = Date.now();
      const pass = overhead.find(
        ([start, end]) => now > start - SOON && now < end
      );
      if (!pass) return "";
      return `${now < pass[0] ? "soon" : "over"}${pass[2] ? "" : "-unseen"}`;
    },
    () => ""
  );
  if (!state) return children;
  return (
    <span data-iss={state.split("-")[0]} role="status">
      {state === "over"
        ? "It's over you right now. Look up."
        : state === "over-unseen"
          ? "It's over you right now, out of sight."
          : "ISS rises in two minutes."}
    </span>
  );
}
