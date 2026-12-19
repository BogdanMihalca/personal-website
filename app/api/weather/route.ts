const UNITS = ["standard", "metric", "imperial"];

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  const unit = searchParams.get("unit") ?? "";

  // Built with URLSearchParams so input cannot add or override parameters
  const params = new URLSearchParams({
    ...(lat && lon
      ? { lat, lon }
      : { q: searchParams.get("q") || "Oradea" }),
    units: UNITS.includes(unit) ? unit : "metric",
    appid: process.env.OPEN_WEATHER_API_KEY ?? "",
  });

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?${params}`
  );
  const data = await response.json();
  return new Response(JSON.stringify(data), { status: 200 });
}
