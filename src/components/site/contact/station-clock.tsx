"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
};

/** The hour in the station's time zone, as a number like 14.5 */
const hourIn = (timeZone: string) => {
  const [hours, minutes] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  })
    .format()
    .split(":")
    .map(Number);
  return hours + minutes / 60;
};

/** A short note on what the day there probably looks like */
function note(hour: number): string {
  if (hour < 7) return "Asleep. The ISS is still up, though.";
  if (hour < 9) return "Morning coffee, then code.";
  if (hour < 13) return "Deep work. Replies come between blocks.";
  if (hour < 15) return "Lunch break, back at the desk soon.";
  if (hour < 19) return "Working hours. Replies come fastest now.";
  if (hour < 21) return "Out training. Back online later.";
  return "Evening here. Replies tomorrow morning.";
}

interface StationClockProps {
  timeZone: string;
  /** The line on what the hour there looks like; on by default */
  note?: boolean;
  /** "Local time" above the clock; the tile on /about names the city instead */
  label?: string;
  /** Sunrise and sunset there today, as hours like 8.2 and 17.4 */
  sunrise: number;
  sunset: number;
  /** Sends the sun once from sunrise to sunset */
  wholeDay?: boolean;
}

const W = 220;
const H = 76;
// Room for the whole sun or moon at both ends of the arc and at the top
const BASE = H - 14;
const RX = W / 2 - 18;
const RY = BASE - 12;
const ARC = `M${W / 2 - RX} ${BASE}A${RX} ${RY} 0 0 1 ${W / 2 + RX} ${BASE}`;

/** Local time, the sun (or moon) on its arc, and a note on the hour. */
export function StationClock({
  timeZone,
  sunrise,
  sunset,
  note: withNote = true,
  label = "Local time",
  wholeDay,
}: StationClockProps) {
  const hour = useSyncExternalStore(
    subscribe,
    () => hourIn(timeZone), // moves once a minute
    () => null
  );
  const time = useSyncExternalStore(
    subscribe,
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(),
    () => "--:--"
  );

  const day = hour !== null && hour >= sunrise && hour < sunset;
  // Day: from sunrise to sunset. Night: from sunset over midnight to sunrise.
  const share =
    hour === null
      ? 0.5
      : day
        ? (hour - sunrise) / (sunset - sunrise)
        : ((hour - sunset + 24) % 24) / (24 - (sunset - sunrise));
  // Along a half ellipse that fits the drawing, the sun's 7 px included
  const angle = Math.PI * (1 - share);
  const x = W / 2 + Math.cos(angle) * RX;
  const y = BASE - Math.sin(angle) * RY;

  return (
    <div>
      <div className="flex items-end justify-between gap-3 md:gap-4">
        <div className="min-w-0">
          <p className="label text-muted">{label}</p>
          <p className="num mt-1 text-[23px] leading-none whitespace-nowrap text-ink md:text-[28px]">
            {time}
          </p>
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-[116px] min-w-0 shrink overflow-visible md:w-[180px]"
          role="img"
          aria-label={
            hour === null ? "Sun and moon" : day ? "The sun is up" : "Night"
          }
        >
          <path
            d={ARC}
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.5"
            strokeDasharray="1.5 6"
            strokeLinecap="round"
          />
          <line
            x1="0"
            x2={W}
            y1={BASE}
            y2={BASE}
            stroke="var(--line)"
            strokeWidth="1"
          />
          {wholeDay && (
            <circle
              r="7"
              fill="var(--gold)"
              className="day-run"
              style={{ offsetPath: `path("${ARC}")` }}
            />
          )}
          {hour !== null &&
            !wholeDay &&
            (day ? (
              <circle cx={x} cy={y} r="7" fill="var(--gold)" />
            ) : (
              <g fill="var(--ink)">
                {/* The dark side, so it reads as a whole moon */}
                <circle cx={x} cy={y} r="8" opacity="0.16" />
                <path
                  d={`M${x + 1} ${y - 8}A8 8 0 1 0 ${x + 7.4} ${y + 3} 6.6 6.6 0 0 1 ${x + 1} ${y - 8}z`}
                />
              </g>
            ))}
        </svg>
      </div>
      {withNote && (
        <p className="mt-3 text-body">{hour === null ? "" : note(hour)}</p>
      )}
    </div>
  );
}
