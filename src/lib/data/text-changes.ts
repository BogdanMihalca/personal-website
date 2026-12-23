import "server-only";

import {
  answerDesk,
  askDesk,
  deskAnswer,
  type DeskStart,
} from "@/lib/data/editor-desk";
import { answersOf } from "@/lib/data/ideas";
import { acceptedLessons, rememberWish } from "@/lib/data/lessons";
import { list, object, text } from "@/lib/loose";
import { prisma } from "@/lib/prisma";
import { noteForDesk, noteFromDesk } from "@/lib/text-change";

/** About 7,000 words. A longer note would come back cut off. */
const MAX_LENGTH = 40_000;

export interface NoteText {
  title: string;
  shortDesc: string;
  /** The note as JSON text */
  content: string;
}

export interface ChangedText extends NoteText {
  /** What changed, in the workflow's words */
  changed: string;
  /** What the author has to look at */
  check: string[];
}

/**
 * Asks n8n to change the text as it stands in the editor, saved or not. It
 * answers later, in /api/automation/runs, and changes nothing by itself.
 */
export async function startTextChange(
  postId: number,
  { title, shortDesc, content }: NoteText,
  wish: string,
): Promise<DeskStart> {
  const no = (message: string) => ({ ok: false as const, message });
  const body_md = noteForDesk(content);
  if (!body_md) return no("There is no text to change yet.");
  if (body_md.length > MAX_LENGTH) {
    return no("This note is too long to change in one go.");
  }

  const run = await prisma.blogRun.findFirst({
    where: { postId },
    orderBy: { startedAt: "desc" },
    select: { report: true, idea: true },
  });
  const report = object(run?.report);
  const started = await askDesk(
    "text",
    postId,
    {
      wish,
      title,
      standfirst: shortDesc,
      body_md,
      card: text(object(report.plan).format),
      facts: list(report.facts).map((fact) => {
        const { claim, quote, url } = object(fact);
        return { claim: text(claim), quote: text(quote), url: text(url) };
      }),
      idea: run?.idea.text ?? "",
      know: run?.idea.know ?? "",
      answers: run ? answersOf(run.idea) : "",
      lessons: await acceptedLessons(),
    },
    content,
  );
  if (started.ok) await rememberWish(postId, wish);
  return started;
}

export interface TextAnswer {
  title: string;
  standfirst: string;
  body_md: string;
  changed: string;
  check: string[];
}

/** False when nobody waits for this text any more. */
export const reportText = (id: string, post?: TextAnswer, error?: string) =>
  answerDesk(
    "text",
    id,
    post
      ? {
          make: (before): ChangedText => {
            const { content, lostPictures, newLinks } = noteFromDesk(
              before,
              post.body_md,
            );
            return {
              title: post.title,
              shortDesc: post.standfirst,
              content: JSON.stringify(content),
              changed: post.changed,
              check: [
                ...post.check,
                ...newLinks.map((href) => `This link is new: ${href}`),
                ...(lostPictures
                  ? [
                      lostPictures === 1
                        ? "A picture is not in the new text."
                        : `${lostPictures} pictures are not in the new text.`,
                    ]
                  : []),
              ],
            };
          },
        }
      : { error },
  );

export const textAnswer = (id: string, postId: number) =>
  deskAnswer<ChangedText>("text", id, postId);
