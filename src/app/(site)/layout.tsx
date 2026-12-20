import type { Metadata, Viewport } from "next";
import { Consent } from "@/components/site/consent";
import { Nav } from "@/components/site/nav";
import { MotionLoader } from "@/components/site/motion/loader";
import { Secrets } from "@/components/site/secrets";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusBar } from "@/components/site/status-bar";
import { ThemeScript } from "@/components/site/theme-script";
import { mono, sans, voice } from "@/app/fonts";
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
    { media: "(prefers-color-scheme: light)", color: "#f9f9f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f12" },
  ],
};

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable} ${voice.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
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
        <main id="main" className="grow">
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
