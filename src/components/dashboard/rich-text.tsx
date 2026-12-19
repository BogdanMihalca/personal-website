"use client";

import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TaskItem from "@tiptap/extension-task-item";
import TaskList from "@tiptap/extension-task-list";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import Underline from "@tiptap/extension-underline";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  CheckSquare,
  Code,
  Heading1,
  Heading2,
  Highlighter,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Underline as UnderlineIcon,
  Undo,
  type LucideIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { parseContent } from "@/lib/content-renderer";
import "@/styles/note-body.css";

const extensions = [
  StarterKit,
  Link.configure({ openOnClick: false }),
  Image,
  Placeholder.configure({ placeholder: "Write the note here" }),
  Highlight,
  Subscript,
  Superscript,
  TaskList.configure({ HTMLAttributes: { class: "task-list" } }),
  TaskItem.configure({ nested: true }),
  TextAlign.configure({
    types: ["heading", "paragraph"],
    alignments: ["left", "center", "right", "justify"],
  }),
  Typography,
  Underline,
];

/** Posts from the automation sometimes use ProseMirror's older names. */
function toEditorContent(content: string) {
  const doc = parseContent(
    content
      .replaceAll("list_item", "listItem")
      .replaceAll("bullet_list", "bulletList")
      .replaceAll("ordered_list", "orderedList")
      .replaceAll("numberedList", "orderedList")
  );
  return doc?.type ? doc : null;
}

interface Tool {
  label: string;
  icon: LucideIcon;
  run: (editor: Editor) => void;
  active?: (editor: Editor) => boolean;
  disabled?: (editor: Editor) => boolean;
}

const align = (value: string, label: string, icon: LucideIcon): Tool => ({
  label,
  icon,
  run: (e) => e.chain().focus().setTextAlign(value).run(),
  active: (e) => e.isActive({ textAlign: value }),
});

const tools: Tool[][] = [
  [
    {
      label: "Bold",
      icon: Bold,
      run: (e) => e.chain().focus().toggleBold().run(),
      active: (e) => e.isActive("bold"),
    },
    {
      label: "Italic",
      icon: Italic,
      run: (e) => e.chain().focus().toggleItalic().run(),
      active: (e) => e.isActive("italic"),
    },
    {
      label: "Underline",
      icon: UnderlineIcon,
      run: (e) => e.chain().focus().toggleUnderline().run(),
      active: (e) => e.isActive("underline"),
    },
    {
      label: "Strikethrough",
      icon: Strikethrough,
      run: (e) => e.chain().focus().toggleStrike().run(),
      active: (e) => e.isActive("strike"),
    },
  ],
  [
    {
      label: "Highlight",
      icon: Highlighter,
      run: (e) => e.chain().focus().toggleHighlight().run(),
      active: (e) => e.isActive("highlight"),
    },
    {
      label: "Code",
      icon: Code,
      run: (e) => e.chain().focus().toggleCode().run(),
      active: (e) => e.isActive("code"),
    },
    {
      label: "Subscript",
      icon: SubscriptIcon,
      run: (e) => e.chain().focus().toggleSubscript().run(),
      active: (e) => e.isActive("subscript"),
    },
    {
      label: "Superscript",
      icon: SuperscriptIcon,
      run: (e) => e.chain().focus().toggleSuperscript().run(),
      active: (e) => e.isActive("superscript"),
    },
  ],
  [
    {
      label: "Heading 1",
      icon: Heading1,
      run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
      active: (e) => e.isActive("heading", { level: 1 }),
    },
    {
      label: "Heading 2",
      icon: Heading2,
      run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
      active: (e) => e.isActive("heading", { level: 2 }),
    },
  ],
  [
    {
      label: "Bullet list",
      icon: List,
      run: (e) => e.chain().focus().toggleBulletList().run(),
      active: (e) => e.isActive("bulletList"),
    },
    {
      label: "Numbered list",
      icon: ListOrdered,
      run: (e) => e.chain().focus().toggleOrderedList().run(),
      active: (e) => e.isActive("orderedList"),
    },
    {
      label: "Task list",
      icon: CheckSquare,
      run: (e) => e.chain().focus().toggleTaskList().run(),
      active: (e) => e.isActive("taskList"),
    },
    {
      label: "Quote",
      icon: Quote,
      run: (e) => e.chain().focus().toggleBlockquote().run(),
      active: (e) => e.isActive("blockquote"),
    },
  ],
  [
    align("left", "Align left", AlignLeft),
    align("center", "Align centre", AlignCenter),
    align("right", "Align right", AlignRight),
    align("justify", "Justify", AlignJustify),
  ],
  [
    {
      label: "Divider",
      icon: Minus,
      run: (e) => e.chain().focus().setHorizontalRule().run(),
    },
    {
      label: "Undo",
      icon: Undo,
      run: (e) => e.chain().focus().undo().run(),
      disabled: (e) => !e.can().undo(),
    },
    {
      label: "Redo",
      icon: Redo,
      run: (e) => e.chain().focus().redo().run(),
      disabled: (e) => !e.can().redo(),
    },
  ],
];

