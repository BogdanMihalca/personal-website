import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

const STAFF_ROLES: UserRole[] = [
  UserRole.AUTHOR,
  UserRole.EDITOR,
  UserRole.ADMIN,
];

/**
 * First gate for the dashboard: visitors without a session go to the sign-in
 * page, and readers without a staff role go back to the blog. Roles are checked
 * again in the dashboard layout, in every server action and in every API route,
 * so nothing relies on this file alone.
 */
export const proxy = auth((request) => {
  const role = request.auth?.user?.role;
  if (!request.auth) {
    return NextResponse.redirect(new URL("/signin", request.nextUrl));
  }
  if (!role || !STAFF_ROLES.includes(role)) {
    return NextResponse.redirect(new URL("/blog", request.nextUrl));
  }
});

export const config = {
  matcher: ["/blog/dashboard", "/blog/dashboard/:path*"],
};
