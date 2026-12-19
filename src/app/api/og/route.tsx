import { NextRequest } from "next/server";
import { shareCard } from "@/lib/share-card";

/** The old share image URL. Pages now use /og/<path>; this keeps old links working. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  return shareCard({
    title: searchParams.get("title")?.slice(0, 200) || "Notes",
    label: searchParams.get("category")?.slice(0, 60) || "Note",
  });
}
