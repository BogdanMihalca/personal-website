"use client";

import { useRef, type ReactNode } from "react";

/** Tells the desk how long the text is, so the dish follows it and sends (CSS). */
export function TypingSignal({ children }: { children: ReactNode }) {
  const desk = useRef<HTMLDivElement>(null);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  return (
    <div
      ref={desk}
      className="desk-grid"
      onInput={({ target }) => {
        const { length } = (target as HTMLInputElement).value ?? "";
        desk.current?.setAttribute("data-typing", "");
        desk.current?.style.setProperty(
          "--aim",
          `${(Math.sin(length / 7) * 11).toFixed(1)}deg`
        );
        clearTimeout(quiet.current);
        quiet.current = setTimeout(
          () => desk.current?.removeAttribute("data-typing"),
          700
        );
      }}
    >
      {children}
      {/* Leaves for the skyline once a message is sent */}
      <svg className="outbound" viewBox="0 0 48 40" aria-hidden>
        <path d="M2 20 46 3 35 37 23 24z" fill="var(--roof)" />
        <path d="M46 3 19 23l1 13 5-9z" fill="#8f3f22" />
        <path d="M46 3 2 20l17 3z" fill="#e58a63" />
      </svg>
    </div>
  );
}
