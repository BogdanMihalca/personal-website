"use client";

import { useEffect, useState, type ComponentType } from "react";
import { gtmId } from "@/site.config";
import { OPEN_EVENT, readChoice } from "./storage";

const LOOKED = 400; // px down the page
const STAYED = 9000; // ms

/**
 * Asks about optional cookies, quietly. Nothing from Google loads before a yes.
 * Visitors who answered before, or whose browser sends Global Privacy Control,
 * are not asked. Others see a small card once they have had a look around: a
 * bit down the page, or after a few seconds on it.
 */
export function Consent() {
  const [Card, setCard] = useState<ComponentType<{ onClose: () => void }>>();

  useEffect(() => {
    if (!gtmId) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stopWaiting = () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    const open = () => {
      // However it opens, asking once is enough
      stopWaiting();
      import("./card")
        .then((module) => setCard(() => module.ConsentCard))
        .catch(() => {});
    };
    // Not over the full-screen city, and not over a message being written
    const ask = () => {
      const busy =
        document.documentElement.hasAttribute("data-world-open") ||
        document.activeElement?.matches("input, textarea, select");
      clearTimeout(timer);
      if (busy) timer = setTimeout(ask, STAYED);
      else open();
    };
    const onScroll = () => {
      if (scrollY > LOOKED) ask();
    };
    window.addEventListener(OPEN_EVENT, open);

    const choice = readChoice();
    const refused = (navigator as { globalPrivacyControl?: boolean })
      .globalPrivacyControl;
    if (choice) {
      if (Object.values(choice).some(Boolean)) {
        import("./tag-manager")
          .then((module) => module.applyChoice(choice))
          .catch(() => {});
      }
    } else if (!refused) {
      timer = setTimeout(ask, STAYED);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      stopWaiting();
    };
  }, []);

  return Card ? <Card onClose={() => setCard(undefined)} /> : null;
}
