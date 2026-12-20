import { Fragment, type CSSProperties, type ReactNode } from "react";
import "@/styles/note-body.css";

interface ContentNode {
  type?: string;
  content?: ContentNode[];
  attrs?: Record<string, unknown>;
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

// Only allow web, mail and same-site links; anything else (javascript:, data:) is dropped.
function safeHref(href: unknown): string {
  if (typeof href !== "string") return "#";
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

/** Renders a post written in the dashboard editor. Styles: note-body.css. */
export function ContentRenderer({ content }: { content: unknown }) {
  const doc = parseContent(content);
  if (!doc) return null;

  // The page title is the only h1, so the top level inside a post becomes h2.
  const shift = 2 - Math.min(2, ...headingLevels(doc));
  return <div className="note-body">{renderNode(doc, shift)}</div>;
}

function renderNode(node: ContentNode, shift: number): ReactNode {
  const children = node.content?.map((child, i) => (
    <Fragment key={i}>{renderNode(child, shift)}</Fragment>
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
      const level = Math.min(6, (Number(node.attrs?.level) || 2) + shift);
      const Heading = `h${level}` as "h2" | "h3" | "h4" | "h5" | "h6";
      return <Heading style={style}>{children}</Heading>;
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
      );
    case "horizontalRule":
      return <hr />;
    case "hardBreak":
      return <br />;
    case "image": {
      const { src, alt, caption } = node.attrs ?? {};
      if (typeof src !== "string" || !src) return null;
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={String(alt ?? "")}
            loading="lazy"
            decoding="async"
          />
          {caption ? <figcaption>{String(caption)}</figcaption> : null}
        </figure>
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
