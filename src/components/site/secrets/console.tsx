"use client";

import { useRouter } from "next/navigation";
import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { getMoonIllumination } from "suncalc";
import { isOpen, journey } from "@/content/journey";
import { work } from "@/content/work";
import { formatClock } from "@/lib/time";
import { setSkyHour } from "../sky/hour";
import { currentBook } from "../use-pass";
import { home, person, station } from "@/site.config";
import { toggleTheme } from "../theme-toggle";
import { enterWorld, worldHref } from "@/worlds/core/address";
import { track } from "@/lib/track";

interface Line {
  text: string;
  /** "in" is what the visitor typed, "dim" a quiet note */
  kind?: "in" | "dim" | "warn";
  href?: string;
}

interface NoteTitle {
  slug: string;
  title: string;
}

const pages: Record<string, string> = {
  home: "/",
  work: "/work",
  notes: "/blog",
  about: "/about",
  contact: "/contact",
};

const help: [string, string][] = [
  ["work", "products and client work"],
  ["iss", "the next ISS passes over the station"],
  ["time", "local time at the station"],
  ["weather", "the sky over the station right now"],
  ["moon", "tonight's moon"],
  ["notes", "the five newest notes, then: open 1"],
  ["cv", "the CV as a PDF"],
  ["coffee", "worth a try"],
  ["go <page>", Object.keys(pages).join(" · ")],
  ["world", "the city in 3D"],
  ["whoami", "who runs this station"],
  ["theme", "switch light and dark"],
  ["sky <hour>", "the footer at 7, 13, 17 or 23 o'clock"],
  ["xray", "this page as a blueprint"],
  ["legacy", "the old site, for ten seconds"],
  ["clear · exit", ""],
];

const time = (at: Date | number, withDay = false) =>
  formatClock(home.timeZone, at, { zone: !withDay, weekday: withDay });

function moonPhaseName(phase: number): string {
  if (phase < 0.0625 || phase >= 0.9375) return "New moon";
  if (phase < 0.1875) return "Waxing crescent";
  if (phase < 0.3125) return "First quarter";
  if (phase < 0.4375) return "Waxing gibbous";
  if (phase < 0.5625) return "Full moon";
  if (phase < 0.6875) return "Waning gibbous";
  if (phase < 0.8125) return "Last quarter";
  return "Waning crescent";
}

/** The passes the page already knows, so nothing is fetched */
const passes = () =>
  (currentBook().passes ?? []).filter(({ end }) => end > Date.now());

const welcome: Line[] = [
  { text: `${station} station console · ${home.city}` },
  { text: "Type help for commands. Esc closes.", kind: "dim" },
];

