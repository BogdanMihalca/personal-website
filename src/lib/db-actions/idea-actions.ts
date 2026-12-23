"use server";

import { IdeaState, UserRole } from "@prisma/client";
import { z } from "zod";
import { requireStaff } from "@/lib/auth-guards";
import * as ideas from "@/lib/data/ideas";
import { prisma } from "@/lib/prisma";
import { getCategoryBySlug } from "@/lib/data/taxonomy";

// Admins only: each run costs money, and ideas hold private notes
async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== UserRole.ADMIN) throw new Error("Unauthorized");
}

const idSchema = z.number().int().positive().max(2_147_483_647);
const nextSchema = z.enum(["write", "queue", "save"]);
export type Next = z.infer<typeof nextSchema>;

const ideaSchema = z.object({
  text: z.string().trim().min(5, "Say a little more about it.").max(2000),
  know: z.string().trim().max(5000),
  links: z
    .array(
      z.url({
        protocol: /^https$/,
        error: "Links must be full addresses that start with https://",
      }),
    )
    .max(6, "Six links at most."),
  shelf: z.string().max(120),
});
export type IdeaInput = z.infer<typeof ideaSchema>;

const NEXT_STATE = { queue: IdeaState.QUEUED, save: IdeaState.SAVED };

/** An idea can change unless it is being written or has a note. */
const editable = (id: number) => ({
  id,
  state: { not: IdeaState.WRITING },
  runs: { none: { postId: { not: null } } },
});
const LOCKED = { ok: false as const, message: "It can't be changed now." };

export async function getIdeas(params: {
  skip: number;
  take: number;
  searchQuery: string;
  state?: IdeaState;
}) {
  await requireAdmin();
  return ideas.getIdeas({
    skip: Math.max(0, Math.trunc(params.skip) || 0),
    take: Math.min(100, Math.max(1, Math.trunc(params.take) || 10)),
    searchQuery: String(params.searchQuery ?? "").slice(0, 200),
    state: params.state && z.enum(IdeaState).parse(params.state),
  });
}

async function proceed(id: number, next: Next): Promise<ideas.StartResult> {
  if (next === "write") return ideas.startIdea(id, "manual");
  const idea = await prisma.idea.findUnique({ where: { id } });
  const waiting = idea && ideas.isWaiting(idea);
  if (waiting && next === "queue") {
    return { ok: false, message: "Answer at least one question first." };
  }
  const { count } = await prisma.idea.updateMany({
    where: editable(id),
    // Kept with open questions, it still has to show that it needs answers
    data: { state: waiting ? IdeaState.NEEDS_ANSWERS : NEXT_STATE[next] },
  });
  return count ? { ok: true } : LOCKED;
}

/** Adds an idea, or changes one, and then writes, queues or just keeps it. */
export async function saveIdea(
  id: number | null,
  input: IdeaInput,
  next: Next,
): Promise<ideas.StartResult & { saved: boolean }> {
  await requireAdmin();
  nextSchema.parse(next);
  const parsed = ideaSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      saved: false,
      message: parsed.error.issues[0].message,
    };
  }
  const { shelf } = parsed.data;
  if (shelf && !(await getCategoryBySlug(shelf))) {
    return { ok: false, saved: false, message: "That shelf no longer exists." };
  }
  const data = {
    ...parsed.data,
    know: parsed.data.know || null,
    shelf: shelf || null,
  };

  let ideaId = id;
  if (ideaId === null) {
    ideaId = (await prisma.idea.create({ data })).id;
  } else {
    const { count } = await prisma.idea.updateMany({
      where: editable(idSchema.parse(ideaId)),
      data,
    });
    if (!count) {
      return { ...LOCKED, saved: false };
    }
  }
  return { ...(await proceed(ideaId, next)), saved: true };
}

export async function answerIdea(
  id: number,
  answers: string[],
  next: Next,
): Promise<ideas.StartResult> {
  await requireAdmin();
  idSchema.parse(id);
  nextSchema.parse(next);
  const given = z.array(z.string().trim().max(3000)).max(3).parse(answers);
  const idea = await prisma.idea.findFirst({ where: editable(id) });
  if (!idea) return LOCKED;
  if (next !== "save" && !given.some(Boolean)) {
    return { ok: false, message: "Answer at least one question first." };
  }
  await prisma.idea.update({
    where: { id },
    data: {
      questions: ideas
        .questionsOf(idea)
        .map(({ question }, i) => ({ question, answer: given[i] ?? "" })),
    },
  });
  // Half-finished answers keep the idea where it is
  return next === "save" ? { ok: true } : proceed(id, next);
}

export async function moveIdea(
  id: number,
  next: Next | "dismiss",
): Promise<ideas.StartResult> {
  await requireAdmin();
  idSchema.parse(id);
  if (next !== "dismiss") return proceed(id, nextSchema.parse(next));
  const { count } = await prisma.idea.updateMany({
    where: editable(id),
    data: { state: IdeaState.DISMISSED },
  });
  return count ? { ok: true } : LOCKED;
}

/** An idea that became a note stays: it holds the note's sources and history. */
export async function deleteIdea(id: number) {
  await requireAdmin();
  idSchema.parse(id);
  const { count } = await prisma.idea.deleteMany({
    where: {
      id,
      state: { not: IdeaState.WRITING },
      runs: { none: { postId: { not: null } } },
    },
  });
  return { ok: count > 0 };
}
