import { getTimes } from "suncalc";
import { home } from "@/site.config";
import { formatClock, hourIn, noonTodayIn } from "./time";

/** Sunrise and sunset at the station today; 7 to 19 where the sun never sets */
export function daylight() {
  const { sunrise, sunset } = getTimes(
    noonTodayIn(home.timeZone),
    home.lat,
    home.lon
  );
  const valid = (time: Date | null): time is Date =>
    !!time && !Number.isNaN(time.getTime());
  return valid(sunrise) && valid(sunset)
    ? {
        sunrise: hourIn(home.timeZone, sunrise),
        sunset: hourIn(home.timeZone, sunset),
        sunsetLabel: formatClock(home.timeZone, sunset),
      }
    : { sunrise: 7, sunset: 19, sunsetLabel: null };
}
