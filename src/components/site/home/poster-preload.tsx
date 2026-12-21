"use client";

import { posterPreloads } from "./posters";

const os = (scheme: string) => `(prefers-color-scheme: ${scheme})`;

/** Only for a visitor whose saved theme differs from the system's */
const script = `try{var t=localStorage.getItem("theme")}catch(e){}if((t==="light"||t==="dark")&&!matchMedia("${os("dark")}").matches!==(t==="light"))(${JSON.stringify(posterPreloads)})[t].forEach(function(p){var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/avif";l.fetchPriority="high";l.href=p[0];l.media=p[1];document.head.appendChild(l)})`;

/**
 * Preloads the hero poster, the largest thing on the first screen. The links
 * follow the system theme: the browser finds them at once, before any CSS, so
 * the poster loads alongside it. A visitor who saved the other theme gets that
 * poster from the script, which can only run once the CSS is in.
 */
export function PosterPreload() {
  return (
    <>
      {(["light", "dark"] as const).flatMap((scheme) =>
        posterPreloads[scheme].map(([href, media]) => (
          <link
            key={href}
            rel="preload"
            as="image"
            type="image/avif"
            fetchPriority="high"
            href={href}
            media={`${os(scheme)} and ${media}`}
          />
        ))
      )}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: script }}
      />
    </>
  );
}
