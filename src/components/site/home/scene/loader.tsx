"use client";

import { useEffect, useState, type ComponentType } from "react";
import { worldCity } from "../../world/address";
import { followWorldLinks } from "../../world/link-listener";

/** Not in every browser, so not in TypeScript's types */
interface DeviceHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

/** Checks WebGL once without keeping a context slot open. */
let webglSupported: boolean | undefined;
function hasWebGL() {
  if (webglSupported !== undefined) return webglSupported;
  try {
    const probe = document.createElement("canvas");
    const gl =
      probe.getContext("webgl2") ||
      probe.getContext("webgl") ||
      probe.getContext("experimental-webgl");
    webglSupported = !!gl;
    (gl as WebGLRenderingContext | null)
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
  } catch {
    webglSupported = false;
  }
  return webglSupported;
}

/** Light devices, data savers, reduced motion and headless browsers without WebGL keep the poster. */
function canRun() {
  const { deviceMemory = 8, connection } = navigator as DeviceHints;
  if (deviceMemory < 4 || connection?.saveData) return false;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return hasWebGL();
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
    // Reduced motion and light devices keep the poster in the hero, but a
    // visitor who asks for the world gets it, as long as WebGL works
    if (!hasWebGL())
      return followWorldLinks(
        () => false,
        () => {}
      );
    const stop = new AbortController();
    const unlink = followWorldLinks(
      () => true,
      () => load()
    );
    const once = { once: true, passive: true, signal: stop.signal };
    const load = () => {
      if (stop.signal.aborted) return;
      stop.abort();
      import("./live")
        .then((module) => setLive(() => module.LiveScene))
        .catch(() => {}); // offline
    };
        // Safari has no requestIdleCallback
    const idle = () =>
      "requestIdleCallback" in window
        ? requestIdleCallback(load, { timeout: 1500 })
        : setTimeout(load, 200);
    if (worldCity()) load();
    else if (canRun()) {
      window.addEventListener("pointerdown", load, once);
      window.addEventListener("scroll", load, once);
      if (document.readyState === "complete") idle();
      else window.addEventListener("load", idle, once);
    }
    return () => {
      stop.abort();
      unlink();
    };
  }, []);

  return Live && <Live pack={pack} />;
}
