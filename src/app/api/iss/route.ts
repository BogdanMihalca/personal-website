import { after } from "next/server";
import { getOrbit, refreshOrbit } from "@/lib/iss";

// Answers from the database, not from a copy made during the build
export const dynamic = "force-dynamic";

/**
 * The stored ISS orbit. The browser works out the position from it, so nothing
 * polls this route. A refresh, if one is due, happens after the answer is sent.
 */
export async function GET() {
  after(refreshOrbit);
  const tle = await getOrbit();
  return Response.json(
    { tle },
    { headers: { "Cache-Control": "public, max-age=3600" } }
  );
}
