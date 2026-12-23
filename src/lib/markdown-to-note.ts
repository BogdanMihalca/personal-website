import { MarkdownParser, defaultMarkdownParser } from "@tiptap/pm/markdown";
import { getSchema, type JSONContent } from "@tiptap/core";
import Link from "@tiptap/extension-link";
import StarterKit from "@tiptap/starter-kit";

const schema = getSchema([StarterKit, Link]);

// CommonMark without raw HTML, in the names the editor uses
const parser = new MarkdownParser(schema, defaultMarkdownParser.tokenizer, {
  paragraph: { block: "paragraph" },
  blockquote: { block: "blockquote" },
  heading: {
    block: "heading",
    getAttrs: (token) => ({ level: Math.max(2, Number(token.tag.slice(1))) }),
  },
  bullet_list: { block: "bulletList" },
  ordered_list: {
    block: "orderedList",
    getAttrs: (token) => ({ start: Number(token.attrGet("start") ?? 1) }),
  },
  list_item: { block: "listItem" },
  code_block: { block: "codeBlock", noCloseToken: true },
  fence: {
    block: "codeBlock",
    getAttrs: (token) => ({ language: token.info.trim() || null }),
    noCloseToken: true,
  },
  hr: { node: "horizontalRule" },
  hardbreak: { node: "hardBreak" },
  image: { ignore: true, noCloseToken: true },
  em: { mark: "italic" },
  strong: { mark: "bold" },
  code_inline: { mark: "code", noCloseToken: true },
  link: {
    mark: "link",
    getAttrs: (token) => ({ href: token.attrGet("href") }),
  },
});

const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

/** Notes have no tables, so each row becomes a list item: "**Row**: Column value". */
const tablesToLists = (markdown: string) =>
  markdown.replace(
    /^(\|.+\|)[ \t]*\n\|[ \t:|-]+\|[ \t]*\n((?:\|.*\|[ \t]*(?:\n|$))+)/gm,
    (_, head: string, body: string) => {
      const names = cells(head);
      const rows = body
        .trim()
        .split("\n")
        .map((row) => {
          const [first, ...rest] = cells(row);
          const values = rest.map((value, i) =>
            rest.length > 1 && names[i + 1]
              ? `${names[i + 1]} ${value}`
              : value,
          );
          return `- **${first.replaceAll("**", "")}**: ${values.join(", ")}`;
        });
      return `\n${rows.join("\n")}\n\n`;
    },
  );

/** Tables inside a code block stay as they are: every second part is a block. */
const outsideCode = (markdown: string, change: (text: string) => string) =>
  markdown
    .split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[ \t]*$)/m)
    .map((part, i) => (i % 2 ? part : change(part)))
    .join("");

/** The workflow writes Markdown; notes are stored as editor JSON. */
export const markdownToNote = (markdown: string): JSONContent =>
  parser
    .parse(outsideCode(markdown.replace(/\r\n/g, "\n"), tablesToLists))
    .toJSON();
