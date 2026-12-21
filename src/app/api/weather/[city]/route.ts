import { getCityWeather } from "@/lib/city-weather";
import { findCity } from "@/worlds/core/registry";

/** The weather in one of the model cities, or null without an answer. */
export async function GET(
  _: Request,
  { params }: { params: Promise<{ city: string }> }
) {
  const city = findCity((await params).city);
  if (!city) return Response.json({ error: "No such city" }, { status: 404 });
  const report = await getCityWeather(city);
  return Response.json(report, {
    headers: { "Cache-Control": report ? "public, max-age=300" : "no-store" },
  });
}
