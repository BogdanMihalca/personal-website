"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";

type Overlay = ComponentType<{ onClose: () => void }>;

const overlays: Record<string, () => Promise<Overlay>> = {
  palette: () => import("./palette").then((module) => module.Palette),
  terminal: () =>
    import("@/components/terminal/terminal").then((module) => module.Terminal),
};

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || target.matches("input, textarea, select"));

/**
 * Opens the command palette and Terminal 0, by key or through any element with
 * data-secret. Their code loads on first use.
 */
export function Secrets() {
  const [current, setCurrent] = useState<{ path: string; View: Overlay }>();
  const path = usePathname();

  useEffect(() => {
    const open = (name: string) =>
      overlays[name]?.()
        .then((View) => setCurrent({ path, View }))
        .catch(() => {}); // offline

    const onKey = (event: KeyboardEvent) => {
      const command = event.metaKey || event.ctrlKey;
      if (command && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open("palette");
      } else if (
        !command &&
        !event.altKey &&
        (event.key === "~" || event.code === "Backquote") &&
        !isTyping(event.target) &&
        !document.querySelector("dialog[open]")
      ) {
        event.preventDefault();
        open("terminal");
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
    };
  }, [path]);

  useEffect(() => {
    import("./greeting").catch(() => {});
  }, []);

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
