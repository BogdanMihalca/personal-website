"use client";

import Link from "next/link";
import { useState } from "react";
import { StationArt } from "../spot-art";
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
      className="consent-card fixed right-4 bottom-4 left-4 z-40 rounded-2xl border border-line bg-surface p-4 shadow-[0_8px_24px_rgba(13,15,18,0.14)] md:left-auto md:w-[400px] md:p-5"
    >
      <div className="flex items-center gap-3">
        <StationArt name="dish" size={52} />
        <h2 className="text-[19px] leading-tight font-semibold tracking-[-0.012em]">
          Can I count your visit?
        </h2>
      </div>
      <p className="mt-2.5 text-[15px] leading-normal text-body">
        It&apos;s just me here, and it shows me which pages, demos and hidden
        things are worth making more of. Google Analytics does the counting.
        &ldquo;Allow all&rdquo; also covers Google&apos;s ad and personalisation
        cookies. Nothing breaks if you say no.{" "}
        <Link
          href="/legal/cookies"
          prefetch={false}
          className="underline underline-offset-4"
        >
          The details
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

      {/* Yes and no look the same and take one click each: that is the law here,
          and a yes only counts if a no was as easy */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="btn w-full justify-center"
          onClick={() => decide(nothing)}
        >
          No thanks
        </button>
        <button
          type="button"
          className="btn w-full justify-center"
          onClick={() => decide(everything)}
        >
          Allow all
        </button>
        <button
          type="button"
          className="col-span-2 min-h-9 cursor-pointer text-[14px] text-muted underline-offset-4 hover:text-ink hover:underline"
          onClick={() => (details ? decide(choice) : setDetails(true))}
        >
          {details ? "Save my choice" : "Let me choose"}
        </button>
      </div>
    </section>
  );
}
