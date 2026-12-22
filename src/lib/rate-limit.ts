import "server-only";

/**
 * Small in-memory limiter. Counts live in this server process, so they reset on
 * restart and are not shared between instances.
 */
const hits = new Map<string, { count: number; resetAt: number }>();
const MAX_KEYS = 10_000;

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (entry && entry.resetAt > now) {
    entry.count += 1;
    return entry.count > limit;
  }

  if (hits.size >= MAX_KEYS) {
    for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
    if (hits.size >= MAX_KEYS) {
      let dropped = 0;
      for (const k of hits.keys()) {
        hits.delete(k);
        if (++dropped >= 1000) break;
      }
    }
  }
  hits.set(key, { count: 1, resetAt: now + windowMs });
  return false;
}

/** Cloudflare sits in front of the site, so its header is the visitor's address. */
export function clientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

export const tooManyRequests = () =>
  Response.json({ error: "Too many requests" }, { status: 429 });
