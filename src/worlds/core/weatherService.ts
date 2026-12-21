import type { CityConfig, LiveWeather, WeatherCondition } from "./types";

const KEEP = 15 * 60_000;
const RETRY = 60_000;
const STORE = "world-weather:";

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

/** The codes of the World Meteorological Organization, as Open-Meteo uses them */
export function conditionOf(code: number): WeatherCondition {
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 51) return "rain";
  if (code === 45 || code === 48) return "fog";
  if (code === 3) return "overcast";
  if (code === 2) return "partly-cloudy";
  return "clear";
}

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
  const { condition, wmoCode, cloudCover } = live;
  const heavy = [55, 65, 67, 75, 82, 86, 96, 99].includes(wmoCode);
  const light = [51, 53, 56, 61, 71, 80, 85].includes(wmoCode);
  const falls = heavy ? 1 : light ? 0.45 : 0.75;
  const wet = condition === "rain" || condition === "storm";
  return {
    condition,
    cloud: Math.max(cloudCover / 100, wet ? 0.8 : 0.05),
    rain: wet ? falls : 0,
    snow: condition === "snow" ? falls : 0,
    fog: condition === "fog" ? 1 : wet ? 0.18 : 0,
    storm: condition === "storm",
    wind,
  };
}

interface Kept {
  until: number;
  report: Promise<LiveWeather | null>;
}
const kept = new Map<string, Kept>();

interface Answer {
  current: {
    temperature_2m: number;
    weather_code: number;
    cloud_cover: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    is_day: number;
  };
  daily: { sunrise: string[]; sunset: string[] };
}

async function ask({ coordinates }: CityConfig): Promise<LiveWeather> {
  const query = new URLSearchParams({
    latitude: String(coordinates.lat),
    longitude: String(coordinates.lng),
    current:
      "temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,is_day",
    daily: "sunrise,sunset",
    timezone: "auto",
  });
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?${query}`,
    { signal: AbortSignal.timeout(6000), referrerPolicy: "no-referrer" }
  );
  if (!response.ok) throw new Error(`No weather (${response.status})`);
  const { current, daily }: Answer = await response.json();
  return {
    temperatureC: current.temperature_2m,
    wmoCode: current.weather_code,
    condition: conditionOf(current.weather_code),
    cloudCover: current.cloud_cover,
    windSpeedKmh: current.wind_speed_10m,
    windDirectionDeg: current.wind_direction_10m,
    isDay: current.is_day === 1,
    sunriseIso: daily.sunrise[0],
    sunsetIso: daily.sunset[0],
    fetchedAt: Date.now(),
  };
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
