"use client";

import { useRef, type ReactNode } from "react";

/** Marks the desk while someone types, so the dish sends a pulse (CSS only). */
export function TypingSignal({ children }: { children: ReactNode }) {
  const desk = useRef<HTMLDivElement>(null);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <div
      ref={desk}
      className="desk-grid"
      onInput={() => {
        desk.current?.setAttribute("data-typing", "");
        clearTimeout(quiet.current);
        quiet.current = setTimeout(
          () => desk.current?.removeAttribute("data-typing"),
          700
        );
      }}
    >
      {children}
    </div>
  );
}
