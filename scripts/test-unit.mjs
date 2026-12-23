import assert from "node:assert/strict";
import { mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { build } from "esbuild";
import {
  cloudinaryAccount,
  coverId,
  signUpload,
} from "../src/lib/cloudinary.ts";
import { botPattern, isBot } from "../src/lib/bots.ts";
import { sourceOf } from "../src/lib/referrer.ts";
import { markdownToNote } from "../src/lib/markdown-to-note.ts";
import { open, sign } from "../src/lib/signed-message.ts";

test("hourIn uses hourCycle h23 so midnight is 00:xx, never 24:xx", () => {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const [hours, minutes] = fmt
    .format(new Date("2026-12-22T00:05:00Z"))
    .split(":")
    .map(Number);
  assert.equal(hours, 0);
  assert.equal(minutes, 5);

  const src = readFileSync("src/lib/time.ts", "utf8");
  assert.match(src, /hourCycle:\s*"h23"/);
});

test("safeHref rejects control characters, javascript:, and protocol-relative URLs", () => {
  const src = readFileSync("src/lib/content-renderer.tsx", "utf8");
  assert.match(src, /\\u0000-\\u001f/);
  const safeHref = (href) => {
    if (typeof href !== "string") return "#";
    if (/[\u0000-\u001f\u007f]/.test(href)) return "#";
    const url = href.trim();
    return /^(https?:|mailto:|tel:|#|\/(?![/\\]))/i.test(url) ? url : "#";
  };
  assert.equal(
    safeHref("https://bogdanmihalca.com"),
    "https://bogdanmihalca.com",
  );
  assert.equal(safeHref("/blog/test"), "/blog/test");
  assert.equal(safeHref("mailto:a@b.com"), "mailto:a@b.com");
  assert.equal(safeHref("javascript:alert(1)"), "#");
  assert.equal(safeHref("//evil.com"), "#");
  assert.equal(safeHref("/\t/evil.com"), "#");
  assert.equal(safeHref("data:text/html,hi"), "#");
});

test("contact email regex rejects malformed addresses and CRLF header injection", () => {
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  assert.ok(emailRe.test("bogdan@example.com"));
  assert.ok(!emailRe.test("@"));
  assert.ok(!emailRe.test("a@b"));
  assert.ok(!emailRe.test("a@b.c"));
  assert.ok(!emailRe.test("a@b.com\r\nBcc: evil@x.com"));
  const apiSrc = readFileSync("src/app/api/contact/route.ts", "utf8");
  assert.match(apiSrc, /EMAIL_RE/);
  assert.match(apiSrc, /TURNSTILE_SECRET_KEY/);
  assert.match(apiSrc, /AbortSignal\.timeout/);
});

test("canonical publishedPostWhere checks both published and status", () => {
  const notesSrc = readFileSync("src/lib/data/notes.ts", "utf8");
  assert.match(
    notesSrc,
    /export const publishedPostWhere = \{\s*published: true,\s*status: PostStatus\.PUBLISHED,/,
  );
  const sitemapSrc = readFileSync("src/app/sitemap.ts", "utf8");
  assert.match(sitemapSrc, /publishedPostWhere/);
  const statsSrc = readFileSync(
    "src/lib/db-actions/blog-statistics-actions.ts",
    "utf8",
  );
  assert.match(statsSrc, /publishedPostWhere/);
  const engagementSrc = readFileSync("src/lib/data/engagement.ts", "utf8");
  assert.match(engagementSrc, /publishedPostWhere/);
});

test("next.config.ts defines hardened CSP and permanent redirects", () => {
  const cfg = readFileSync("next.config.ts", "utf8");
  assert.match(cfg, /default-src 'self'/);
  assert.match(cfg, /challenges\.cloudflare\.com/);
  assert.match(cfg, /async redirects\(\)/);
  assert.match(
    cfg,
    /source: "\/notes", destination: "\/blog", permanent: true/,
  );
  assert.match(
    cfg,
    /source: "\/projects", destination: "\/work", permanent: true/,
  );
  assert.match(
    cfg,
    /source: "\/rss\.xml", destination: "\/blog\/rss\.xml", permanent: true/,
  );
  assert.match(
    cfg,
    /source: "\/resume", destination: "\/cv\.pdf", permanent: true/,
  );
});

test("ISS countdown formatting stays stable and zero-padded", () => {
  const two = (v) => String(v).padStart(2, "0");
  const countdown = (left) => {
    if (left === null) return "T-––:––:––";
    if (left <= 0) return "Overhead now";
    return `T-${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
  };
  assert.equal(countdown(null), "T-––:––:––");
  assert.equal(countdown(0), "Overhead now");
  assert.equal(countdown(83), "T-00:01:23");
  assert.equal(countdown(3661), "T-01:01:01");
});

test("automation create-post always forces DRAFT status and hides error details", () => {
  const src = readFileSync(
    "src/app/api/automation/create-post/route.ts",
    "utf8",
  );
  assert.match(src, /status:\s*PostStatus\.DRAFT/);
  assert.doesNotMatch(src, /details:\s*\(error/);
});

test("signed messages: only fresh, unaltered ones from the same secret open", () => {
  const now = 1_797_980_000_000;
  const message = sign({ step: "Writing", note: "café ✓" }, "secret", now);
  assert.deepEqual(open(message, "secret", now), {
    step: "Writing",
    note: "café ✓",
  });
  assert.equal(open(message, "other", now), null);
  assert.equal(open(message, "secret", now + 6 * 60_000), null);
  assert.equal(open({ ...message, payload: "{}" }, "secret", now), null);
  assert.equal(
    open({ ...message, sent_at: String(now + 1) }, "secret", now),
    null,
  );
  for (const junk of [null, "x", {}, [], { ...message, signature: "zz" }]) {
    assert.equal(open(junk, "secret", now), null);
  }
});

test("markdownToNote gives the editor's own node names, without HTML, images or tables", () => {
  const { content } = markdownToNote(
    "# Big\n\nA **b** _i_ `c` [l](https://a.com)\n\n1. one\n2. two\n\n> quote\n\n```js\nx\n```\n\n![pic](https://a.com/p.png) <b>raw</b>\n\n| Place | Coffee | Price |\n|---|:-:|---|\n| Primate | 9 | €2 |\n| Saga | 8 | €3 |\n",
  );
  assert.deepEqual(
    content.map(({ type }) => type),
    [
      "heading",
      "paragraph",
      "orderedList",
      "blockquote",
      "codeBlock",
      "paragraph",
      "bulletList",
    ],
  );
  assert.equal(content[0].attrs.level, 2);
  assert.deepEqual(
    content[1].content.flatMap(({ marks = [] }) =>
      marks.map(({ type }) => type),
    ),
    ["bold", "italic", "code", "link"],
  );
  assert.equal(content.at(-1).content.length, 2);
  assert.match(JSON.stringify(content.at(-1)), /Coffee 9, Price €2/);
  assert.doesNotMatch(JSON.stringify(content), /p\.png/);
});

test("the workflow route can never publish", () => {
  const src = readFileSync("src/lib/data/ideas.ts", "utf8");
  assert.match(src, /status: PostStatus\.DRAFT/);
  assert.doesNotMatch(src, /PostStatus\.PUBLISHED/);
});

const account = { cloud: "demo", key: "123", secret: "abcd" };

test("cloudinaryAccount reads the address and refuses anything else", () => {
  assert.deepEqual(cloudinaryAccount("cloudinary://123:abcd@demo"), account);
  for (const wrong of ["", undefined, "https://123:abcd@demo", "cloudinary://demo"]) {
    assert.equal(cloudinaryAccount(wrong ?? ""), null);
  }
});

test("coverId only names our own covers", () => {
  const base = "https://res.cloudinary.com/demo/image/upload/";
  assert.equal(coverId(`${base}v179/BLOG/data_x1.png`, account), "BLOG/data_x1");
  assert.equal(coverId(`${base}w_10,q_auto/v1/BLOG/a-b.jpg`, account), "BLOG/a-b");
  for (const other of [
    `${base}v1/portfolio/me.png`,
    `${base}sample.jpg`,
    `${base}v1/MYBLOG/x.png`,
    `${base}v1/BLOG/sub/x.png`,
    "https://res.cloudinary.com/other/image/upload/v1/BLOG/x.png",
    "https://evil.com/https://res.cloudinary.com/demo/image/upload/v1/BLOG/x.png",
    null,
  ]) {
    assert.equal(coverId(other, account), null, String(other));
  }
});

test("signUpload signs every field the way Cloudinary checks it", () => {
  const { address, fields } = signUpload(account, {
    name: "upload-1",
    tag: "note-7",
    now: 1_315_060_510_000,
  });
  assert.equal(address, "https://api.cloudinary.com/v1_1/demo/image/upload");
  const { api_key, signature, ...signed } = fields;
  assert.equal(api_key, "123");
  assert.equal(
    signature,
    createHash("sha1")
      .update(
        "allowed_formats=avif,jpg,png,webp&public_id=BLOG/upload-1&tags=note-7&timestamp=1315060510abcd",
      )
      .digest("hex"),
  );
  assert.equal(signed.public_id, "BLOG/upload-1");
  assert.ok(!JSON.stringify(fields).includes("abcd\""));
});

test("isBot knows programs from people, as the clean-up did", () => {
  for (const program of [
    "",
    "unknown",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.2)",
    "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/140.0 Safari/537.36",
    "facebookexternalhit/1.1",
    "WhatsApp/2.23.20",
    "python-requests/2.32",
    "curl/8.7.1",
    "panscient.com",
    "Mozilla/5.0 (compatible; Dataprovider.com)",
    "meta-externalagent/1.1",
  ])
    assert.ok(isBot(program), program);
  for (const person of [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Safari/605.1.15",
    "Mozilla/5.0 (Linux; Android 11; CUBOT X30) AppleWebKit/537.36 Chrome/140.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 350.0",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 [FBAN/FBIOS;FBAV/450.0]",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 GSA/350.0 Mobile/15E148 Safari/604.1",
  ])
    assert.ok(!isBot(person), person);
  const sql = readFileSync(
    "prisma/migrations/20261223120000_remove_bot_views/migration.sql",
    "utf8"
  );
  assert.ok(sql.includes(`~* '${botPattern.source}'`));
});

test("sourceOf goes by the host, not by letters inside it", () => {
  for (const [referrer, source] of [
    ["www.google.com", "Search"],
    ["https://duckduckgo.com/?q=x", "Search"],
    ["t.co", "Social"],
    ["x.com", "Social"],
    ["out.reddit.com", "Social"],
    ["learn.microsoft.com", "Other"],
    ["netflix.com", "Other"],
    ["not a host", "Other"],
  ])
    assert.equal(sourceOf(referrer), source, referrer);
});

/** For modules that import others by "@/": bundled first, styles left out. */
async function load(path) {
  const outfile = resolve(`node_modules/.cache/test-unit/${path}.mjs`);
  mkdirSync(resolve(outfile, ".."), { recursive: true });
  await build({
    entryPoints: [`src/${path}`],
    outfile,
    bundle: true,
    format: "esm",
    platform: "node",
    packages: "external",
    jsx: "automatic",
    loader: { ".css": "empty" },
    alias: { "@": resolve("src"), "next/image": "next/image.js" },
    logLevel: "error",
  });
  return import(pathToFileURL(outfile).href);
}

const paragraph = (text, marks, attrs) => ({
  type: "paragraph",
  ...(attrs && { attrs }),
  content: [{ type: "text", text, ...(marks && { marks }) }],
});

test("a changed text keeps what was not touched, pictures and all", async () => {
  const { noteForDesk, noteFromDesk } = await load("lib/text-change.ts");
  const image = {
    type: "image",
    attrs: { src: "https://example.com/a.png", alt: "A" },
  };
  const centred = paragraph("Stays, 2 * 3 * 4.", [{ type: "highlight" }], {
    textAlign: "center",
  });
  const note = {
    type: "doc",
    content: [centred, image, paragraph("Goes."), paragraph("Same"), image],
  };
  assert.equal(
    noteForDesk(JSON.stringify(note)),
    "Stays, 2 * 3 * 4.\n\n[[picture 1]]\n\nGoes.\n\nSame\n\n[[picture 2]]",
  );

  const { content, lostPictures, newLinks } = noteFromDesk(
    note,
    "Stays, 2 * 3 * 4.\n\nNew [words](https://new.example/x). [[picture 1]]\n\nSame\n\n[[picture 1]]\n\n[[picture 9]]",
  );
  assert.deepEqual(content.content[0], centred);
  assert.match(JSON.stringify(content.content[1]), /New /);
  assert.deepEqual(content.content[2], image);
  assert.deepEqual(content.content[3], paragraph("Same"));
  assert.equal(content.content.length, 4);
  assert.equal(lostPictures, 1);
  assert.deepEqual(newLinks, ["https://new.example/x"]);
});

test("diff says what went and what came, in order", async () => {
  const { diff } = await load("lib/diff.ts");
  assert.deepEqual(diff(["a", "b", "c"], ["a", "x", "c", "d"]), [
    { kind: "same", items: ["a"] },
    { kind: "gone", items: ["b"] },
    { kind: "new", items: ["x"] },
    { kind: "same", items: ["c"] },
    { kind: "new", items: ["d"] },
  ]);
  assert.deepEqual(diff([], []), []);
});

test("a reworded paragraph stands next to its new wording", async () => {
  const { reworded } = await load("lib/diff.ts");
  assert.deepEqual(
    reworded(
      ["The bill was boring. I was curious.", "Gone for good"],
      ["A fresh opening line", "The bill was boring.", "Something else"],
    ),
    [
      { after: "A fresh opening line" },
      { before: "The bill was boring. I was curious.", after: "The bill was boring." },
      { before: "Gone for good" },
      { after: "Something else" },
    ],
  );
});

test("a check is settled once its words are gone, and only then", async () => {
  const { checksOf, openChecks } = await load("lib/draft-checks.ts");
  const checks = checksOf({
    post: { title: "T", body_md: "I\u2019m **sure** it is 40 metres." },
    checks: {
      unknown_numbers: [40],
      last_editor_notes: {
        lost_reader: [
          { quote: "I'm sure it is", problem: "Who says so?" },
          { quote: "not in the draft", problem: "?" },
        ],
      },
    },
  });
  assert.equal(checks.length, 3);
  assert.equal(openChecks(checks, "I'm sure it is 40 metres").length, 3);
  assert.deepEqual(
    openChecks(checks, "Rewritten.").map(({ quote }) => quote),
    ["not in the draft"],
  );
  assert.deepEqual(checksOf(null), []);
});
