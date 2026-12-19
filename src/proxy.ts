import { NextResponse } from "next/server";
import { auth } from "@/auth";

/**
 * First gate for the dashboard: visitors without a session go to the sign-in
 * page. Roles are checked again in the dashboard layout, in every server action
 * and in every API route, so nothing relies on this file alone.
 */
export const proxy = auth((request) => {
  if (!request.auth) {
    return NextResponse.redirect(new URL("/signin", request.nextUrl));
  }
});

export const config = { matcher: ["/blog/dashboard/:path*"] };
