"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

interface Turnstile {
  render: (element: HTMLElement, options: object) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}

const getTurnstile = () =>
  (window as Window & { turnstile?: Turnstile }).turnstile;

const TURNSTILE_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** Loads Cloudflare Turnstile once. Only pages with a form ever call this. */
function loadTurnstile(onReady: () => void, onBlocked: () => void) {
  if (getTurnstile()) return onReady();
  let script = document.querySelector<HTMLScriptElement>(
    `script[src="${TURNSTILE_SRC}"]`
  );
  if (!script) {
    script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    document.head.append(script);
  }
  script.addEventListener("load", onReady, { once: true });
  script.addEventListener("error", onBlocked, { once: true });
}

type Status = "idle" | "sending" | "sent" | "failed" | "limited";

const messages: Partial<Record<Status, string>> = {
  sent: "Sent. I'll get back to you soon.",
  failed: "That didn't go through. Try again, or write to the email address.",
  limited: "That's a lot of messages. Give it ten minutes, or use email.",
};

interface MessageFormProps {
  submitLabel: string;
  /** Fields above the name, such as the intent chips on /contact */
  before?: ReactNode;
  /** A hint in the empty message field */
  placeholder?: string;
  /** Replaces the usual "Sent" line */
  sentMessage?: string;
  /** Makes the field labels small mono codes, for the night desk */
  className?: string;
  /** Fields between the email and the message */
  children?: ReactNode;
  messageLabel: string;
  /** Builds the message that is sent; by default the text as typed */
  kind?: "contact" | "data-deletion";
}

export function MessageForm({
  submitLabel,
  before,
  placeholder,
  sentMessage,
  className = "",
  children,
  messageLabel,
  kind = "contact",
}: MessageFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const openedAt = useRef(0);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string>(undefined);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    openedAt.current = performance.now();
    const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
    if (!sitekey) return;

    let left = false;
    loadTurnstile(
      () => {
        if (left || !widget.current || widgetId.current) return;
        widgetId.current = getTurnstile()?.render(widget.current, {
          sitekey,
          theme: document.documentElement.dataset.theme ?? "auto",
          "error-callback": () => {
            setBlocked(true);
            return true;
          },
          callback: () => setBlocked(false),
        });
      },
      () => !left && setBlocked(true)
    );
    return () => {
      left = true;
      if (widgetId.current) getTurnstile()?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          email: value("email"),
          message:
            kind === "data-deletion"
              ? `Data deletion request (${value("requestType")})\n\n${value("message")}`
              : data.get("intent")
                ? `About: ${value("intent")}\n\n${value("message")}`
                : value("message"),
          _hp: value("_hp"),
          _t: Math.round(performance.now() - openedAt.current),
          turnstileToken: value("cf-turnstile-response") || undefined,
        }),
      });
      if (response.ok) {
        form.reset();
        openedAt.current = performance.now();
      }
      setStatus(
        response.ok ? "sent" : response.status === 429 ? "limited" : "failed"
      );
    } catch {
      setStatus("failed");
    } finally {
      // Tokens work once, so get a new one for the next message
      if (widgetId.current) getTurnstile()?.reset(widgetId.current);
    }
  }

  return (
    <form
      onSubmit={submit}
      data-status={status}
      className={`max-w-[640px] space-y-5 ${className}`}
    >
      <noscript>
        <p className="text-body">
          This form needs JavaScript. Email works without it.
        </p>
      </noscript>
      {/* Bots fill every field they find; people never see this one */}
      <div
        aria-hidden
        className="absolute -left-[9999px] size-px overflow-hidden"
      >
        <label>
          Leave this empty
          <input name="_hp" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {before}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="field">
          Name
          <input name="name" required maxLength={100} autoComplete="name" />
        </label>
        <label className="field">
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
      </div>
      {children}
      <label className="field">
        {messageLabel}
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4900}
          rows={7}
          placeholder={placeholder}
        />
      </label>
      {process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && (
        // Holds its place while Cloudflare loads, and stays off paper
        <div className="print:hidden">
          <div ref={widget} className={blocked ? "" : "min-h-[65px]"} />
          {blocked && (
            <p className="text-[15px] text-muted">
              The check that you are human could not load. If sending fails,
              write to the email address above.
            </p>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="btn btn-primary disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : submitLabel}
        </button>
        <p role="status" className="text-[15px] text-body">
          {status === "sent" && sentMessage ? sentMessage : messages[status]}
        </p>
      </div>
    </form>
  );
}
