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

/** From here on a message says enough to be worth answering */
const ENOUGH = 20;

function measure(form: HTMLFormElement): number {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? "").trim();
  const done = [
    value("name").length > 0,
    looksLikeEmail(value("email")),
    value("message").length >= ENOUGH,
  ].filter(Boolean).length;
  return done === 3 ? 4 : done;
}

const isField = (target: EventTarget) =>
  (target as Element).matches("textarea, input:not([type='radio'])");

/**
 * The whole page as one station. What the visitor does is written on it as data
 * attributes, and the dish, the route and the stamp follow them (site.css).
 */
export function Desk({ children }: { children: ReactNode }) {
  const [topic, setTopic] = useState(0);
  const [bars, setBars] = useState(0);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [typing, setTyping] = useState(false);
  const [aimed, setAimed] = useState(false);
  const quiet = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(quiet.current), []);

  const updateStatus = useCallback((next: FormStatus) => {
    setStatus(next);
    if (next === "sent") setBars(0); // the fields are empty again
  }, []);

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
        className="comms"
        aria-labelledby="contact-title"
        data-topic={topics[topic].id}
        data-status={status}
        data-typing={typing || undefined}
        data-aimed={aimed || undefined}
        onFocus={({ target }) => setAimed(isField(target))}
        onBlur={() => setAimed(false)}
        onInput={({ target }) => {
          const { form } = target as HTMLInputElement;
          if (!form || !isField(target)) return;
          setBars(measure(form));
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

const strength = ["searching", "weak", "fair", "good", "strong"];
const news: Partial<Record<FormStatus, string>> = {
  sending: "Transmitting",
  sent: "Received",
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
      <span>{news[status] ?? `Signal ${strength[activeBars]}`}</span>
    </p>
  );
}
