import { useClock as useSiteClock } from "@/components/site/use-clock";

/** The time in a city, such as 14:05 */
export const useClock = (timeZone: string) =>
  useSiteClock(timeZone, { intervalMs: 1000 });
