import { trackSatellite, type Tle } from "./orbit";

/** Fetches the orbit once. After that the browser works out every position. */
export async function watchIss() {
  const response = await fetch("/api/iss");
  if (!response.ok) throw new Error(String(response.status));
  const { tle } = (await response.json()) as { tle: Tle | null };
  if (!tle) throw new Error("No orbit data");
  return trackSatellite(tle);
}
