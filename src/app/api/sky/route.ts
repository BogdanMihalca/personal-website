import { getSkyReport } from "@/lib/sky-report";

export const dynamic = "force-dynamic";

/** The weather over home for the card in the hero, or null without an answer. */
export async function GET() {
  const report = await getSkyReport();
  return Response.json(report, {
    headers: { "Cache-Control": report ? "public, max-age=300" : "no-store" },
  });
}
