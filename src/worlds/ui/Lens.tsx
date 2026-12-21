import { useEffect, useRef, useState, type RefObject } from "react";

const SMALLER = 6;

interface LensProps {
  canvas: HTMLCanvasElement;
  glow: RefObject<((night: number) => void) | null>;
}

/** Only where a mouse and a strong processor suggest a capable computer. */
const isCapable = () =>
  matchMedia("(pointer: fine) and (min-width: 1024px)").matches &&
  navigator.hardwareConcurrency >= 8;

/**
 * Makes the city look like a photographed miniature: soft at the top and
 * bottom, and windows that glow at night. Both use what the browser can do
 * with a finished picture, so the 3D engine needs no extra passes.
 */
export function Lens({ canvas, glow }: LensProps) {
  const bloom = useRef<HTMLCanvasElement>(null);
  const [capable] = useState(isCapable);

  useEffect(() => {
    const target = bloom.current;
    const context = target?.getContext("2d");
    if (!target || !context) return;
    glow.current = (night) => {
      target.style.opacity = String(night * 0.55);
      if (night < 0.05) return;
      const width = Math.round(canvas.clientWidth / SMALLER);
      const height = Math.round(canvas.clientHeight / SMALLER);
      if (target.width !== width || target.height !== height) {
        Object.assign(target, { width, height });
      }
      // Right after the 3D frame, while its picture can still be read
      context.globalCompositeOperation = "copy";
      context.drawImage(canvas, 0, 0, width, height);
    };
    return () => {
      glow.current = null;
    };
  }, [canvas, glow]);

  if (!capable) return null;
  return (
    <>
      <canvas ref={bloom} className="lens-glow" aria-hidden />
      <div className="lens-soft" aria-hidden />
    </>
  );
}
