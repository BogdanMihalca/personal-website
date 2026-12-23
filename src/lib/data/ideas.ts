import "server-only";

import { after } from "next/server";
import { IdeaState, PostStatus, type Prisma } from "@prisma/client";
import { removeUnusedCovers, reportedCovers } from "@/lib/data/covers";
import { acceptedLessons } from "@/lib/data/lessons";
import { publishedPostWhere } from "@/lib/data/notes";
import { createPost } from "@/lib/data/posts";
import { getCategoryBySlug } from "@/lib/data/taxonomy";
import { markdownToNote } from "@/lib/markdown-to-note";
import { prisma } from "@/lib/prisma";
import { sign } from "@/lib/signed-message";
import { slugify } from "@/lib/utils";

/** Each run costs about $0.30, so a stuck button must not become a bill. */
const RUNS_PER_DAY = 8;
const SILENT_AFTER_MS = 20 * 60_000;
const DAY_MS = 86_400_000;
/** The step of a run that never reached the workflow: it cost nothing. */
const NOT_STARTED = "Not started";

export interface Question {
  question: string;
  answer: string;
}

export const questionsOf = (idea: { questions: Prisma.JsonValue }) =>
  (Array.isArray(idea.questions)
    ? idea.questions
    : []) as unknown as Question[];

const answered = (questions: Question[]) =>
  questions.filter(({ answer }) => answer.trim());

/** What the author answered, as the workflow reads it. */
export const answersOf = (idea: { questions: Prisma.JsonValue }) =>
  answered(questionsOf(idea))
    .map(({ question, answer }) => `Q: ${question}\nA: ${answer}`)
    .join("\n\n");

/** It asked something and got no answer yet. */
export const isWaiting = (idea: { questions: Prisma.JsonValue }) => {
  const questions = questionsOf(idea);
  return questions.length > 0 && !answered(questions).length;
};

async function stopRuns(where: Prisma.BlogRunWhereInput, reason: string) {
  const runs = await prisma.blogRun.findMany({
    where: { ...where, endedAt: null },
    select: { id: true, ideaId: true },
  });
  for (const run of runs) {
    // Only whoever ends the run may change its idea
    const { count } = await prisma.blogRun.updateMany({
      where: { id: run.id, endedAt: null },
      data: { endedAt: new Date(), error: reason.slice(0, 500) },
    });
    if (count) {
      await prisma.idea.updateMany({
        where: { id: run.ideaId, state: IdeaState.WRITING },
        data: { state: IdeaState.STOPPED },
      });
    }
  }
  return runs.length;
}

/** A run without news is marked as stopped, not as writing for ever. */
export const stopSilentRuns = () =>
  stopRuns(
    { updatedAt: { lt: new Date(Date.now() - SILENT_AFTER_MS) } },
    "No news from the workflow for 20 minutes.",
  );

/** The states of an idea, and what happened to its note after that. */
export type IdeaFilter = IdeaState | "PUBLISHED";

function whereState(state?: IdeaFilter): Prisma.IdeaWhereInput {
  if (state === "PUBLISHED") {
    return { runs: { some: { post: publishedPostWhere } } };
  }
  if (state === IdeaState.DRAFT_READY) {
    return {
      state,
      runs: { none: { post: { status: { not: PostStatus.DRAFT } } } },
    };
  }
  return { state: state ?? { not: IdeaState.DISMISSED } };
}

export async function getIdeas({
  skip,
  take,
  searchQuery,
  state,
}: {
  skip: number;
  take: number;
  searchQuery: string;
  state?: IdeaFilter;
}) {
  await stopSilentRuns();
  const where: Prisma.IdeaWhereInput = {
    ...whereState(state),
    ...(searchQuery && {
      OR: [
        { text: { contains: searchQuery, mode: "insensitive" } },
        { know: { contains: searchQuery, mode: "insensitive" } },
      ],
    }),
  };
  const [rows, total] = await Promise.all([
    prisma.idea.findMany({
      where,
      skip,
      take,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      include: {
        runs: {
          orderBy: { startedAt: "desc" },
          take: 1,
          select: {
            step: true,
            error: true,
            startedAt: true,
            post: {
              select: { id: true, title: true, slug: true, status: true },
            },
          },
        },
      },
    }),
    prisma.idea.count({ where }),
  ]);
  return {
    total,
    ideas: rows.map(({ runs, questions, ...idea }) => ({
      ...idea,
      questions: questionsOf({ questions }),
      run: runs.at(0) ?? null,
    })),
  };
}

