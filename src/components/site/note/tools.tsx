"use client";

import { useEffect, useState } from "react";
import { CopyMarkdown } from "../copy-markdown";
import { ShareLink } from "./share-link";

const button =
  "inline-flex cursor-pointer items-baseline gap-1.5 py-0.5 underline-offset-4 hover:text-ink hover:underline";

/** Share, copy and focus, on the line under a note's title */
export function NoteTools(props: {
  postId: number;
  title: string;
  path: string;
}) {
  const [focus, setFocus] = useState(false);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let left = false;
    import("./reader")
      .then(({ startReader }) => {
        if (!left) stop = startReader();
      })
      .catch(() => {}); // offline: the note reads fine without
    return () => {
      left = true;
      stop?.();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-focus", focus);
    if (!focus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]"))
        setFocus(false);
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      root.removeAttribute("data-focus");
    };
  }, [focus]);

  return (
    <span className="note-tools contents">
      <ShareLink {...props} />
      <CopyMarkdown path={props.path} className={button} />
      <button
        type="button"
        aria-pressed={focus}
        onClick={() => setFocus(!focus)}
        className={`${button} focus-toggle`}
      >
        <span aria-hidden className="font-display font-semibold">
          Aa
        </span>
        Focus
      </button>
    </span>
  );
}
