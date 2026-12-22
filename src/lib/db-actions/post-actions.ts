"use server";

import {
  requirePostAccess,
  requireStaff,
  requireUser,
} from "@/lib/auth-guards";
import * as posts from "@/lib/data/posts";
import { clientIp, isRateLimited } from "@/lib/rate-limit";
import { PostStatus, UserRole } from "@prisma/client";
import { headers } from "next/headers";
import { z } from "zod";

const postIdSchema = z.number().int().positive().max(2_147_483_647);
const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format");
const statusSchema = z.nativeEnum(PostStatus);

// Only what the browser needs to call belongs here: every export is a public
// endpoint. Server code should import from "@/lib/data/posts" instead.

export async function getDashboardPosts(
  params: Parameters<typeof posts.getDashboardPosts>[0]
) {
  const user = await requireStaff();
  return posts.getDashboardPosts({
    ...params,
    take: Math.min(100, Math.max(1, Math.trunc(params.take ?? 10) || 10)),
    skip: Math.max(0, Math.trunc(params.skip ?? 0) || 0),
    authorId: user.role === UserRole.ADMIN ? params.authorId : user.id,
  });
}

type Saved = { id: number; slug: string } | { error: "slug-taken" };

// Browsers never see a server error's message, so a taken slug is a result
async function saved(
  save: Promise<{ id: number; slug: string }>
): Promise<Saved> {
  try {
    const { id, slug } = await save;
    return { id, slug };
  } catch (error) {
    if (error instanceof posts.SlugTakenError) return { error: "slug-taken" };
    throw error;
  }
}

export async function createPost(
  data: Omit<Parameters<typeof posts.createPost>[0], "authorId">
) {
  const user = await requireStaff();
  slugSchema.parse(data.slug);
  if (data.status !== undefined) statusSchema.parse(data.status);
  return saved(posts.createPost({ ...data, authorId: user.id }));
}

export async function updatePost(data: Parameters<typeof posts.updatePost>[0]) {
  postIdSchema.parse(data.id);
  slugSchema.parse(data.slug);
  statusSchema.parse(data.status);
  await requirePostAccess(data.id);
  return saved(posts.updatePost(data));
}

export async function updatePostStatus(postId: number, status: PostStatus) {
  postIdSchema.parse(postId);
  statusSchema.parse(status);
  await requirePostAccess(postId);
  return posts.updatePostStatus(postId, status);
}

export async function deletePost(postId: number) {
  postIdSchema.parse(postId);
  await requirePostAccess(postId);
  return posts.deletePost(postId);
}

export async function togglePostLike(postId: number) {
  postIdSchema.parse(postId);
  const user = await requireUser();
  if (isRateLimited(`like:${user.id}`, 30, 60_000)) {
    throw new Error("Too many requests");
  }
  return posts.togglePostLike(postId, user.id);
}

// Public on purpose: visitors can share a post without an account.
export async function incrementShareCount(postId: number) {
  if (!postIdSchema.safeParse(postId).success) return null;
  const ip = clientIp(await headers());
  if (isRateLimited(`share:${ip}`, 10, 60_000)) return null;
  return posts.incrementShareCount(postId);
}
