import { products } from "@/content/work";
import { home, person, siteUrl } from "@/site.config";

/** A short bio with the key pages, for AI assistants. See https://llmstxt.org */
export const dynamic = "force-static";

export function GET() {
  const content = `# ${person.name}

> ${person.role} in ${home.city}. Production fintech work for clients, plus two products of his own: ${products.map(({ name }) => name).join(" and ")}. Shipping since ${person.shippingSince}. Speaks English, Romanian and Spanish.

## Products

${products.map((item) => `- [${item.name}](${siteUrl}/work/${item.slug}): ${item.summary} Live at ${item.url}`).join("\n")}

## Pages

- [Work](${siteUrl}/work): products and case studies
- [Notes](${siteUrl}/blog): articles on software, AI and security ([RSS](${siteUrl}/blog/rss.xml))
- [About](${siteUrl}/about): background, timeline and education
- [CV](${siteUrl}/cv.pdf): PDF
- [Contact](${siteUrl}/contact): ${person.email}
`;

  return new Response(content, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
