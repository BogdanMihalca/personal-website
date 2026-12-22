"use client";

import { useEffect, useRef, useState } from "react";
import type { ModelName } from "./models";

/**
 * A small clay model on the ridge of a page's header. It turns with the
 * pointer and does something when clicked. Decoration only, so it is hidden
 * from screen readers, and three.js loads after the page itself.
 */
export function ClayModel({ name }: { name: ModelName }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (
      connection?.saveData ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    let gone = false;
    let stop: (() => void) | undefined;
    const cancelIdle =
      window.cancelIdleCallback ?? ((id: number) => clearTimeout(id));
    // Safari has no idle callback
    const idleId = (
      window.requestIdleCallback ?? ((run) => window.setTimeout(run, 200))
    )(() => {
      if (gone) return;
      (name === "rocket"
        ? import("./launch").then(({ mountLaunch }) => mountLaunch)
        : import("./stage").then(
            ({ mountClay }) =>
              (hostEl: HTMLElement) =>
                mountClay(hostEl, name)
          )
      )
        .then((mount) => {
          if (gone || !host.current) return;
          stop = mount(host.current);
          setReady(true);
        })
        .catch(() => {}); // no WebGL: the header does without
    });
    return () => {
      gone = true;
      cancelIdle(idleId);
      stop?.();
    };
  }, [name]);

  return (
    <div
      ref={host}
      className="clay-model"
      data-ready={ready || undefined}
      aria-hidden="true"
    />
  );
}
