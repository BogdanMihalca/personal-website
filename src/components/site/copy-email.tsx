"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/track";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied — talk soon.");
      track("email_copy", { place: location.pathname });
    } catch {
      setLabel("Copy failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy email"), 2500);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="btn btn-primary min-w-[184px] justify-center"
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}
