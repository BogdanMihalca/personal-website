"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 1000);
  return () => clearInterval(timer);
};
const two = (value: number) => String(value).padStart(2, "0");

/** T-hh:mm:ss until a moment. The server cannot know how old its page gets. */
export function Countdown({ start }: { start: number }) {
  const left = useSyncExternalStore(
    subscribe,
    () => Math.ceil((start - Date.now()) / 1000),
    () => null
  );
  if (left === null) return <span aria-hidden>T-––:––:––</span>;
  if (left <= 0) return "Overhead now";
  return (
    <span role="timer" aria-label="Time until the pass">
      T-{two(Math.floor(left / 3600))}:{two(Math.floor(left / 60) % 60)}:
      {two(left % 60)}
    </span>
  );
}
