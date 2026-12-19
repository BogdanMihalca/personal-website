import { NextRequest } from "next/server";
import { createPostView } from "@/lib/data/posts";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { getRealIp, getRealUserAgent } from "@/lib/utils";

/** Only the name of another site: no paths, no searches, not this site. */
function referringHost(referrer: unknown, ownHost: string | null) {
  if (typeof referrer !== "string" || !URL.canParse(referrer)) return undefined;
  const { host, protocol } = new URL(referrer);
  const external = protocol.startsWith("http") && host !== ownHost;
  return external ? host.slice(0, 253) : undefined;
}

/** Records one view per visitor and post; createPostView ignores repeats. */
export async function POST(request: NextRequest) {
  if (isRateLimited(`view:${clientIp(request.headers)}`, 60, 60_000)) {
    return tooManyRequests();
  }

  const body = await request.json().catch(() => null);
  const postId = body?.postId;
  if (!Number.isInteger(postId) || postId < 1 || postId > 2_147_483_647) {
    return new Response("Invalid post", { status: 400 });
  }

  await createPostView(postId, {
    ip: (await getRealIp(request.headers)) as string,
    userAgent: getRealUserAgent(request.headers).slice(0, 500),
    referrer: referringHost(body.referrer, request.headers.get("host")),
  });
  return new Response(null, { status: 204 });
}
