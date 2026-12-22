/** Shared time & geo formatting helpers (client- and server-safe). */

/** Hours of the day in a time zone, as a number like 14.5. Midnight is 0.xx. */
export function hourIn(timeZone: string, date: Date | number = new Date()): number {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(date)
    .split(":")
    .map(Number);
  return hours + minutes / 60;
}

/** Formats a time as HH:MM (always 00–23), optionally with short zone name. */
export function formatClock(
  timeZone: string,
  date: Date | number = new Date(),
  { zone = false, weekday = false }: { zone?: boolean; weekday?: boolean } = {}
): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    weekday: weekday ? "short" : undefined,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: zone ? "short" : undefined,
  }).format(date);
}

const axis = (value: number, positive: string, negative: string, digits = 1) =>
  `${Math.abs(value).toFixed(digits)}°${value >= 0 ? positive : negative}`;

/** Formats lat/lon as e.g. "41.4°N 2.2°E" */
export const formatCoords = (lat: number, lon: number, digits = 1) =>
  `${axis(lat, "N", "S", digits)} ${axis(lon, "E", "W", digits)}`;

/** Returns a Date anchored at 12:00 UTC on the current calendar day in `timeZone`. */
export function noonTodayIn(timeZone: string, now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  if (!year || !month || !day) return now;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}
