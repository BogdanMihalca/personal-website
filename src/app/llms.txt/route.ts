import { products } from "@/content/work";
import { getFeedNotes } from "@/lib/data/notes";
import { home, person, siteUrl } from "@/site.config";

// The build runs where the database can't be reached, so this waits for a visit
export const dynamic = "force-dynamic";

const escapeLinkText = (text: string) =>
  text
    .replace(/[\r\n]+/g, " ")
    .replace(/\]/g, "\\]")
    .trim();

/** A short bio with the key pages, for AI assistants. See https://llmstxt.org */
export async function GET() {
  // The summary still helps without the notes
  const notes = await getFeedNotes().catch(() => []);
  const content = `# ${person.name}

> ${person.role} in ${home.city}. Production fintech work for clients, plus his own live products: ${new Intl.ListFormat("en").format(products.map(({ name }) => name))}. Shipping since ${person.shippingSince}. Speaks English, Romanian and Spanish.

## Products

${products.map((item) => `- [${escapeLinkText(item.name)}](${siteUrl}/work/${item.slug}): ${item.summary} Live at ${item.url}`).join("\n")}

## Pages

- [Work](${siteUrl}/work): products and case studies
- [Notes](${siteUrl}/blog): personal notes on code, AI, coffee, places and life ([RSS](${siteUrl}/blog/rss.xml))
- [About](${siteUrl}/about): background, timeline and education
- [CV](${siteUrl}/cv.pdf): PDF
- [Contact](${siteUrl}/contact): ${person.email}

## Newest notes

Every note is also there as Markdown: add .md to its address.

${notes.map(({ slug, title }) => `- [${escapeLinkText(title)}](${siteUrl}/blog/${slug}.md)`).join("\n")}
`;

  return new Response(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