/** The blog's categories, so a new one is a new shelf for the workflow too. */
export const getShelves = () =>
  prisma.category.findMany({
    select: { slug: true, name: true, description: true },
    orderBy: { name: "asc" },
  });

export type StartResult = { ok: true } | { ok: false; message: string };

const no = (message: string): StartResult => ({ ok: false, message });

/** Hands an idea to the n8n workflow, which reports back to /api/automation/runs. */
export async function startIdea(
  ideaId: number,
  trigger: "manual" | "weekly",
): Promise<StartResult> {
  const hook = process.env.BLOG_HOOK_URL;
  const secret = process.env.BLOG_HOOK_SECRET;
  if (!hook || !secret) return no("The blog workflow is not connected yet.");

  await stopSilentRuns();
  const idea = await prisma.idea.findUnique({
    where: { id: ideaId },
    include: { runs: { where: { postId: { not: null } }, take: 1 } },
  });
  if (!idea) return no("This idea no longer exists.");
  if (idea.runs.length) return no("This idea already has a draft.");
  if (isWaiting(idea)) return no("Answer at least one of its questions first.");
  const today = await prisma.blogRun.count({
    where: {
      step: { not: NOT_STARTED },
      startedAt: { gt: new Date(Date.now() - DAY_MS) },
    },
  });
  if (today >= RUNS_PER_DAY) {
    return no(`That's ${RUNS_PER_DAY} runs in a day. Try again tomorrow.`);
  }

  // Two clicks at once: only the first finds the idea not yet writing
  const run = await prisma.$transaction(async (tx) => {
    const { count } = await tx.idea.updateMany({
      where: { id: ideaId, state: { not: IdeaState.WRITING } },
      data: { state: IdeaState.WRITING },
    });
    if (!count) return null;
    return tx.blogRun.create({ data: { ideaId, trigger, step: "Starting" } });
  });
  if (!run) return no("It is already being written.");

  try {
    const [posts, tags, past, shelves, lessons] = await Promise.all([
      prisma.post.findMany({
        select: { title: true },
        orderBy: { id: "desc" },
        take: 60,
      }),
      prisma.tag.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
      prisma.blogRun.findMany({
        where: { postId: { not: null } },
        select: { report: true },
        orderBy: { startedAt: "desc" },
        take: 4,
      }),
      getShelves(),
      acceptedLessons(),
    ]);
    const response = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        sign(
          {
            run_id: run.id,
            idea: idea.text,
            know: idea.know ?? "",
            links: idea.links,
            shelf: idea.shelf ?? "",
            answers: answersOf(idea),
            lessons,
            recent_titles: posts.map(({ title }) => title),
            recent_formats: past.flatMap(({ report }) => {
              const plan = (report as { plan?: { format?: string } } | null)
                ?.plan;
              return plan?.format ? [plan.format] : [];
            }),
            tags: tags.map(({ name }) => name),
            shelves,
          },
          secret,
        ),
      ),
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok)
      throw new Error(`the workflow answered ${response.status}`);
    return { ok: true };
  } catch (error) {
    console.error("Blog workflow did not start:", error);
    // After a timeout it may have started anyway, so that one still counts
    if (!(error instanceof Error && error.name === "TimeoutError")) {
      await prisma.blogRun.updateMany({
        where: { id: run.id, endedAt: null },
        data: { step: NOT_STARTED },
      });
    }
    await stopRuns({ id: run.id }, "The workflow could not be reached.");
    return no("The workflow could not be reached. Nothing was spent.");
  }
}

/** Sunday: the best prepared idea in the queue, then the oldest. */
export async function startWeekly() {
  const recent = await prisma.blogRun.count({
    where: {
      trigger: "weekly",
      step: { not: NOT_STARTED },
      startedAt: { gt: new Date(Date.now() - 5 * DAY_MS) },
    },
  });
  if (recent) return { started: false, scout: false };

  const queued = await prisma.idea.findMany({
    where: { state: IdeaState.QUEUED },
    orderBy: { createdAt: "asc" },
  });
  const prepared = (idea: (typeof queued)[number]) =>
    answered(questionsOf(idea)).length * 2 +
    (idea.know ? 2 : 0) +
    (idea.links.length ? 1 : 0);
  const best = queued
    .filter((idea) => !isWaiting(idea))
    .sort((a, b) => prepared(b) - prepared(a))
    .at(0);
  if (best) {
    const result = await startIdea(best.id, "weekly");
    return { started: result.ok, scout: false };
  }

  const [posts, ideas] = await Promise.all([
    prisma.post.findMany({
      select: { title: true },
      orderBy: { id: "desc" },
      take: 60,
    }),
    prisma.idea.findMany({
      select: { text: true },
      orderBy: { id: "desc" },
      take: 60,
    }),
  ]);
  return {
    started: false,
    scout: true,
    shelves: await getShelves(),
    recent_titles: posts.map(({ title }) => title),
    known_ideas: ideas.map(({ text }) => text.slice(0, 200)),
  };
}

