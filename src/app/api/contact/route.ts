import { NextRequest } from "next/server";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { siteUrl } from "@/site.config";

/**
 * Contact form API route.
 *
 * Bot-protection layers applied:
 *  1. Honeypot field — bots fill ALL fields; a hidden `_hp` field being
 *     non-empty means the submitter is almost certainly a bot.
 *  2. Timing check — legitimate users take at least a moment to fill a
 *     form. Submissions faster than MIN_FORM_MS are silently "succeeded"
 *     (fake 200) but never delivered.
 *  3. Rate limit per visitor.
 *  4. Strict field validation.
 *  5. Cloudflare Turnstile (fails closed in production if secret missing).
 */

const MIN_FORM_MS = 1500;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function logSuspiciousSubmission(
  req: NextRequest,
  reason: string,
  fields: object
) {
  const ip = clientIp(req.headers);
  const ua = (req.headers.get("user-agent") ?? "unknown").slice(0, 256);
  console.warn(
    JSON.stringify({
      event: "SUSPICIOUS_CONTACT_SUBMISSION",
      reason,
      ip,
      userAgent: ua,
      fields,
      timestamp: new Date().toISOString(),
    })
  );
}

// Re-usable fake success — bots think they succeeded, we just don't send
const fakeOk = () => new Response("Message sent", { status: 200 });

async function passesTurnstile(token: unknown, ip: string): Promise<boolean> {
  // In development the pair of the form's test key, which always passes
  const isProd = process.env.NODE_ENV === "production";
  const secret =
    process.env.NODE_ENV === "development"
      ? "1x0000000000000000000000000000000AA"
      : process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (isProd) {
      console.error("TURNSTILE_SECRET_KEY is not configured in production");
      return false;
    }
    return true;
  }
  if (typeof token !== "string" || !token) {
    console.warn("Turnstile: the form sent no token");
    return false;
  }

  try {
    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response: token, remoteip: ip }),
        signal: AbortSignal.timeout(5000),
      }
    );
    const data = (await response.json()) as {
      success?: boolean;
      hostname?: string;
      "error-codes"?: string[];
    };
    if (data.success !== true) {
      // "invalid-input-secret" is a wrong key here, not a bot
      console.warn("Turnstile said no:", data["error-codes"]);
      return false;
    }
    if (isProd && data.hostname) {
      const expected = new URL(siteUrl).hostname.replace(/^www\./, "");
      const got = data.hostname.replace(/^www\./, "");
      if (got !== expected) {
        console.warn("Turnstile hostname mismatch:", { got, expected });
        return false;
      }
    }
    return true;
  } catch (error) {
    console.error("Turnstile check failed:", error);
    return false;
  }
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req.headers);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return new Response("Invalid request", { status: 400 });
  }

  const {
    email,
    message,
    name,
    // Honeypot: hidden via CSS on the client. Bots fill every field they see.
    _hp,
    // How long the form was open in ms, measured by the browser. A time of day
    // would not do: visitors' clocks are often off by more than a few seconds.
    _t,
    turnstileToken,
  } = body;

  // ── 1. Honeypot check ──────────────────────────────────────────────────────
  if (_hp) {
    logSuspiciousSubmission(req, "honeypot_triggered", { email, _hp });
    return fakeOk(); // Silent fake success
  }

  // ── 2. Field validation ───────────────────────────────────────────────────
  const isText = (value: unknown, max: number): value is string =>
    typeof value === "string" && value.trim().length > 0 && value.length <= max;

  if (!isText(email, 254) || !EMAIL_RE.test(email.trim())) {
    return new Response("Invalid email", { status: 400 });
  }

  if (!isText(message, 5000) || message.trim().length < 10) {
    return new Response("Invalid message", { status: 400 });
  }

  if (!isText(name, 100)) {
    return new Response("Invalid name", { status: 400 });
  }

  // ── 3. Rate limit per visitor ─────────────────────────────────────────────
  if (isRateLimited(`contact:${ip}`, 5, 10 * 60_000)) return tooManyRequests();

  // ── 4. Timing check ───────────────────────────────────────────────────────
  if (typeof _t === "number" && Number.isFinite(_t) && _t < MIN_FORM_MS) {
    logSuspiciousSubmission(req, "too_fast", { email, elapsed_ms: _t });
    return fakeOk(); // Silent fake success
  }

  // ── 5. Turnstile ──────────────────────────────────────────────────────────
  if (!(await passesTurnstile(turnstileToken, ip))) {
    return new Response("Verification failed", { status: 403 });
  }

  // ── 5. Deliver message ────────────────────────────────────────────────────
  const hookUrl = process.env.CONTACT_HOOK_URL;
  if (!hookUrl) {
    console.error("CONTACT_HOOK_URL is not configured");
    return new Response("Error sending message", { status: 500 });
  }
  try {
    const response = await fetch(hookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(process.env.CONTACT_AUTHENTICATION
          ? { Authorization: process.env.CONTACT_AUTHENTICATION }
          : {}),
      },
      body: JSON.stringify({
        email,
        date: new Date().toISOString(),
        message,
        name,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`The hook answered ${response.status}`);

    return new Response("Message sent", { status: 200 });
  } catch (error) {
    console.error("Error sending message:", error);
    return new Response("Error sending message", { status: 500 });
  }
}