/** A small console for the station, behind ~ and the dot in the footer. */
export function Console({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const handedOff = useRef(false);
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(welcome);
  const [typed, setTyped] = useState<string[]>([]);
  const [back, setBack] = useState(-1);
  const [value, setValue] = useState("");
  const notes = useRef<NoteTitle[]>([]);

  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    input.current?.focus();
    return () => {
      element?.close();
      if (!handedOff.current && opener?.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, []);

  useLayoutEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [lines]);

  const say = (...more: Line[]) => setLines((now) => [...now, ...more]);

  const leave = (path: string) => {
    handedOff.current = true;
    onClose();
    router.push(path);
  };

  async function run(command: string) {
    const [name, ...rest] = command.trim().toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    switch (name) {
      case "":
        return;
      case "help":
        return say(
          ...help.map(([word, what]) => ({
            text: what ? `${word.padEnd(13)} ${what}` : word,
          }))
        );
      case "whoami":
        return say(
          {
            text: `${person.name}, ${person.role.toLowerCase()} in ${home.city}`,
          },
          { text: person.email, href: `mailto:${person.email}` }
        );
      case "time":
        return say({ text: `${time(Date.now())} at ${station}` });
      case "iss": {
        const next = passes().slice(0, 3);
        if (!next.length)
          return say({
            text: "No visible pass in the next days.",
            kind: "dim",
          });
        return say(
          ...next.map(({ start, direction, peak }) => ({
            text: `${time(start, true)}  look ${direction}, up to ${peak}°`,
          }))
        );
      }
      case "weather": {
        say({ text: "Asking the weather service…", kind: "dim" });
        try {
          const response = await fetch("/api/sky");
          if (!response.ok) throw new Error();
          const data = await response.json();
          if (!data) throw new Error();
          return say({
            text: `${data.temp}°C, ${data.text}, wind ${data.wind} km/h`,
          });
        } catch {
          return say({
            text: "The weather service did not answer.",
            kind: "warn",
          });
        }
      }
      case "moon": {
        const { phase, fraction } = getMoonIllumination(new Date());
        return say({
          text: `${moonPhaseName(phase)}, ${Math.round(fraction * 100)}% lit tonight.`,
        });
      }
      case "notes": {
        try {
          if (!notes.current.length) {
            const response = await fetch("/blog/notes.json");
            notes.current = (await response.json()).slice(0, 5);
          }
          return say(
            ...notes.current.map(({ title }, i) => ({
              text: `${i + 1}  ${title}`,
            })),
            { text: "open <number> reads one", kind: "dim" }
          );
        } catch {
          return say({
            text: "Notes are out of reach right now.",
            kind: "warn",
          });
        }
      }
      case "work":
        return say(
          ...work.map(({ name, slug, kind }) => ({
            text: `${name}${kind === "product" ? " · live" : ""}`,
            href: `/work/${slug}`,
          }))
        );
      case "cv":
        say({ text: "Opening the CV.", kind: "dim" });
        track("cv_download", { place: "terminal" });
        window.open("/cv.pdf", "_blank", "noopener");
        return;
      case "about":
      case "contact":
      case "home":
        return leave(pages[name]);
      case "open": {
        const note = notes.current[Number(arg) - 1];
        if (!note)
          return say({
            text: "Run notes first, then open 1 to 5.",
            kind: "dim",
          });
        return leave(`/blog/${note.slug}`);
      }
      case "go":
      case "cd": {
        const path = pages[arg.replace(/^\//, "") || "home"];
        if (!path)
          return say({
            text: `Pages: ${Object.keys(pages).join(", ")}`,
            kind: "dim",
          });
        return leave(path);
      }
      case "world": {
        const city = journey
          .filter(isOpen)
          .find(({ id }) => id === (arg || home.scene.pack));
        if (!city)
          return say({ text: "No such city on the route.", kind: "dim" });
        handedOff.current = true;
        onClose();
        if (location.pathname === "/") return enterWorld(city.id);
        return router.push(worldHref(city.id));
      }
      case "theme":
        toggleTheme();
        return say({ text: "Theme switched.", kind: "dim" });
      case "sky": {
        const hour = arg ? Number(arg.replace(":", ".")) : undefined;
        if (hour !== undefined && !(hour >= 0 && hour < 24))
          return say({ text: "An hour from 0 to 23.", kind: "dim" });
        setSkyHour(hour ?? null);
        return say({
          text: `${document.documentElement.dataset.sky} over ${station}. Look at the foot of the page.`,
        });
      }
      case "xray":
        handedOff.current = true;
        onClose();
        return (await import("./xray")).toggleXray();
      case "legacy":
        handedOff.current = true;
        onClose();
        return (await import("./legacy")).goLegacy();
      case "sudo":
        return arg === "hire"
          ? say(
              { text: "Request logged. Send it:", kind: "dim" },
              {
                text: person.email,
                href: `mailto:${person.email}?subject=sudo%20hire`,
              }
            )
          : say({ text: "Permission denied. Try sudo hire.", kind: "warn" });
      case "coffee":
        return say({
          text: "Brewing… this is a static site. The real one is on /about.",
          kind: "dim",
        });
      case "clear":
        return setLines([]);
      case "exit":
      case "quit":
        return onClose();
      default:
        return say({
          text: `${name}: no such command. Try help.`,
          kind: "warn",
        });
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    say({ text: value, kind: "in" });
    if (value.trim()) setTyped((now) => [value, ...now].slice(0, 30));
    setBack(-1);
    setValue("");
    void run(value);
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    const step =
      event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = Math.max(-1, Math.min(typed.length - 1, back + step));
    setBack(next);
    setValue(next < 0 ? "" : typed[next]);
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Station console"
      data-lenis-prevent
      className="console dusk"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <div className="console-bar">
        <span className="inline-flex items-center gap-2">
          <i className="dot" /> {station} · uplink
        </span>
        <button type="button" onClick={onClose} className="console-close">
          Close <kbd>Esc</kbd>
        </button>
      </div>
      <div ref={log} className="console-log" aria-live="polite">
        {lines.map(({ text, kind, href }, i) =>
          href ? (
            <a
              key={i}
              href={href}
              className="block text-accent underline-offset-4 hover:underline"
            >
              {text}
            </a>
          ) : (
            <p key={i} data-kind={kind}>
              {kind === "in" && <span aria-hidden>› </span>}
              {text}
            </p>
          )
        )}
      </div>
      <form onSubmit={submit} className="console-input">
        <span aria-hidden>›</span>
        <input
          ref={input}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={recall}
          aria-label="Command"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </form>
    </dialog>
  );
}
