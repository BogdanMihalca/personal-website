/** The sun's way through one day, and what the sky looks like at each hour.
    script.tsx has the same limits in the head of the page: keep both in step. */

export interface SunTimes {
  /** Hours of today at the station, such as 8.2 and 17.4 */
  sunrise: number;
  sunset: number;
}

export type Sky = "dawn" | "day" | "golden" | "night";

export function skyAt(hour: number, { sunrise, sunset }: SunTimes): Sky {
  if (hour < sunrise - 0.7 || hour > sunset + 0.6) return "night";
  if (hour < sunrise + 0.7) return "dawn";
  return hour > sunset - 1 ? "golden" : "day";
}

/** An hour in the middle of each part of the day, for the buttons in the hero */
export const hourOf = (
  sky: Exclude<Sky, "dawn">,
  { sunrise, sunset }: SunTimes
): number =>
  sky === "day"
    ? (sunrise + sunset) / 2
    : sky === "golden"
      ? sunset - 0.4
      : (sunset + 4) % 24;

/** How high the sun stands, 1 at noon and -1 at midnight */
export const heightAt = (hour: number, { sunrise, sunset }: SunTimes) =>
  Math.cos(((hour - (sunrise + sunset) / 2) / 12) * Math.PI);

/** 14.5 as 14:30. The end of the day is 24:00. */
export function clockOf(hour: number) {
  const minutes = Math.round(hour * 60);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}
