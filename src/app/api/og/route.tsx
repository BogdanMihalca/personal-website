import { NextRequest } from "next/server";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";
import { shareCard } from "@/lib/share-card";

/** The old share image URL. Pages now use /og/<path>; this keeps old links working. */
export async function GET(request: NextRequest) {
  if (isRateLimited(`og:${clientIp(request.headers)}`, 30, 60_000)) {
    return tooManyRequests();
  }
  const { searchParams } = request.nextUrl;
  const response = await shareCard({
    title: searchParams.get("title")?.slice(0, 200) || "Notes",
    label: searchParams.get("category")?.slice(0, 60) || "Note",
  });
  response.headers.set(
    "Cache-Control",
    "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800"
  );
  return response;
}
