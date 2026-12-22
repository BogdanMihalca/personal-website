"use client";

import { useEffect, useRef, useState } from "react";
import { incrementShareCount } from "@/lib/db-actions/post-actions";
import { track } from "@/lib/track";

/** The phone's share sheet where there is one, otherwise the link is copied */
export function ShareLink({
  postId,
  title,
  path,
}: {
  postId: number;
  title: string;
  path: string;
}) {
  const [label, setLabel] = useState("Share");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function share() {
    const url = window.location.origin + path;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setLabel("Link copied");
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setLabel("Share"), 2500);
      }
    } catch (error) {
      // Closing the share sheet is not a problem worth a message
      if ((error as Error).name !== "AbortError") {
        setLabel("Couldn't share");
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setLabel("Share"), 2500);
      }
      return;
    }
    track("share", {
      method: typeof navigator.share === "function" ? "share sheet" : "link",
      content_type: "article",
      item_id: path.split("/").pop() ?? path,
    });
    incrementShareCount(postId).catch(() => {});
  }

  return (
    <button
      type="button"
      className="share-link inline-flex cursor-pointer items-baseline gap-1.5 py-0.5 underline-offset-4 hover:text-ink hover:underline"
      onClick={share}
    >
      <svg
        viewBox="0 0 16 16"
        width="13"
        height="13"
        className="self-center"
        aria-hidden
      >
        <path
          d="M6.5 9.5 9.5 6.5M7 4.5l1.2-1.2a2.6 2.6 0 0 1 3.6 3.6L10.6 8M9 11.5l-1.2 1.2a2.6 2.6 0 0 1-3.6-3.6L5.4 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span aria-live="polite">{label}</span>
    </button>
  );
}
