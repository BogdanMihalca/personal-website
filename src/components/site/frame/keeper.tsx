"use client";

import { useEffect, useState, type ComponentType } from "react";
import type { Picture } from "./lightbox";

type View = ComponentType<{
  picture: Picture;
  opener: HTMLElement | null;
  onClose: () => void;
}>;

/**
 * Looks after every frame on the page, which are plain HTML: a picture that does
 * not load takes its frame away, and a link in a caption opens the lightbox.
 */
export function FrameKeeper() {
  const [open, setOpen] = useState<{
    picture: Picture;
    opener: HTMLElement | null;
    View: View;
  }>();

  useEffect(() => {
    const drop = (image: EventTarget | null) => {
      if (!(image instanceof HTMLImageElement)) return;
      const frame = image.closest<HTMLElement>("[data-frame]");
      if (frame) frame.dataset.lost = "";
    };
    const reveal = (image: EventTarget | null) => {
      if (!(image instanceof HTMLImageElement) || !image.naturalWidth) return;
      const view = image.closest<HTMLElement>(".frame-view");
      if (view) view.dataset.loaded = "";
    };
    // Some may have finished or failed before this script was here
    document
      .querySelectorAll<HTMLImageElement>("[data-frame] img")
      .forEach((image) => {
        if (!image.complete) return;
        if (image.naturalWidth) reveal(image);
        else if (image.currentSrc) drop(image);
      });

    const onError = (event: Event) => drop(event.target);
    const onLoad = (event: Event) => reveal(event.target);
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button)
        return;
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        "[data-lightbox]"
      );
      const frame = link?.closest("[data-frame]");
      if (!link || !frame) return;
      event.preventDefault();
      const picture = {
        src: link.dataset.lightbox ?? link.href,
        alt: frame.querySelector("img")?.alt ?? "",
        caption: frame.querySelector("[data-caption]")?.textContent ?? "",
      };
      import("./lightbox").then(
        ({ Lightbox }) => setOpen({ picture, opener: link, View: Lightbox }),
        () => location.assign(link.href) // offline
      );
    };
    // Load and error do not bubble, so they are caught on the way down
    addEventListener("error", onError, true);
    addEventListener("load", onLoad, true);
    addEventListener("click", onClick);
    return () => {
      removeEventListener("error", onError, true);
      removeEventListener("load", onLoad, true);
      removeEventListener("click", onClick);
    };
  }, []);

  return (
    open && (
      <open.View
        picture={open.picture}
        opener={open.opener}
        onClose={() => setOpen(undefined)}
      />
    )
  );
}
