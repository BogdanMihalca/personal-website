"use client";

import { useEffect, useSyncExternalStore } from "react";

const KEY = "sound";
const CHANGE = "soundchange";

const subscribe = (onChange: () => void) => {
  addEventListener(CHANGE, onChange);
  addEventListener("storage", onChange);
  return () => {
    removeEventListener(CHANGE, onChange);
    removeEventListener("storage", onChange);
  };
};
const read = () => {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
};

/** Small sounds for a few buttons. Off until someone asks; loaded only then. */
export function SoundToggle({ className }: { className?: string }) {
  const on = useSyncExternalStore(subscribe, read, () => false);

  useEffect(() => {
    if (!on) return;
    let stop: (() => void) | undefined;
    let left = false;
    import("./foley")
      .then(({ listen }) => {
        if (!left) stop = listen();
      })
      .catch(() => {});
    return () => {
      left = true;
      stop?.();
    };
  }, [on]);

  return (
    <button
      type="button"
      aria-pressed={on}
      className={className}
      onClick={() => {
        try {
          localStorage.setItem(KEY, on ? "off" : "on");
        } catch {
          // Private mode: it stays off
        }
        dispatchEvent(new Event(CHANGE));
      }}
    >
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M2 6v4h2.5L8 13V3L4.5 6z" fill="currentColor" />
        {on ? (
          <path d="M10.5 5.5q2 2.5 0 5M12.5 3.5q3.5 4.5 0 9" />
        ) : (
          <path d="M11 6l4 4M15 6l-4 4" />
        )}
      </svg>
      <span>
        Sounds <span aria-hidden>{on ? "on" : "off"}</span>
      </span>
    </button>
  );
}
