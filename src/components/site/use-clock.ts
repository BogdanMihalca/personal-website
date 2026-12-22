"use client";

import { useSyncExternalStore } from "react";
import { formatClock } from "@/lib/time";

const subscribers = new Map<number, Set<() => void>>();
const timers = new Map<number, ReturnType<typeof setInterval>>();

function subscribe(intervalMs: number, onChange: () => void) {
  let set = subscribers.get(intervalMs);
  if (!set) {
    set = new Set();
    subscribers.set(intervalMs, set);
  }
  set.add(onChange);
  if (set.size === 1) {
    timers.set(
      intervalMs,
      setInterval(() => set?.forEach((fn) => fn()), intervalMs)
    );
  }
  return () => {
    set?.delete(onChange);
    if (set && set.size === 0) {
      clearInterval(timers.get(intervalMs));
      timers.delete(intervalMs);
    }
  };
}

/** Shared live clock hook returning HH:MM (hourCycle h23), optionally with timezone. */
export function useClock(
  timeZone: string,
  { zone = false, intervalMs = 15_000 }: { zone?: boolean; intervalMs?: number } = {}
): string {
  return useSyncExternalStore(
    (onChange) => subscribe(intervalMs, onChange),
    () => formatClock(timeZone, Date.now(), { zone }),
    () => "--:--"
  );
}
