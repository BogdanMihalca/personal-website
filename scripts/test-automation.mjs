/**
 * Runs every /api/automation route against a local server with a throwaway
 * database. It writes rows, so it refuses any database not named "blogdev".
 *
 *   DATABASE_URL=postgresql://…/blogdev AUTOMATION_API_KEY=… BLOG_HOOK_SECRET=… \
 *   BLOG_HOOK_URL=http://127.0.0.1:3199/hook AUTOMATED_AUTHOR_ID=robot \
 *   BASE_URL=http://localhost:3111 node --test scripts/test-automation.mjs
 */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import test, { after, before } from "node:test";
import { PrismaClient } from "@prisma/client";
import { open, sign } from "../src/lib/signed-message.ts";

const { BASE_URL = "", DATABASE_URL = "" } = process.env;
const key = process.env.AUTOMATION_API_KEY;
const secret = process.env.BLOG_HOOK_SECRET;
assert.match(DATABASE_URL, /@(127\.0\.0\.1|localhost):\d+\/blogdev$/);
assert.match(BASE_URL, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);

const db = new PrismaClient();
const hooked = [];
let hookStatus = 200;
const hook = createServer(async (request, response) => {
  let body = "";
  for await (const chunk of request) body += chunk;
  hooked.push(JSON.parse(body));
  response.writeHead(hookStatus).end("{}");
});

