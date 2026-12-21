import type { CityConfig, LiveWeather, WeatherCondition } from "./types";

const KEEP = 15 * 60_000;
const RETRY = 60_000;
const STORE = "city-weather:";

/** What the sky of a scene is made of. Everything from 0 to 1 but the wind. */
export interface Sky {
  condition: WeatherCondition;
  cloud: number;
  rain: number;
  snow: number;
  fog: number;
  /** Lightning now and then */
  storm: boolean;
  /** Where the wind blows to: east is +x, south is +z. 1 is about 40 km/h. */
  wind: [x: number, z: number];
}

export type WeatherChoice = "live" | "clear" | "cloudy" | "rain" | "fog";

export const conditionNames: Record<WeatherCondition, string> = {
  clear: "Clear",
  "partly-cloudy": "Partly cloudy",
  overcast: "Overcast",
  rain: "Rain",
  storm: "Thunderstorm",
  fog: "Fog",
  snow: "Snow",
};

const points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export const compass = (degrees: number) =>
  points[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];

function windOf(kmh: number, from: number): Sky["wind"] {
  const strength = Math.min(1.4, kmh / 40);
  const angle = (from * Math.PI) / 180;
  return [-Math.sin(angle) * strength, Math.cos(angle) * strength];
}

const BREEZE = windOf(10, 235);
const stillSkies: Record<Exclude<WeatherChoice, "live">, Omit<Sky, "wind">> = {
  clear: {
    condition: "clear",
    cloud: 0.12,
    rain: 0,
    snow: 0,
    fog: 0,
    storm: false,
  },
  cloudy: {
    condition: "overcast",
    cloud: 0.85,
    rain: 0,
    snow: 0,
    fog: 0.08,
    storm: false,
  },
  rain: {
    condition: "rain",
    cloud: 0.95,
    rain: 0.8,
    snow: 0,
    fog: 0.18,
    storm: false,
  },
  fog: {
    condition: "fog",
    cloud: 0.5,
    rain: 0,
    snow: 0,
    fog: 1,
    storm: false,
  },
};

/** Without a report, and by choice, the sky is made up. The wind stays real. */
export function skyFor(choice: WeatherChoice, live: LiveWeather | null): Sky {
  const wind = live ? windOf(live.windSpeedKmh, live.windDirectionDeg) : BREEZE;
  if (choice !== "live") return { ...stillSkies[choice], wind };
  if (!live) return { ...stillSkies.clear, wind };
  const { condition, strength, cloudCover } = live;
  const wet = condition === "rain" || condition === "storm";
  return {
    condition,
    cloud: Math.max(cloudCover / 100, wet ? 0.8 : 0.05),
    rain: wet ? strength : 0,
    snow: condition === "snow" ? strength : 0,
    fog: condition === "fog" ? strength : wet ? 0.18 : 0,
    storm: condition === "storm",
    wind,
  };
}

interface Kept {
  until: number;
  report: Promise<LiveWeather | null>;
}
const kept = new Map<string, Kept>();

async function ask({ id }: CityConfig): Promise<LiveWeather> {
  const response = await fetch(`/api/weather/${id}`, {
    signal: AbortSignal.timeout(6000),
  });
  const report: LiveWeather | null = response.ok ? await response.json() : null;
  if (!report) throw new Error(`No weather (${response.status})`);
  return report;
}

function saved(id: string): LiveWeather | null {
  try {
    const report: LiveWeather | null = JSON.parse(
      sessionStorage.getItem(STORE + id) ?? "null"
    );
    return report && Date.now() - report.fetchedAt < KEEP ? report : null;
  } catch {
    return null;
  }
}

/** The weather in a city now, or null without an answer. Kept for 15 minutes. */
export function getWeather(city: CityConfig): Promise<LiveWeather | null> {
  const now = Date.now();
  const last = kept.get(city.id);
  if (last && last.until > now) return last.report;
  const stored = saved(city.id);
  if (stored) {
    const report = Promise.resolve(stored);
    kept.set(city.id, { until: stored.fetchedAt + KEEP, report });
    return report;
  }
  const entry: Kept = {
    until: now + KEEP,
    report: ask(city)
      .then((report) => {
        try {
          sessionStorage.setItem(STORE + city.id, JSON.stringify(report));
        } catch {
          // private mode: the memory is enough
        }
        return report;
      })
      .catch(() => {
        entry.until = Date.now() + RETRY;
        return null;
      }),
  };
  kept.set(city.id, entry);
  return entry.report;
}
