"use client";

import { useEffect, useRef, useState } from "react";
import type { DeskAnswer, DeskStart } from "@/lib/data/editor-desk";

const ASK_EVERY_MS = 4000;
const GIVE_UP_MS = 6 * 60_000;

interface DeskJobProps<T> {
  /** What it makes, in one word: "cover" */
  noun: string;
  ask: (job: string) => Promise<DeskAnswer<T> | null>;
  onResult: (result: T) => void;
}

/** Starts a job at the editor desk and asks until it is done or failed. */
export function useDeskJob<T>({ noun, ask, onResult }: DeskJobProps<T>) {
  const [job, setJob] = useState<{ id: string; since: number } | null>(null);
  const [starting, setStarting] = useState(false);
  const [problem, setProblem] = useState("");

  // The newest functions, without starting the wait again on every render
  const latest = useRef({ ask, onResult });
  useEffect(() => {
    latest.current = { ask, onResult };
  });

  useEffect(() => {
    if (!job) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const end = (message: string) => {
      setProblem(message);
      setJob(null);
    };
    const check = async () => {
      // A failed call is no answer: ask again until it takes too long
      const state = await latest.current.ask(job.id).catch(() => undefined);
      if (stopped) return;
      if (state?.result !== undefined) {
        setJob(null);
        latest.current.onResult(state.result);
      } else if (state?.error) {
        end(`No new ${noun}. ${state.error}`);
      } else if (state === null) {
        end(`The site restarted and lost track of this ${noun}. Try again.`);
      } else if (Date.now() - job.since > GIVE_UP_MS) {
        end(`No ${noun} after six minutes. Try again.`);
      } else {
        timer = setTimeout(check, ASK_EVERY_MS);
      }
    };
    timer = setTimeout(check, ASK_EVERY_MS);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [job, noun]);

  async function start(begin: () => Promise<DeskStart>) {
    setProblem("");
    setStarting(true);
    const result = await begin().catch(() => ({
      ok: false as const,
      message: "That didn't work. Try again.",
    }));
    setStarting(false);
    if (result.ok) setJob({ id: result.job, since: Date.now() });
    else setProblem(result.message);
  }

  return { working: starting || !!job, problem, setProblem, start };
}