export interface Suggestion {
  idea: string;
  links: string[];
  shelf?: string;
  /** Good enough to write without asking */
  strong: boolean;
}

/** What the scout found. A strong one is written, the rest wait as suggestions. */
export async function addSuggestions(suggestions: Suggestion[]) {
  let first: number | undefined;
  let added = 0;
  for (const { idea: text, links, shelf, strong } of suggestions) {
    if (
      await prisma.idea.findFirst({ where: { text }, select: { id: true } })
    ) {
      continue;
    }
    const known = shelf && (await getCategoryBySlug(shelf));
    const idea = await prisma.idea.create({
      data: {
        text,
        links,
        shelf: known ? shelf : null,
        state: IdeaState.SUGGESTED,
      },
    });
    added += 1;
    if (strong) first ??= idea.id;
  }
  const started = first ? (await startIdea(first, "weekly")).ok : false;
  return { added, started };
}

/** Ends a run and moves its idea on, unless something else ended it first. */
const finishRun = (
  id: string,
  run: Prisma.BlogRunUncheckedUpdateManyInput,
  idea: Prisma.IdeaUpdateInput,
) =>
  prisma.$transaction(async (tx) => {
    const { count } = await tx.blogRun.updateMany({
      where: { id, endedAt: null },
      data: { ...run, endedAt: new Date() },
    });
    if (!count) return false;
    const { ideaId } = await tx.blogRun.findUniqueOrThrow({ where: { id } });
    await tx.idea.update({ where: { id: ideaId }, data: idea });
    return true;
  });

/** Sunday's own runs also get an email, the ones started by hand don't. */
export const isWeeklyRun = async (id: string) =>
  (await prisma.blogRun.count({ where: { id, trigger: "weekly" } })) > 0;

export async function reportStep(runId: string, step: string) {
  const { count } = await prisma.blogRun.updateMany({
    where: { id: runId, endedAt: null },
    data: { step },
  });
  return count > 0;
}

export const reportStopped = async (runId: string, reason: string) =>
  (await stopRuns({ id: runId }, reason)) > 0;

export const reportQuestions = (runId: string, questions: string[]) =>
  finishRun(
    runId,
    { step: "Asked questions" },
    {
      state: IdeaState.NEEDS_ANSWERS,
      questions: questions.map((question) => ({ question, answer: "" })),
    },
  );

/**
 * An answer typed in the chat. `about` is the message it replies to, if any;
 * without one it answers the oldest open question of the newest waiting idea.
 * Returns what the chat should say next.
 */
export async function answerFromChat(text: string, about = "") {
  const waiting = (
    await prisma.idea.findMany({
      where: { state: IdeaState.NEEDS_ANSWERS },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    })
  ).map((idea) => ({ ...idea, questions: questionsOf(idea) }));
  type Waiting = (typeof waiting)[number];
  const nextOpen = ({ questions }: Waiting) =>
    questions.find(({ answer }) => !answer.trim());
  // One message can hold several questions: take the first without an answer
  const asked = ({ questions }: Waiting) => {
    const inMessage = questions.filter(({ question }) =>
      about.includes(question),
    );
    return inMessage.find(({ answer }) => !answer.trim()) ?? inMessage.at(0);
  };
  const idea = waiting.find(asked) ?? waiting.find(nextOpen) ?? waiting.at(0);
  if (!idea) return "Nothing is waiting for an answer right now.";

  const open = () => nextOpen(idea);
  // All answered, but it could not start before: any message tries again
  const skip = /^\/?skip$/i.test(text) || !(asked(idea) ?? open());
  if (!skip) {
    if (text.startsWith("/")) {
      return `Just type your answer. Or send "skip" to write it with what I have.\n\n${open()?.question ?? ""}`.trim();
    }
    const target = asked(idea) ?? open();
    if (target) target.answer = text;
    const { count } = await prisma.idea.updateMany({
      where: { id: idea.id, state: IdeaState.NEEDS_ANSWERS },
      data: {
        questions: idea.questions as unknown as Prisma.InputJsonArray,
      },
    });
    if (!count) return "That one is already being written.";
    const next = open();
    if (next) {
      return `Got it. Next one, or send "skip":\n\n${next.question}`;
    }
  }
  const result = await startIdea(idea.id, "manual");
  if (result.ok) {
    return "Thanks, writing it now. I'll message you when the draft is ready.";
  }
  return skip
    ? result.message
    : `Your answer is saved, but I couldn't start. ${result.message}`;
}

