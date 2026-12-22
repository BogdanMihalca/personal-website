import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * How the site and the n8n workflow talk. The message travels as text, so both
 * sides sign exactly the same characters: HMAC-SHA256 of "<sent_at>.<payload>".
 */
export interface SignedMessage {
  /** Milliseconds since 1970, as text */
  sent_at: string;
  payload: string;
  /** Hex */
  signature: string;
}

const MAX_AGE_MS = 5 * 60_000;

const signatureOf = (sentAt: string, payload: string, secret: string) =>
  createHmac("sha256", secret).update(`${sentAt}.${payload}`).digest("hex");

export function sign(
  data: unknown,
  secret: string,
  now = Date.now(),
): SignedMessage {
  const sent_at = String(now);
  const payload = JSON.stringify(data);
  return { sent_at, payload, signature: signatureOf(sent_at, payload, secret) };
}

/** The message's data, or null if it is altered, too old or not a message. */
export function open(
  message: unknown,
  secret: string,
  now = Date.now(),
): unknown {
  const { sent_at, payload, signature } = (message ??
    {}) as Partial<SignedMessage>;
  if (
    typeof sent_at !== "string" ||
    !/^\d{13}$/.test(sent_at) ||
    typeof payload !== "string" ||
    typeof signature !== "string" ||
    !/^[0-9a-f]{64}$/.test(signature)
  ) {
    return null;
  }
  const expected = signatureOf(sent_at, payload, secret);
  if (!timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }
  if (Math.abs(now - Number(sent_at)) > MAX_AGE_MS) return null;
  try {
    return JSON.parse(payload);
  } catch {
    return null;
  }
}
