"use server";

import { randomUUID } from "node:crypto";
import { UserRole } from "@prisma/client";
import { z } from "zod";
import { requirePostAccess, requireStaff } from "@/lib/auth-guards";
import { cloudinaryAccount, noteTag, signUpload } from "@/lib/cloudinary";
import * as covers from "@/lib/data/covers";
import { isRateLimited } from "@/lib/rate-limit";

const postIdSchema = z.number().int().positive().max(2_147_483_647);
const jobSchema = z.string().regex(/^[a-z0-9]{32}$/);
const DAY_MS = 86_400_000;
/** Every new cover is a paid picture. */
const COVERS_PER_DAY = 20;

/** Lets the browser send one picture to Cloudinary. A new note has no id yet. */
export async function signCoverUpload(postId: number | null) {
  if (postId === null) await requireStaff();
  else await requirePostAccess(postIdSchema.parse(postId));
  const account = cloudinaryAccount();
  if (!account) return null;
  return signUpload(account, {
    name: `upload-${randomUUID()}`,
    tag: postId === null ? undefined : noteTag(postId),
  });
}

// Admins only: it costs money, the same rule as writing an idea
async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== UserRole.ADMIN) throw new Error("Unauthorized");
}

export async function makeCover(
  postId: number,
  wish: string,
): Promise<covers.CoverStart> {
  await requireAdmin();
  postIdSchema.parse(postId);
  const wanted = z.string().trim().max(500).parse(wish);
  if (isRateLimited("covers", COVERS_PER_DAY, DAY_MS)) {
    return {
      ok: false,
      message: `That's ${COVERS_PER_DAY} covers in a day. Try again tomorrow.`,
    };
  }
  return covers.startCover(postId, wanted);
}

/** Null when the server no longer knows this cover. */
export async function getCover(postId: number, job: string) {
  await requireAdmin();
  return covers.coverJob(jobSchema.parse(job), postIdSchema.parse(postId));
}
