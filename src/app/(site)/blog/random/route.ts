import { getAnyNote } from "@/lib/data/notes";

export const dynamic = "force-dynamic";

/** Off to some note, for "Surprise me". Works without JavaScript. */
export async function GET() {
  const slug = await getAnyNote();
  return new Response(null, {
    status: 307,
    headers: {
      Location: slug ? `/blog/${slug}` : "/blog",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
