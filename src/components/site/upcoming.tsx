"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 30_000);
  return () => clearInterval(timer);
};

interface UpcomingProps {
  /** When each item is over, in milliseconds */
  ends: number[];
  /** Shown once every item is over */
  fallback: ReactNode;
  children: ReactNode[];
}

/** Shows the first item that is not over yet, however old the cached page is. */
export function Upcoming({ ends, fallback, children }: UpcomingProps) {
  const index = useSyncExternalStore(
    subscribe,
    () => ends.findIndex((end) => end > Date.now()),
    () => (ends.length ? 0 : -1)
  );
  return children[index] ?? fallback;
}
