"use client";

import { useEffect, useState, type ComponentType } from "react";
import { gtmId } from "@/site.config";
import { OPEN_EVENT, readChoice } from "./storage";

/**
 * Asks about optional cookies, quietly. Nothing from Google loads before a yes.
 * Visitors who answered before, or whose browser sends Global Privacy Control,
 * are not asked. Others see a small card after they start scrolling.
 */
export function Consent() {
  const [Card, setCard] = useState<ComponentType<{ onClose: () => void }>>();

  useEffect(() => {
    if (!gtmId) return;
    const open = () => {
      // However it opens, asking once is enough
      window.removeEventListener("scroll", open);
      import("./card")
        .then((module) => setCard(() => module.ConsentCard))
        .catch(() => {});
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
      window.addEventListener("scroll", open, { once: true, passive: true });
    }
    return () => {
      window.removeEventListener(OPEN_EVENT, open);
      window.removeEventListener("scroll", open);
    };
  }, []);

  return Card ? <Card onClose={() => setCard(undefined)} /> : null;
}
