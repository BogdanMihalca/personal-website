"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { signOutHere } from "@/lib/db-actions/session-actions";
import { signInPath } from "@/lib/utils";

interface Account {
  name?: string | null;
  email?: string | null;
  role: "USER" | "AUTHOR" | "EDITOR" | "ADMIN";
}

const roles: Record<Account["role"], string> = {
  USER: "Reader",
  AUTHOR: "Author",
  EDITOR: "Editor",
  ADMIN: "Admin",
};

/**
 * Sign in, or who is signed in and where they can go. Only on the notes, the
 * one part of the site with accounts. The pages are static, so the browser asks
 * for the session itself; the server checks every action again.
 */
export function AccountMenu() {
  const path = usePathname();
  const here = path === "/blog" || path.startsWith("/blog/");
  const [account, setAccount] = useState<Account | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!here) return;
    let request = new AbortController();
    const sync = () => {
      request.abort();
      request = new AbortController();
      fetch("/api/auth/session", { signal: request.signal })
        .then((response) => (response.ok ? response.json() : null))
        .then((session: { user?: Account } | null) =>
          setAccount(session?.user ?? null)
        )
        .catch(() => {}); // the way to sign in stays
    };
    sync();
    window.addEventListener("station:auth-change", sync);
    return () => {
      request.abort();
      window.removeEventListener("station:auth-change", sync);
    };
  }, [here]);

  useEffect(() => {
    if (!open) return;
    const events = new AbortController();
    const { signal } = events;
    document.addEventListener(
      "pointerdown",
      (event) => {
        if (!root.current?.contains(event.target as Node)) setOpen(false);
      },
      { signal }
    );
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        setOpen(false);
        button.current?.focus();
      },
      { signal }
    );
    return () => events.abort();
  }, [open]);

  if (!here) return null;
  if (!account)
    return (
      <Link href={signInPath(path)} prefetch={false} className="chip whitespace-nowrap max-md:px-2">
        Sign in
      </Link>
    );

  const name = account.name || account.email || "Account";
  const signOut = async () => {
    setBusy(true);
    try {
      await signOutHere();
      // The likes and comments on the page belong to the account too
      window.location.reload();
    } catch {
      setBusy(false);
    }
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={({ relatedTarget }) => {
        if (relatedTarget && !root.current?.contains(relatedTarget))
          setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className="chip"
        aria-expanded={open}
        aria-controls="account"
        aria-label={`Account: ${name}`}
        onClick={() => setOpen(!open)}
      >
        <span className="account-badge" aria-hidden>
          {name[0].toUpperCase()}
        </span>
        <span className="max-w-[10ch] truncate max-md:hidden">
          {name.split(" ")[0]}
        </span>
      </button>
      <div id="account" hidden={!open} className="account-menu">
        <p className="truncate font-medium">{name}</p>
        <p className="meta text-muted">{roles[account.role] ?? "Reader"}</p>
        <ul>
          {account.role !== "USER" && (
            // The dashboard has another root layout, so these are plain links
            <>
              <li>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/blog/dashboard">Dashboard</a>
              </li>
              <li>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/blog/dashboard/create">Write a note</a>
              </li>
              <li>
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/blog/dashboard?tab=comments">Comments</a>
              </li>
            </>
          )}
          <li>
            <button type="button" disabled={busy} onClick={signOut}>
              Sign out
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}