// New addresses each time, so a second run within a minute is not limited
const net = `10.${Date.now() % 250}.${Math.floor(Math.random() * 250)}`;
let visitor = 0;
/** Each call comes from a new address, so tests don't share a rate limit. */
const call = (path, { method = "POST", body, auth = key, ip } = {}) =>
  fetch(`${BASE_URL}/api/automation/${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      "cf-connecting-ip": ip ?? `${net}.${(visitor += 1)}`,
      ...(auth && { Authorization: `Bearer ${auth}` }),
    },
    body: method === "GET" ? undefined : body,
  });
const report = async (data, options = {}) => {
  const response = await call("runs", {
    body: JSON.stringify(sign(data, options.secret ?? secret, options.now)),
    ...options,
  });
  return { status: response.status, data: await response.json() };
};

const newRun = async (idea = {}, run = {}) => {
  const { id: ideaId } = await db.idea.create({
    data: { text: "A test idea", state: "WRITING", links: [], ...idea },
  });
  const { id } = await db.blogRun.create({
    data: { ideaId, trigger: "manual", step: "Starting", ...run },
  });
  return { ideaId, run_id: id };
};
const reset = async () => {
  await db.idea.deleteMany();
  hooked.length = 0;
  hookStatus = 200;
};

const draft = {
  event: "draft",
  shelf: "software",
  cover: "https://res.cloudinary.com/demo/image/upload/sample.jpg",
  post: {
    title: "Stripe Says Delivered",
    standfirst: "A short line.",
    body_md:
      "First **bold** and [a link](https://example.com).\n\n## Part\n\n- one\n- two\n\n<script>alert(1)</script>",
    extra_title: "Scorecard",
    extra_md: "| Place | Score |\n| --- | --- |\n| Primate | 9 |\n",
    tags: ["Coffee", "coffee", "New Tag"],
    share_text: "Read this",
    search_title: "Stripe webhooks marked delivered but lost",
    search_desc: "x".repeat(301),
  },
  report: { plan: { format: "verdict" }, facts: [] },
};

before(async () => {
  await new Promise((done) =>
    hook.listen(new URL(process.env.BLOG_HOOK_URL).port, "127.0.0.1", done),
  );
  await reset();
});
after(async () => {
  hook.close();
  await db.$disconnect();
});

const routes = [
  ["GET", "recent-posts", 30],
  ["GET", "tags", 30],
  ["GET", "categories", 30],
  ["POST", "create-post", 20, 500_000],
  ["POST", "share-post", 20, 100_000],
  ["POST", "runs", 60, 400_000],
];
for (const [method, path, limit, maxBytes] of routes) {
  test(`${path}: refuses callers without the key`, async () => {
    for (const auth of [null, "wrong"]) {
      const response = await call(path, { method, auth, body: "{}" });
      assert.equal(response.status, 401);
    }
  });
  test(`${path}: limits calls per minute`, async () => {
    const ip = `limit-${net}-${path}`;
    const statuses = [];
    for (let i = 0; i <= limit; i += 1) {
      const response = await call(path, { method, auth: null, ip, body: "{}" });
      statuses.push(response.status);
    }
    assert.equal(statuses.at(-2), 401);
    assert.equal(statuses.at(-1), 429);
  });
  if (maxBytes) {
    test(`${path}: refuses a body that is too large`, async () => {
      const body = JSON.stringify({ text: "x".repeat(maxBytes) });
      assert.equal((await call(path, { body })).status, 413);
    });
  }
}

test("runs: refuses altered, old and wrongly signed messages", async () => {
  const { run_id } = await newRun();
  const step = { event: "step", run_id, step: "Reading" };
  assert.equal((await report(step, { secret: "other" })).status, 401);
  assert.equal(
    (await report(step, { now: Date.now() - 6 * 60_000 })).status,
    401,
  );
  const altered = sign(step, secret);
  altered.payload = altered.payload.replace("Reading", "Hacked");
  assert.equal(
    (await call("runs", { body: JSON.stringify(altered) })).status,
    401,
  );
  assert.equal((await call("runs", { body: "not json" })).status, 400);
  assert.equal((await report({ event: "publish", run_id })).status, 400);
  assert.equal((await report(step)).status, 200);
  const run = await db.blogRun.findUnique({ where: { id: run_id } });
  assert.equal(run.step, "Reading");
});

test("runs: a draft is saved once, unpublished, and linked", async () => {
  const { run_id, ideaId } = await newRun();
  const first = await report({ ...draft, run_id });
  assert.equal(first.status, 200, JSON.stringify(first.data));
  assert.equal(first.data.weekly, false);
  // Sent again after a lost reply: the same draft, not a second one
  const drafts = await db.post.count();
  const again = await report({ ...draft, run_id });
  assert.equal(again.status, 200);
  assert.equal(again.data.link, first.data.link);
  assert.equal(await db.post.count(), drafts);

  const run = await db.blogRun.findUnique({
    where: { id: run_id },
    include: {
      idea: true,
      post: {
        include: {
          category: true,
          seo: true,
          tags: { include: { tag: true } },
        },
      },
    },
  });
  assert.equal(run.idea.state, "DRAFT_READY");
  assert.equal(run.ideaId, ideaId);
  assert.ok(run.endedAt);
  assert.equal(run.post.status, "DRAFT");
  assert.equal(run.post.published, false);
  assert.equal(run.post.publishedAt, null);
  assert.equal(run.post.category.slug, "software");
  assert.equal(run.post.seo.metaTitle, draft.post.search_title);
  // Too long: left out, without losing the article
  assert.equal(run.post.seo.metaDesc, null);
  assert.equal(run.post.tags.length, 2);
  assert.equal(run.report.plan.format, "verdict");
  const types = run.post.content.content.map(({ type }) => type);
  assert.deepEqual(types, [
    "paragraph",
    "heading",
    "bulletList",
    "paragraph",
    "heading",
    "bulletList",
  ]);
  assert.match(JSON.stringify(run.post.content), /Primate/);
});

test("runs: the reply says when a run was started by Sunday", async () => {
  const { run_id } = await newRun({}, { trigger: "weekly" });
  const { data } = await report({ event: "stopped", run_id, reason: "Test" });
  assert.equal(data.weekly, true);
});

test("runs: a second draft with the same title gets its own address", async () => {
  const { run_id } = await newRun();
  const { data } = await report({ ...draft, run_id });
  const id = Number(data.link.split("/").pop());
  const post = await db.post.findUnique({ where: { id } });
  assert.match(post.slug, /^stripe-says-delivered-\d+$/);
});

test("runs: a cover from anywhere else is refused", async () => {
  const { run_id } = await newRun();
  const cover = "https://evil.example/x.png";
  assert.equal((await report({ ...draft, run_id, cover })).status, 400);
});

test("runs: a cover nobody asked for, or from elsewhere, is refused", async () => {
  const cover = {
    event: "cover",
    run_id: "0123456789abcdef0123456789abcdef",
    cover: draft.cover,
  };
  assert.equal((await report(cover)).status, 409);
  assert.equal(
    (await report({ ...cover, cover: "https://evil.com/a.jpg" })).status,
    400,
  );
});

test("runs: a draft without a cover is kept, tables in code too", async () => {
  const { run_id } = await newRun();
  const table = "| a | b |\n| --- | --- |\n| 1 | 2 |";
  const post = { ...draft.post, body_md: `Text\n\n\`\`\`\n${table}\n\`\`\`\n` };
  const { status, data } = await report({ ...draft, run_id, cover: "", post });
  assert.equal(status, 200, JSON.stringify(data));
  const id = Number(data.link.split("/").pop());
  const saved = await db.post.findUnique({ where: { id } });
  assert.equal(saved.mainImage, null);
  assert.equal(saved.content.content[1].content[0].text, table);
});

