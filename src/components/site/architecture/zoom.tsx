"use client";

import { useRef, type ReactNode } from "react";

/** Optional modal zoom wrapper for architecture diagrams. */
export function ArchitectureZoom({
  caption,
  children,
}: {
  caption: string;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="chip shrink-0 cursor-pointer print:hidden"
        aria-label="Expand architecture diagram"
      >
        Expand diagram
      </button>
      <dialog
        ref={dialog}
        aria-label={caption}
        data-lenis-prevent
        className="m-auto max-h-[calc(100dvh-24px)] w-[min(1280px,calc(100vw-24px))] overflow-auto rounded-2xl border border-line bg-surface p-0 shadow-2xl backdrop:bg-[#071521]/75 backdrop:backdrop-blur-sm"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface px-5 py-3">
          <p className="meta text-muted">{caption}</p>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="chip shrink-0 cursor-pointer"
          >
            Close <kbd className="num text-[11px] text-muted">Esc</kbd>
          </button>
        </div>
        <div className="overflow-x-auto p-4 md:p-6">{children}</div>
      </dialog>
    </>
  );
}
