"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import type { Engagement } from "@/lib/data/engagement";

export interface LiveDiscussionProps {
  postId: number;
  title: string;
  path: string;
  initial: Engagement;
}

/** Swaps the static comments for the live ones shortly before they are seen. */
export function DiscussionLoader({
  children,
  ...props
}: LiveDiscussionProps & { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [Live, setLive] = useState<ComponentType<LiveDiscussionProps>>();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./live")
          .then((module) => setLive(() => module.LiveDiscussion))
          .catch(() => {}); // offline: the static version stays
      },
      { rootMargin: "600px" }
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} id="comments" className="scroll-mt-6">
      {Live ? <Live {...props} /> : children}
    </div>
  );
}
