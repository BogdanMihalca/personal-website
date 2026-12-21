"use client";

import type { ReactNode } from "react";

/** The menu on small screens. The layout stays when the page changes, so a tap
 * on a link has to close it. */
export function MenuSheet({ children }: { children: ReactNode }) {
  return (
    <div
      id="menu"
      popover="auto"
      data-lenis-prevent
      className="menu-sheet"
      onClick={(event) => {
        if ((event.target as Element).closest("a")) {
          event.currentTarget.hidePopover();
        }
      }}
    >
      {children}
    </div>
  );
}
