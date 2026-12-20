"use client";

import { useSyncExternalStore } from "react";

const queries = {
  dark: "(prefers-color-scheme: dark)",
  phone: "(max-width: 719.98px)",
  reducedMotion: "(prefers-reduced-motion: reduce)",
};
const matches = (query: string) => window.matchMedia(query).matches;

function subscribe(onChange: () => void) {
  const lists = Object.values(queries).map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  // The theme switch sets data-theme on <html>
  const theme = new MutationObserver(onChange);
  theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => {
    lists.forEach((list) => list.removeEventListener("change", onChange));
    theme.disconnect();
  };
}

const read = () => {
  const { theme } = document.documentElement.dataset;
  return JSON.stringify({
    dark: theme ? theme === "dark" : matches(queries.dark),
    phone: matches(queries.phone),
    reducedMotion: matches(queries.reducedMotion),
  });
};

/** What the scene depends on. Null on the server. */
export function useScreen(): {
  dark: boolean;
  phone: boolean;
  reducedMotion: boolean;
} | null {
  return JSON.parse(useSyncExternalStore(subscribe, read, () => "null"));
}
