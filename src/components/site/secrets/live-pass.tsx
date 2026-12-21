"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { home, station } from "@/site.config";
import { Countdown } from "../countdown";
import type { Overhead } from "../iss-signal";

type Locate = Awaited<
  ReturnType<(typeof import("@/lib/iss-live"))["watchIss"]>
>;

const points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const degrees = (radians: number) => Math.round((radians * 180) / Math.PI);
const round = (value: number) => Math.round(value).toLocaleString("en-GB");

const time = (at: number) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(at);

/** What the status bar already knows; see status-bar.tsx */
function read<T>(name: string): T[] {
  const element = document.querySelector<HTMLElement>(`[data-${name}]`);
  try {
    return JSON.parse(element?.dataset[name] ?? "[]");
  } catch {
    return [];
  }
}

/** Where the ISS is this second, seen from the station, and when it is next up. */
export function LivePass({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [locate, setLocate] = useState<{ at: Locate }>();
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [lists] = useState(() => ({
    seen: read<{ start: number; direction: string; peak: number }>("passes"),
    all: read<Overhead>("overhead"),
  }));

  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    let left = false;
    import("@/lib/iss-live")
      .then(({ watchIss }) => watchIss())
      .then(
        (at) => !left && setLocate({ at }),
        () => !left && setFailed(true)
      );
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => {
      left = true;
      clearInterval(timer);
    };
  }, []);

  const at = locate?.at(new Date(now));
  const over = lists.all.find(([start, end]) => now > start && now < end);
  const next = lists.seen.find(({ start }) => start > now);
  const up = !!at && at.elevation > 0;

  const facts = [
    [
      "Direction",
      at &&
        `${points[Math.round(degrees(at.azimuth) / 45) % 8]} ${degrees(at.azimuth)}°`,
    ],
    ["Elevation", at && `${degrees(at.elevation)}°`],
    ["Distance", at && `${round(at.rangeKm)} km`],
    ["Speed", at && `${round(at.speedKmh)} km/h`],
  ] as const;

  return (
    <dialog
      ref={dialog}
      aria-label="ISS, live"
      className="live-pass"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <div className="p-5">
        <div className="flex items-center justify-between gap-4">
          <p className="label flex items-center gap-2 text-muted">
            <i className="dot" /> ISS from {station}
          </p>
          <button type="button" onClick={onClose} className="chip h-7 text-xs">
            Close
          </button>
        </div>
        <p className="mt-3 font-display text-[22px] leading-tight font-semibold tracking-[-0.015em]">
          {over
            ? over[2]
              ? "It's over you right now. Look up."
              : "It's over you right now, out of sight."
            : up
              ? "Just above the horizon."
              : `Below the horizon of ${home.city}.`}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt className="meta text-muted">{name}</dt>
              <dd className="num text-[15px]">
                {value || (failed ? "no data" : "…")}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 border-t border-line pt-3">
          {next ? (
            <>
              <p className="meta text-muted">Next one you can see</p>
              <p className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-4">
                <span>
                  {time(next.start)}, look {next.direction}, up to {next.peak}°
                </span>
                <span className="num text-[14px]">
                  <Countdown start={next.start} />
                </span>
              </p>
            </>
          ) : (
            <p className="text-body">
              None to see this week. It still flies over, just not in the dark.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
