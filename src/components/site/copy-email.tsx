"use client";

import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed");
    }
    setTimeout(() => setLabel("Copy email"), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="btn btn-primary min-w-[122px] justify-center"
    >
      <span aria-live="polite">{label}</span>
    </button>
  );
}
