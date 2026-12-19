"use client";

import { useEffect } from "react";

/**
 * Fades [data-reveal] elements up once as they scroll into view. Elements that
 * are already on screen are left alone, so nothing visible ever blinks out.
 */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach((entry, i) => {
          const element = entry.target as HTMLElement;
          element.style.setProperty("--reveal-delay", `${i * 40}ms`);
          element.dataset.reveal = "in";
          observer.unobserve(element);
        });
    });

    document
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach((element) => {
        if (element.getBoundingClientRect().top > window.innerHeight) {
          element.dataset.reveal = "wait";
          observer.observe(element);
        }
      });

    return () => observer.disconnect();
  }, []);

  return null;
}
