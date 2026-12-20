import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";

const UNITS = ["standard", "metric", "imperial"];

export async function GET(req: Request) {
  if (isRateLimited(`weather:${clientIp(req.headers)}`, 30, 60_000)) {
    return tooManyRequests();
  }

  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const unit = searchParams.get("unit") ?? "";

  // Built with URLSearchParams so input cannot add or override parameters
  const params = new URLSearchParams({
    ...(lat && lon
      ? { lat, lon }
      : { q: searchParams.get("q")?.slice(0, 100) || "Oradea" }),
    units: UNITS.includes(unit) ? unit : "metric",
    appid: process.env.OPEN_WEATHER_API_KEY ?? "",
  });

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${params}`
  );
  if (!response.ok) {
    // An unknown city is the visitor's typo, anything else is our problem
    const status = response.status === 404 ? 404 : 502;
    return Response.json({ error: "No weather data" }, { status });
  }
  return Response.json(await response.json());
}
