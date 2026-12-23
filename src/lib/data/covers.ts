import "server-only";

import { randomUUID } from "node:crypto";
import {
  cloudinaryAccount,
  coverId,
  coversTagged,
  deleteCovers,
  noteTag,
} from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { sign } from "@/lib/signed-message";

interface Job {
  postId: number;
  startedAt: number;
  url?: string;
  error?: string;
}

/**
 * Covers being made. They live in this server process: a restart forgets them,
 * and the editor then says so. Pages and API routes are separate bundles, so
 * the list hangs on globalThis for both to see the same one.
 */
const shared = globalThis as typeof globalThis & { coverJobs?: Map<string, Job> };
const jobs = (shared.coverJobs ??= new Map());
const FORGET_MS = 60 * 60_000;

type Loose = Record<string, unknown>;
const object = (value: unknown): Loose =>
  value && typeof value === "object" ? (value as Loose) : {};

export const canMakeCovers = () =>
  !!process.env.BLOG_COVER_HOOK_URL && !!process.env.BLOG_HOOK_SECRET;

export type CoverStart =
  { ok: true; job: string } | { ok: false; message: string };

/** Asks n8n for another cover. It answers later, in /api/automation/runs. */
export async function startCover(
  postId: number,
  wish: string,
): Promise<CoverStart> {
  const no = (message: string) => ({ ok: false as const, message });
  const hook = process.env.BLOG_COVER_HOOK_URL;
  const secret = process.env.BLOG_HOOK_SECRET;
  if (!hook || !secret) return no("The cover workflow is not connected yet.");

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      title: true,
      shortDesc: true,
      category: { select: { slug: true } },
      runs: {
        select: { report: true },
        orderBy: { startedAt: "desc" },
        take: 1,
      },
    },
  });
  if (!post) return no("This note no longer exists.");

  for (const [id, { startedAt }] of jobs) {
    if (Date.now() - startedAt > FORGET_MS) jobs.delete(id);
  }
  const job = randomUUID().replaceAll("-", "");
  // Known before n8n is asked, so even the fastest answer finds it
  jobs.set(job, { postId, startedAt: Date.now() });
  try {
    const response = await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        sign(
          {
            run_id: job,
            title: post.title,
            summary: post.shortDesc ?? "",
            shelf: post.category?.slug ?? "",
            scene: String(
              object(object(post.runs[0]?.report).plan).cover_scene ?? "",
            ),
            wish,
            tag: noteTag(postId),
          },
          secret,
        ),
      ),
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      throw new Error(`the workflow answered ${response.status}`);
    }
    return { ok: true, job };
  } catch (error) {
    console.error("Cover workflow did not start:", error);
    jobs.delete(job);
    return no("The cover workflow could not be reached.");
  }
}

/** False when nobody waits for this cover any more. */
export function reportCover(
  id: string,
  { url, error }: { url?: string; error?: string },
) {
  const job = jobs.get(id);
  if (!job) return false;
  Object.assign(job, url ? { url } : { error: error || "No reason given." });
  return true;
}

export function coverJob(id: string, postId: number) {
  const job = jobs.get(id);
  return job?.postId === postId ? { url: job.url, error: job.error } : null;
}

/** Whether any note still shows this picture, as cover, when shared or inside. */
async function isUsed(id: string) {
  const [{ used }] = await prisma.$queryRaw<{ used: boolean }[]>`
    SELECT EXISTS (
      SELECT 1 FROM "Post" p LEFT JOIN "PostSEO" s ON s."postId" = p."id"
      WHERE strpos(
        concat_ws(' ', p."mainImage", s."ogImage", p."content"::text), ${id}
      ) > 0
    ) AS used`;
  return used;
}

/**
 * Deletes our own covers among these addresses, and those with the tag, unless
 * a note uses them. Never throws: a picture left behind harms nobody.
 */
export async function removeUnusedCovers(addresses: unknown[], tag?: string) {
  const account = cloudinaryAccount();
  if (!account) return;
  try {
    const ids = new Set(
      addresses.flatMap((address) => coverId(address, account) ?? []),
    );
    if (tag) {
      for (const id of await coversTagged(account, tag)) ids.add(id);
    }
    const unused: string[] = [];
    for (const id of ids) if (!(await isUsed(id))) unused.push(id);
    await deleteCovers(account, unused);
  } catch (error) {
    console.error("Could not clean up covers:", error);
  }
}

/** The covers a workflow report mentions: the chosen one and earlier attempts. */
export function reportedCovers(report: unknown): unknown[] {
  const { url, attempts } = object(object(report).cover);
  return [url, ...(Array.isArray(attempts) ? attempts : [])];
}
