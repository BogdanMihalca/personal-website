"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { IdeaState, PostStatus } from "@prisma/client";
import { toast } from "sonner";
import {
  answerIdea,
  deleteIdea,
  getIdeas,
  moveIdea,
  saveIdea,
  type Next,
} from "@/lib/db-actions/idea-actions";
import { statusName } from "./status-name";
import { ConfirmDelete, ListFrame, Modal, RowMenu, type Action } from "./ui";
import { useList, type PageRequest } from "./use-list";

type Idea = Awaited<ReturnType<typeof getIdeas>>["ideas"][number];

const stateNames: Record<IdeaState, string> = {
  SAVED: "Saved",
  SUGGESTED: "Suggested",
  QUEUED: "Queued for Sunday",
  NEEDS_ANSWERS: "Needs your answers",
  WRITING: "Writing",
  DRAFT_READY: "Draft ready",
  STOPPED: "Stopped",
  DISMISSED: "Dismissed",
};

/** Once its note is out of draft, an idea shows where the note stands. */
const stateName = ({ state, run }: Idea) =>
  state === IdeaState.DRAFT_READY &&
  run?.post &&
  run.post.status !== PostStatus.DRAFT
    ? statusName(run.post.status)
    : stateNames[state];

const done: Record<Next, string> = {
  write: "Started. It takes about five to ten minutes.",
  queue: "Queued for Sunday",
  save: "Saved",
};

const failed = { ok: false as const, message: "That didn't work. Try again." };

const date = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
});

const isWaiting = ({ questions }: Idea) =>
  questions.length > 0 && !questions.some(({ answer }) => answer);

interface Shelf {
  slug: string;
  name: string;
}

