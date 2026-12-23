"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LessonState } from "@prisma/client";
import { toast } from "sonner";
import {
  deleteLesson,
  getLessons,
  learnFromPublished,
  moveLesson,
  saveLesson,
} from "@/lib/db-actions/lesson-actions";
import { ConfirmDelete, ListFrame, Modal, RowMenu, type Action } from "./ui";
import { useList, type PageRequest } from "./use-list";

type Lesson = Awaited<ReturnType<typeof getLessons>>["lessons"][number];

const stateNames: Record<LessonState, string> = {
  SUGGESTED: "Suggested",
  ACTIVE: "In use",
  DISMISSED: "Not used",
};

const failed = { ok: false as const, message: "That didn't work. Try again." };

export function LessonsTable() {
  const router = useRouter();
  const [editing, setEditing] = useState<Lesson | "new" | null>(null);
  const [deleting, setDeleting] = useState<Lesson | null>(null);
  const [busy, setBusy] = useState(false);
  /** Published notes not learned from, and those being read right now */
  const [notes, setNotes] = useState({ unread: 0, reading: 0 });

  const list = useList<Lesson>(
    useCallback(async (request: PageRequest) => {
      const { lessons, total, unread, reading } = await getLessons(request);
      setNotes({ unread, reading });
      return { items: lessons, total };
    }, []),
  );

  const { reload } = list;
  const reading = notes.reading > 0;
  const suggested = list.items?.filter(
    ({ state }) => state === LessonState.SUGGESTED,
  ).length;
  // The tab above shows how many wait
  useEffect(() => {
    if (suggested !== undefined) router.refresh();
  }, [suggested, router]);
  useEffect(() => {
    if (!reading) return;
    const timer = setInterval(() => {
      if (!document.hidden) reload();
    }, 5000);
    return () => clearInterval(timer);
  }, [reading, reload]);

  async function move(lesson: Lesson, state: LessonState) {
    setBusy(true);
    const result = await moveLesson(lesson.id, state).catch(() => failed);
    setBusy(false);
    if (!result.ok) toast.error(result.message);
    else if (state === LessonState.ACTIVE) {
      toast.success("In use from the next idea on");
    }
    list.reload();
  }

  async function learn() {
    setBusy(true);
    const sent = await learnFromPublished().catch(() => null);
    setBusy(false);
    if (sent === null) toast.error(failed.message);
    else if (!sent) toast("Nothing to learn from these.");
    list.reload();
  }

  async function confirmDelete(lesson: Lesson) {
    setBusy(true);
    const ok = await deleteLesson(lesson.id).then(
      () => true,
      () => false,
    );
    setBusy(false);
    setDeleting(null);
    if (ok) toast.success("Deleted");
    else toast.error(failed.message);
    list.reload();
  }

  const actions = (lesson: Lesson): Action[] => [
    ...(lesson.state === LessonState.ACTIVE
      ? [
          {
            label: "Stop using it",
            disabled: busy,
            onSelect: () => void move(lesson, LessonState.DISMISSED),
          },
        ]
      : lesson.state === LessonState.DISMISSED
        ? [
            {
              label: "Use it",
              disabled: busy,
              onSelect: () => void move(lesson, LessonState.ACTIVE),
            },
          ]
        : []),
    { label: "Edit", onSelect: () => setEditing(lesson) },
    { label: "Delete", danger: true, onSelect: () => setDeleting(lesson) },
  ];

  return (
    <>
      <p className="mb-7 max-w-[62ch] text-body">
        When you publish a drafted note, your edits are compared with the draft.
        What they say about your taste shows up here. A lesson counts only once
        you accept it: then every new draft follows it.
      </p>
      <ListFrame
        list={list}
        noun="lessons"
        tools={
          <>
            {reading ? (
              <span role="status" className="label self-center text-muted">
                Reading your edits…
              </span>
            ) : (
              notes.unread > 0 && (
                <button
                  type="button"
                  className="chip"
                  disabled={busy}
                  onClick={() => void learn()}
                >
                  Learn from {notes.unread} published{" "}
                  {notes.unread === 1 ? "note" : "notes"}
                </button>
              )
            )}
            <button
              type="button"
              className="chip border-ink bg-ink text-page"
              onClick={() => setEditing("new")}
            >
              New lesson
            </button>
          </>
        }
      >
        {(lessons) => (
          <table className="data">
            <thead className="label">
              <tr>
                <th>Lesson</th>
                <th>Status</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id}>
                  <td className="lg:max-w-[640px]">
                    <p className="font-medium [overflow-wrap:anywhere]">
                      {lesson.text}
                    </p>
                    {lesson.example && (
                      <p className="mt-1 text-muted [overflow-wrap:anywhere]">
                        {lesson.example}
                      </p>
                    )}
                    {lesson.post && (
                      <p className="mt-1 text-[14px] text-muted">
                        From{" "}
                        <a
                          href={`/blog/dashboard/edit/${lesson.post.id}`}
                          className="text-link"
                        >
                          {lesson.post.title}
                        </a>
                        {lesson.seen > 1 && `, seen ${lesson.seen} times`}
                      </p>
                    )}
                    {lesson.state === LessonState.SUGGESTED && (
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          className="chip border-ink bg-ink text-page"
                          disabled={busy}
                          onClick={() => void move(lesson, LessonState.ACTIVE)}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="chip"
                          disabled={busy}
                          onClick={() =>
                            void move(lesson, LessonState.DISMISSED)
                          }
                        >
                          Not this one
                        </button>
                      </div>
                    )}
                  </td>
                  <td>
                    <span className="label inline-flex items-center gap-2 whitespace-nowrap">
                      <span
                        className={
                          lesson.state === LessonState.ACTIVE
                            ? "dot"
                            : "size-[7px] rounded-full border border-muted"
                        }
                      />
                      {stateNames[lesson.state]}
                    </span>
                  </td>
                  <td>
                    <RowMenu
                      name={lesson.text.slice(0, 60)}
                      actions={actions(lesson)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </ListFrame>

      {editing && (
        <LessonForm
          lesson={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDelete
          title="Delete this lesson?"
          text="It may be suggested again after another note. “Not this one” keeps it away."
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => confirmDelete(deleting)}
        />
      )}
    </>
  );
}

interface LessonFormProps {
  lesson: Lesson | null;
  onClose: () => void;
  onSaved: () => void;
}

function LessonForm({ lesson, onClose, onSaved }: LessonFormProps) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("text") ?? "");
    setBusy(true);
    const result = await saveLesson(lesson?.id ?? null, text).catch(
      () => failed,
    );
    setBusy(false);
    if (!result.ok) return setMessage(result.message);
    toast.success(lesson ? "Saved" : "In use from the next idea on");
    onSaved();
  }

  return (
    <Modal title={lesson ? "Edit lesson" : "New lesson"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <label className="field">
          What should the writer do?
          <textarea
            name="text"
            required
            minLength={10}
            maxLength={400}
            rows={4}
            defaultValue={lesson?.text}
            placeholder="End personal stories with how it felt, said plainly."
          />
        </label>
        <p className="text-[14px] text-muted">
          One instruction about how posts read, not about one post.
        </p>
        {message && (
          <p role="alert" className="text-danger">
            {message}
          </p>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
