"use client";

import type { PassBook } from "@/lib/iss-passes";
import { Countdown } from "../countdown";
import { passTime, useNextPass } from "../use-pass";
import { PassOdds } from "./sky-now";

/** When, where to look and for how long */
export function PassFacts({ book }: { book: PassBook }) {
  const { pass } = useNextPass(book);
  if (!pass)
    return (
      <p className="mt-1 text-sm text-body lg:mt-2.5 lg:text-base">
        None this week. It still flies over, just not in the dark.
      </p>
    );
  const minutes = `${Math.max(1, Math.round((pass.end - pass.start) / 60_000))} min`;

  return (
    <>
      <p className="mt-1 text-sm text-muted lg:hidden">
        <b className="font-medium text-ink">{passTime(pass)}</b> ·{" "}
        <span className="num text-xs leading-none text-ink">
          <Countdown book={book} />
        </span>{" "}
        · {minutes} · look {pass.direction}
      </p>
      <div className="max-lg:hidden">
        <div className="mt-2.5 mb-2 flex items-baseline justify-between gap-3">
          <p className="text-[28px] leading-none font-medium tracking-[-0.02em] text-body tabular-nums">
            {passTime(pass)}
          </p>
          <p className="num text-[15px] text-ink">
            <Countdown book={book} />
          </p>
        </div>
        <p className="text-sm text-muted">
          Look {pass.direction}. <PassOdds start={pass.start} />
        </p>
        <dl className="mt-3.5 grid grid-cols-3 gap-2 pt-2">
          {[
            ["Duration", minutes],
            ["Max elev.", `${pass.peak}°`],
            ["Altitude", `${pass.altitudeKm} km`],
          ].map(([name, value]) => (
            <div key={name}>
              <dt className="meta text-muted">{name}</dt>
              <dd className="num mt-0.5 text-[13px] text-body">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
