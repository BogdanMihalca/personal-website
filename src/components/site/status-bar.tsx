import { getTimes } from "suncalc";
import { getNextPass } from "@/lib/iss";
import { coordinates, home, station } from "@/site.config";
import { LocalTime } from "./local-time";

function sunset(): string | null {
  const time = getTimes(new Date(), home.lat, home.lon).sunset;
  if (!time || Number.isNaN(time.getTime())) return null; // polar day or night
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(time);
}

export function StatusBar() {
  const pass = getNextPass();
  const sunsetTime = sunset();

  return (
    <div className="border-b border-line bg-surface">
      <div className="wrap label flex h-[30px] items-center gap-4 overflow-hidden whitespace-nowrap md:h-[34px] md:gap-7">
        <span className="inline-flex items-center gap-2 pl-[3px]">
          <i className="dot" />
          {station}
        </span>
        <span>{coordinates}</span>
        <span className="max-md:hidden">
          <LocalTime timeZone={home.timeZone} />
        </span>
        {sunsetTime && (
          <span className="max-md:hidden">Sunset {sunsetTime}</span>
        )}
        <span>{pass ? `ISS next pass ${pass.time}` : "ISS data resting"}</span>
        <span className="ml-auto text-muted max-lg:hidden">
          All systems nominal
        </span>
      </div>
    </div>
  );
}
