import { prepare } from "@/lib/content-renderer";
import { disclosure, getNote } from "@/lib/data/notes";
import { toMarkdown } from "@/lib/to-markdown";
import { person, siteUrl } from "@/site.config";

export const revalidate = 3600;
export const generateStaticParams = () => [];

/** A note as Markdown, at /blog/<slug>.md; see the rewrite in next.config.ts */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const note = await getNote((await params).slug);
  if (!note) return new Response("Not found", { status: 404 });

  const ready = prepare(note.content, note.title);
  const date = (note.publishedAt ?? note.createdAt).toISOString().slice(0, 10);
  const about = [person.name, date, note.category?.name].filter(Boolean);
  const text = [
    `# ${note.title}`,
    note.shortDesc && `> ${note.shortDesc.trim().replace(/\n+/g, " ")}`,
    `${about.join(" · ")}  \n${siteUrl}/blog/${note.slug}`,
    ready && toMarkdown(ready.body, ready.shift),
    note._count.runs > 0 && `*${disclosure}*`,
  ];
  return new Response(`${text.filter(Boolean).join("\n\n")}\n`, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The page itself is the one to find in a search
      "X-Robots-Tag": "noindex",
    },
  });
}
