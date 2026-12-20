"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Loads the scroll effects after the first paint. The page is complete without
 * them, and with reduced motion they never load.
 */
export function MotionLoader() {
  const path = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let left = false;
    import("./motion")
      .then(({ startMotion }) => {
        if (!left) stop = startMotion();
      })
      .catch(() => {}); // offline
    return () => {
      left = true;
      stop?.();
    };
  }, [path]);

  return null;
}
