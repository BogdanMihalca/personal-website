"use client";

import { useLayoutEffect } from "react";

const applySavedTheme = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * Applies the saved theme. In the server's HTML this is a script that runs
 * before the first paint, so the other theme never flashes. If React has to draw
 * the page in the browser instead (after a server error), scripts do not run, so
 * the effect does the same job.
 */
export function ThemeScript() {
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      // Storage is blocked: the system setting applies
    }
  }, []);

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: applySavedTheme }}
    />
  );
}
