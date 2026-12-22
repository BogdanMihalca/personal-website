"use client";

import { useEffect, useRef } from "react";

/**
 * One small frame that follows the row under the pointer or the focus, for a
 * list whose rows carry data-preview. It is empty until the first visit, so the
 * pictures cost nothing at rest, and touch screens never see it.
 */
/** How long the pointer rests on a row before its picture shows */
const INTENT = 110;

export function RowPreview() {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const frame = root.current;
    const list = frame?.parentElement;
    const image = frame?.querySelector("img");
    const time = frame?.querySelector("b");
    if (!frame || !list || !image || !time) return;
    // Only where it clears the longest titles, and react when resized across breakpoint
    const mq = matchMedia("(hover: hover) and (width >= 73.75rem)");
    let active = false;

    // A sweep down the list shows nothing: the pointer has to rest on a row
    let waiting = 0;
    const later = (event: Event) => {
      clearTimeout(waiting);
      waiting = window.setTimeout(() => show(event), INTENT);
    };

    const show = (event: Event) => {
      const row = (event.target as Element).closest<HTMLElement>(
        "[data-preview]"
      );
      if (!row) return hide();
      const { preview, minutes, color } = row.dataset;
      // The first one appears in place; from then on the frame travels
      if (!("on" in frame.dataset)) frame.dataset.still = "";
      // Level with the row, but never above the list, under the filter bar
      const middle = row.offsetTop + row.offsetHeight / 2;
      const top = frame.offsetHeight / 2 + 6;
      frame.style.setProperty("--y", `${Math.max(middle, top)}px`);
      frame.style.setProperty("--cat", color ?? "");
      time.textContent = minutes ? `${minutes} min` : "Note";
      if (image.getAttribute("src") !== preview) image.src = preview!;
      void frame.offsetHeight;
      delete frame.dataset.still;
      if (image.complete && image.naturalWidth) frame.dataset.on = "";
    };
    const hide = () => {
      clearTimeout(waiting);
      delete frame.dataset.on;
    };
    const ready = () => {
      if (list.querySelector("[data-preview]:is(:hover, :focus-within)"))
        frame.dataset.on = "";
    };

    const attach = () => {
      if (active) return;
      active = true;
      list.addEventListener("pointerover", later);
      list.addEventListener("focusin", show);
      list.addEventListener("pointerleave", hide);
      list.addEventListener("focusout", hide);
      image.addEventListener("load", ready);
      image.addEventListener("error", hide);
    };
    const detach = () => {
      if (!active) return;
      active = false;
      hide();
      list.removeEventListener("pointerover", later);
      list.removeEventListener("focusin", show);
      list.removeEventListener("pointerleave", hide);
      list.removeEventListener("focusout", hide);
      image.removeEventListener("load", ready);
      image.removeEventListener("error", hide);
    };
    const sync = () => {
      if (mq.matches) attach();
      else detach();
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      mq.removeEventListener("change", sync);
      detach();
    };
  }, []);

  return (
    <span ref={root} className="row-preview frame" aria-hidden>
      <span className="frame-view" style={{ aspectRatio: "16 / 10" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" />
      </span>
      <span className="frame-bar label">
        <b className="font-normal" />
      </span>
    </span>
  );
}
