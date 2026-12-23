"use client";

import { useEffect } from "react";

const SECONDS = 5;

/**
 * Counts a view for the dashboard's statistics without making the page dynamic.
 * Only after a few seconds on screen: a tab opened in the background, or closed
 * straight away, is not a reader.
 */
export function CountView({ postId }: { postId: number }) {
  useEffect(() => {
    if (navigator.webdriver) return; // a browser driven by a program
    let left = SECONDS;
    const timer = setInterval(() => {
      if (document.hidden || --left > 0) return;
      clearInterval(timer);
      navigator.sendBeacon?.(
        "/api/blogposts/view",
        JSON.stringify({ postId, referrer: document.referrer })
      );
    }, 1000);
    return () => clearInterval(timer);
  }, [postId]);
  return null;
}