test("runs: the same draft sent at once leaves one post", async () => {
  const { run_id } = await newRun();
  const title = `Twice ${run_id}`;
  const sent = { ...draft, run_id, post: { ...draft.post, title } };
  await Promise.all([report(sent), report(sent), report(sent)]);
  assert.equal((await report(sent)).status, 200);
  assert.equal(await db.post.count({ where: { title } }), 1);
});

test("runs: questions can be answered from the chat", async () => {
  await reset();
  const say = async (text, about) =>
    (await report({ event: "answer", text, about })).data.reply;
  const ask = async (text, questions, answers = []) =>
    db.idea.create({
      data: {
        text,
        links: [],
        state: "NEEDS_ANSWERS",
        questions: questions.map((question, i) => ({
          question,
          answer: answers[i] ?? "",
        })),
      },
    });
  const find = (id) => db.idea.findUnique({ where: { id } });

  assert.match(await say("hello"), /Nothing is waiting/);

  const older = await ask("Older", ["Which cafe?"]);
  const newer = await ask("Newer", ["How cold?", "How did it feel?"]);
  assert.match(await say("/start"), /How cold\?/);
  assert.equal((await find(newer.id)).questions[0].answer, "");
  assert.match(await say("skip"), /Answer at least one/);

  // A reply to an older question goes to that idea, not to the newest
  assert.match(
    await say("Saga", "A post needs your answers\n\nWhich cafe?"),
    /writing it now/,
  );
  assert.equal((await find(older.id)).state, "WRITING");
  assert.match(
    JSON.parse(hooked.at(-1).payload).answers,
    /Q: Which cafe\?\nA: Saga/,
  );

  assert.match(await say("7 degrees"), /How did it feel\?/);
  assert.equal((await find(newer.id)).state, "NEEDS_ANSWERS");
  assert.match(await say("Skip"), /writing it now/);
  assert.equal((await find(newer.id)).state, "WRITING");
  assert.equal(hooked.length, 2);

  // A reply to one message with both questions fills them in turn
  const both = await ask("Both", ["First thing?", "Second thing?"]);
  const about = "First thing?\n\nSecond thing?";
  assert.match(await say("One", about), /Second thing\?/);
  assert.match(await say("Two", about), /writing it now/);
  assert.deepEqual(
    (await find(both.id)).questions.map(({ answer }) => answer),
    ["One", "Two"],
  );

  // An answered idea that could not start does not swallow other answers
  const open = await ask("Open", ["Where?"]);
  await ask("Answered", ["When?"], ["Today"]);
  assert.match(await say("Here"), /writing it now/);
  assert.equal((await find(open.id)).questions[0].answer, "Here");
  assert.match(await say("go"), /writing it now/);

  // The answer survives a workflow that can't be reached
  hookStatus = 500;
  const third = await ask("Third", ["Why?"]);
  assert.match(await say("Because"), /answer is saved/);
  assert.equal((await find(third.id)).questions[0].answer, "Because");
  assert.equal((await report({ event: "answer", text: " " })).status, 400);
});

test("runs: questions and stops reach the idea", async () => {
  const asked = await newRun();
  await report({
    event: "questions",
    run_id: asked.run_id,
    questions: ["Did you see it?", "What did they take?"],
  });
  const idea = await db.idea.findUnique({ where: { id: asked.ideaId } });
  assert.equal(idea.state, "NEEDS_ANSWERS");
  assert.equal(idea.questions[0].question, "Did you see it?");

  const broken = await newRun();
  await report({
    event: "stopped",
    run_id: broken.run_id,
    reason: "No readable source",
  });
  const stopped = await db.idea.findUnique({ where: { id: broken.ideaId } });
  assert.equal(stopped.state, "STOPPED");
  assert.equal((await report({ ...draft, run_id: broken.run_id })).status, 409);
});

test("weekly: writes the best prepared idea, once a week", async () => {
  await reset();
  const unanswered = [{ question: "Did you see it?", answer: "" }];
  await db.idea.createMany({
    data: [
      { text: "Oldest", state: "QUEUED", links: [] },
      { text: "Prepared", know: "It was me", state: "QUEUED", links: [] },
      {
        text: "Unanswered",
        know: "x",
        state: "QUEUED",
        links: ["https://a.com"],
        questions: unanswered,
      },
      { text: "Only saved", state: "SAVED", links: [] },
    ],
  });
  const { data } = await report({ event: "weekly" });
  assert.deepEqual(data, { started: true, scout: false });
  assert.equal(hooked.length, 1);
  const sent = open(hooked[0], secret);
  assert.equal(sent.idea, "Prepared");
  assert.equal(sent.know, "It was me");
  assert.ok(Array.isArray(sent.recent_titles));

  const again = await report({ event: "weekly" });
  assert.deepEqual(again.data, { started: false, scout: false });
  assert.equal(hooked.length, 1);
});

