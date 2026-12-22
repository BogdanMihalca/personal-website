"use client";

import { useSyncExternalStore } from "react";
import { clockOf, type SunTimes } from "@/lib/sun-path";
import { formatClock } from "@/lib/time";
import { setSkyHour } from "../sky/hour";
import { SunArc, useShownHour } from "../sky/sun-arc";

const subscribe = () => () => {};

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

interface StationClockProps extends SunTimes {
  timeZone: string;
  /** The line on what the hour there looks like; on by default */
  note?: boolean;
  /** "Local time" above the clock; the tile on /about names the city instead */
  label?: string;
  /** Sends the sun once from sunrise to sunset */
  wholeDay?: boolean;
}

/**
 * Local time, the sun (or moon) on its arc, and a note on the hour. Dragging the
 * sun previews another hour, and "Live" goes back to the real one.
 */
export function StationClock({
  timeZone,
  sunrise,
  sunset,
  note: withNote = true,
  label = "Local time",
  wholeDay,
}: StationClockProps) {
  const { hour, preview } = useShownHour();
  // CET or CEST, from the browser as the clock is
  const zone = useSyncExternalStore(
    subscribe,
    () => formatClock(timeZone, Date.now(), { zone: true }).split(" ")[1] ?? "",
    () => ""
  );

  return (
    <div>
      <div className="station-clock flex items-end justify-between gap-3 md:gap-4">
        <div className="min-w-0">
          <p className="meta flex h-6 items-center gap-2 text-muted">
            {preview === null ? label : "Preview"}
            {preview !== null && (
              <button
                type="button"
                className="live-chip"
                aria-label="Live: back to the time it is now"
                onClick={() => setSkyHour(null)}
              >
                <i className="dot" />
                Live
              </button>
            )}
          </p>
          <p className="num mt-1 text-[23px] leading-none whitespace-nowrap text-ink md:text-[28px]">
            {hour === null ? "--:--" : `${clockOf(hour)} ${zone}`}
          </p>
        </div>
        <SunArc
          sunrise={sunrise}
          sunset={sunset}
          wholeDay={wholeDay}
          zone={zone}
        />
      </div>
      {withNote && (
        <p className="mt-3 min-h-[1.55em] text-body">
          {hour === null ? "" : note(hour)}
        </p>
      )}
    </div>
  );
}
