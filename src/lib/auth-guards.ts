import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UserRole } from "@prisma/client";

/**
 * Every exported function in a "use server" file is a public HTTP endpoint, so
 * each one has to check the caller itself. Hiding a button or redirecting from
 * a page does not protect it.
 */

const STAFF_ROLES: UserRole[] = [UserRole.AUTHOR, UserRole.EDITOR, UserRole.ADMIN];
const TAXONOMY_ROLES: UserRole[] = [UserRole.EDITOR, UserRole.ADMIN];

export interface CurrentUser {
  id: string;
  role: UserRole;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return { id: session.user.id, role: session.user.role };
}

export const isStaff = (user: CurrentUser | null): user is CurrentUser =>
  !!user && STAFF_ROLES.includes(user.role);

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return user;
}

export async function requireStaff(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!isStaff(user)) throw new Error("Unauthorized");
  return user;
}

/** For what costs money at the blog workflow, or shows its private notes. */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireStaff();
  if (user.role !== UserRole.ADMIN) throw new Error("Unauthorized");
  return user;
}

export async function canManageTaxonomy(): Promise<boolean> {
  const user = await getCurrentUser();
  return !!user && TAXONOMY_ROLES.includes(user.role);
}

/** Checks the automation API key sent as "Authorization: Bearer <key>". */
export async function isAuthorized(request: Request): Promise<boolean> {
  const expected = process.env.AUTOMATION_API_KEY;
  const match = /^Bearer (\S+)$/.exec(request.headers.get("Authorization") ?? "");
  const key = match?.[1];
  if (!expected || !key) return false;

  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(key), digest(expected));
}

/** Staff can act on their own posts; admins can act on any post. */
export async function requirePostAccess(postId: number): Promise<CurrentUser> {
  const user = await requireStaff();
  if (user.role === UserRole.ADMIN) return user;

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });
  if (post?.authorId !== user.id) throw new Error("Unauthorized");
  return user;
}
