import {
  parseContent,
  safeHref,
  type ContentNode,
} from "@/lib/content-renderer";
import { markdownToNote } from "@/lib/markdown-to-note";
import { isPicture } from "@/lib/picture";
import { toMarkdown } from "@/lib/to-markdown";

const TOKEN = /[ \t]*\[\[picture (\d+)\]\][ \t]*/g;

export const blocksOf = (content: unknown): ContentNode[] =>
  parseContent(content)?.content ?? [];

/** One block as Markdown */
export const write = (node: ContentNode) =>
  toMarkdown({ type: "doc", content: [node] }).trim();

const isImage = ({ type, attrs }: ContentNode) =>
  type === "image" && isPicture(attrs?.src);

/** The note as Markdown for the workflow, with a token for every picture. */
export function noteForDesk(content: unknown) {
  let pictures = 0;
  return blocksOf(content)
    .map((node) =>
      isImage(node) ? `[[picture ${(pictures += 1)}]]` : write(node),
    )
    .filter(Boolean)
    .join("\n\n");
}

const linksIn = (node: ContentNode): string[] => [
  ...(node.marks ?? []).flatMap(({ type, attrs }) =>
    type === "link" ? [safeHref(attrs?.href)] : [],
  ),
  ...(node.content ?? []).flatMap(linksIn),
];

/**
 * The changed Markdown as a note again. Blocks that came back as they were are
 * taken from the old note, so what Markdown cannot say, such as a highlight or
 * a centred line, survives.
 */
export function noteFromDesk(content: unknown, markdown: string) {
  const before = blocksOf(content);
  const pictures = before.filter(isImage);
  const kept = new Map<string, ContentNode[]>();
  for (const node of before) {
    if (isImage(node)) continue;
    const key = toMarkdown(markdownToNote(write(node))).trim();
    kept.set(key, [...(kept.get(key) ?? []), node]);
  }

  const placed = new Set<number>();
  const blocks = blocksOf(
    // A token inside a sentence still becomes a block of its own
    markdownToNote(markdown.replace(TOKEN, "\n\n[[picture $1]]\n\n")),
  ).flatMap((node) => {
    const key = write(node);
    const number = /^\[\[picture (\d+)\]\]$/.exec(key)?.[1];
    if (number) {
      const index = Number(number) - 1;
      if (!pictures[index] || placed.has(index)) return [];
      placed.add(index);
      return pictures[index];
    }
    return kept.get(key)?.shift() ?? node;
  });

  const known = new Set(before.flatMap(linksIn));
  return {
    content: { type: "doc", content: blocks } satisfies ContentNode,
    lostPictures: pictures.length - placed.size,
    newLinks: [...new Set(blocks.flatMap(linksIn))].filter(
      (href) => !known.has(href),
    ),
  };
}
