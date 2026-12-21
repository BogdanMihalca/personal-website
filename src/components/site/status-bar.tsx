import { getTimes } from "suncalc";
import { getNextPasses, getOverhead } from "@/lib/iss";
import { daylight } from "@/lib/daylight";
import { coordinates, home, station } from "@/site.config";
import { passDay, passTime } from "./home/pass-card";
import { IssSignal } from "./iss-signal";
import { LocalTime } from "./local-time";
import { Upcoming } from "./upcoming";

function sunset(): string | null {
  const time = getTimes(new Date(), home.lat, home.lon).sunset;
  if (!time || Number.isNaN(time.getTime())) return null; // polar day or night
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(time);
}

export async function StatusBar() {
  const [passes, overhead] = await Promise.all([
    getNextPasses(),
    getOverhead(),
  ]);
  const { sunrise, sunset: dusk } = daylight();
  const sunsetTime = sunset();

  return (
    // The hours of light choose the day or the night icon, see presence.ts
    <div data-sun={`${sunrise.toFixed(2)},${dusk.toFixed(2)}`}>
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
        <button
          type="button"
          data-secret="pass"
          aria-haspopup="dialog"
          className="cursor-pointer uppercase underline-offset-4 hover:underline"
          // For the station console, so it needs no request of its own
          data-overhead={JSON.stringify(
            overhead.map(({ start, end, visible }) => [
              +start,
              +end,
              visible ? 1 : 0,
            ])
          )}
          data-passes={JSON.stringify(
            (passes ?? []).map(({ start, direction, maxElevation }) => ({
              start: +start,
              direction,
              peak: Math.round(maxElevation),
            }))
          )}
        >
          <IssSignal
            overhead={overhead.map(({ start, end, visible }) => [
              +start,
              +end,
              visible ? 1 : 0,
            ])}
          >
            <Upcoming
              ends={passes?.map(({ end }) => +end) ?? []}
              fallback={passes ? "No ISS pass this week" : "ISS data resting"}
            >
              {(passes ?? []).map((pass) => (
                <span key={+pass.start}>
                  ISS <span className="max-md:hidden">next </span>pass{" "}
                  {passDay(pass)} {passTime(pass)}
                </span>
              ))}
            </Upcoming>
          </IssSignal>
          <span className="sr-only">: open the live pass card</span>
        </button>
        <span className="ml-auto text-muted max-lg:hidden">
          All systems nominal
        </span>
      </div>
    </div>
  );
}
