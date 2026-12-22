"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import { person } from "@/site.config";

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
  if (getTurnstile()) {
    onReady();
    return () => {};
  }
  let script = document.querySelector<HTMLScriptElement>(
    `script[src="${TURNSTILE_SRC}"]`
  );
  // A previous visit may have left a failed script tag that will never fire again
  if (script?.dataset.failed) {
    script.remove();
    script = null;
  }
  if (!script) {
    script = document.createElement("script");
    script.src = TURNSTILE_SRC;
    script.async = true;
    document.head.append(script);
  }
  let settled = false;
  const cleanup = () => {
    clearTimeout(timeout);
    script?.removeEventListener("load", handleLoad);
    script?.removeEventListener("error", handleError);
  };
  const handleLoad = () => {
    if (settled) return;
    settled = true;
    cleanup();
    if (getTurnstile()) onReady();
    else {
      if (script) script.dataset.failed = "1";
      onBlocked();
    }
  };
  const handleError = () => {
    if (settled) return;
    settled = true;
    if (script) script.dataset.failed = "1";
    cleanup();
    onBlocked();
  };
  const timeout = setTimeout(() => {
    if (settled) return;
    settled = true;
    if (script) script.dataset.failed = "1";
    cleanup();
    onBlocked();
  }, PATIENCE);
  script.addEventListener("load", handleLoad, { once: true });
  script.addEventListener("error", handleError, { once: true });
  return cleanup;
}

/** In development Cloudflare's key that always passes, so no domain is needed */
const SITE_KEY =
  process.env.NODE_ENV === "development"
    ? "1x00000000000000000000AA"
    : process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** How long sending waits for Cloudflare before it goes on without an answer */
const PATIENCE = 8000;

export type FormStatus =
  | "idle"
  | "invalid"
  | "verify"
  | "sending"
  | "sent"
  | "failed"
  | "limited"
  /** It cannot be sent from here; the button opens an email instead */
  | "email";

const messages: Partial<Record<FormStatus, string>> = {
  sent: "Sent. I'll get back to you soon.",
  verify: "Please complete the quick check above, then try again.",
  failed: "That didn't go through, but your text is still here. Try again, or",
  limited: "That's a lot of messages. Give it ten minutes, or",
};

type FieldName = "name" | "email" | "message";
type Field = HTMLInputElement | HTMLTextAreaElement;

export const looksLikeEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** What is wrong with a field, the way one would say it. Empty when it is fine. */
function problemWith({ name, value }: Field): string {
  const text = value.trim();
  if (name === "name") return text ? "" : "Who should I write back to?";
  if (name === "email") {
    if (!text) return "I need an address to reply to.";
    return looksLikeEmail(text) ? "" : "That email looks incomplete.";
  }
  if (!text) return "Write me a line or two first.";
  return text.length < 10 ? "A few more words, please." : "";
}

const EmailLink = () => (
  <a href={`mailto:${person.email}`} className="text-link">
    {person.email}
  </a>
);

export const Required = () => (
  <span className="text-roof-ink" aria-hidden>
    {" "}
    *
  </span>
);

interface MessageFormProps {
  submitLabel: string;
  /** On the button while it is under way */
  sendingLabel?: string;
  /** Fields above the name, such as the intent chips on /contact */
  before?: ReactNode;
  /** A hint in the empty message field */
  placeholder?: string;
  /** Of the email, for those who send one instead */
  subject?: string;
  /** A line under the message field on how much to write */
  guide?: string;
  /** What happens with the answers */
  privacy?: string;
  /** Replaces the usual "Sent" line */
  sentMessage?: ReactNode;
  /** Lies over the message field once it is sent */
  stamp?: ReactNode;
  onStatus?: (status: FormStatus) => void;
  /** Makes the field labels small mono codes, for the comms desk */
  className?: string;
  /** Fields between the email and the message */
  children?: ReactNode;
  messageLabel: string;
  /** Builds the message that is sent; by default the text as typed */
  kind?: "contact" | "data-deletion";
}

