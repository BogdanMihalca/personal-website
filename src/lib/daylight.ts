import { getTimes } from "suncalc";
import { home } from "@/site.config";

/** Hours of the day in the station's time zone, like 17.4 */
const hourOf = (time: Date) => {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format(time)
    .split(":")
    .map(Number);
  return hours + minutes / 60;
};

/** Sunrise and sunset at the station today; 7 to 19 where the sun never sets */
export function daylight() {
  const { sunrise, sunset } = getTimes(new Date(), home.lat, home.lon);
  const valid = (time: Date | null): time is Date =>
    !!time && !Number.isNaN(time.getTime());
  return valid(sunrise) && valid(sunset)
    ? { sunrise: hourOf(sunrise), sunset: hourOf(sunset) }
    : { sunrise: 7, sunset: 19 };
}
