import { NextRequest } from "next/server";
import { createPostView } from "@/lib/data/posts";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { getRealIp, getRealUserAgent } from "@/lib/utils";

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
  });
  return new Response(null, { status: 204 });
}
