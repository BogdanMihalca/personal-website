import { getNextPass } from "@/lib/iss";
import { home } from "@/site.config";

/** A card beside the name on desktop, a two-line strip under the actions on phones. */
export function PassCard() {
  const pass = getNextPass();

  return (
    <aside
      aria-label="International Space Station"
      className="col-span-4 col-start-9 row-span-3 row-start-2 self-start rounded-lg border border-line bg-surface px-3.5 py-3 max-lg:mt-[22px] lg:mt-3 lg:rounded-[10px] lg:px-5 lg:py-[18px]"
    >
      {!pass && (
        <>
          <p className="label flex items-center gap-2 pl-[3px] text-muted">
            <i className="dot" />
            Next visible ISS pass · {home.city}
          </p>
          <p className="mt-1 text-sm text-body lg:mt-2.5 lg:text-base">
            ISS data is resting. Back soon.
          </p>
        </>
      )}

      {pass && (
        <>
          <div className="lg:hidden">
            <p className="label flex items-center gap-2 pl-[3px] text-[10.5px]">
              <i className="dot" />
              Next ISS pass over {home.city} · {pass.time}
            </p>
            <p className="mt-1 text-sm text-muted">
              {pass.durationMinutes} min · max {pass.maxElevation}° · look{" "}
              {pass.direction}
              {pass.sample && " · sample data"}
            </p>
          </div>
          <div className="max-lg:hidden">
            <p className="label flex items-center gap-2 pl-[3px] text-muted">
              <i className="dot" />
              Next visible ISS pass · {home.city}
            </p>
            <p className="mt-2.5 mb-1.5 text-[28px] leading-none font-medium tracking-[-0.02em] text-body tabular-nums">
              {pass.time}
            </p>
            <p className="text-sm text-muted">
              Look {pass.direction}. Brighter than anything but the Moon.
            </p>
            <dl className="mt-3.5 grid grid-cols-3 gap-2 border-t border-line pt-3">
              {[
                ["Duration", `${pass.durationMinutes} min`],
                ["Max elev.", `${pass.maxElevation}°`],
                ["Altitude", `${pass.altitudeKm} km`],
              ].map(([name, value]) => (
                <div key={name}>
                  <dt className="label text-muted">{name}</dt>
                  <dd className="num mt-0.5 text-[13px] text-body">{value}</dd>
                </div>
              ))}
            </dl>
            {pass.sample && (
              <p className="label mt-3 text-muted">Sample data</p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
