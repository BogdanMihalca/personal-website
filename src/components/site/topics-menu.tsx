"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Progressive-enhancement wrapper over <details> that closes on Esc / outside click. */
export function TopicsMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      const el = detailsRef.current;
      if (el?.open && !el.contains(event.target as Node)) {
        el.open = false;
      }
    };
    const closeEsc = (event: KeyboardEvent) => {
      const el = detailsRef.current;
      if (event.key === "Escape" && el?.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeEsc);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeEsc);
    };
  }, []);

  return (
    <details ref={detailsRef} className="relative">
      <summary className="chip list-none cursor-pointer whitespace-nowrap">
        {label}
      </summary>
      <ul className="absolute top-full left-0 z-20 mt-2 flex w-[min(440px,calc(100vw-40px))] flex-wrap gap-2 rounded-[10px] border border-line bg-surface p-3 shadow-lg">
        {children}
      </ul>
    </details>
  );
}