test("weekly: an empty queue asks for the scout, whose strong find is written", async () => {
  await reset();
  const { data } = await report({ event: "weekly" });
  assert.equal(data.scout, true);
  const found = {
    event: "suggest",
    ideas: [
      { idea: "Weak one", links: [], shelf: "space", strong: false },
      { idea: "Strong one", links: ["https://a.com/x"], strong: true },
    ],
  };
  assert.deepEqual((await report(found)).data, { added: 2, started: true });
  assert.equal(open(hooked[0], secret).idea, "Strong one");
  assert.deepEqual((await report(found)).data, { added: 0, started: false });
  assert.equal(
    (await db.idea.findFirst({ where: { text: "Weak one" } })).state,
    "SUGGESTED",
  );
});

test("weekly: a workflow that is down stops the run with a reason", async () => {
  await reset();
  hookStatus = 500;
  await db.idea.create({
    data: { text: "Queued", state: "QUEUED", links: [] },
  });
  assert.equal((await report({ event: "weekly" })).data.started, false);
  const idea = await db.idea.findFirst({ include: { runs: true } });
  assert.equal(idea.state, "STOPPED");
  assert.match(idea.runs[0].error, /could not be reached/);

  // It never started, so it does not use up this week
  hookStatus = 200;
  await db.idea.update({ where: { id: idea.id }, data: { state: "QUEUED" } });
  assert.equal((await report({ event: "weekly" })).data.started, true);
});

test("daily limit: no more than eight runs in a day", async () => {
  await reset();
  const { id } = await db.idea.create({ data: { text: "Busy", links: [] } });
  await db.blogRun.createMany({
    data: Array.from({ length: 8 }, () => ({
      ideaId: id,
      trigger: "manual",
      step: "Done",
      endedAt: new Date(),
    })),
  });
  await db.idea.create({
    data: { text: "One too many", state: "QUEUED", links: [] },
  });
  assert.equal((await report({ event: "weekly" })).data.started, false);
  assert.equal(hooked.length, 0);
});

test("weekly: accepted lessons go along, others don't", async () => {
  await reset();
  await db.lesson.deleteMany();
  await db.lesson.createMany({
    data: [
      { text: "Say how it felt", state: "ACTIVE" },
      { text: "Only suggested" },
      { text: "Turned down", state: "DISMISSED" },
    ],
  });
  await db.idea.create({ data: { text: "Queued", state: "QUEUED", links: [] } });
  await report({ event: "weekly" });
  assert.deepEqual(open(hooked[0], secret).lessons, ["Say how it felt"]);
});

test("runs: lessons are kept as suggestions, once, and never in use by themselves", async () => {
  await db.lesson.deleteMany();
  const known = await db.lesson.create({
    data: { text: "Known", state: "DISMISSED" },
  });
  const { run_id } = await newRun({}, { lessonsAskedAt: new Date() });
  const lessons = {
    event: "lessons",
    run_id,
    lessons: [
      { text: "End on the feeling", example: "You added one", same_as: 0 },
      { text: "Known, in other words", example: "", same_as: known.id },
    ],
  };
  assert.equal((await report(lessons)).status, 200);
  assert.equal((await report(lessons)).status, 409);
  const kept = await db.lesson.findMany({ orderBy: { id: "asc" } });
  assert.deepEqual(
    kept.map(({ text, state, seen }) => [text, state, seen]),
    [
      ["Known", "DISMISSED", 2],
      ["End on the feeling", "SUGGESTED", 1],
    ],
  );
});

test("runs: a lesson that failed can be asked for again", async () => {
  const { run_id } = await newRun({}, { lessonsAskedAt: new Date() });
  const failed = { event: "lessons", run_id, reason: "No credit" };
  assert.equal((await report(failed)).status, 200);
  const run = await db.blogRun.findUnique({ where: { id: run_id } });
  assert.equal(run.lessonsAskedAt, null);
  assert.equal(run.learnedAt, null);
});

test("runs: a changed text that nobody waits for is refused", async () => {
  const post = { title: "T", standfirst: "", body_md: "Text" };
  const text = { event: "text", run_id: "a".repeat(32), post };
  assert.equal((await report(text)).status, 409);
  assert.equal(
    (await report({ ...text, post: { ...post, body_md: "" } })).status,
    400,
  );
});
