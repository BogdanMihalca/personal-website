import { NextRequest, NextResponse } from "next/server";
import { limitCalls } from "@/lib/automation-guard";
import { isAuthorized } from "@/lib/auth-guards";
import { getDashboardPosts } from "@/lib/data/posts";

// returns an array of recent posts titles
export async function GET(request: NextRequest) {
  try {
    const limited = limitCalls(request, "recent-posts");
    if (limited) return limited;
    if (!(await isAuthorized(request))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { posts } = await getDashboardPosts({ take: 10 });

    return NextResponse.json({
      recentPosts: posts.map((post) => post.title),
    });
  } catch (error) {
    console.error("Error fetching recent posts:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