/** Reuses a tag with this slug or name, so "Coffee" and "coffee" stay one tag. */
async function tagIds(names: string[]) {
  const ids = new Set<number>();
  for (const name of names) {
    const slug = slugify(name);
    if (!slug) continue;
    const tag =
      (await prisma.tag.findFirst({
        where: {
          OR: [{ slug }, { name: { equals: name, mode: "insensitive" } }],
        },
      })) ?? (await prisma.tag.create({ data: { slug, name } }));
    ids.add(tag.id);
  }
  return [...ids];
}

async function freeSlug(title: string) {
  const base = slugify(title).slice(0, 80).replace(/-$/, "") || "note";
  for (let n = 1; ; n += 1) {
    const slug = n === 1 ? base : `${base}-${n}`;
    if (
      !(await prisma.post.findUnique({ where: { slug }, select: { id: true } }))
    )
      return slug;
  }
}

export interface Draft {
  shelf?: string;
  cover?: string;
  post: {
    title: string;
    standfirst: string;
    body_md: string;
    extra_title?: string;
    extra_md?: string;
    /** Plain words for a results page; the title itself may be playful */
    search_title?: string;
    search_desc?: string;
    tags: string[];
  } & Record<string, unknown>;
  report: Record<string, unknown>;
}

const runEnd = (id: string) =>
  prisma.blogRun.findUnique({
    where: { id },
    select: { endedAt: true, postId: true },
  });

/**
 * Saves the finished article. Always as a draft: publishing is done by hand.
 * Sent twice, it answers with the draft that is already there.
 */
export async function reportDraft(
  runId: string,
  { shelf, cover, post, report }: Draft,
) {
  const run = await runEnd(runId);
  if (!run) return null;
  if (run.endedAt) return run.postId;
  const authorId = process.env.AUTOMATED_AUTHOR_ID;
  if (!authorId) throw new Error("AUTOMATED_AUTHOR_ID is not configured");

  const extra = post.extra_md?.trim()
    ? `\n\n${post.extra_title?.trim() ? `## ${post.extra_title.trim()}\n\n` : ""}${post.extra_md.trim()}`
    : "";
  const category = shelf ? await getCategoryBySlug(shelf) : null;
  const saved = await createPost({
    title: post.title,
    slug: await freeSlug(post.title),
    content: markdownToNote(post.body_md + extra),
    shortDesc: post.standfirst,
    mainImage: cover,
    status: PostStatus.DRAFT,
    authorId,
    categoryId: category?.id,
    tags: await tagIds(post.tags),
    ...((post.search_title || post.search_desc) && {
      seo: {
        metaTitle: post.search_title || undefined,
        metaDesc: post.search_desc || undefined,
      },
    }),
  });
  const finished = await finishRun(
    runId,
    {
      step: "Draft ready",
      postId: saved.id,
      report: { ...report, post } as Prisma.InputJsonObject,
    },
    { state: IdeaState.DRAFT_READY },
  );
  if (finished) {
    // The note uses its cover by now, so only the refused attempts go
    after(() => removeUnusedCovers(reportedCovers(report)));
    return saved.id;
  }
  // The run ended while this was being saved, so this copy belongs to nothing
  await prisma.post.delete({ where: { id: saved.id } });
  return (await runEnd(runId))?.postId ?? null;
}

/** What the workflow recorded while writing a note. */
export const getRunForPost = (postId: number) =>
  prisma.blogRun.findFirst({
    where: { postId },
    orderBy: { startedAt: "desc" },
    select: { report: true, idea: { select: { text: true } } },
  });
