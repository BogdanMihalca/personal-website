import { getFeedNotes } from "@/lib/data/notes";
import { pages } from "@/content/pages";
import { shareImage } from "@/lib/seo";
import { person, siteUrl } from "@/site.config";

// The build runs where the database can't be reached, so this waits for a visit
export const dynamic = "force-dynamic";

const escapeXml = (text: string) =>
  text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export async function GET() {
  const notes = await getFeedNotes();
  const items = notes.map((note) => {
    const url = escapeXml(`${siteUrl}/blog/${note.slug}`);
    const desc = note.shortDesc?.trim() || note.seo?.metaDesc?.trim();
    return `    <item>
      <title>${escapeXml(note.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${(note.publishedAt ?? note.createdAt).toUTCString()}</pubDate>${
        note.category
          ? `\n      <category>${escapeXml(note.category.name)}</category>`
          : ""
      }${
        desc ? `\n      <description>${escapeXml(desc)}</description>` : ""
      }
      <media:content url="${escapeXml(siteUrl + shareImage(`/blog/${note.slug}`))}" medium="image" type="image/png" width="1200" height="630"/>
    </item>`;
  });

  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(`${person.name} · Notes`)}</title>
    <link>${siteUrl}/blog</link>
    <description>${escapeXml(pages["/blog"].description)}</description>
    <language>en</language>
    <atom:link href="${siteUrl}/blog/rss.xml" rel="self" type="application/rss+xml"/>
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(feed, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
