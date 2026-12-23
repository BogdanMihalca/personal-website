import { NextRequest } from "next/server";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";
import { isBot } from "@/lib/bots";
import { createPostView } from "@/lib/data/posts";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { getRealUserAgent } from "@/lib/utils";

/** Only the name of another site: no paths, no searches, not this site. */
function referringHost(referrer: unknown, ownHost: string | null) {
  if (typeof referrer !== "string" || !URL.canParse(referrer)) return undefined;
  const { host, protocol } = new URL(referrer);
  const external = protocol.startsWith("http") && host !== ownHost;
  return external ? host.slice(0, 253) : undefined;
}

/**
 * Records one view per visitor, post and day; createPostView ignores repeats.
 * Bots and the people who write here are left out.
 */
export async function POST(request: NextRequest) {
  const ip = clientIp(request.headers);
  if (isRateLimited(`view:${ip}`, 60, 60_000)) {
    return tooManyRequests();
  }

  const body = await request.json().catch(() => null);
  const postId = body?.postId;
  if (!Number.isInteger(postId) || postId < 1 || postId > 2_147_483_647) {
    return new Response("Invalid post", { status: 400 });
  }

  const userAgent = getRealUserAgent(request.headers);
  if (isBot(userAgent) || isStaff(await getCurrentUser())) {
    return new Response(null, { status: 204 });
  }

  await createPostView(postId, {
    ip,
    userAgent,
    referrer: referringHost(body.referrer, request.headers.get("host")),
  });
  return new Response(null, { status: 204 });
}
