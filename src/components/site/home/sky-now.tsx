"use client";

import { useSyncExternalStore } from "react";
import type { SkyReport } from "@/lib/sky-report.types";
import { home } from "@/site.config";

/** Undefined while asking, null without an answer */
let report: SkyReport | null | undefined;
let asked = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

async function refresh() {
  if (document.hidden || Date.now() - asked < 10 * 60_000) return;
  asked = Date.now();
  try {
    const response = await fetch("/api/sky");
    if (!response.ok) throw new Error("Sky fetch failed");
    report = await response.json();
    if (!report) asked = Date.now() - 9 * 60_000;
  } catch {
    report = null;
    asked = Date.now() - 9 * 60_000;
  }
  listeners.forEach((tell) => tell());
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  if (listeners.size === 1) {
    void refresh();
    timer = setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
  }
  return () => {
    listeners.delete(tell);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
      document.removeEventListener("visibilitychange", refresh);
    }
  };
};

const useReport = () =>
  useSyncExternalStore(
    subscribe,
    () => report,
    () => undefined
  );

const CLOUD =
  "M7 19a4 4 0 0 1-.5-7.97 5.5 5.5 0 0 1 10.6-1.1A4.6 4.6 0 0 1 17 19z";

/** The first two digits of the code say what it is, the letter day or night. */
function Icon({ code }: { code: string }) {
  const kind = code.slice(0, 2);
  const open = kind === "01" || kind === "02";
  const wet = kind === "09" || kind === "10" || kind === "11";
  return (
    <svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0 lg:size-8"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden
    >
      {open &&
        (code.endsWith("n") ? (
          <path
            d="M14.5 3.5a8.5 8.5 0 1 0 6 12.6 7 7 0 0 1-6-12.6z"
            fill="var(--gold)"
          />
        ) : (
          <circle
            cx={kind === "02" ? 15 : 12}
            cy={kind === "02" ? 9 : 12}
            r="6"
            fill="var(--gold)"
          />
        ))}
      {kind === "50" ? (
        <path d="M4 8h16M6 12h12M4 16h16" stroke="var(--muted)" />
      ) : (
        kind !== "01" && (
          <path
            d={CLOUD}
            fill="color-mix(in srgb, var(--muted) 55%, var(--surface))"
            transform={wet || kind === "13" ? "translate(0 -3)" : undefined}
          />
        )
      )}
      {wet && (
        <path
          d="M8.5 18.5l-1 3M12.5 18.5l-1 3M16.5 18.5l-1 3"
          stroke="var(--accent)"
        />
      )}
      {kind === "13" && (
        <path d="M8 20h.01M12 21.5h.01M16 20h.01" stroke="var(--accent)" />
      )}
    </svg>
  );
}

const sentence = (text: string) => text[0].toUpperCase() + text.slice(1);

/** The weather now. Its room is kept while it loads, so nothing jumps. */
export function SkyNow() {
  const sky = useReport();
  return (
    <div className="flex h-5 items-center gap-2 text-sm text-muted lg:mt-2.5 lg:h-9 lg:gap-3">
      {sky === null && "No weather report right now."}
      {sky && (
        <>
          <Icon code={sky.icon} />
          <span className="lg:hidden">{home.city}</span>
          <p className="font-medium text-ink tabular-nums lg:text-[28px] lg:leading-none lg:tracking-[-0.02em] lg:text-body">
            {sky.temp}°
          </p>
          <p className="min-w-0 truncate lg:leading-snug">
            {sentence(sky.text)}
            <span className="lg:hidden"> · </span>
            <span className="lg:block lg:first-letter:uppercase">
              wind {sky.wind} km/h
            </span>
          </p>
        </>
      )}
    </div>
  );
}

const HOUR = 3_600_000;

/** Whether clouds will be in the way. Past the forecast, what to look for. */
export function PassOdds({ start }: { start: number }) {
  const clouds = useReport()?.clouds;
  const nearest = clouds?.length
    ? clouds.reduce((best, next) =>
        Math.abs(next[0] - start) < Math.abs(best[0] - start) ? next : best
      )
    : undefined;
  if (!nearest || Math.abs(nearest[0] - start) > 2 * HOUR) {
    return "A bright dot that moves and never blinks.";
  }
  if (nearest[1] <= 30) return "Clear sky then, so it should be easy to spot.";
  if (nearest[1] <= 70) return "Some clouds then, but still worth a look.";
  return "Clouds will probably hide it this time.";
}
