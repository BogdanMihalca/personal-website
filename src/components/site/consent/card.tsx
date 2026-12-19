"use client";

import Link from "next/link";
import { useState } from "react";
import {
  groups,
  nothing,
  readChoice,
  saveChoice,
  type Choice,
} from "./storage";
import { applyChoice } from "./tag-manager";

const everything: Choice = {
  analytics: true,
  ads: true,
  personalization: true,
};

/** A small card, not a wall: the page stays usable while it is open. */
export function ConsentCard({ onClose }: { onClose: () => void }) {
  const [choice, setChoice] = useState<Choice>(() => readChoice() ?? nothing);
  const [details, setDetails] = useState(() => readChoice() !== null);

  function decide(decision: Choice) {
    saveChoice(decision);
    applyChoice(decision);
    onClose();
  }

  return (
    <section
      aria-label="Cookies"
      className="fixed right-4 bottom-4 left-4 z-40 rounded-xl border border-line bg-surface p-5 shadow-[0_8px_24px_rgba(13,15,18,0.14)] md:left-auto md:w-[380px]"
    >
      <p className="text-[15px] leading-normal text-body">
        The site works without optional cookies. Say yes and Google counts your
        visit.{" "}
        <Link
          href="/legal/cookies"
          prefetch={false}
          className="underline underline-offset-4"
        >
          What they do
        </Link>
      </p>

      {details && (
        <ul className="mt-4 space-y-3">
          {groups.map(({ id, label, text }) => (
            <li key={id}>
              <label className="flex cursor-pointer gap-3 text-[15px]">
                <input
                  type="checkbox"
                  name={id}
                  checked={choice[id]}
                  onChange={(event) =>
                    setChoice({ ...choice, [id]: event.target.checked })
                  }
                  className="mt-1 size-4 shrink-0 accent-(--accent)"
                />
                <span>
                  <b className="font-medium">{label}</b>
                  <span className="block text-[14px] text-muted">{text}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {/* Yes and no look the same on purpose */}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="chip border-ink"
          onClick={() => decide(nothing)}
        >
          No thanks
        </button>
        <button
          type="button"
          className="chip border-ink"
          onClick={() => decide(everything)}
        >
          Allow all
        </button>
        <button
          type="button"
          className="chip"
          onClick={() => (details ? decide(choice) : setDetails(true))}
        >
          {details ? "Save my choice" : "Choose"}
        </button>
      </div>
    </section>
  );
}
