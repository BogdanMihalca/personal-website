"use client";

import { useEffect, useRef, useState } from "react";
import type { LostDishHandle } from "./lost-dish-scene";

const isDarkTheme = () => {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark") return true;
  if (explicit === "light") return false;
  return matchMedia("(prefers-color-scheme: dark)").matches;
};

/** Fallback clay dish SVG shown during SSR, while WebGL loads, and in print. */
function FallbackDish() {
  return (
    <svg
      viewBox="0 0 220 220"
      className="lost-fallback size-full"
      aria-hidden="true"
    >
      <path
        d="M28 176C62 146 158 146 192 176C174 196 46 196 28 176Z"
        fill="light-dark(#7f9b72, #274c45)"
      />
      <ellipse cx="110" cy="154" rx="34" ry="5" fill="rgb(7 21 33 / 0.16)" />
      <path
        d="M94 154l10-38h12l10 38z"
        fill="light-dark(#c3ccd2, #8f98a0)"
      />
      <rect
        x="82"
        y="148"
        width="56"
        height="8"
        rx="4"
        fill="light-dark(#8f9aa4, #66757f)"
      />
      <circle cx="128" cy="152" r="2.6" fill="var(--alert)" />
      <g transform="translate(110 106) rotate(-26) translate(-110 -106)">
        <g
          fill="none"
          stroke="var(--accent)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="1 7"
          opacity="0.7"
        >
          <path d="M98 48A18 18 0 0 1 122 48" />
          <path d="M90 38A30 30 0 0 1 130 38" />
        </g>
        <path
          d="M62 106a48 48 0 0 0 96 0z"
          fill="light-dark(#eef0f0, #dcd6c8)"
        />
        <ellipse
          cx="110"
          cy="106"
          rx="48"
          ry="7.5"
          fill="light-dark(#c3ccd2, #8f98a0)"
        />
        <path
          d="M110 106V70"
          stroke="light-dark(#8f9aa4, #66757f)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <circle cx="110" cy="66" r="5.5" fill="var(--roof)" />
      </g>
    </svg>
  );
}

const pings = [
  "Ping sent · still 404",
  "No carrier on this frequency",
  "Dish swept · page not in orbit",
];

/**
 * Interactive 3D clay antenna diorama for the 404 page. Dynamically imports
 * Three.js after mount so zero WebGL bytes land in first-load JS.
 */
export function LostDish() {
  const stageRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<LostDishHandle | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const countRef = useRef(0);
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState("Drag to spin · click to ping");

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;
    let cancelled = false;

    const showPing = (locked: boolean) => {
      const next = locked
        ? "Locked on ISS · still 404 here"
        : pings[countRef.current % pings.length];
      countRef.current += 1;
      setStatus(next);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(
        () => setStatus("Drag to spin · click to ping"),
        2600
      );
    };

    import("./lost-dish-scene")
      .then(({ mountLostDish }) => {
        if (cancelled || !container) return;
        try {
          handleRef.current = mountLostDish(container, {
            dark: isDarkTheme(),
            reducedMotion: matchMedia("(prefers-reduced-motion: reduce)")
              .matches,
            onReady: () => setLive(true),
            onPing: showPing,
          });
        } catch {
          // WebGL unavailable: keep the clean clay SVG fallback
        }
      })
      .catch(() => {});

    // Keep lighting & clay palette in sync with live light/dark theme changes
    const syncTheme = () => handleRef.current?.setTheme(isDarkTheme());
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", syncTheme);
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      cancelled = true;
      clearTimeout(timerRef.current);
      media.removeEventListener("change", syncTheme);
      observer.disconnect();
      handleRef.current?.dispose();
      handleRef.current = null;
    };
  }, []);

  return (
    <figure className="lost-dish">
      <div
        ref={stageRef}
        data-live={live || undefined}
        role="group"
        aria-roledescription="interactive 3D diorama"
        tabIndex={0}
        aria-label="Interactive 3D ground station antenna searching for signal. Use left and right arrow keys to rotate, or press Enter to ping."
        className="lost-stage"
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            handleRef.current?.nudge(-0.45);
          } else if (event.key === "ArrowRight") {
            event.preventDefault();
            handleRef.current?.nudge(0.45);
          } else if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleRef.current?.ping();
          }
        }}
      >
        <FallbackDish />
      </div>
      {live && (
        <figcaption
          aria-live="polite"
          className="label mt-1 text-center text-muted"
        >
          {status}
        </figcaption>
      )}
    </figure>
  );
}
