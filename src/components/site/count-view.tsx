"use client";

import { useEffect } from "react";

/** Counts a view for the dashboard's statistics without making the page dynamic. */
export function CountView({ postId }: { postId: number }) {
  useEffect(() => {
    navigator.sendBeacon?.(
      "/api/blogposts/view",
      JSON.stringify({ postId, referrer: document.referrer })
    );
  }, [postId]);
  return null;
}
