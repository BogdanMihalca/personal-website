"use client";

import { useEffect, useRef } from "react";

/**
 * A satellite that drifts down the margin of the archive with the scroll (CSS
 * alone, see .scroll-satellite) and turns its dish to the pointer.
 */
export function ScrollSatellite() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const satellite = ref.current;
    if (!satellite || !matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    let turned = 0;
    const aim = () => {
      frame = 0;
      const box = satellite.getBoundingClientRect();
      if (!box.width) return; // hidden on narrow screens
      // The dish looks up when unturned, so up is no turn
      const angle =
        (Math.atan2(
          y - (box.top + box.height / 2),
          x - (box.left + box.width / 2)
        ) *
          180) /
          Math.PI +
        90;
      // The short way round, never a whole spin
      turned += ((((angle - turned) % 360) + 540) % 360) - 180;
      satellite.style.setProperty("--aim", `${turned.toFixed(1)}deg`);
    };
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      frame ||= requestAnimationFrame(aim);
    };
    addEventListener("pointermove", onMove, { passive: true });
    return () => {
      removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <svg
      ref={ref}
      className="scroll-satellite"
      viewBox="0 0 72 56"
      aria-hidden="true"
    >
      <g className="turn">
        <g className="signal">
          <path d="M27 7a9 9 0 0 1 18 0" />
          <path d="M22 4a15 15 0 0 1 28 0" />
        </g>
        <g className="panel">
          <rect x="2" y="24" width="22" height="13" rx="1" />
          <path d="M9.3 24v13M16.6 24v13M2 30.5h22" />
        </g>
        <g className="panel">
          <rect x="48" y="24" width="22" height="13" rx="1" />
          <path d="M55.3 24v13M62.6 24v13M48 30.5h22" />
        </g>
        <path className="strut" d="M24 30.5h6M42 30.5h6" />
        <rect className="body" x="30" y="22" width="12" height="18" rx="2" />
        <path className="foil" d="M30 28h12M30 34h12" />
        <path className="dish" d="M26 16a10 5 0 0 0 20 0Z" />
        <path className="strut" d="M36 21v-5M36 16l0-5" />
        <circle className="feed" cx="36" cy="10.5" r="1.6" />
        <circle className="blink" cx="39" cy="37" r="1.3" />
      </g>
    </svg>
  );
}
