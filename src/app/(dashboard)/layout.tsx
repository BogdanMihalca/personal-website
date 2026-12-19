import type { Metadata } from "next";
import Link from "next/link";
import { SessionProvider } from "next-auth/react";
import { mono, sans } from "@/app/fonts";
import { signOut } from "@/auth";
import { Toaster } from "@/components/ui/sonner";
import { getCurrentUser } from "@/lib/auth-guards";
import { PerformanceProvider } from "@/lib/contexts/performance-mode";
import { person } from "@/site.config";
import "../globals.css";

export const metadata: Metadata = {
  title: `Dashboard · ${person.name}`,
  robots: { index: false, follow: false },
};

async function logOut() {
  "use server";
  await signOut({ redirectTo: "/" });
}

/** The CMS. It keeps its own look and is the only place that loads the session. */
export default async function DashboardRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-black font-[family-name:var(--font-familjen)] text-gray-100">
        <header className="flex items-center gap-6 border-b border-zinc-800 px-4 py-3 text-sm">
          <Link href="/blog/dashboard" className="mr-auto font-bold">
            Dashboard
          </Link>
          {/* A different root layout, so a plain link */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/blog" className="hover:underline">
            View site
          </a>
          {user && (
            <form action={logOut}>
              <button type="submit" className="cursor-pointer hover:underline">
                Sign out
              </button>
            </form>
          )}
        </header>
        <SessionProvider>
          <PerformanceProvider>{children}</PerformanceProvider>
        </SessionProvider>
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
