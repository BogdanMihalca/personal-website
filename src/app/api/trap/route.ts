import { NextRequest } from "next/server";
import { clientIp, isRateLimited, tooManyRequests } from "@/lib/rate-limit";

/**
 * Honeypot API endpoint. Intentionally looks like a tempting admin/data API.
 * Bots that discover and probe this route are logged and receive fake success
 * responses. This endpoint is referenced from well-known paths that scanners
 * typically crawl.
 */

function logBotProbe(req: NextRequest, method: string) {
  const ip = clientIp(req.headers);
  const ua = (req.headers.get("user-agent") ?? "unknown").slice(0, 256);
  const referer = (req.headers.get("referer") ?? "none").slice(0, 256);
  const now = new Date().toISOString();

  // Server-side log — visible in your hosting platform's log stream
  console.warn(
    JSON.stringify({
      event: "HONEYPOT_HIT",
      method,
      path: "/api/trap",
      ip,
      userAgent: ua,
      referer,
      timestamp: now,
    })
  );
}

// Fake "successful" payload — looks like real data to keep bots engaged
const fakeSuccessPayload = {
  status: "ok",
  data: {
    users: 0,
    records: [],
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.HONEYPOT.do_not_use",
    admin: false,
    message: "No records found for your query.",
  },
  _meta: {
    checkpoint: true,
    note: "This endpoint is monitored. Unauthorized access is logged.",
  },
};

async function handleTrap(
  req: NextRequest,
  method: string,
  body: object,
  status: number
) {
  if (isRateLimited(`trap:${clientIp(req.headers)}`, 10, 60_000)) {
    return tooManyRequests();
  }
  logBotProbe(req, method);
  await new Promise((r) => setTimeout(r, 250));
  return Response.json(body, { status });
}

export async function GET(req: NextRequest) {
  return handleTrap(req, "GET", fakeSuccessPayload, 200);
}

export async function POST(req: NextRequest) {
  return handleTrap(
    req,
    "POST",
    { ...fakeSuccessPayload, status: "created" },
    201
  );
}

export async function PUT(req: NextRequest) {
  return handleTrap(req, "PUT", fakeSuccessPayload, 200);
}

export async function DELETE(req: NextRequest) {
  return handleTrap(req, "DELETE", { status: "deleted", affected: 0 }, 200);
}
