import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { home } from "@/site.config";

export async function GET(req: Request) {
  if (isRateLimited(`moon:${clientIp(req.headers)}`, 30, 60_000)) {
    return tooManyRequests();
  }

  const appId = process.env.ASTRONOMY_APP_ID;
  const apiKey = process.env.ASTRONOMY_API_KEY;
  if (!appId || !apiKey) {
    return Response.json({ error: "Moon service unavailable" }, { status: 503 });
  }

  const url = new URL(req.url);
  const rawLat = url.searchParams.get("lat");
  const rawLon = url.searchParams.get("lon");
  const lat = rawLat !== null ? Number(rawLat) : home.lat;
  const lon = rawLon !== null ? Number(rawLon) : home.lon;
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

  //this generates an image of the moon phase based on the current date
  const moonPhaseUrl = `https://api.astronomyapi.com/api/v2/studio/moon-phase`;

  const authString = btoa(`${appId}:${apiKey}`);
  try {
    const response = await fetch(moonPhaseUrl, {
      method: "POST",
      headers: {
        Authorization: `Basic ${authString}`,
        Origin: "https://astronomyapi.com",
      },
      body: JSON.stringify({
        format: "png",
        style: {
          moonStyle: "sketch",
          backgroundStyle: "stars",
          backgroundColor: "red",
          headingColor: "white",
          textColor: "red",
        },
        observer: {
          latitude: lat,
          longitude: lon,
          date: new Date().toISOString(),
        },
        view: {
          type: "portrait-simple",
          orientation: "south-up",
        },
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      return Response.json(
        { error: "Failed to fetch moon phase" },
        { status: 502 }
      );
    }

    return Response.json(await response.json());
  } catch {
    return Response.json(
      { error: "Failed to fetch moon phase" },
      { status: 502 }
    );
  }
}