export function IdeasTable({ shelves }: { shelves: Shelf[] }) {
  const [state, setState] = useState("");
  const [editing, setEditing] = useState<Idea | "new" | null>(null);
  const [answering, setAnswering] = useState<Idea | null>(null);
  const [deleting, setDeleting] = useState<Idea | null>(null);
  const [busy, setBusy] = useState(false);

  const list = useList<Idea>(
    useCallback(
      async (request: PageRequest) => {
        const { ideas, total } = await getIdeas({
          ...request,
          state: (state as IdeaState | "PUBLISHED") || undefined,
        });
        return { items: ideas, total };
      },
      [state],
    ),
  );

  // Follow a run without pressing reload
  const { reload } = list;
  const writing = list.items?.some((idea) => idea.state === IdeaState.WRITING);
  useEffect(() => {
    if (!writing) return;
    const timer = setInterval(() => {
      if (!document.hidden) reload();
    }, 15_000);
    return () => clearInterval(timer);
  }, [writing, reload]);

  async function move(idea: Idea, next: Next | "dismiss") {
    setBusy(true);
    const id = toast.loading("One moment…");
    const result = await moveIdea(idea.id, next).catch(() => failed);
    setBusy(false);
    if (result.ok) {
      toast.success(next === "dismiss" ? "Dismissed" : done[next], { id });
    } else {
      toast.error(result.message, { id });
    }
    list.reload();
  }

  async function confirmDelete(idea: Idea) {
    setBusy(true);
    const result = await deleteIdea(idea.id).catch(() => failed);
    setBusy(false);
    setDeleting(null);
    if (result.ok) toast.success("Deleted");
    else toast.error("That didn't work. Try again.");
    list.reload();
  }

  const actions = (idea: Idea): Action[] => {
    const draft = idea.run?.post;
    if (idea.state === IdeaState.WRITING) return [];
    if (draft) {
      return [
        { label: "Open the note", href: `/blog/dashboard/edit/${draft.id}` },
        ...(draft.status === PostStatus.PUBLISHED
          ? [{ label: "View on the site", href: `/blog/${draft.slug}` }]
          : []),
      ];
    }
    const waiting = isWaiting(idea);
    return [
      ...(idea.questions.length
        ? [{ label: "Answer questions", onSelect: () => setAnswering(idea) }]
        : []),
      {
        label: idea.state === IdeaState.STOPPED ? "Try again" : "Write it now",
        disabled: busy || waiting,
        onSelect: () => void move(idea, "write"),
      },
      ...(idea.state !== IdeaState.QUEUED
        ? [
            {
              label: "Save for Sunday",
              disabled: busy || waiting,
              onSelect: () => void move(idea, "queue"),
            },
          ]
        : [
            {
              label: "Take out of the queue",
              disabled: busy,
              onSelect: () => void move(idea, "save"),
            },
          ]),
      { label: "Edit", onSelect: () => setEditing(idea) },
      ...(idea.state === IdeaState.SUGGESTED
        ? [
            {
              label: "Dismiss",
              disabled: busy,
              onSelect: () => void move(idea, "dismiss"),
            },
          ]
        : []),
      { label: "Delete", danger: true, onSelect: () => setDeleting(idea) },
    ];
  };

  return (
    <>
      <p className="mb-7 max-w-[62ch] text-body">
        Drop in a thought. It gets researched, written and given a clay cover,
        then waits in Notes as a draft. Nothing is published without you.
      </p>
      <ListFrame
        list={list}
        noun="ideas"
        tools={
          <>
            <select
              value={state}
              onChange={(event) => {
                setState(event.target.value);
                list.setPage(1);
              }}
              aria-label="Status"
              className="input h-[34px] text-[15px]"
            >
              <option value="">Any status</option>
              {Object.entries(stateNames).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
              <option value="PUBLISHED">Published</option>
            </select>
            <button
              type="button"
              className="chip border-ink bg-ink text-page"
              onClick={() => setEditing("new")}
            >
              New idea
            </button>
          </>
        }
      >
        {(ideas) => (
          <table className="data">
            <thead className="label">
              <tr>
                <th>Idea</th>
                <th>Status</th>
                <th>Shelf</th>
                <th>Changed</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ideas.map((idea) => (
                <tr key={idea.id}>
                  <td className="lg:max-w-[520px]">
                    <p className="line-clamp-3 font-medium [overflow-wrap:anywhere]">
                      {idea.text}
                    </p>
                    <Progress idea={idea} onAnswer={() => setAnswering(idea)} />
                  </td>
                  <td>
                    <State idea={idea} />
                  </td>
                  <td className="text-body">
                    {shelves.find(({ slug }) => slug === idea.shelf)?.name ??
                      "Its choice"}
                  </td>
                  <td className="label whitespace-nowrap text-muted">
                    {date.format(new Date(idea.updatedAt))}
                  </td>
                  <td>
                    {idea.state !== IdeaState.WRITING && (
                      <RowMenu
                        name={idea.text.slice(0, 60)}
                        actions={actions(idea)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListFrame>

      {editing && (
        <IdeaForm
          idea={editing === "new" ? null : editing}
          shelves={shelves}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}
      {answering && (
        <AnswerForm
          idea={answering}
          onClose={() => setAnswering(null)}
          onSaved={() => {
            setAnswering(null);
            list.reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          title="Delete this idea?"
          text="It goes for good, with its answers."
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => confirmDelete(deleting)}
        />
      )}
    </>
  );
}

function State({ idea }: { idea: Idea }) {
  const value = idea.state;
  const mark =
    value === IdeaState.WRITING || value === IdeaState.DRAFT_READY
      ? "dot"
      : value === IdeaState.NEEDS_ANSWERS || value === IdeaState.STOPPED
        ? "size-[7px] rounded-full bg-danger"
        : "size-[7px] rounded-full border border-muted";
  return (
    <span className="label inline-flex items-center gap-2 whitespace-nowrap">
      <span className={mark} />
      {stateName(idea)}
    </span>
  );
}

/** The one thing worth knowing about where an idea stands. */
function Progress({ idea, onAnswer }: { idea: Idea; onAnswer: () => void }) {
  const { state, run, questions } = idea;
  const link = "text-link cursor-pointer";
  if (state === IdeaState.WRITING && run) {
    return <p className="mt-1 text-muted">{run.step}…</p>;
  }
  if (state === IdeaState.STOPPED && run?.error) {
    return (
      <p className="mt-1 max-w-[60ch] text-danger [overflow-wrap:anywhere]">
        {run.error}
      </p>
    );
  }
  if (state === IdeaState.NEEDS_ANSWERS) {
    return (
      <button type="button" className={`mt-1 ${link}`} onClick={onAnswer}>
        Answer{" "}
        {questions.length === 1
          ? "one question"
          : `${questions.length} questions`}
      </button>
    );
  }
  if (state === IdeaState.DRAFT_READY) {
    return run?.post ? (
      <a
        href={`/blog/dashboard/edit/${run.post.id}`}
        className={`mt-1 inline-block ${link}`}
      >
        {run.post.title}
      </a>
    ) : (
      <p className="mt-1 text-muted">Its draft was deleted.</p>
    );
  }
  return null;
}

const nextButtons: { next: Next; label: string }[] = [
  { next: "save", label: "Just keep it" },
  { next: "queue", label: "Save for Sunday" },
  { next: "write", label: "Write it now" },
];

function NextButtons({
  busy,
  saveLabel,
}: {
  busy: boolean;
  saveLabel?: string;
}) {
  return (
    <div className="flex flex-wrap justify-end gap-3 pt-2">
      {nextButtons.map(({ next, label }) => (
        <button
          key={next}
          type="submit"
          value={next}
          disabled={busy}
          className={`btn ${next === "write" ? "btn-primary" : ""}`}
        >
          {next === "save" && saveLabel ? saveLabel : label}
        </button>
      ))}
    </div>
  );
}

/** Which of the three buttons sent the form. */
const pressed = (event: FormEvent<HTMLFormElement>) =>
  ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)
    ?.value as Next | undefined;

interface FormProps {
  onClose: () => void;
  onSaved: () => void;
}

function IdeaForm({
  idea,
  shelves,
  onClose,
  onSaved,
}: FormProps & { idea: Idea | null; shelves: Shelf[] }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = pressed(event) ?? "save";
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    setBusy(true);
    const result = await saveIdea(
      idea?.id ?? null,
      {
        text: field("text"),
        know: field("know"),
        links: field("links").split(/\s+/).filter(Boolean),
        shelf: field("shelf"),
      },
      next,
    ).catch(() => ({ ...failed, saved: false }));
    setBusy(false);
    if (result.ok) toast.success(done[next]);
    else if (result.saved)
      toast.error(`Saved, but not started. ${result.message}`);
    else return setMessage(result.message);
    onSaved();
  }

  return (
    <Modal title={idea ? "Edit idea" : "New idea"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="field">
          The idea
          <textarea
            name="text"
            required
            minLength={5}
            maxLength={2000}
            rows={3}
            defaultValue={idea?.text}
            placeholder="Monkeys in Uluwatu steal glasses and trade them back. Same business model as ransomware?"
          />
        </label>
        <label className="field">
          What you know or felt (optional)
          <textarea
            name="know"
            maxLength={5000}
            rows={3}
            defaultValue={idea?.know ?? ""}
            placeholder="Only true things. This is what makes it yours."
          />
        </label>
        <label className="field">
          Links (optional, one per line)
          <textarea
            name="links"
            rows={2}
            defaultValue={idea?.links.join("\n")}
            placeholder="https://"
          />
        </label>
        <label className="field">
          Shelf
          <select name="shelf" defaultValue={idea?.shelf ?? ""}>
            <option value="">Let it choose</option>
            {shelves.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
        {message && (
          <p role="alert" className="text-danger">
            {message}
          </p>
        )}
        <NextButtons busy={busy} />
      </form>
    </Modal>
  );
}

function AnswerForm({ idea, onClose, onSaved }: FormProps & { idea: Idea }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = pressed(event) ?? "save";
    const data = new FormData(event.currentTarget);
    setBusy(true);
    const result = await answerIdea(
      idea.id,
      data.getAll("answer").map(String),
      next,
    ).catch(() => failed);
    setBusy(false);
    if (!result.ok) return setMessage(result.message);
    toast.success(done[next]);
    onSaved();
  }

  return (
    <Modal title="Only you know this" onClose={onClose}>
      <p className="mb-5 line-clamp-3 text-body">{idea.text}</p>
      <form onSubmit={submit} className="space-y-4">
        {idea.questions.map(({ question, answer }) => (
          <label key={question} className="field">
            {question}
            <textarea
              name="answer"
              rows={2}
              maxLength={3000}
              defaultValue={answer}
            />
          </label>
        ))}
        <p className="text-[14px] text-muted">
          One line each is enough. Leave out what you don&apos;t want in the
          post.
        </p>
        {message && (
          <p role="alert" className="text-danger">
            {message}
          </p>
        )}
        <NextButtons busy={busy} saveLabel="Finish later" />
      </form>
    </Modal>
  );
}
