"use client";

import { useEffect, useRef, useState } from "react";

const VISIBLE = 0.35;

type Schedule = (milliseconds: number, step: () => void) => void;

/**
 * Plays a demo once when a good part of it is on screen. The first click, touch
 * or key inside ends it: `settle` then puts everything in its final state, so an
 * animation never competes with the visitor. Define both outside the component
 * or with useCallback.
 */
export function useShowcase(
  play: (after: Schedule) => void,
  settle: () => void
) {
  const root = useRef<HTMLDivElement>(null);
  /** False until the visitor takes over, so screen readers stay quiet */
  const [inUse, setInUse] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const stop = new AbortController();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let started = false;
    let takenOver = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || takenOver) return;
        observer.disconnect();
        started = true;
        play((delay, step) => {
          if (!takenOver) timers.push(setTimeout(step, delay));
        });
      },
      { threshold: VISIBLE }
    );
    if (!still) observer.observe(element);

    const takeOver = () => {
      takenOver = true;
      stop.abort();
      observer.disconnect();
      setInUse(true);
      timers.forEach(clearTimeout);
      timers.length = 0;
      if (started) settle();
    };
    for (const type of ["touchstart", "pointerdown", "click", "keydown"]) {
      element.addEventListener(type, takeOver, {
        capture: true,
        passive: type === "touchstart",
        signal: stop.signal,
      });
    }
    return () => {
      stop.abort();
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [play, settle]);

  return { root, inUse, live: inUse ? ("polite" as const) : ("off" as const) };
}
