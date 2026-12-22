import { parseContent, prepare, type ContentNode } from "./content-renderer";

const plain = (node: ContentNode): string =>
  node.text ?? (node.content ?? []).map(plain).join("");

const isList = ({ type }: ContentNode) =>
  /^(bullet|ordered|numbered)_?list$/i.test(type ?? "");

const WRITTEN = /^(tl;?\s?dr|summary|transmission summary|key takeaways?)\b/i;
const PRACTICAL =
  /\b(takeaways?|checklist|playbook|in short|what i(['’]d| would) (do|change)|recommendations?)\b/i;

/** Short enough to scan, and a statement: a list of questions sums up nothing */
const bullets = (list: ContentNode) =>
  (list.content ?? [])
    .map((item) => plain(item).trim())
    .filter((text) => text.length > 15 && text.length < 190);

/**
 * Up to three lines for busy readers, only ever in the author's own words: a
 * "TL;DR" list at the top of the note (which then moves into the box), or else
 * a list under a heading like "What I would do". Without either there is none.
 */
export function summarise(content: unknown, title: string) {
  const doc = parseContent(content);
  const nodes = prepare(content, title)?.body.content ?? [];
  const under = (words: RegExp) =>
    nodes.findIndex(
      (node, i) =>
        node.type === "heading" &&
        words.test(plain(node).trim()) &&
        nodes[i + 1] &&
        isList(nodes[i + 1])
    );

  const written = under(WRITTEN);
  if (doc && written >= 0 && written < 3) {
    const all = bullets(nodes[written + 1]);
    return {
      lines: all.slice(0, 6),
      content: all.length <= 6 ? { ...doc, content: nodes.toSpliced(written, 2) } : content,
    };
  }
  const practical = under(PRACTICAL);
  const lines =
    practical < 0
      ? []
      : bullets(nodes[practical + 1]).filter((text) => !text.endsWith("?"));
  return { lines: lines.length >= 3 ? lines.slice(0, 3) : [], content };
}
