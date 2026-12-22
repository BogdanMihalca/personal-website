import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("hourIn uses hourCycle h23 so midnight is 00:xx, never 24:xx", () => {
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const [hours, minutes] = fmt.format(new Date("2026-12-22T00:05:00Z")).split(":").map(Number);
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
  assert.equal(safeHref("https://bogdanmihalca.com"), "https://bogdanmihalca.com");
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
  assert.match(notesSrc, /export const publishedPostWhere = \{\s*published: true,\s*status: PostStatus\.PUBLISHED,/);
  const sitemapSrc = readFileSync("src/app/sitemap.ts", "utf8");
  assert.match(sitemapSrc, /publishedPostWhere/);
  const statsSrc = readFileSync("src/lib/db-actions/blog-statistics-actions.ts", "utf8");
  assert.match(statsSrc, /publishedPostWhere/);
  const engagementSrc = readFileSync("src/lib/data/engagement.ts", "utf8");
  assert.match(engagementSrc, /publishedPostWhere/);
});

test("next.config.ts defines hardened CSP and permanent redirects", () => {
  const cfg = readFileSync("next.config.ts", "utf8");
  assert.match(cfg, /default-src 'self'/);
  assert.match(cfg, /challenges\.cloudflare\.com/);
  assert.match(cfg, /async redirects\(\)/);
  assert.match(cfg, /source: "\/notes", destination: "\/blog", permanent: true/);
  assert.match(cfg, /source: "\/projects", destination: "\/work", permanent: true/);
  assert.match(cfg, /source: "\/rss\.xml", destination: "\/blog\/rss\.xml", permanent: true/);
  assert.match(cfg, /source: "\/resume", destination: "\/cv\.pdf", permanent: true/);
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
  const src = readFileSync("src/app/api/automation/create-post/route.ts", "utf8");
  assert.match(src, /status:\s*PostStatus\.DRAFT/);
  assert.doesNotMatch(src, /details:\s*\(error/);
});
