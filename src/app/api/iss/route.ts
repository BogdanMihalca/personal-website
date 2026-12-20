import { after } from "next/server";
import { getOrbit, refreshOrbit } from "@/lib/iss";

// Answers from the database, not from a copy made during the build
export const dynamic = "force-dynamic";

/**
 * The stored ISS orbit. The browser works out the position from it, so nothing
 * polls this route. A refresh, if one is due, happens after the answer is sent.
 */
export async function GET() {
  let tle = await getOrbit();
  if (tle) {
    after(refreshOrbit);
  } else {
    // Nothing to show meanwhile, so this visitor waits for the new one
    await refreshOrbit();
    tle = await getOrbit({ fresh: true });
  }
  return Response.json(
    { tle },
    {
      headers: {
        "Cache-Control": tle ? "public, max-age=3600" : "no-store",
      },
    }
  );
}
