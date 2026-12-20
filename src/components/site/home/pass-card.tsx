import { getNextPasses, type IssPass } from "@/lib/iss";
import { home } from "@/site.config";
import { Countdown } from "../countdown";
import { Upcoming } from "../upcoming";

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    ...options,
  }).format(date);

export const passTime = ({ start }: IssPass) =>
  format(start, { hour: "2-digit", minute: "2-digit" });
export const passDay = ({ start }: IssPass) =>
  format(start, { weekday: "short" });

/** A card beside the name on desktop, a short strip under the actions on phones. */
export async function PassCard() {
  const passes = await getNextPasses();
  if (!passes) return null; // never show old data as if it were live
  const heading = (
    <p className="label flex items-center gap-2 pl-[3px] text-muted">
      <i className="dot" />
      Next visible ISS pass · {home.city}
    </p>
  );

  return (
    <aside
      aria-label="International Space Station"
      data-pass-card
      className="col-span-4 col-start-9 row-span-4 row-start-2 self-start rounded-lg border border-line bg-surface px-3.5 py-3 max-lg:mt-[22px] lg:mt-3 lg:rounded-[10px] lg:px-5 lg:py-[18px]"
    >
      {heading}
      <Upcoming
        ends={passes.map(({ end }) => +end)}
        fallback={
          <p className="mt-1 text-sm text-body lg:mt-2.5 lg:text-base">
            None this week. It still flies over, just not in the dark.
          </p>
        }
      >
        {passes.map((pass) => (
          <Pass key={+pass.start} pass={pass} />
        ))}
      </Upcoming>
    </aside>
  );
}

function Pass({ pass }: { pass: IssPass }) {
  const minutes = `${Math.max(1, Math.round((+pass.end - +pass.start) / 60_000))} min`;

  return (
    <>
      <p className="mt-1 text-sm text-muted lg:hidden">
        <b className="font-medium text-ink">
          {passDay(pass)} {passTime(pass)}
        </b>{" "}
        ·{" "}
        <span className="num text-xs leading-none text-ink">
          <Countdown start={+pass.start} />
        </span>{" "}
        · {minutes} · look {pass.direction}
      </p>
      <div className="max-lg:hidden">
        <p className="mt-2.5 mb-1.5 text-[28px] leading-none font-medium tracking-[-0.02em] text-body tabular-nums">
          {passDay(pass)} {passTime(pass)}
        </p>
        <p className="num mb-2 text-[15px] text-ink">
          <Countdown start={+pass.start} />
        </p>
        <p className="text-sm text-muted">
          Look {pass.direction}. A bright dot that moves and never blinks.
        </p>
        <dl className="mt-3.5 grid grid-cols-3 gap-2 pt-2">
          {[
            ["Duration", minutes],
            ["Max elev.", `${pass.maxElevation}°`],
            ["Altitude", `${pass.altitudeKm} km`],
          ].map(([name, value]) => (
            <div key={name}>
              <dt className="label text-muted">{name}</dt>
              <dd className="num mt-0.5 text-[13px] text-body">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
