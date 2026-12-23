import "server-only";

import {
  cloudinaryAccount,
  coverId,
  coversTagged,
  deleteCovers,
  noteTag,
} from "@/lib/cloudinary";
import {
  answerDesk,
  askDesk,
  deskAnswer,
  type DeskStart,
} from "@/lib/data/editor-desk";
import { object, text } from "@/lib/loose";
import { prisma } from "@/lib/prisma";

/** Asks n8n for another cover. It answers later, in /api/automation/runs. */
export async function startCover(
  postId: number,
  wish: string,
): Promise<DeskStart> {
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
  if (!post) return { ok: false, message: "This note no longer exists." };
  return askDesk("cover", postId, {
    title: post.title,
    summary: post.shortDesc ?? "",
    shelf: post.category?.slug ?? "",
    scene: text(object(object(post.runs[0]?.report).plan).cover_scene),
    wish,
    tag: noteTag(postId),
  });
}

/** False when nobody waits for this cover any more. */
export const reportCover = (id: string, url?: string, error?: string) =>
  answerDesk("cover", id, url ? { make: () => url } : { error });

export const coverAnswer = (id: string, postId: number) =>
  deskAnswer<string>("cover", id, postId);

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
