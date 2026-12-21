"use client";

import { posterPreloads } from "./posters";

const script = `try{var t=localStorage.getItem("theme")}catch(e){}if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";(${JSON.stringify(posterPreloads)})[t].forEach(function(p){var l=document.createElement("link");l.rel="preload";l.as="image";l.type="image/avif";l.fetchPriority="high";l.href=p[0];l.media=p[1];document.head.appendChild(l)})`;

/**
 * Preloads the hero poster for the theme the visitor will see. It runs once,
 * from the server's HTML; on a later visit within the site the CSS fetches the
 * poster itself, and this stays an inert script.
 */
export function PosterPreload() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}
