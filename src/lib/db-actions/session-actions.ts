"use server";

import { signOut } from "@/auth";

/** Signs the reader out without leaving the page. */
export async function signOutHere() {
  await signOut({ redirect: false });
}
