"use client";

import { useEffect, useRef } from "react";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/**
 * Draws the orbit thread as the page scrolls, with the ISS at its tip. Without
 * JavaScript or with reduced motion the line is simply complete.
 */
export function OrbitThread() {
  const dotRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const journey = dot?.closest<HTMLElement>(".journey");
    if (!dot || !journey) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lines = [...journey.querySelectorAll<HTMLElement>(".thread")];
    const nodes = [...journey.querySelectorAll<HTMLElement>(".thread-node")];
    const night = journey.querySelector(".nightfall");
    let pieces: { top: number; height: number }[] = [];
    let stops: number[] = [];
    let nightAt = Infinity;
    let journeyTop = 0;
    let scrollEnd = 1;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const last = pieces.at(-1);
      if (!last) return;
      const start = pieces[0].top;
      const end = last.top + last.height;
      // The tip starts mid-screen and ends exactly on the last node
      const progress = clamp(scrollY / scrollEnd, 0, 1);
      const anchor = innerHeight / 2;
      const tip = clamp(
        scrollY + anchor + (end - scrollEnd - anchor) * progress,
        start,
        end
      );

      lines.forEach((line, i) => {
        const { top, height } = pieces[i];
        line.style.setProperty("--drawn", `${clamp(tip - top, 0, height)}px`);
      });
      const active = stops.findLastIndex((top) => top <= tip + 1);
      nodes.forEach((node, i) => {
        node.dataset.state =
          i === active ? "active" : i < active ? "passed" : "ahead";
      });
      dot.style.transform = `translateY(${tip - journeyTop}px)`;
      dot.toggleAttribute("data-night", tip > nightAt);
      dot.hidden = false;
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(draw);
    };

    // Positions are read only when the page changes size, never while scrolling
    const measure = () => {
      const topOf = (element: Element) =>
        element.getBoundingClientRect().top + scrollY;
      journeyTop = topOf(journey);
      pieces = lines.map((line) => ({
        top: topOf(line),
        height: line.offsetHeight,
      }));
      stops = nodes.map((node) => topOf(node) + node.offsetHeight / 2);
      nightAt = night ? topOf(night) + night.clientHeight * 0.45 : Infinity;
      scrollEnd = Math.max(
        1,
        document.documentElement.scrollHeight - innerHeight
      );
      schedule();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(journey);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", measure);
    };
  }, []);

  return <i ref={dotRef} className="thread-dot" aria-hidden hidden />;
}
