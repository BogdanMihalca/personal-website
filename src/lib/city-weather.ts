import "server-only";

import type {
  CityConfig,
  LiveWeather,
  WeatherCondition,
} from "@/worlds/core/types";

const KEEP = 10 * 60_000;

interface Reading {
  main: { temp: number };
  weather: { id: number; icon: string }[];
  clouds: { all: number };
  wind: { speed: number; deg?: number };
}

/** The codes are listed at openweathermap.org/weather-conditions */
function conditionOf(code: number): WeatherCondition {
  if (code < 300) return "storm";
  if (code < 600) return "rain";
  if (code < 700) return "snow";
  if (code === 701 || code === 741) return "fog";
  if (code === 804) return "overcast";
  if (code === 802 || code === 803) return "partly-cloudy";
  return "clear";
}

const HEAVY = [202, 212, 221, 232, 302, 312, 314, 502, 503, 504, 522, 602, 622];
/** Mist is the light kind of fog */
const LIGHT = [200, 210, 230, 300, 310, 500, 520, 600, 612, 615, 620, 701];

function strengthOf(code: number) {
  if (HEAVY.includes(code) || code === 741) return 1;
  return LIGHT.includes(code) ? 0.45 : 0.75;
}

async function load({ coordinates }: CityConfig): Promise<LiveWeather> {
  const params = new URLSearchParams({
    lat: String(coordinates.lat),
    lon: String(coordinates.lng),
    units: "metric",
    appid: process.env.OPEN_WEATHER_API_KEY ?? "",
  });
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${params}`,
    { cache: "no-store", signal: AbortSignal.timeout(5000) }
  );
  if (!response.ok) throw new Error(`No weather (${response.status})`);
  const { main, weather, clouds, wind }: Reading = await response.json();
  const { id, icon } = weather[0];
  return {
    temperatureC: main.temp,
    condition: conditionOf(id),
    strength: strengthOf(id),
    cloudCover: clouds.all,
    windSpeedKmh: wind.speed * 3.6,
    windDirectionDeg: wind.deg ?? 0,
    isDay: icon.endsWith("d"),
    fetchedAt: Date.now(),
  };
}

const kept = new Map<
  string,
  { until: number; report: Promise<LiveWeather | null> }
>();

/** The sky over a model city. All visitors share one answer for ten minutes. */
export function getCityWeather(city: CityConfig): Promise<LiveWeather | null> {
  const last = kept.get(city.id);
  if (last && last.until > Date.now()) return last.report;
  const entry = {
    until: Date.now() + KEEP,
    report: load(city).catch(() => {
      entry.until = Date.now() + 60_000; // try again in a minute
      return null;
    }),
  };
  kept.set(city.id, entry);
  return entry.report;
}
