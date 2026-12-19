"use client";

import { gtmId } from "@/site.config";
import { OPEN_EVENT } from "./storage";

export function CookieSettingsButton({ className }: { className?: string }) {
  if (!gtmId) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}