interface RichTextProps {
  content: string;
  onChange: (json: string) => void;
}

export function RichText({ content, onChange }: RichTextProps) {
  const [asking, setAsking] = useState<"link" | "image" | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const editor = useEditor({
    extensions,
    content: toEditorContent(content),
    immediatelyRender: false, // the server cannot draw the editor
    shouldRerenderOnTransaction: true, // the toolbar follows the cursor
    onUpdate: ({ editor }) => onChange(JSON.stringify(editor.getJSON())),
    editorProps: {
      attributes: { class: "note-body", "aria-label": "Note text" },
    },
  });

  if (!editor) return <div className="panel min-h-[480px]" />;

  function insert() {
    const value = (name: string) =>
      box.current
        ?.querySelector<HTMLInputElement>(`[name="${name}"]`)
        ?.value.trim() ?? "";
    const url = value("url");
    const chain = editor!.chain().focus();
    if (asking === "image") {
      if (url) chain.setImage({ src: url, alt: value("alt") }).run();
    } else if (url) {
      chain.extendMarkRange("link").setLink({ href: url }).run();
    } else {
      chain.extendMarkRange("link").unsetLink().run();
    }
    setAsking(null);
  }

  return (
    <div className="panel editor">
      <div
        role="toolbar"
        aria-label="Formatting"
        className="sticky top-0 z-10 flex flex-wrap gap-x-3 gap-y-1 rounded-t-[10px] border-b border-line bg-surface p-2"
      >
        {tools.map((group) => (
          <div key={group[0].label} className="flex gap-0.5">
            {group.map(({ label, icon: Icon, run, active, disabled }) => (
              <button
                key={label}
                type="button"
                className="tool"
                title={label}
                aria-label={label}
                aria-pressed={active?.(editor)}
                disabled={disabled?.(editor)}
                onClick={() => run(editor)}
              >
                <Icon size={16} aria-hidden />
              </button>
            ))}
          </div>
        ))}
        <div className="flex gap-0.5">
          <button
            type="button"
            className="tool"
            title="Link"
            aria-label="Link"
            aria-pressed={editor.isActive("link")}
            onClick={() => setAsking(asking === "link" ? null : "link")}
          >
            <LinkIcon size={16} aria-hidden />
          </button>
          <button
            type="button"
            className="tool"
            title="Image"
            aria-label="Image"
            onClick={() => setAsking(asking === "image" ? null : "image")}
          >
            <ImageIcon size={16} aria-hidden />
          </button>
        </div>
        {asking && (
          // Not a form: the whole editor already sits in one
          <div
            key={asking}
            ref={box}
            onKeyDown={(event) => {
              if (event.key === "Escape") setAsking(null);
              if (
                event.key === "Enter" &&
                event.target instanceof HTMLInputElement
              ) {
                event.preventDefault();
                insert();
              }
            }}
            className="flex w-full flex-wrap gap-2 pt-1"
          >
            <input
              name="url"
              autoFocus
              defaultValue={
                asking === "link"
                  ? (editor.getAttributes("link").href ?? "")
                  : ""
              }
              placeholder={
                asking === "link"
                  ? "Link address, empty removes it"
                  : "Image address"
              }
              aria-label={asking === "link" ? "Link address" : "Image address"}
              className="input h-[34px] min-w-0 grow"
            />
            {asking === "image" && (
              <input
                name="alt"
                placeholder="What it shows"
                aria-label="Image description"
                className="input h-[34px] min-w-0 grow"
              />
            )}
            <button type="button" className="chip" onClick={insert}>
              Apply
            </button>
            <button
              type="button"
              className="chip"
              onClick={() => setAsking(null)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
