import "server-only";

import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";

const refuse = (error: string, status: number) =>
  Response.json({ error }, { status });

/** The first check of every /api/automation route. A response means stop. */
export const limitCalls = (request: Request, name: string, perMinute = 30) =>
  isRateLimited(
    `automation:${name}:${clientIp(request.headers)}`,
    perMinute,
    60_000,
  )
    ? tooManyRequests()
    : null;

/** Reads a JSON body without holding more than `maxBytes` of it in memory. */
export async function readJson(
  request: Request,
  maxBytes: number,
): Promise<{ data: unknown } | { refused: Response }> {
  const tooLarge = { refused: refuse("Payload too large", 413) };
  if (Number(request.headers.get("content-length")) > maxBytes) return tooLarge;
  if (!request.body) return { refused: refuse("Expected JSON", 400) };

  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = request.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return tooLarge;
    }
    chunks.push(value);
  }
  try {
    return { data: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { refused: refuse("Expected JSON", 400) };
  }
}
