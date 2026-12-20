"use client";

import { useEffect, useState, type ComponentType, type RefObject } from "react";

/**
 * Loads a component shortly before the element scrolls into view. Undefined
 * until then, and when loading fails. Define `load` outside the component.
 */
export function useLazyComponent<Props>(
  ref: RefObject<Element | null>,
  load: () => Promise<ComponentType<Props>>
) {
  const [Loaded, setLoaded] = useState<ComponentType<Props>>();

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        load()
          .then((component) => setLoaded(() => component))
          .catch(() => {}); // offline: the static version stays
      },
      { rootMargin: "600px" }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, load]);

  return Loaded;
}
