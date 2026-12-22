import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Toaster } from "sonner";
import { display, mono, sans } from "@/app/fonts";
import { signOut } from "@/auth";
import { ThemeScript } from "@/components/site/theme-script";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { getCurrentUser, isStaff } from "@/lib/auth-guards";
import { person } from "@/site.config";
import "./dashboard.css";

export const metadata: Metadata = {
  title: `Dashboard · ${person.name}`,
  robots: { index: false, follow: false },
};

async function logOut() {
  "use server";
  await signOut({ redirectTo: "/" });
}

/** The CMS. Same design system as the site, without its public parts. */
export default async function DashboardRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  if (!isStaff(user)) redirect("/blog");

  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-dvh font-sans">
        <header className="border-b border-line">
          <div className="wrap flex h-[60px] items-center gap-3 md:h-[76px]">
            <Link
              href="/blog/dashboard"
              className="mr-auto text-xl font-bold tracking-[-0.02em] whitespace-nowrap"
            >
              <span className="max-md:hidden">{person.name}</span>
              <span className="font-normal text-muted max-md:hidden"> · </span>
              <span className="md:font-normal md:text-muted">Dashboard</span>
            </Link>
            {/* A different root layout, so a plain link */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/blog" className="chip">
              View site
            </a>
            <ThemeToggle />
            {user && (
              <form action={logOut}>
                <button type="submit" className="chip">
                  Sign out
                </button>
              </form>
            )}
          </div>
        </header>
        <main className="wrap py-9 md:py-14">{children}</main>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            },
          }}
        />
      </body>
    </html>
  );
}
