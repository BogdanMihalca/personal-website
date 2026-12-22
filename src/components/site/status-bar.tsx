import { getPassBook } from "@/lib/iss";
import { daylight } from "@/lib/daylight";
import { coordinates, home, station } from "@/site.config";
import { IssSignal } from "./iss-signal";
import { LocalTime } from "./local-time";

export async function StatusBar() {
  const book = await getPassBook();
  const { sunrise, sunset: dusk, sunsetLabel: sunsetTime } = daylight();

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
        >
          <IssSignal book={book} />
          <span className="sr-only">: open the live pass card</span>
        </button>
        <span className="ml-auto text-muted max-lg:hidden">
          All systems nominal
        </span>
      </div>
    </div>
  );
}
