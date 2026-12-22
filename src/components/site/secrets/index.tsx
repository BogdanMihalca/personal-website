"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";
import { track } from "@/lib/track";

type Overlay = ComponentType<{ onClose: () => void }>;

const overlays: Record<string, () => Promise<Overlay>> = {
  palette: () => import("./palette").then((module) => module.Palette),
  terminal: () => import("./console").then((module) => module.Console),
  pass: () => import("./live-pass").then((module) => module.LivePass),
};

const KONAMI =
  "arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

/**
 * Opens the command palette and the station console, by key or through any element with
 * data-secret. Their code loads on first use.
 */
export function Secrets() {
  const [current, setCurrent] = useState<{ path: string; View: Overlay }>();
  const path = usePathname();

  useEffect(() => {
    const open = (name: string) =>
      overlays[name]?.()
        .then((View) => {
          setCurrent({ path, View });
          track("tool_open", { tool: name });
        })
        .catch(() => {}); // offline

    let typed = "";
    let keys: string[] = [];
    let typedAt = 0;
    const onKey = (event: KeyboardEvent) => {
      // Autofill sends key events that name no key
      if (!event.key) return;
      // Do not hijack shortcuts inside the full-screen 3D world
      const inWorld = !!document.querySelector("[data-world] .hud");
      if (inWorld) return;
      keys = [...keys.slice(-9), event.key.toLowerCase()];
      if (keys.join(" ") === KONAMI && !isTyping(event.target)) {
        import("./zero-g")
          .then(({ toggleZeroG }) => toggleZeroG())
          .catch(() => {});
        return;
      }
      // By its place on the keyboard: with Alt a Mac types ≈ there
      if (event.altKey && event.code === "KeyX" && !isTyping(event.target)) {
        event.preventDefault();
        import("./xray").then(({ toggleXray }) => toggleXray()).catch(() => {});
        return;
      }
      const command = event.metaKey || event.ctrlKey;
      if (command && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCurrent((openNow) => {
          if (openNow?.path === path) return undefined;
          open("palette");
          return openNow;
        });
      } else if (
        !command &&
        !event.altKey &&
        (event.key === "~" || event.code === "Backquote") &&
        !isTyping(event.target) &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        open("terminal");
      } else if (
        !command &&
        !event.altKey &&
        !isTyping(event.target) &&
        !document.querySelector("dialog[open]")
      ) {
        // The station's name, typed anywhere: gs
        const fresh = event.timeStamp - typedAt < 900;
        typed = (fresh ? typed : "").slice(-1) + event.key.toLowerCase();
        typedAt = event.timeStamp;
        if (typed === "gs") {
          typed = "";
          event.preventDefault();
          open("terminal");
        }
      }
    };
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      const name = (event.target as Element).closest<HTMLElement>(
        "[data-secret]"
      )?.dataset.secret;
      if (!name) return;
      event.preventDefault();
      open(name);
    };
    // Before React and Next.js see the click, or the link would be followed
    addEventListener("click", onClick, true);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("click", onClick, true);
      removeEventListener("keydown", onKey);
      setCurrent(undefined); // another page closes it for good
      window.dispatchEvent(new Event("station:navigate"));
    };
  }, [path]);

  useEffect(() => {
    import("./greeting").catch(() => {});
  }, []);
  useEffect(() => {
    let stop: (() => void) | undefined;
    let gone = false;
    import("./presence")
      .then(({ startPresence }) => {
        if (!gone) stop = startPresence();
      })
      .catch(() => {});
    return () => {
      gone = true;
      stop?.();
    };
  }, []);
  // Next.js may put its own icon back with a new page
  useEffect(() => {
    import("./presence").then(({ showIcon }) => showIcon()).catch(() => {});
  }, [path]);

  // Already gone on the first render of another page
  if (current?.path !== path) return null;
  const { View } = current;
  return (
    <View
      onClose={() =>
        setCurrent((open) => (open?.View === View ? undefined : open))
      }
    />
  );
}
