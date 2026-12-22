import { parseContent, safeHref, type ContentNode } from "./content-renderer";
import { isPicture } from "./picture";

type Mark = NonNullable<ContentNode["marks"]>[number];

const wrap = (text: string, sign: string) => {
  // Markdown wants the sign right at the word, with the spaces outside
  const [, before, inner, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
  return inner ? `${before}${sign}${inner}${sign}${after}` : text;
};

function mark(text: string, { type, attrs }: Mark): string {
  switch (type) {
    case "bold":
      return wrap(text, "**");
    case "italic":
      return wrap(text, "_");
    case "strike":
      return wrap(text, "~~");
    case "code":
      return wrap(text, "`");
    case "link":
      return `[${text}](${safeHref(attrs?.href)})`;
    default:
      return text;
  }
}

const inline = (nodes: ContentNode[] = []): string =>
  nodes
    .map((node) =>
      node.type === "hardBreak"
        ? "  \n"
        : (node.marks ?? []).reduce(mark, node.text ?? inline(node.content))
    )
    .join("");

const indent = (text: string, by: string) =>
  text.replace(/\n(?=.)/g, `\n${by}`);

function block(node: ContentNode, shift: number): string {
  const blocks = () =>
    (node.content ?? []).map((child) => block(child, shift)).join("\n\n");
  const items = (sign: (i: number, item: ContentNode) => string) =>
    (node.content ?? [])
      .map((item, i) => {
        const start = sign(i, item);
        const text = (item.content ?? [])
          .map((child) => block(child, shift))
          .join("\n");
        return start + indent(text, " ".repeat(start.length));
      })
      .join("\n");

  switch (node.type) {
    case "heading": {
      const level = Math.min(6, (Number(node.attrs?.level) || 2) + shift);
      return `${"#".repeat(level)} ${inline(node.content)}`;
    }
    case "bulletList":
    case "bullet_list":
      return items(() => "- ");
    case "orderedList":
    case "numberedList":
    case "ordered_list":
      return items((i) => `${(Number(node.attrs?.start) || 1) + i}. `);
    case "taskList":
      return items((_, item) => (item.attrs?.checked ? "- [x] " : "- [ ] "));
    case "blockquote":
      return blocks().replace(/^/gm, "> ");
    case "codeBlock": {
      const code = inline(node.content);
      const fence = code.includes("```") ? "````" : "```";
      const language =
        typeof node.attrs?.language === "string" ? node.attrs.language : "";
      return `${fence}${language}\n${code}\n${fence}`;
    }
    case "horizontalRule":
      return "---";
    case "image":
      return isPicture(node.attrs?.src)
        ? `![${String(node.attrs?.alt ?? "")}](${String(node.attrs.src).trim()})`
        : "";
    case "paragraph":
      return inline(node.content);
    default:
      return node.content ? blocks() : inline([node]);
  }
}

/** The body of a post as Markdown, its headings moved by `shift` levels */
export function toMarkdown(content: unknown, shift = 0): string {
  return (parseContent(content)?.content ?? [])
    .map((node) => block(node, shift))
    .filter(Boolean)
    .join("\n\n");
}
