import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/site/nav";
import { Reveal } from "@/components/site/reveal";
import { SiteFooter } from "@/components/site/site-footer";
import { StatusBar } from "@/components/site/status-bar";
import { mono, sans } from "./fonts";
import "./site.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "https://bogdanmihalca.com"
  ),
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f9f9f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0f12" },
  ],
};

// Runs before the first paint, so a saved theme never flashes the other one.
const applySavedTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />
      </head>
      <body className="font-sans">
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
        <main id="main">{children}</main>
        <SiteFooter />
        <Reveal />
      </body>
    </html>
  );
}
