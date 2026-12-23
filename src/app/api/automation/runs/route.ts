import { z } from "zod";
import { isAuthorized } from "@/lib/auth-guards";
import { limitCalls, readJson } from "@/lib/automation-guard";
import {
  addSuggestions,
  answerFromChat,
  isWeeklyRun,
  reportDraft,
  reportQuestions,
  reportStep,
  reportStopped,
  startWeekly,
} from "@/lib/data/ideas";
import { reportCover } from "@/lib/data/covers";
import { notLearned, reportLessons } from "@/lib/data/lessons";
import { reportText } from "@/lib/data/text-changes";
import { open } from "@/lib/signed-message";
import { siteUrl } from "@/site.config";

const MAX_BYTES = 400_000;

const text = (max: number) => z.string().trim().min(1).max(max);
const run_id = z.string().regex(/^[a-z0-9]{10,40}$/);
const link = z.url({ protocol: /^https$/ }).max(1000);
// A category slug. A strange one is no reason to lose a finished article
const shelf = z.string().max(120).optional().catch(undefined);

// Extras for search engines: a bad one is dropped, the article is kept
const searchText = (max: number) =>
  z.string().trim().max(max).optional().catch(undefined);

const picture = z.url({
  protocol: /^https$/,
  hostname: /^res\.cloudinary\.com$/,
});

const messageSchema = z.discriminatedUnion("event", [
  z.object({ event: z.literal("step"), run_id, step: text(80) }),
  z.object({
    event: z.literal("questions"),
    run_id,
    questions: z.array(text(300)).min(1).max(3),
  }),
  z.object({
    event: z.literal("stopped"),
    run_id,
    reason: z.string().transform((value) => value.trim() || "No reason given."),
  }),
  z.object({
    event: z.literal("draft"),
    run_id,
    shelf,
    cover: picture.or(z.literal("")).nullish(),
    post: z.looseObject({
      title: text(200),
      standfirst: z.string().trim().max(1000),
      body_md: text(60_000),
      extra_title: z.string().max(200).nullish(),
      extra_md: z.string().max(20_000).nullish(),
      search_title: searchText(120),
      search_desc: searchText(300),
      tags: z
        .array(text(30))
        .catch([])
        .transform((tags) => tags.slice(0, 5)),
    }),
    report: z.record(z.string(), z.unknown()),
  }),
  // Another cover for a note that exists; run_id is the editor's request
  z.object({
    event: z.literal("cover"),
    run_id,
    cover: picture.optional(),
    reason: z.string().max(1000).optional(),
  }),
  // A changed text, for an editor that waits for it
  z.object({
    event: z.literal("text"),
    run_id,
    post: z
      .object({
        title: text(200),
        standfirst: z.string().trim().max(1000),
        body_md: text(60_000),
        changed: z.string().trim().max(1000).catch(""),
        check: z.array(text(500)).max(10).catch([]),
      })
      .optional(),
    reason: z.string().max(1000).optional(),
  }),
  // What the author's edits to a published note say about their taste
  z.object({
    event: z.literal("lessons"),
    run_id,
    lessons: z
      .array(
        z.object({
          text: text(400),
          example: z.string().trim().max(600).catch(""),
          same_as: z.number().int().min(0).max(2_147_483_647).catch(0),
        }),
      )
      .max(5)
      .optional(),
    reason: z.string().max(1000).optional(),
  }),
  z.object({ event: z.literal("weekly") }),
  z.object({
    event: z.literal("answer"),
    text: text(3000),
    about: z.string().max(5000).optional(),
  }),
  z.object({
    event: z.literal("suggest"),
    ideas: z
      .array(
        z.object({
          idea: text(2000),
          links: z.array(link).max(6),
          shelf,
          strong: z.boolean(),
        }),
      )
      .max(5),
  }),
]);

const answer = (body: object, status = 200) => Response.json(body, { status });

/** Everything the n8n blog workflow tells the site, in one signed message. */
export async function POST(request: Request) {
  const limited = limitCalls(request, "runs", 60);
  if (limited) return limited;
  const secret = process.env.BLOG_HOOK_SECRET;
  if (!secret || !(await isAuthorized(request))) {
    return answer({ error: "Unauthorized" }, 401);
  }
  const body = await readJson(request, MAX_BYTES);
  if ("refused" in body) return body.refused;
  const data = open(body.data, secret);
  if (data === null) return answer({ error: "Unauthorized" }, 401);

  const parsed = messageSchema.safeParse(data);
  if (!parsed.success) {
    // Only the signed sender sees this, and it says what to fix
    return answer(
      { error: "Invalid message", details: z.prettifyError(parsed.error) },
      400,
    );
  }
  const message = parsed.data;

  try {
    switch (message.event) {
      case "weekly":
        return answer(await startWeekly());
      case "answer":
        return answer({
          ok: true,
          reply: await answerFromChat(message.text, message.about),
        });
      case "suggest":
        return answer(await addSuggestions(message.ideas));
      case "cover":
        return reportCover(message.run_id, message.cover, message.reason)
          ? answer({ ok: true })
          : answer({ error: "Nobody is waiting for this cover" }, 409);
      case "text":
        return reportText(message.run_id, message.post, message.reason)
          ? answer({ ok: true })
          : answer({ error: "Nobody is waiting for this text" }, 409);
      case "lessons":
        return (await (message.lessons
          ? reportLessons(message.run_id, message.lessons)
          : notLearned(message.run_id)))
          ? answer({ ok: true })
          : answer({ error: "Nobody is waiting for these lessons" }, 409);
      case "draft": {
        const { post, cover, ...rest } = message;
        const id = await reportDraft(message.run_id, {
          ...rest,
          cover: cover || undefined,
          post: {
            ...post,
            extra_title: post.extra_title ?? undefined,
            extra_md: post.extra_md ?? undefined,
          },
        });
        return id
          ? answer({
              ok: true,
              title: post.title,
              link: `${siteUrl}/blog/dashboard/edit/${id}`,
              weekly: await isWeeklyRun(message.run_id),
            })
          : answer({ error: "This run has already ended" }, 409);
      }
      default: {
        const known =
          message.event === "step"
            ? await reportStep(message.run_id, message.step)
            : message.event === "questions"
              ? await reportQuestions(message.run_id, message.questions)
              : await reportStopped(message.run_id, message.reason);
        return known
          ? answer({
              ok: true,
              link: `${siteUrl}/blog/dashboard?tab=ideas`,
              weekly: await isWeeklyRun(message.run_id),
            })
          : answer({ error: "This run has already ended" }, 409);
      }
    }
  } catch (error) {
    console.error("Error handling a blog workflow report:", error);
    return answer({ error: "Internal server error" }, 500);
  }
}
