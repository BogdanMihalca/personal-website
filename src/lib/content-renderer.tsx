import { Fragment, type CSSProperties, type ReactNode } from "react";
import { Figure } from "@/components/site/frame";
import { CopyCode } from "@/components/site/note/copy-code";
import { isPicture } from "@/lib/picture";
import "@/styles/note-body.css";

export interface ContentNode {
  type?: string;
  content?: ContentNode[];
  attrs?: Record<string, unknown>;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

// Only allow web, mail and same-site links; anything else (javascript:, data:, control chars) is dropped.
export function safeHref(href: unknown): string {
  if (typeof href !== "string") return "#";
  if (/[\u0000-\u001f\u007f]/.test(href)) return "#";
  const url = href.trim();
  return /^(https?:|mailto:|tel:|#|\/(?![/\\]))/i.test(url) ? url : "#";
}

/** Content arrives as an object or as JSON text. Other text is shown as it is. */
export function parseContent(content: unknown): ContentNode | null {
  if (!content) return null;
  if (typeof content !== "string") return content as ContentNode;
  try {
    const parsed: unknown = JSON.parse(content);
    if (typeof parsed === "string") return parseContent(parsed); // encoded twice
    return parsed as ContentNode;
  } catch {
    return {
      type: "doc",
      content: content.split(/\n{2,}/).map((text) => ({
        type: "paragraph",
        content: [{ type: "text", text }],
      })),
    };
  }
}

const headingLevels = (node: ContentNode): number[] => [
  ...(node.type === "heading" ? [Number(node.attrs?.level) || 2] : []),
  ...(node.content ?? []).flatMap(headingLevels),
];

const plainText = (node: ContentNode): string =>
  node.text ?? (node.content ?? []).map(plainText).join("");

const comparable = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const slugify = (text: string) =>
  comparable(text).replace(/ /g, "-").slice(0, 60) || "section";

interface Section {
  id: string;
  text: string;
}

/** The same title, also when one of the two goes on for longer */
function repeats(heading: string, title: string) {
  const [short, long] = [comparable(heading), comparable(title)].sort(
    (a, b) => a.length - b.length
  );
  return short === long || (short.length > 12 && long.startsWith(`${short} `));
}

/**
 * The post ready to render: without a first heading that repeats the title,
 * and with an id on every heading. The top-level headings make the contents.
 */
export function prepare(content: unknown, title?: string) {
  const doc = parseContent(content);
  if (!doc) return null;
  const nodes = doc.content ?? [];
  const firstIndex = nodes.findIndex(
    (node) => node.type !== "paragraph" || plainText(node).trim().length > 0
  );
  const first = firstIndex >= 0 ? nodes[firstIndex] : undefined;
  const body =
    title && first?.type === "heading" && repeats(plainText(first), title)
      ? { ...doc, content: nodes.slice(firstIndex + 1) }
      : doc;

  const levels = headingLevels(body);
  const top = Math.min(...levels);
  const ids = new Map<ContentNode, string>();
  const sections: Section[] = [];
  const used = new Set<string>();
  const walk = (node: ContentNode) => {
    if (node.type === "heading") {
      const text = plainText(node);
      let id = slugify(text);
      for (let n = 2; used.has(id); n++) id = `${slugify(text)}-${n}`;
      used.add(id);
      ids.set(node, id);
      if ((Number(node.attrs?.level) || 2) === top) sections.push({ id, text });
    }
    node.content?.forEach(walk);
  };
  walk(body);
  // The page title is the only h1, so the top level inside a post becomes h2.
  return { body, ids, sections, shift: 2 - Math.min(2, ...levels) };
}

/** The start of the first paragraph, cut at a word */
export function opening(content: unknown, length = 180): string | null {
  const text = (parseContent(content)?.content ?? [])
    .filter(({ type }) => type === "paragraph")
    .map((node) => plainText(node).trim())
    .find(Boolean);
  if (!text || text.length <= length) return text ?? null;
  const cut = text.lastIndexOf(" ", length);
  return `${text.slice(0, cut > 0 ? cut : length)}…`;
}

/** The top-level headings of a post, for its contents */
export const noteSections = (content: unknown, title?: string) =>
  prepare(content, title)?.sections ?? [];

interface Figures {
  /** What the pictures measure, by address; see picture-size.ts */
  sizes?: Map<string, { width: number; height: number }>;
  /** Pictures that came before the text, such as the one in the header */
  before?: number;
  category?: string | null;
}

interface Context {
  shift: number;
  ids: Map<ContentNode, string>;
  numbers: Map<ContentNode, number>;
  figures: Figures;
}

const picturesIn = (node: ContentNode): ContentNode[] => [
  ...(node.type === "image" && isPicture(node.attrs?.src) ? [node] : []),
  ...(node.content ?? []).flatMap(picturesIn),
];

/** Renders a post written in the dashboard editor. Styles: note-body.css. */
export function ContentRenderer({
  content,
  title,
  figures = {},
}: {
  content: unknown;
  /** A first heading that only repeats this is left out */
  title?: string;
  figures?: Figures;
}) {
  const ready = prepare(content, title);
  if (!ready) return null;
  return (
    <div className="note-body">
      {renderNode(ready.body, {
        shift: ready.shift,
        ids: ready.ids,
        numbers: new Map(
          picturesIn(ready.body).map((node, i) => [
            node,
            (figures.before ?? 0) + i + 1,
          ])
        ),
        figures,
      })}
    </div>
  );
}

function renderNode(node: ContentNode, context: Context): ReactNode {
  const children = node.content?.map((child, i) => (
    <Fragment key={i}>{renderNode(child, context)}</Fragment>
  ));
  const align = node.attrs?.textAlign;
  const style: CSSProperties | undefined =
    align === "center" || align === "right" || align === "justify"
      ? { textAlign: align }
      : undefined;

  switch (node.type) {
    case "doc":
      return children;
    case "paragraph":
      return <p style={style}>{children}</p>;
    case "heading": {
      const level = Math.min(
        6,
        (Number(node.attrs?.level) || 2) + context.shift
      );
      const Heading = `h${level}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return (
        <Heading id={context.ids.get(node)} style={style}>
          {children}
        </Heading>
      );
    }
    case "bulletList":
    case "bullet_list":
      return <ul>{children}</ul>;
    case "orderedList":
    case "numberedList":
    case "ordered_list":
      return <ol start={Number(node.attrs?.start) || undefined}>{children}</ol>;
    case "listItem":
    case "list_item":
      return <li>{children}</li>;
    case "taskList":
      return <ul className="task-list">{children}</ul>;
    case "taskItem":
      return (
        <li>
          <input
            type="checkbox"
            checked={!!node.attrs?.checked}
            disabled
            readOnly
            aria-label={node.attrs?.checked ? "Done" : "Not done"}
          />
          <div>{children}</div>
        </li>
      );
    case "blockquote":
      return <blockquote>{children}</blockquote>;
    case "codeBlock":
      return (
        <div className="code-block">
          <pre
            tabIndex={0}
            data-language={
              typeof node.attrs?.language === "string"
                ? node.attrs.language
                : undefined
            }
          >
            <code>{children}</code>
          </pre>
          <CopyCode />
        </div>
      );
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "image": {
      const { src, alt, caption } = node.attrs ?? {};
      if (!isPicture(src)) return null;
      const { sizes, category } = context.figures;
      const size = sizes?.get(src);
      // Upright pictures stand beside the text, wide ones reach out of it
      const upright = !!size && size.width < size.height * 1.1;
      return (
        <Figure
          src={src}
          alt={String(alt ?? "")}
          category={category}
          number={context.numbers.get(node) ?? 1}
          facts={[caption ? String(caption) : category]}
          ratio={size ? `${size.width} / ${size.height}` : "3 / 2"}
          sizes={
            upright
              ? "(max-width: 719px) 100vw, 320px"
              : "(max-width: 1023px) 100vw, 880px"
          }
          className={upright ? "fig-side" : "fig-wide"}
        />
      );
    }
    case "text":
      return renderText(node);
    default:
      return null;
  }
}

function renderText({ text, marks = [] }: ContentNode): ReactNode {
  return marks.reduce<ReactNode>((inner, mark) => {
    switch (mark.type) {
      case "bold":
        return <strong>{inner}</strong>;
      case "italic":
        return <em>{inner}</em>;
      case "underline":
        return <u>{inner}</u>;
      case "strike":
        return <s>{inner}</s>;
      case "code":
        return <code>{inner}</code>;
      case "link":
        return <a href={safeHref(mark.attrs?.href)}>{inner}</a>;
      case "highlight":
        return <mark>{inner}</mark>;
      case "subscript":
        return <sub>{inner}</sub>;
      case "superscript":
        return <sup>{inner}</sup>;
      default:
        return inner;
    }
  }, text ?? null);
}
