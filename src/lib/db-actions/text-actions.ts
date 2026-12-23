"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import type { DeskStart } from "@/lib/data/editor-desk";
import * as changes from "@/lib/data/text-changes";
import { isRateLimited } from "@/lib/rate-limit";

const postIdSchema = z.number().int().positive().max(2_147_483_647);
const jobSchema = z.string().regex(/^[a-z0-9]{32}$/);
const noteSchema = z.object({
  title: z.string().max(200),
  shortDesc: z.string().max(1000),
  content: z.string().max(500_000),
});
const wishSchema = z.string().trim().min(3).max(2000);
const DAY_MS = 86_400_000;
const CHANGES_PER_DAY = 30;

/** Admins only: it costs money, the same rule as writing an idea. */
export async function changeText(
  postId: number,
  note: changes.NoteText,
  wish: string,
): Promise<DeskStart> {
  await requireAdmin();
  postIdSchema.parse(postId);
  const wanted = wishSchema.safeParse(wish);
  if (!wanted.success) {
    return { ok: false, message: "Say what should change, in a few words." };
  }
  const parsed = noteSchema.safeParse(note);
  if (!parsed.success) {
    return { ok: false, message: "The title or the summary is too long." };
  }
  if (isRateLimited("text-changes", CHANGES_PER_DAY, DAY_MS)) {
    return {
      ok: false,
      message: `That's ${CHANGES_PER_DAY} changes in a day. Try again tomorrow.`,
    };
  }
  return changes.startTextChange(postId, parsed.data, wanted.data);
}

/** Null when the server no longer knows this change. */
export async function getChangedText(postId: number, job: string) {
  await requireAdmin();
  return changes.textAnswer(jobSchema.parse(job), postIdSchema.parse(postId));
}
