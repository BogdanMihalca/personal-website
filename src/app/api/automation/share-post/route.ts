import { NextRequest, NextResponse } from "next/server";
import { limitCalls, readJson } from "@/lib/automation-guard";
import { getCurrentUser, isAuthorized, isStaff } from "@/lib/auth-guards";

export async function POST(request: NextRequest) {
  try {
    const limited = limitCalls(request, "share", 20);
    if (limited) return limited;
    // Called by the automation (API key) and by the dashboard (staff session)
    if (!(await isAuthorized(request)) && !isStaff(await getCurrentUser())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
      return NextResponse.json(
        { error: "Expected application/json" },
        { status: 415 }
      );
    }

    const raw = await readJson(request, 100_000);
    if ("refused" in raw) return raw.refused;
    const body = (raw.data ?? {}) as Record<string, unknown>;

    // Extract post data
    const { title, content, url, imageUrl, tags } = body;

    // Validate required fields
    if (!title || !content) {
      return NextResponse.json(
        { error: "Title and content are required" },
        { status: 400 }
      );
    }

    // Prepare data for n8n webhook
    const webhookData = {
      title,
      content,
      url,
      imageUrl,
      tags,
      timestamp: new Date().toISOString(),
    };

    // Call n8n webhook - replace with your actual webhook URL
    const webhookUrl = process.env.SHARE_HOOK_URL;

    const apiKey = process.env.AUTOMATION_API_KEY;
    if (!webhookUrl || !apiKey) {
      return NextResponse.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(webhookData),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new Error(`Webhook call failed: ${response.status}`);
    }

    // An empty answer is fine: the post is shared, so this must not fail
    const result = await response.json().catch(() => null);

    return NextResponse.json(
      { success: true, message: "Post shared successfully", data: result },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to share post" },
      { status: 500 }
    );
  }
}
