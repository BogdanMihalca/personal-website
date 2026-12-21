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
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (connection?.saveData) return;
    let gone = false;
    let stop: (() => void) | undefined;
    // Safari has no idle callback
    const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
    const start = () =>
      (name === "rocket"
        ? import("./launch").then(({ mountLaunch }) => mountLaunch)
        : import("./stage").then(
            ({ mountClay }) =>
              (host: HTMLElement) =>
                mountClay(host, name)
          )
      )
        .then((mount) => {
          if (gone || !host.current) return;
          stop = mount(host.current);
          setReady(true);
        })
        .catch(() => {}); // no WebGL: the header does without
    idle(() => !gone && start());
    return () => {
      gone = true;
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
