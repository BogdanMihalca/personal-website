"use client";

import { useClock } from "./use-clock";

export function LocalTime({ timeZone }: { timeZone: string }) {
  const time = useClock(timeZone, { zone: true, intervalMs: 1000 });
  return <span>{time}</span>;
}
