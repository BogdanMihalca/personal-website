"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RouteModelProps {
  from: string;
  to: string;
  /** The flat drawing: there first, and all there is without WebGL */
  children: ReactNode;
}

/** The way between two cities as a small 3D model, loaded when it comes close */
export function RouteModel({ from, to, children }: RouteModelProps) {
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (connection?.saveData || !root.current) return;
    const events = new AbortController();
    const { signal } = events;
    let stop: (() => void) | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./diorama")
          .then(({ mountDiorama }) =>
            mountDiorama(host.current!, from, to, signal)
          )
          .then((dispose) => {
            if (signal.aborted) return dispose();
            stop = dispose;
            setReady(true);
          })
          .catch(() => {}); // the drawing stays
      },
      { rootMargin: "700px 0px" }
    );
    observer.observe(root.current);
    return () => {
      events.abort();
      observer.disconnect();
      stop?.();
      setReady(false);
    };
  }, [from, to]);

  return (
    <div ref={root} className="route-model" data-ready={ready || undefined}>
      <div className="route-drawing">{children}</div>
      <div ref={host} className="route-view" aria-hidden="true" />
    </div>
  );
}
