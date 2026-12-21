import "server-only";

import { home } from "@/site.config";
import type { SkyReport } from "./sky-report.types";

const KEEP = 10 * 60_000;

interface Reading {
  dt: number;
  main: { temp: number };
  weather: { description: string; icon: string }[];
  clouds: { all: number };
  wind: { speed: number };
}

async function ask<T>(what: "weather" | "forecast"): Promise<T> {
  const params = new URLSearchParams({
    lat: String(home.lat),
    lon: String(home.lon),
    units: "metric",
    appid: process.env.OPEN_WEATHER_API_KEY ?? "",
  });
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/${what}?${params}`,
    { cache: "no-store", signal: AbortSignal.timeout(5000) }
  );
  if (!response.ok) throw new Error(`No ${what} (${response.status})`);
  return response.json();
}

async function load(): Promise<SkyReport> {
  const [now, forecast] = await Promise.all([
    ask<Reading>("weather"),
    // Without it the card still knows the weather now
    ask<{ list: Reading[] }>("forecast").catch(() => ({ list: [] })),
  ]);
  const { description, icon } = now.weather[0];
  return {
    temp: Math.round(now.main.temp),
    text: description,
    icon,
    wind: Math.round(now.wind.speed * 3.6),
    clouds: [now, ...forecast.list].map(({ dt, clouds }) => [
      dt * 1000,
      clouds.all,
    ]),
  };
}

let kept: { until: number; report: Promise<SkyReport | null> } | undefined;

/** The sky over home. All visitors share one answer for ten minutes. */
export function getSkyReport(): Promise<SkyReport | null> {
  if (!kept || kept.until < Date.now()) {
    const entry = {
      until: Date.now() + KEEP,
      report: load().catch(() => {
        entry.until = Date.now() + 60_000; // try again in a minute
        return null;
      }),
    };
    kept = entry;
  }
  return kept.report;
}
