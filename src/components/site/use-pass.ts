"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Pass, PassBook } from "@/lib/iss-passes";
import { home } from "@/site.config";

/**
 * The one clock and the one list of passes behind every countdown: the status
 * bar, the hero, /about, /contact, the live card and the console. Cached pages
 * can be of different ages, so the newest list replaces the others.
 */
let book: PassBook | undefined;
let now = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function tick() {
  now = Math.floor(Date.now() / 1000) * 1000;
  // On the second, so all of them change together
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
  listeners.add(tell);
  if (listeners.size === 1) tick();
  return () => {
    listeners.delete(tell);
    if (!listeners.size) clearTimeout(timer);
  };
}

function offer(fresh: PassBook) {
  if (book && book.madeAt >= fresh.madeAt) return;
  book = fresh;
  listeners.forEach((tell) => tell());
}

/** For what opens later, such as the console */
export const currentBook = (): PassBook =>
  book ?? { madeAt: 0, passes: null, overhead: [] };

const nextIn = (passes: Pass[] | null | undefined, at = Date.now()) =>
  passes?.find(({ end }) => end > at);

interface NextPass {
  /** Undefined when there is none this week, or no orbit data */
  pass?: Pass;
  known: boolean;
  /** Whole seconds until it can be seen; null on the server, 0 while it can */
  left: number | null;
}

/** The next pass one can see, ticking in step with every other place. */
export function useNextPass(initial?: PassBook): NextPass {
  useEffect(() => {
    if (initial) offer(initial);
  }, [initial]);
  const time = useSyncExternalStore(
    subscribe,
    () => now,
    () => 0
  );
  const current = useSyncExternalStore(
    subscribe,
    () => book ?? initial,
    () => initial
  );
  const pass = nextIn(current?.passes, time);
  return {
    pass,
    known: !!current?.passes,
    left:
      pass && time ? Math.max(0, Math.ceil((pass.start - time) / 1000)) : null,
  };
}

const format = (at: number, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    hourCycle: "h23",
    ...options,
  }).format(at);

/** "Mon 07:27" */
export const passTime = ({ start }: Pick<Pass, "start">) =>
  `${format(start, { weekday: "short" })} ${format(start, { hour: "2-digit", minute: "2-digit" })}`;

const two = (value: number) => String(value).padStart(2, "0");

/** "T-00:01:23", and words once it is there */
export function countdown(left: number | null): string {
  if (left === null) return "T-––:––:––";
  if (left <= 0) return "Overhead now";
  return `T-${two(Math.floor(left / 3600))}:${two(Math.floor(left / 60) % 60)}:${two(left % 60)}`;
}
