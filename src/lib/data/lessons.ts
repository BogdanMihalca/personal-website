import "server-only";

import { LessonState, type Prisma } from "@prisma/client";
import { hasEditorDesk, sendToDesk } from "@/lib/data/editor-desk";
import { publishedPostWhere } from "@/lib/data/notes";
import { object, text } from "@/lib/loose";
import { markdownToNote } from "@/lib/markdown-to-note";
import { prisma } from "@/lib/prisma";
import { toMarkdown } from "@/lib/to-markdown";

/**
 * How the blog learns: when a drafted note is published, the draft and what
 * became of it go to the editor desk. It suggests lessons, the author accepts
 * some, and those go along with every next idea.
 */

/** More than this and they start to contradict each other. */
export const MAX_ACTIVE = 12;
/** An answer that takes longer than this is not coming. */
const ANSWER_WITHIN_MS = 15 * 60_000;

/** What the writer has to follow, the oldest first. */
export const acceptedLessons = async () =>
  (
    await prisma.lesson.findMany({
      where: { state: LessonState.ACTIVE },
      orderBy: { createdAt: "asc" },
      take: MAX_ACTIVE,
      select: { text: true },
    })
  ).map((lesson) => lesson.text);

/** Published notes that were drafted here and not learned from yet. */
const toLearn = (): Prisma.BlogRunWhereInput => ({
  learnedAt: null,
  post: publishedPostWhere,
  OR: [
    { lessonsAskedAt: null },
    { lessonsAskedAt: { lt: new Date(Date.now() - ANSWER_WITHIN_MS) } },
  ],
});

const whole = (title: string, summary: string, body: string) =>
  [title, summary, body].filter(Boolean).join("\n\n");

/**
 * Sends one published note to be learned from, once. Never throws: a note that
 * teaches nothing is published all the same.
 */
export async function learnFrom(postId: number) {
  if (!hasEditorDesk()) return false;
  try {
    const run = await prisma.blogRun.findFirst({
      where: { ...toLearn(), postId },
      orderBy: { startedAt: "desc" },
      select: {
        id: true,
        wishes: true,
        report: true,
        post: { select: { title: true, shortDesc: true, content: true } },
      },
    });
    const draft = object(object(run?.report).post);
    if (!run?.post || !text(draft.body_md)) return false;

    // Through the same steps as the note, so only real edits are different
    const written = (markdown: string) => toMarkdown(markdownToNote(markdown));
    const before = whole(
      text(draft.title),
      text(draft.standfirst),
      written(
        [
          text(draft.body_md),
          text(draft.extra_title) && `## ${text(draft.extra_title)}`,
          text(draft.extra_md),
        ]
          .filter(Boolean)
          .join("\n\n"),
      ),
    );
    const { title, shortDesc, content } = run.post;
    const after = whole(title, shortDesc ?? "", toMarkdown(content));
    const nothing = before === after && !run.wishes.length;

    // Two saves at once: only the first one asks
    const { count } = await prisma.blogRun.updateMany({
      where: { ...toLearn(), id: run.id },
      data: nothing ? { learnedAt: new Date() } : { lessonsAskedAt: new Date() },
    });
    if (!count || nothing) return false;

    const known = await prisma.lesson.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      select: { id: true, state: true, text: true },
    });
    try {
      await sendToDesk("lessons", run.id, {
        before,
        after,
        wishes: run.wishes,
        lessons: known,
      });
      return true;
    } catch (error) {
      await notLearned(run.id);
      throw error;
    }
  } catch (error) {
    console.error("Could not learn from a note:", error);
    return false;
  }
}

/** The next save, or the button in the dashboard, tries again. */
export const notLearned = async (runId: string) =>
  (
    await prisma.blogRun.updateMany({
      where: { id: runId, learnedAt: null },
      data: { lessonsAskedAt: null },
    })
  ).count > 0;

export interface FoundLesson {
  text: string;
  example: string;
  /** The known lesson that says the same, or 0 */
  same_as: number;
}

/** Keeps what was found as suggestions. False when it came twice. */
export const reportLessons = (runId: string, found: FoundLesson[]) =>
  prisma.$transaction(async (tx) => {
    const { count } = await tx.blogRun.updateMany({
      where: { id: runId, learnedAt: null, lessonsAskedAt: { not: null } },
      data: { learnedAt: new Date(), wishes: [] },
    });
    if (!count) return false;
    const { postId } = await tx.blogRun.findUniqueOrThrow({
      where: { id: runId },
    });
    for (const { text, example, same_as } of found) {
      const again = await tx.lesson.updateMany({
        where: {
          OR: [{ id: same_as }, { text: { equals: text, mode: "insensitive" } }],
        },
        data: { seen: { increment: 1 } },
      });
      if (!again.count) {
        await tx.lesson.create({
          data: { text, example: example || null, postId },
        });
      }
    }
    return true;
  });

/** For the change of a text: one more hint, also on a note already learned from. */
export async function rememberWish(postId: number, wish: string) {
  const run = await prisma.blogRun.findFirst({
    where: { postId },
    orderBy: { startedAt: "desc" },
    select: { id: true },
  });
  if (!run) return;
  await prisma.blogRun.update({
    where: { id: run.id },
    data: { wishes: { push: wish }, learnedAt: null, lessonsAskedAt: null },
  });
}

export async function getLessons({
  skip,
  take,
  searchQuery,
}: {
  skip: number;
  take: number;
  searchQuery: string;
}) {
  const where: Prisma.LessonWhereInput = searchQuery
    ? { text: { contains: searchQuery, mode: "insensitive" } }
    : {};
  const [lessons, total, unread, reading] = await Promise.all([
    prisma.lesson.findMany({
      where,
      skip,
      take,
      // The enum's own order: suggested, in use, dismissed
      orderBy: [{ state: "asc" }, { createdAt: "desc" }, { id: "desc" }],
      include: { post: { select: { id: true, title: true } } },
    }),
    prisma.lesson.count({ where }),
    prisma.blogRun.count({ where: toLearn() }),
    prisma.blogRun.count({
      where: {
        learnedAt: null,
        lessonsAskedAt: { gte: new Date(Date.now() - ANSWER_WITHIN_MS) },
      },
    }),
  ]);
  return { lessons, total, unread, reading };
}

export const countSuggested = () =>
  prisma.lesson.count({ where: { state: LessonState.SUGGESTED } });

/** Catches up on published notes, a few at a time. Returns how many were sent. */
export async function learnFromPublished() {
  const runs = await prisma.blogRun.findMany({
    where: toLearn(),
    orderBy: { startedAt: "desc" },
    distinct: ["postId"],
    take: 5,
    select: { postId: true },
  });
  let sent = 0;
  for (const { postId } of runs) {
    if (postId && (await learnFrom(postId))) sent += 1;
  }
  return sent;
}
