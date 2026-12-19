"use server";

import { requirePostAccess, requireStaff, requireUser } from "@/lib/auth-guards";
import * as posts from "@/lib/data/posts";
import { PostStatus, UserRole } from "@prisma/client";

// Only what the browser needs to call belongs here: every export is a public
// endpoint. Server code should import from "@/lib/data/posts" instead.

export async function getDashboardPosts(
  params: Parameters<typeof posts.getDashboardPosts>[0]
) {
  const user = await requireStaff();
  return posts.getDashboardPosts({
    ...params,
    authorId: user.role === UserRole.ADMIN ? params.authorId : user.id,
  });
}

export async function getPostById(postId: number) {
  await requirePostAccess(postId);
  return posts.getPostById(postId);
}

export async function createPost(
  data: Omit<Parameters<typeof posts.createPost>[0], "authorId">
) {
  const user = await requireStaff();
  return posts.createPost({ ...data, authorId: user.id });
}

export async function updatePost(data: Parameters<typeof posts.updatePost>[0]) {
  await requirePostAccess(data.id);
  return posts.updatePost(data);
}

export async function updatePostStatus(postId: number, status: PostStatus) {
  await requirePostAccess(postId);
  return posts.updatePostStatus(postId, status);
}

export async function deletePost(postId: number) {
  await requirePostAccess(postId);
  return posts.deletePost(postId);
}

export async function togglePostLike(postId: number) {
  const user = await requireUser();
  return posts.togglePostLike(postId, user.id);
}

// Public on purpose: visitors can share a post without an account.
export async function incrementShareCount(postId: number) {
  return posts.incrementShareCount(postId);
}