export function MessageForm({
  submitLabel,
  sendingLabel = "Sending…",
  before,
  placeholder,
  subject = submitLabel,
  guide,
  privacy,
  sentMessage,
  stamp,
  onStatus,
  className = "",
  children,
  messageLabel,
  kind = "contact",
}: MessageFormProps) {
  const [status, setOwnStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const id = useId();
  const openedAt = useRef(0);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string>(undefined);
  const token = useRef<string>(undefined);
  /** The spam check cannot run here, so the button writes an email instead */
  const [byEmail, setByEmail] = useState(false);
  const byEmailRef = useRef(false);

  const fallbackToEmail = () => {
    // Before its element goes, or Turnstile complains that it lost the widget
    if (widgetId.current) getTurnstile()?.remove(widgetId.current);
    widgetId.current = undefined;
    byEmailRef.current = true;
    setByEmail(true);
  };

  const setStatus = (next: FormStatus) => {
    setOwnStatus(next);
    onStatus?.(byEmailRef.current ? "email" : next);
  };
  useEffect(() => {
    if (byEmail) onStatus?.("email");
  }, [byEmail, onStatus]);

  useEffect(() => {
    openedAt.current = performance.now();
    if (!SITE_KEY) return;

    let left = false;
    let retried = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    // Its own error box would only confuse people, so the widget goes away
    const giveUp = () => {
      if (left) return;
      if (widgetId.current) getTurnstile()?.remove(widgetId.current);
      widgetId.current = undefined;
      token.current = undefined;
      if (retried || !getTurnstile()) return fallbackToEmail();
      retried = true; // most hiccups are gone a moment later
      retryTimer = setTimeout(render, 800);
    };
    const render = () => {
      if (left || !widget.current || widgetId.current) return;
      widgetId.current = getTurnstile()?.render(widget.current, {
        sitekey: SITE_KEY,
        theme: document.documentElement.dataset.theme ?? "auto",
        // Seen only by the few who have to tick something
        appearance: "interaction-only",
        retry: "never",
        "error-callback": () => {
          // Not from inside its own callback, which still uses the widget
          setTimeout(giveUp);
          return true;
        },
        "unsupported-callback": () => setTimeout(giveUp),
        "expired-callback": () => (token.current = undefined),
        callback: (answer: string) => (token.current = answer),
      });
      if (!widgetId.current) giveUp();
    };
    const stopLoading = loadTurnstile(render, giveUp);
    return () => {
      left = true;
      clearTimeout(retryTimer);
      stopLoading();
      if (widgetId.current) getTurnstile()?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, []);

  /** The text as it arrives, by the form or by email */
  function compose(form: HTMLFormElement) {
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "");
    const text = value("message");
    const about =
      kind === "data-deletion"
        ? `Data deletion request (${value("requestType")})`
        : data.get("intent") && `About: ${value("intent")}`;
    return { value, message: about ? `${about}\n\n${text}` : text };
  }

  function openEmail(form: HTMLFormElement) {
    const { value, message } = compose(form);
    let body = [message, value("name")].filter(Boolean).join("\n\n");
    // Some systems cut long links, so a long text travels on the clipboard
    if (encodeURIComponent(body).length > 1800) {
      void navigator.clipboard?.writeText(body).catch(() => {});
      body = "(Your message is on the clipboard: paste it here.)";
    }
    location.href = `mailto:${person.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (status === "sending") return;
    if (byEmail) return openEmail(form);
    const { value, message } = compose(form);
    setErrors({});
    setStatus("sending");

    // The check runs quietly and may still be busy
    for (
      let waited = 0;
      SITE_KEY && !byEmailRef.current && !token.current && waited < PATIENCE;
      waited += 200
    ) {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    if (byEmailRef.current) {
      setOwnStatus("idle");
      return;
    }
    if (SITE_KEY && !token.current) {
      return setStatus("verify");
    }

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          email: value("email"),
          message,
          _hp: value("_hp"),
          _t: Math.round(performance.now() - openedAt.current),
          turnstileToken: token.current,
        }),
      });
      if (response.ok) {
        // Not the reason they picked: that one still stands
        for (const name of ["name", "email", "message"]) {
          (form.elements.namedItem(name) as Field).value = "";
        }
        openedAt.current = performance.now();
        return setStatus("sent");
      }
      if (response.status === 403) {
        setOwnStatus("idle");
        return fallbackToEmail();
      }
      // "Invalid email": the field that failed gets the line
      const failed = /^Invalid (name|email|message)$/.exec(
        await response.text()
      )?.[1] as FieldName | undefined;
      if (response.status === 400 && failed) {
        setErrors({ [failed]: "The station couldn't read this one." });
        (form.elements.namedItem(failed) as Field).focus();
        return setStatus("invalid");
      }
      setStatus(response.status === 429 ? "limited" : "failed");
    } catch {
      setStatus("failed");
    } finally {
      // Tokens work once, so get a new one for the next message
      token.current = undefined;
      if (widgetId.current) getTurnstile()?.reset(widgetId.current);
    }
  }

  /** Everything the three written fields have in common */
  const field = (name: FieldName) => ({
    name,
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}` : undefined,
    onInput: ({ currentTarget }: FormEvent<Field>) => {
      const problem = problemWith(currentTarget);
      currentTarget.setCustomValidity(currentTarget.value ? problem : "");
      if (errors[name]) {
        setErrors((all) => ({
          ...all,
          [name]: currentTarget.value ? problem || undefined : undefined,
        }));
      }
      if (status !== "idle" && status !== "sending") setStatus("idle");
    },
    // An empty field one only passed through is no mistake yet
    onBlur: ({ currentTarget }: FocusEvent<Field>) => {
      if (!currentTarget.value) return;
      setErrors((all) => ({ ...all, [name]: problemWith(currentTarget) }));
    },
    // Our own words in place of the browser's bubble
    onInvalid: (event: FormEvent<Field>) => {
      event.preventDefault();
      const { currentTarget } = event;
      setErrors((all) => ({ ...all, [name]: problemWith(currentTarget) }));
      setStatus("invalid");
      const first = currentTarget.form?.querySelector<HTMLElement>(
        ":is(input, select, textarea):invalid"
      );
      if (first === currentTarget) first.focus();
    },
  });

  const error = (name: FieldName) =>
    errors[name] && (
      <p id={`${id}-${name}`} className="mt-1.5 text-[15px] text-alert-ink">
        {errors[name]}
      </p>
    );

  return (
    <form
      onSubmit={submit}
      // Without JavaScript the button opens an email with the fields in it
      action={`mailto:${person.email}`}
      method="post"
      encType="text/plain"
      data-status={status}
      className={`max-w-[640px] space-y-5 ${className}`}
    >
      <noscript>
        <p className="text-body">
          Without JavaScript the button opens your email app. Or write to{" "}
          <EmailLink />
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
        <div>
          <label className="field">
            <span>
              Name
              <Required />
            </span>
            <input {...field("name")} maxLength={100} autoComplete="name" />
          </label>
          {error("name")}
        </div>
        <div>
          <label className="field">
            <span>
              Email
              <Required />
            </span>
            <input
              {...field("email")}
              type="email"
              maxLength={254}
              autoComplete="email"
            />
          </label>
          {error("email")}
        </div>
      </div>
      {children}
      <div className="relative">
        <label className="field">
          <span>
            {messageLabel}
            <Required />
          </span>
          <textarea
            {...field("message")}
            minLength={10}
            maxLength={4900}
            rows={6}
            placeholder={placeholder}
          />
        </label>
        {error("message")}
        {guide && <p className="mt-1.5 text-[15px] text-muted">{guide}</p>}
        {status === "sent" && stamp}
      </div>
      {SITE_KEY && !byEmail && (
        // Empty unless Cloudflare needs an answer, and off paper
        <div className="empty:hidden has-[>div:only-child:empty]:hidden print:hidden">
          <div ref={widget} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          formNoValidate={byEmail}
          aria-disabled={status === "sending"}
          className="btn btn-primary"
        >
          {byEmail
            ? "Email instead"
            : status === "sending"
              ? sendingLabel
              : submitLabel}
        </button>
        <div role="status" className="min-w-0 flex-1 basis-60 text-[15px]">
          {byEmail ? (
            <p>
              Opens your email app with your message in it. Or write to{" "}
              <EmailLink />
            </p>
          ) : status === "sent" && sentMessage ? (
            sentMessage
          ) : (
            messages[status]
          )}
          {!byEmail && (status === "failed" || status === "limited") && (
            <>
              {" "}
              <button
                type="button"
                className="text-link cursor-pointer"
                onClick={({ currentTarget }) => openEmail(currentTarget.form!)}
              >
                send it by email
              </button>
              .
            </>
          )}
        </div>
      </div>
      {privacy && <p className="text-[15px] text-muted">{privacy}</p>}
    </form>
  );
}
