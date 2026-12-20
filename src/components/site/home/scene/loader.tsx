"use client";

import { useEffect, useState, type ComponentType } from "react";

/** Not in every browser, so not in TypeScript's types */
interface DeviceHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Light devices and data savers keep the poster. */
function canRun() {
  const { deviceMemory = 8, connection } = navigator as DeviceHints;
  return deviceMemory >= 4 && !connection?.saveData;
}

/**
 * Loads the 3D scene once the page is idle, or at the first touch or scroll.
 * Until then, and whenever it can't run, the poster shows.
 */
export function SceneLoader({ pack }: { pack: string | null }) {
  const [Live, setLive] = useState<ComponentType<{
    pack: string | null;
  }> | null>(null);

  useEffect(() => {
    if (!canRun()) return;
    const stop = new AbortController();
    const once = { once: true, passive: true, signal: stop.signal };
    const load = () => {
      if (stop.signal.aborted) return;
      stop.abort();
      import("./live")
        .then((module) => setLive(() => module.LiveScene))
        .catch(() => {}); // offline
    };
    window.addEventListener("pointerdown", load, once);
    window.addEventListener("scroll", load, once);

    // Safari has no requestIdleCallback
    const idle = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(load, { timeout: 1500 })
        : setTimeout(load, 200);
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, once);
    return () => stop.abort();
  }, []);

  return Live && <Live pack={pack} />;
}
