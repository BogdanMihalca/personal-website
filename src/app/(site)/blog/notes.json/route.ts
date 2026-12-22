import { getNoteTitles } from "@/lib/data/notes";

// The build runs where the database can't be reached, so this waits for a visit
export const dynamic = "force-dynamic";

/** Every published note, for the command palette. */
export async function GET() {
  return Response.json(await getNoteTitles(), {
    headers: { "X-Robots-Tag": "noindex" },
  });
}
