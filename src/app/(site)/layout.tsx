import type { Metadata, Viewport } from "next";
import { Consent } from "@/components/site/consent";
import { Nav } from "@/components/site/nav";
import { MotionLoader } from "@/components/site/motion/loader";
import { Secrets } from "@/components/site/secrets";
import { SkyScript } from "@/components/site/sky/script";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusBar } from "@/components/site/status-bar";
import { ThemeScript } from "@/components/site/theme-script";
import { display, mono, sans } from "@/app/fonts";
import { person, siteUrl } from "@/site.config";
import "./site.css";

// The status bar shows today's sunset, so no page may be older than an hour
export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: person.name, template: `%s · ${person.name}` },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f6f2" },
    { media: "(prefers-color-scheme: dark)", color: "#071521" },
  ],
};

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <SkyScript />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="btn btn-primary fixed left-4 top-4 z-50 not-focus:sr-only"
        >
          Skip to content
        </a>
        <header>
          <StatusBar />
          <Nav />
        </header>
        <main id="main" tabIndex={-1} className="grow focus:outline-none">
          {children}
        </main>
        <SiteFooter />
        <MotionLoader />
        <Secrets />
        <Consent />
      </body>
    </html>
  );
}
