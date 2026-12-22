import type { NextRequest } from "next/server";
import { auth } from "@/auth";
import {
  getEngagement,
  getReaderLikes,
  type Reader,
} from "@/lib/data/engagement";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";

/** Fresh counts and comments for one note, plus who is reading. */
export async function GET(request: NextRequest) {
  if (isRateLimited(`engagement:${clientIp(request.headers)}`, 120, 60_000)) {
    return tooManyRequests();
  }
  const postId = Number(request.nextUrl.searchParams.get("postId"));
  if (!Number.isInteger(postId) || postId < 1 || postId > 2_147_483_647) {
    return Response.json({ error: "Invalid post" }, { status: 400 });
  }

  const session = await auth();
  const user = session?.user;
  const engagement = await getEngagement(postId, user?.id);
  if (!engagement) {
    return Response.json({ error: "Post not found" }, { status: 404 });
  }

  const reader: Reader | null = user?.id
    ? {
        id: user.id,
        name: user.name ?? "you",
        likes: await getReaderLikes(postId, user.id),
      }
    : null;
  return Response.json(
    { ...engagement, reader },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
