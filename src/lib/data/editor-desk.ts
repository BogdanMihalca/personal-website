import "server-only";

import { randomUUID } from "node:crypto";
import { sign } from "@/lib/signed-message";

/**
 * The n8n workflow behind the note editor. It takes three jobs: another cover,
 * a change to the text, and learning from what the author changed. It answers
 * later, in /api/automation/runs.
 */
export type DeskJob = "cover" | "text" | "lessons";

export const hasEditorDesk = () =>
  !!process.env.BLOG_COVER_HOOK_URL && !!process.env.BLOG_HOOK_SECRET;

/** Throws when the workflow did not take the job. */
export async function sendToDesk(kind: DeskJob, runId: string, job: object) {
  const hook = process.env.BLOG_COVER_HOOK_URL;
  const secret = process.env.BLOG_HOOK_SECRET;
  if (!hook || !secret) throw new Error("the workflow is not connected");
  const response = await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sign({ kind, run_id: runId, ...job }, secret)),
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`the workflow answered ${response.status}`);
}

interface Waiting {
  kind: DeskJob;
  postId: number;
  startedAt: number;
  /** The text as it was sent */
  content?: unknown;
  result?: unknown;
  error?: string;
}

/**
 * What the editor is waiting for. It lives in this server process: a restart
 * forgets it, and the editor then says so. Pages and API routes are separate
 * bundles, so the list hangs on globalThis for both to see the same one.
 */
const shared = globalThis as typeof globalThis & {
  deskJobs?: Map<string, Waiting>;
};
const jobs = (shared.deskJobs ??= new Map());
const FORGET_MS = 60 * 60_000;

export type DeskStart =
  { ok: true; job: string } | { ok: false; message: string };

/** Starts a job that somebody waits for with the editor open. */
export async function askDesk(
  kind: DeskJob,
  postId: number,
  job: object,
  content?: unknown,
): Promise<DeskStart> {
  for (const [id, { startedAt }] of jobs) {
    if (Date.now() - startedAt > FORGET_MS) jobs.delete(id);
  }
  const id = randomUUID().replaceAll("-", "");
  // Known before n8n is asked, so even the fastest answer finds it
  jobs.set(id, { kind, postId, startedAt: Date.now(), content });
  try {
    await sendToDesk(kind, id, job);
    return { ok: true, job: id };
  } catch (error) {
    console.error(`Editor desk did not take the ${kind} job:`, error);
    jobs.delete(id);
    return { ok: false, message: "The workflow could not be reached." };
  }
}

/**
 * Hands over an answer, made from the content that was sent.
 * False when nobody waits for it any more.
 */
export function answerDesk(
  kind: DeskJob,
  id: string,
  answer: { error?: string } | { make: (content: unknown) => unknown },
) {
  const job = jobs.get(id);
  if (job?.kind !== kind) return false;
  if ("make" in answer) job.result = answer.make(job.content);
  else job.error = answer.error || "No reason given.";
  return true;
}

export interface DeskAnswer<T> {
  result?: T;
  error?: string;
}

/** Null when the server no longer knows this job. */
export function deskAnswer<T>(
  kind: DeskJob,
  id: string,
  postId: number,
): DeskAnswer<T> | null {
  const job = jobs.get(id);
  return job?.kind === kind && job.postId === postId
    ? { result: job.result as T | undefined, error: job.error }
    : null;
}
