"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { person } from "@/site.config";
import type { PortraitRippleHandle } from "./portrait-ripple";

const DEFAULT_PORTRAIT = {
  src: "/images/bogdan-portrait.jpg",
  alt: "Bogdan Mihalca smiling outdoors in Barcelona",
  width: 896,
  height: 1120,
};

export interface InteractivePortraitProps {
  src?: string;
  alt?: string;
  /** Optional twin portrait revealed inside active ripple radius */
  altSrc?: string;
  width?: number;
  height?: number;
  sizes?: string;
  /** Preload as LCP candidate (true on /about, false/lazy on homepage) */
  priority?: boolean;
  className?: string;
}

/**
 * Bogdan's portrait in a Ground Station architectural frame.
 *
 * Renders a crisp SSR <Image /> first (zero CLS, works with JS off and under
 * prefers-reduced-motion), then lazily overlays a lightweight WebGL liquid
 * ripple canvas after first paint when scrolled into view.
 */
export function InteractivePortrait({
  src = person.portrait?.src ?? DEFAULT_PORTRAIT.src,
  alt = person.portrait?.alt ?? DEFAULT_PORTRAIT.alt,
  altSrc,
  width = person.portrait?.width ?? DEFAULT_PORTRAIT.width,
  height = person.portrait?.height ?? DEFAULT_PORTRAIT.height,
  sizes = "(min-width: 1024px) 300px, 240px",
  priority = false,
  className = "",
}: InteractivePortraitProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const handleRef = useRef<PortraitRippleHandle | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const stage = stageRef.current;
    const image = imgRef.current;
    if (!frame || !stage || !image) return;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const fineHover = matchMedia("(hover: hover) and (pointer: fine)");

    let cancelled = false;
    let firstPainted = false;
    let inViewport = false;
    let bootQueued = false;
    let paintRaf1 = 0;
    let paintRaf2 = 0;

    const teardownWebGL = () => {
      handleRef.current?.dispose();
      handleRef.current = null;
      setLive(false);
    };

    const tryBoot = () => {
      if (
        cancelled ||
        bootQueued ||
        handleRef.current ||
        reducedMotion.matches ||
        !firstPainted ||
        !inViewport
      ) {
        return;
      }
      if (!image.complete || image.naturalWidth === 0) return;

      bootQueued = true;
      import("./portrait-ripple")
        .then(({ mountPortraitRipple }) => {
          bootQueued = false;
          if (
            cancelled ||
            handleRef.current ||
            reducedMotion.matches ||
            !stage.isConnected
          ) {
            return;
          }
          const handle = mountPortraitRipple({
            stage,
            image,
            altSrc,
            onReady: () => {
              if (!cancelled) setLive(true);
            },
            onFallback: () => {
              if (!cancelled) setLive(false);
            },
          });
          if (handle) {
            handle.setInViewport(inViewport);
            handleRef.current = handle;
          }
        })
        .catch(() => {
          bootQueued = false;
        });
    };

    // Wait until after first paint before touching WebGL
    paintRaf1 = requestAnimationFrame(() => {
      paintRaf2 = requestAnimationFrame(() => {
        firstPainted = true;
        tryBoot();
      });
    });

    // Gate initialization on viewport entry AND pause rendering off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting;
          handleRef.current?.setInViewport(inViewport);
          if (inViewport) tryBoot();
        }
      },
      { rootMargin: "80px 0px", threshold: 0.01 }
    );
    observer.observe(frame);

    const onImageLoad = () => {
      if (handleRef.current) {
        handleRef.current.syncPrimaryImage();
      } else {
        tryBoot();
      }
    };
    image.addEventListener("load", onImageLoad);

    const onReducedMotionChange = () => {
      if (reducedMotion.matches) {
        teardownWebGL();
        delete frame.dataset.tilt;
        frame.style.removeProperty("--rx");
        frame.style.removeProperty("--ry");
      } else {
        tryBoot();
      }
    };
    reducedMotion.addEventListener("change", onReducedMotionChange);

    // Subtle +/- 2 deg max 3D architectural tilt on desktop fine-pointer hover
    const onPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !fineHover.matches ||
        reducedMotion.matches
      ) {
        return;
      }
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      const rx = Math.max(-2, Math.min(2, -ny * 1.85));
      const ry = Math.max(-2, Math.min(2, nx * 1.85));
      frame.dataset.tilt = "active";
      frame.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      frame.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    };

    const resetTilt = () => {
      delete frame.dataset.tilt;
      frame.style.setProperty("--rx", "0deg");
      frame.style.setProperty("--ry", "0deg");
    };

    frame.addEventListener("pointermove", onPointerMove, { passive: true });
    frame.addEventListener("pointerleave", resetTilt, { passive: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(paintRaf1);
      cancelAnimationFrame(paintRaf2);
      observer.disconnect();
      image.removeEventListener("load", onImageLoad);
      reducedMotion.removeEventListener("change", onReducedMotionChange);
      frame.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerleave", resetTilt);
      resetTilt();
      teardownWebGL();
    };
  }, [altSrc, src]);

  return (
    <div
      ref={frameRef}
      data-live={live || undefined}
      className={`portrait-frame ${className}`.trim()}
    >
      <div ref={stageRef} className="portrait-stage">
        <Image
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          draggable={false}
          className="portrait-img"
        />
      </div>
    </div>
  );
}
