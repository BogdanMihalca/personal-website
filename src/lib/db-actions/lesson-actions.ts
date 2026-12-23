"use server";

import { LessonState } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import * as lessons from "@/lib/data/lessons";
import { prisma } from "@/lib/prisma";
import { isRateLimited } from "@/lib/rate-limit";

const idSchema = z.number().int().positive().max(2_147_483_647);
const stateSchema = z.enum(LessonState);
const textSchema = z
  .string()
  .trim()
  .min(10, "Say a little more, so the writer knows what to do.")
  .max(400, "Keep it under 400 characters.");

type Result = { ok: true } | { ok: false; message: string };
const GONE: Result = { ok: false, message: "This lesson no longer exists." };

const isFull = async () =>
  (await prisma.lesson.count({ where: { state: LessonState.ACTIVE } })) >=
  lessons.MAX_ACTIVE;
const FULL: Result = {
  ok: false,
  message: `${lessons.MAX_ACTIVE} lessons are in use, which is the limit. Stop using one first.`,
};

export async function getLessons(params: {
  skip: number;
  take: number;
  searchQuery: string;
}) {
  await requireAdmin();
  return lessons.getLessons({
    skip: Math.max(0, Math.trunc(params.skip) || 0),
    take: Math.min(100, Math.max(1, Math.trunc(params.take) || 10)),
    searchQuery: String(params.searchQuery ?? "").slice(0, 200),
  });
}

/** A new one is in use at once; changing one leaves it where it is. */
export async function saveLesson(
  id: number | null,
  text: string,
): Promise<Result> {
  await requireAdmin();
  const parsed = textSchema.safeParse(text);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }
  if (id === null) {
    if (await isFull()) return FULL;
    await prisma.lesson.create({
      data: { text: parsed.data, state: LessonState.ACTIVE },
    });
    return { ok: true };
  }
  const { count } = await prisma.lesson.updateMany({
    where: { id: idSchema.parse(id) },
    data: { text: parsed.data },
  });
  return count ? { ok: true } : GONE;
}

export async function moveLesson(
  id: number,
  state: LessonState,
): Promise<Result> {
  await requireAdmin();
  idSchema.parse(id);
  stateSchema.parse(state);
  if (state === LessonState.ACTIVE && (await isFull())) return FULL;
  const { count } = await prisma.lesson.updateMany({
    where: { id },
    data: { state },
  });
  return count ? { ok: true } : GONE;
}

export async function deleteLesson(id: number) {
  await requireAdmin();
  await prisma.lesson.deleteMany({ where: { id: idSchema.parse(id) } });
}

/** Reads published notes that were never learned from. */
export async function learnFromPublished() {
  await requireAdmin();
  if (isRateLimited("learn", 10, 86_400_000)) return 0;
  return lessons.learnFromPublished();
}
