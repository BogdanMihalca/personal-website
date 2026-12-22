import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { home } from "@/site.config";

const UNITS = ["standard", "metric", "imperial"];

export async function GET(req: Request) {
  if (isRateLimited(`weather:${clientIp(req.headers)}`, 30, 60_000)) {
    return tooManyRequests();
  }

  const apiKey = process.env.OPEN_WEATHER_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "No weather data" }, { status: 503 });
  }

  const { searchParams } = new URL(req.url);
  const latRaw = searchParams.get("lat");
  const lonRaw = searchParams.get("lon");
  const unit = searchParams.get("unit") ?? "";

  let locationParams: Record<string, string>;
  if (latRaw !== null || lonRaw !== null) {
    const lat = Number(latRaw);
    const lon = Number(lonRaw);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return Response.json({ error: "Invalid coordinates" }, { status: 400 });
    }
    locationParams = { lat: String(lat), lon: String(lon) };
  } else {
    locationParams = { q: (searchParams.get("q") ?? "").trim().slice(0, 100) || home.city };
  }

  // Built with URLSearchParams so input cannot add or override parameters
  const params = new URLSearchParams({
    ...locationParams,
    units: UNITS.includes(unit) ? unit : "metric",
    appid: apiKey,
  });

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?${params}`,
      { cache: "no-store", signal: AbortSignal.timeout(5000) }
    );
    if (!response.ok) {
      // An unknown city is the visitor's typo, anything else is our problem
      const status = response.status === 404 ? 404 : 502;
      return Response.json({ error: "No weather data" }, { status });
    }
    return Response.json(await response.json());
  } catch {
    return Response.json({ error: "No weather data" }, { status: 502 });
  }
}
