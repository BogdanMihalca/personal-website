"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { parseContent, type ContentNode } from "@/lib/content-renderer";
import type { ChangedText, NoteText } from "@/lib/data/text-changes";
import { changeText, getChangedText } from "@/lib/db-actions/text-actions";
import { diff, reworded, words } from "@/lib/diff";
import { openChecks, type DraftCheck } from "@/lib/draft-checks";
import { toMarkdown } from "@/lib/to-markdown";
import { useDeskJob } from "./use-desk-job";

interface ChangePanelProps {
  postId: number;
  /** As it stands in the editor, saved or not */
  note: NoteText;
  checks: DraftCheck[];
  onUse: (note: NoteText) => void;
}

/** Ask for a change to the text, see what is different, then take it or not. */
export function ChangePanel({
  postId,
  note,
  checks,
  onUse,
}: ChangePanelProps) {
  const [wish, setWish] = useState("");
  const [found, setFound] = useState<ChangedText | null>(null);
  const { working, problem, start } = useDeskJob<ChangedText>({
    noun: "text",
    ask: (job) => getChangedText(postId, job),
    onResult: setFound,
  });
  const { title, shortDesc, content } = note;
  const open = useMemo(
    () =>
      openChecks(
        checks,
        checks.length ? [title, shortDesc, toMarkdown(content)].join("\n") : "",
      ),
    [checks, title, shortDesc, content],
  );

  const addToWish = ({ label, quote, why }: DraftCheck) =>
    setWish((current) =>
      [current.trim(), `Fix “${quote}”: ${why || label}`]
        .filter(Boolean)
        .join("\n"),
    );

  function use(text: ChangedText) {
    const old = { title, shortDesc, content };
    onUse(text);
    setFound(null);
    setWish("");
    toast.success("Changed. Save the note to keep it.", {
      duration: 15_000,
      action: { label: "Undo", onClick: () => onUse(old) },
    });
  }

  if (found) {
    return (
      <section className="panel space-y-5 p-5" aria-label="The new text">
        <div>
          <h2 className="text-[18px] leading-tight font-semibold">
            The new text
          </h2>
          {found.changed && (
            <p className="mt-2 text-[15px] text-body">{found.changed}</p>
          )}
        </div>
        {found.check.length > 0 && (
          <div>
            <h3 className="label mb-2 text-muted">For you to look at</h3>
            <ul className="list-disc space-y-1 pl-5 text-[15px] [overflow-wrap:anywhere]">
              {found.check.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}
        <Differences before={note} after={found} />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="chip border-ink bg-ink text-page"
            onClick={() => use(found)}
          >
            Use the new text
          </button>
          <button type="button" className="chip" onClick={() => setFound(null)}>
            Keep mine
          </button>
        </div>
      </section>
    );
  }

  return (
    <details className="panel p-5">
      <summary className="cursor-pointer font-semibold">
        Ask for changes
        {open.length > 0 && (
          <span className="label ml-3 text-muted">{open.length} to check</span>
        )}
      </summary>
      <div className="mt-4 space-y-3">
        <label className="field">
          What should change?
          <textarea
            name="textWish"
            rows={3}
            maxLength={2000}
            value={wish}
            disabled={working}
            placeholder="Make the ending warmer, and cut the part about the survey"
            onChange={({ target }) => setWish(target.value)}
          />
        </label>
        {open.length > 0 && (
          <ul className="space-y-1.5 text-[14px]">
            {open.map((check, i) => (
              <li key={i} className="flex items-start gap-3">
                <button
                  type="button"
                  className="chip h-[28px] shrink-0"
                  disabled={working || wish.includes(check.quote)}
                  aria-label={`Add to the request: ${check.quote}`}
                  onClick={() => addToWish(check)}
                >
                  Add
                </button>
                <span className="pt-0.5 text-body [overflow-wrap:anywhere]">
                  {check.label}: “{check.quote}”
                </span>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="chip"
          disabled={working || wish.trim().length < 3}
          onClick={() =>
            void start(() =>
              changeText(postId, { title, shortDesc, content }, wish),
            )
          }
        >
          {working ? "Changing the text…" : "Change the text"}
        </button>
        <p role="status" className="text-[14px] text-muted">
          {working
            ? "Usually under a minute. Keep this page open."
            : "It works on the text as it is here, with your own edits. You see every change first."}
        </p>
        {problem && (
          <p role="alert" className="text-[15px] text-danger">
            {problem}
          </p>
        )}
      </div>
    </details>
  );
}

const blocks = ({ title, shortDesc, content }: NoteText) => [
  title,
  shortDesc,
  ...(parseContent(content)?.content ?? []).map((node: ContentNode) =>
    node.type === "image"
      ? `Picture: ${String(node.attrs?.alt || node.attrs?.src || "")}`
      : toMarkdown({ type: "doc", content: [node] }),
  ),
];

function Differences({ before, after }: { before: NoteText; after: NoteText }) {
  const changes = useMemo(
    () => diff(blocks(before).filter(Boolean), blocks(after).filter(Boolean)),
    [before, after],
  );
  if (changes.every(({ kind }) => kind === "same")) {
    return <p className="text-[15px] text-muted">Nothing is different.</p>;
  }
  return (
    <div className="max-h-[60vh] space-y-3 overflow-y-auto rounded-lg border border-line p-4 text-[15px] leading-relaxed [overflow-wrap:anywhere]">
      {changes.map(({ kind, items }, i) => {
        if (kind === "same") {
          return (
            <p key={i} className="label text-muted">
              {items.length === 1
                ? "1 paragraph stays"
                : `${items.length} paragraphs stay`}
            </p>
          );
        }
        // What went and what came in the same place belong together
        const last = changes[i - 1];
        if (last && last.kind !== "same") return null;
        const next = changes[i + 1];
        const other = next && next.kind !== "same" ? next.items : [];
        const [gone, added] = kind === "gone" ? [items, other] : [other, items];
        return reworded(gone, added).map(({ before = "", after = "" }, n) => (
          <Words key={`${i}-${n}`} before={before} after={after} />
        ));
      })}
    </div>
  );
}

function Words({ before, after }: { before: string; after: string }) {
  return (
    <p className="whitespace-pre-wrap">
      {diff(words(before), words(after)).map(({ kind, items }, i) => {
        const text = items.join("");
        if (kind === "gone") return <Gone key={i}>{text}</Gone>;
        return kind === "new" ? <New key={i}>{text}</New> : text;
      })}
    </p>
  );
}

const Gone = ({ children }: { children: string }) => (
  <del className="text-muted decoration-danger">{children}</del>
);
const New = ({ children }: { children: string }) => (
  <ins className="rounded-sm bg-accent-soft no-underline">{children}</ins>
);
