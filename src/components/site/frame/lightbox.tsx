"use client";

import { useLayoutEffect, useRef } from "react";

export interface Picture {
  src: string;
  alt: string;
  caption: string;
}

/** The whole picture above the page. A modal dialog keeps the focus inside. */
export function Lightbox({
  picture: { src, alt, caption },
  opener,
  onClose,
}: {
  picture: Picture;
  opener?: HTMLElement | null;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const returnTo = opener ?? (document.activeElement as HTMLElement | null);
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      if (returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    };
  }, [opener]);

  return (
    <dialog
      ref={dialog}
      aria-label="Image"
      data-lenis-prevent
      className="lightbox dusk"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // The picture and its text stay; everything around them closes
        if (!(event.target as Element).closest("img, .lightbox-bar p"))
          onClose();
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
      <div className="lightbox-bar">
        <div className="min-w-0">
          <p className="label">{caption}</p>
          {alt && <p className="mt-1 text-[15px] text-body">{alt}</p>}
        </div>
        <button type="button" onClick={onClose} className="chip flex-none">
          Close <kbd className="num text-[11px] text-muted">Esc</kbd>
        </button>
      </div>
    </dialog>
  );
}
