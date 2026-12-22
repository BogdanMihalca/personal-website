"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { looksLikeEmail, type FormStatus } from "../message-form";
import { MiniDish } from "./scene";
import { topics } from "./topics";

interface Signal {
  topic: number;
  setTopic: (topic: number) => void;
  /** 0 to 4: name, email, message, and all of them */
  bars: number;
  status: FormStatus;
  setStatus: (status: FormStatus) => void;
}

const SignalContext = createContext<Signal | null>(null);

export function useSignal() {
  const signal = useContext(SignalContext);
  if (!signal) throw new Error("Only inside the Desk");
  return signal;
}

/** 10 matches MessageForm's minimum; 20 reads as a strong signal */
const MIN_MSG = 10;
const ENOUGH = 20;

function measure(form: HTMLFormElement): number {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const msgLen = value("message").length;
  const done = [
    value("name").length > 0,
    looksLikeEmail(value("email")),
    msgLen >= MIN_MSG,
  ].filter(Boolean).length;
  if (done < 3) return done;
  return msgLen >= ENOUGH ? 4 : 3;
}

const isField = (target: EventTarget) =>
  (target as Element).matches("textarea, input:not([type='radio'])");

/**
 * The whole page as one station. What the visitor does is written on it as data
 * attributes, and the dish, the route and the stamp follow them (site.css).
 */
export function Desk({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [topic, setTopic] = useState(0);
  const [bars, setBars] = useState(0);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [typing, setTyping] = useState(false);
  const [aimed, setAimed] = useState(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("topic");
    if (param) {
      const idx = topics.findIndex((t) => t.id === param);
      if (idx >= 0) setTopic(idx);
    }
    const form = sectionRef.current?.querySelector("form");
    if (form) setBars(measure(form));
    return () => clearTimeout(quiet.current);
  }, []);

  const updateStatus = useCallback((next: FormStatus) => {
    setStatus(next);
    if (next === "sent") setBars(0); // the fields are empty again
  }, []);

  const syncBars = (target: EventTarget) => {
    const { form } = target as HTMLInputElement;
    if (form && isField(target)) setBars(measure(form));
  };

  return (
    <SignalContext
      value={{
        topic,
        setTopic,
        bars,
        status,
        setStatus: updateStatus,
      }}
    >
      <section
        ref={sectionRef}
        className="comms"
        aria-labelledby="contact-title"
        data-topic={topics[topic].id}
        data-status={status}
        data-typing={typing || undefined}
        data-aimed={aimed || undefined}
        onFocus={({ target }) => {
          setAimed(isField(target));
          syncBars(target);
        }}
        onBlur={() => setAimed(false)}
        onChange={({ target }) => syncBars(target)}
        onInput={({ target }) => {
          if (!isField(target)) return;
          syncBars(target);
          setTyping(true);
          clearTimeout(quiet.current);
          quiet.current = setTimeout(() => setTyping(false), 900);
        }}
      >
        {children}
      </section>
    </SignalContext>
  );
}

const strength = ["standby", "weak", "fair", "good", "strong"];
const news: Partial<Record<FormStatus, string>> = {
  sending: "Transmitting",
  sent: "Received",
  invalid: "Check fields",
  failed: "Signal lost",
  limited: "Channel busy",
  email: "By email today",
};

/** The state of the station in words, with the bars of a phone */
export function Readout() {
  const { topic, bars, status } = useSignal();
  const activeBars = status === "email" ? 0 : bars;
  return (
    <p className="readout label">
      <MiniDish />
      <span className="bars" aria-hidden>
        {[1, 2, 3, 4].map((bar) => (
          <i key={bar} data-on={bar <= activeBars || undefined} />
        ))}
      </span>
      <span>Freq · {topics[topic].frequency}</span>
      <span>
        {news[status] ??
          (activeBars === 0 ? "Standby" : `Signal ${strength[activeBars]}`)}
      </span>
    </p>
  );
}
