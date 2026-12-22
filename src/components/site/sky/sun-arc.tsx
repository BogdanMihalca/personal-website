"use client";

import {
  useRef,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { clockOf, heightAt, skyAt, type Sky, type SunTimes } from "@/lib/sun-path";
import { hourIn } from "@/lib/time";
import { home } from "@/site.config";
import { setSkyHour, useSkyHour } from "./hour";

const W = 220;
const H = 76;
const SIDE = 10; // room for the whole sun at both ends
const TOP = 12;
const REACH = (H - TOP - 12) / 2;

const names: Record<Sky, string> = {
  dawn: "Dawn",
  day: "Day",
  golden: "Golden hour",
  night: "Night",
};

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
};

/** The hour at the station, or the one being previewed. Null on the server. */
export function useShownHour() {
  const preview = useSkyHour();
  const live = useSyncExternalStore(
    subscribe,
    () => hourIn(home.timeZone), // moves once a minute
    () => null
  );
  return { hour: preview ?? live, preview };
}

const xAt = (hour: number) => SIDE + (hour / 24) * (W - 2 * SIDE);

function line(from: number, to: number, sun: SunTimes) {
  const steps = 32;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const hour = from + ((to - from) * i) / steps;
    const y = TOP + REACH * (1 - heightAt(hour, sun));
    return `${i ? "L" : "M"}${xAt(hour).toFixed(1)} ${y.toFixed(1)}`;
  }).join("");
}

interface SunArcProps extends SunTimes {
  /** Sends the sun once from sunrise to sunset */
  wholeDay?: boolean;
  /** The zone after the time for screen readers, such as CET */
  zone: string;
}

/**
 * The sun's way through today, from midnight to midnight, with the horizon in
 * between. Dragging the sun or the moon along it moves the sky of the site.
 */
export function SunArc({ sunrise, sunset, wholeDay, zone }: SunArcProps) {
  const sun = { sunrise, sunset };
  const { hour } = useShownHour();
  const root = useRef<SVGSVGElement>(null);
  /** Where a press began, and whether it has become a drag */
  const press = useRef<{ x: number; y: number; drags: boolean } | null>(null);
  const horizon = TOP + REACH * (1 - heightAt(sunrise, sun));
  const day = hour !== null && hour >= sunrise && hour < sunset;
  const minutes = Math.round((hour ?? 12) * 60);

  const set = (next: number) =>
    setSkyHour(Math.min(1440, Math.max(0, Math.round(next))) / 60);

  const point = (event: PointerEvent) => {
    const { left, width } = root.current!.getBoundingClientRect();
    const x = ((event.clientX - left) / width) * W;
    // Five minutes at a time, so the clock does not flicker
    set(Math.round((((x - SIDE) / (W - 2 * SIDE)) * 1440) / 5) * 5);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 60 : 15;
    if (event.key === "ArrowRight" || event.key === "ArrowUp")
      set(minutes + step);
    else if (event.key === "ArrowLeft" || event.key === "ArrowDown")
      set(minutes - step);
    else if (event.key === "PageUp") set(minutes + 60);
    else if (event.key === "PageDown") set(minutes - 60);
    else if (event.key === "Home") set(0);
    else if (event.key === "End") set(1440);
    else if (event.key === "Escape") setSkyHour(null);
    else return;
    event.preventDefault();
  };

  const x = hour === null ? 0 : xAt(hour);
  const y = hour === null ? 0 : TOP + REACH * (1 - heightAt(hour, sun));

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={`Preview ${home.city} time of day`}
      aria-valuemin={0}
      aria-valuemax={1440}
      aria-valuenow={minutes}
      aria-valuetext={
        hour === null
          ? "Live time"
          : `${clockOf(hour)} ${zone} · ${names[skyAt(hour, sun)]}`
      }
      className="sun-arc"
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        // A finger may be about to scroll: it only counts once it moves
        // sideways, or lifts where it came down
        const drags = event.pointerType !== "touch";
        press.current = { x: event.clientX, y: event.clientY, drags };
        event.currentTarget.setPointerCapture(event.pointerId);
        if (drags) point(event);
      }}
      onPointerMove={(event) => {
        const from = press.current;
        if (!from) return;
        const across = Math.abs(event.clientX - from.x);
        from.drags ||=
          across > 6 && across > Math.abs(event.clientY - from.y);
        if (from.drags) point(event);
      }}
      onPointerUp={() => (press.current = null)}
      onPointerCancel={() => (press.current = null)}
      onClick={(event) => point(event as unknown as PointerEvent)}
    >
      <svg ref={root} viewBox={`0 0 ${W} ${H}`} aria-hidden>
        <path className="arc-night" d={line(0, 24, sun)} />
        <path className="arc-day" d={line(sunrise, sunset, sun)} />
        <line className="arc-horizon" x1="0" x2={W} y1={horizon} y2={horizon} />
        {wholeDay && (
          <circle
            r="7"
            fill="var(--gold)"
            className="day-run"
            style={{ offsetPath: `path("${line(sunrise, sunset, sun)}")` }}
          />
        )}
        {hour !== null && !wholeDay && (
          <g className="arc-body" transform={`translate(${x} ${y})`}>
            <circle className="arc-ring" r="12" />
            {day ? (
              <circle r="7" fill="var(--gold)" />
            ) : (
              <g fill="var(--ink)">
                {/* The dark side, so it reads as a whole moon */}
                <circle r="8" opacity="0.16" />
                <path d="M1-8A8 8 0 1 0 7.4 3 6.6 6.6 0 0 1 1-8z" />
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}
