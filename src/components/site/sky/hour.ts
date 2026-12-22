"use client";

import { useSyncExternalStore } from "react";
import { track } from "@/lib/track";

/**
 * The hour the sky shows. Null follows the clock at the station; a number is a
 * preview somebody set on an arc or in the hero. It lives as long as the page
 * and is never stored, and it leaves the light or dark theme alone.
 */
let hour: number | null = null;
let told: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

export const skyHour = () => hour;

export function onSkyHour(run: () => void) {
  listeners.add(run);
  return () => void listeners.delete(run);
}

export function setSkyHour(next: number | null) {
  if (next === hour) return;
  hour = next;
  // The script in the head paints, see script.tsx. It is there before React.
  window.skyPreview = next ?? undefined;
  document.documentElement.toggleAttribute("data-sky-preview", next !== null);
  window.paintSky?.();
  listeners.forEach((tell) => tell());
  // A drag passes through many hours: only the one it rests on counts
  clearTimeout(told);
  if (next !== null)
    told = setTimeout(
      () =>
        track("sky_preview", {
          sky: document.documentElement.dataset.sky ?? "night",
        }),
      1500
    );
}

export const useSkyHour = () =>
  useSyncExternalStore(onSkyHour, skyHour, () => null);
