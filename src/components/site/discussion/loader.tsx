"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { Engagement } from "@/lib/data/engagement";
import { useLazyComponent } from "../use-lazy-component";

export interface LiveDiscussionProps {
  postId: number;
  title: string;
  path: string;
  initial: Engagement;
}

const loadLive = () => import("./live").then((module) => module.LiveDiscussion);

/** Swaps the static comments for the live ones shortly before they are seen. */
export function DiscussionLoader({
  children,
  ...props
}: LiveDiscussionProps & { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const Live = useLazyComponent(root, loadLive);

  // Coming back from signing in, or from a link to the comments: open them
  useEffect(() => {
    const open = () => {
      if (location.hash !== "#comments") return;
      const panel = root.current?.closest("details");
      if (panel) panel.open = true;
      root.current?.scrollIntoView({ block: "start" });
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, []);

  return (
    <div ref={root} id="comments" className="scroll-mt-6">
      {Live ? <Live {...props} /> : children}
    </div>
  );
}
