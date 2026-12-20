import { getNoteTitles } from "@/lib/data/notes";

export const revalidate = 3600;

/** Every published note, for the command palette. */
export async function GET() {
  return Response.json(await getNoteTitles(), {
    headers: { "X-Robots-Tag": "noindex" },
  });
}
