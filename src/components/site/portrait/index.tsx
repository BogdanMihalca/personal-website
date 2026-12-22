"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { preload } from "react-dom";
import { person } from "@/site.config";
import { track } from "@/lib/track";
import type { Bust } from "./bust";

type PortraitMode = "clay" | "photo";
type BustAnim =
  | "idle"
  | "poke-1"
  | "poke-2"
  | "poke-3"
  | "meltdown-4"
  | "meltdown-5"
  | "exhale";

const DEFAULT_PHOTO = {
  src: "/images/bogdan-portrait.jpg",
  alt: "Bogdan Mihalca smiling outdoors",
};

const COOLDOWN_MS = 3400;
/** The pointer this far away turns the head all the way */
const TRACK_RADIUS_PX = 420;

/** What each poke does, up to the one that brings out the photo */
const POKES: { line: string; anim: BustAnim; ms?: number; angry?: boolean }[] =
  [
    { line: "Careful with the clay.", anim: "poke-1", ms: 260 },
    { line: "Trying to ship here.", anim: "poke-2", ms: 320 },
    {
      line: "One more click and it's a P0.",
      anim: "poke-3",
      ms: 600,
      angry: true,
    },
    { line: "Okay, that's a P0 incident.", anim: "meltdown-4", angry: true },
    { line: "Paging on-call...", anim: "meltdown-5", angry: true },
  ];

interface InteractivePortraitProps {
  /** Initial layer: "clay" on /about, "photo" on homepage */
  defaultMode?: PortraitMode;
  /** Whether this portrait sits above the fold as an LCP candidate */
  priority?: boolean;
  className?: string;
}

function triggerShutterSound() {
  try {
    if (localStorage.getItem("sound") !== "on") return;
  } catch {
    return;
  }
  import("../sound/foley")
    .then(({ playIfEnabled }) => playIfEnabled("shutter"))
    .catch(() => {});
}

function ApertureIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.25" />
      <circle cx="8" cy="8" r="2.3" />
      <path d="M9.6 2.2 12 6.4M13.8 6.4 9.6 8.8M12 12.6 9.6 8.4M6.4 13.8 4 9.6M2.2 9.6l4.2-2.4M4 3.4l2.4 4.2" />
    </svg>
  );
}

function ClaySparkIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="12"
      height="12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 1.8 9.5 6.5 14.2 8 9.5 9.5 8 14.2 6.5 9.5 1.8 8 6.5 6.5Z" />
    </svg>
  );
}

function ClaySteamPuffs({ gradId }: { gradId: string }) {
  return (
    <div className="clay-steam" aria-hidden="true">
      <svg width="0" height="0" className="steam-defs">
        <defs>
          <radialGradient id={gradId} cx="36%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="62%" stopColor="#ede7dc" />
            <stop offset="100%" stopColor="#cfc6b8" />
          </radialGradient>
        </defs>
      </svg>
      {[0, 1, 2, 3].map((i) => (
        <svg
          key={i}
          viewBox="0 0 36 28"
          className={`steam-puff steam-puff-${i}`}
        >
          <path
            fill={`url(#${gradId})`}
            d="M11 23c-4.4 0-8-3.2-8-7.2 0-3.3 2.4-6.1 5.7-6.9C9.8 5.4 13.1 3 17 3c4.2 0 7.7 2.8 8.6 6.6 3.9.5 7 3.6 7 7.4 0 4.1-3.5 6-7.8 6H11Z"
          />
        </svg>
      ))}
    </div>
  );
}

/**
 * A clay bust that stands on the page and watches the pointer, and the real
 * photo in its frame. Poking the bust makes it angrier and angrier, until it
 * opens the photo itself. Both take the same room, so nothing around it moves.
 */
export function InteractivePortrait({
  defaultMode = "clay",
  priority = defaultMode === "clay",
  className = "",
}: InteractivePortraitProps) {
  const steamGradId = `clay-steam-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const photoSrc = person.portrait?.src ?? DEFAULT_PHOTO.src;
  const photoAlt = person.portrait?.alt ?? DEFAULT_PHOTO.alt;

  const frameRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const bustRef = useRef<Bust>(null);

  const [mode, setMode] = useState<PortraitMode>(defaultMode);
  const [angry, setAngry] = useState(false);
  const [anim, setAnim] = useState<BustAnim>("idle");
  const [pill, setPill] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [interacted, setInteracted] = useState(false);
  /** Close enough to the screen to load the rest */
  const [near, setNear] = useState(false);
  /** The head turns; until then, and without WebGL, a picture stands in */
  const [turns, setTurns] = useState(false);

  const pokes = useRef(0);
  const revealing = useRef(false);

  // One timer for each thing that ends by itself
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const later = (name: string, ms: number, run: () => void) => {
    clearTimeout(timers.current[name]);
    timers.current[name] = setTimeout(run, ms);
  };
  const clearTimers = () =>
    Object.values(timers.current).forEach((timer) => clearTimeout(timer));
  useEffect(() => {
    const running = timers.current;
    return () => Object.values(running).forEach((timer) => clearTimeout(timer));
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNear(true);
      },
      { rootMargin: "260px 0px" }
    );
    if (frameRef.current) observer.observe(frameRef.current);
    return () => observer.disconnect();
  }, []);

  // The bust and what it looks at. It only runs while it can be seen.
  useEffect(() => {
    const frame = frameRef.current;
    const tilt = tiltRef.current;
    const host = hostRef.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (!frame || !tilt || !host || !near || mode !== "clay") return;
    if (calm.matches) return;

    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    let bust: Bust | undefined;
    let rest: ReturnType<typeof setTimeout>;
    let visible = true;

    const look = (x: number, y: number) => {
      if (visible) bust?.look(x, y);
    };
    /** Left alone it looks at the reader again, or takes a glance around */
    const relax = (after: number) => {
      clearTimeout(rest);
      rest = setTimeout(() => {
        const glance = Math.random() < 0.45;
        look(
          glance ? (Math.random() - 0.5) * 1.1 : 0,
          glance ? (Math.random() - 0.4) * 0.8 : 0
        );
        relax(glance ? 1400 : 3000 + Math.random() * 3000);
      }, after);
    };
    const follow = (event: PointerEvent) => {
      const { left, top, width, height } = frame.getBoundingClientRect();
      if (!width || calm.matches) return;
      const reach = (distance: number) =>
        Math.max(-1, Math.min(1, distance / TRACK_RADIUS_PX));
      look(
        reach(event.clientX - left - width / 2),
        reach(event.clientY - top - height * 0.42)
      );
      relax(event.pointerType === "mouse" ? 5000 : 2200);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });

    import("./bust")
      .then(({ createBust }) =>
        createBust(
          host,
          (x, y) => {
            tilt.style.transform = `perspective(900px) rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`;
          },
          () => setTurns(false)
        )
      )
      .then((made) => {
        if (events.signal.aborted) return made.dispose();
        bust = bustRef.current = made;
        setTurns(true);
        observer.observe(frame);
        relax(2500);
        window.addEventListener("pointermove", follow, options);
        // On a touch screen it looks at where one taps
        window.addEventListener("pointerdown", follow, options);
        document.documentElement.addEventListener(
          "mouseleave",
          () => relax(300),
          options
        );
      })
      .catch(() => {}); // the picture stays

    return () => {
      events.abort();
      observer.disconnect();
      clearTimeout(rest);
      bust?.dispose();
      bustRef.current = null;
      tilt.style.transform = "";
      setTurns(false);
    };
  }, [near, mode]);

  useEffect(() => bustRef.current?.rage(angry), [angry]);

  // Gentle ±3deg max hover tilt on real photo mode (fine pointers, no reduced motion)
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || mode !== "photo") return;

    const fineHover = matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    const clearPhotoTilt = () => {
      delete frame.dataset.photoTilt;
      frame.style.setProperty("--photo-rx", "0deg");
      frame.style.setProperty("--photo-ry", "0deg");
    };

    const onPointerMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        !fineHover.matches ||
        reducedMotion.matches
      ) {
        return;
      }
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      const rx = Math.max(-2.6, Math.min(2.6, -ny * 2.4));
      const ry = Math.max(-2.6, Math.min(2.6, nx * 2.4));
      frame.dataset.photoTilt = "active";
      frame.style.setProperty("--photo-rx", `${rx.toFixed(2)}deg`);
      frame.style.setProperty("--photo-ry", `${ry.toFixed(2)}deg`);
    };

    frame.addEventListener("pointermove", onPointerMove, { passive: true });
    frame.addEventListener("pointerleave", clearPhotoTilt, { passive: true });

    return () => {
      frame.removeEventListener("pointermove", onPointerMove);
      frame.removeEventListener("pointerleave", clearPhotoTilt);
      clearPhotoTilt();
    };
  }, [mode]);

  const say = (line: string, more = "") => {
    setPill(line);
    setAnnouncement(line + more);
  };

  const handleStageClick = () => {
    setInteracted(true);

    if (mode === "photo") {
      say("Much calmer in real life.");
      later("pill", 2200, () => setPill(null));
      return;
    }
    if (revealing.current) return;

    const poke = POKES[pokes.current];
    pokes.current += 1;
    if (poke) {
      setAnim(poke.anim);
      setAngry(!!poke.angry);
      say(poke.line);
      if (poke.ms)
        later("anim", poke.ms, () => {
          setAnim("idle");
          setAngry(false);
        });
      else clearTimeout(timers.current.anim);
      later("cooldown", COOLDOWN_MS, () => {
        pokes.current = 0;
        setAngry(false);
        setPill(null);
        setAnim("exhale");
        later("anim", 360, () => setAnim("idle"));
      });
      return;
    }

    // One poke too many: it opens the real photo
    clearTimeout(timers.current.cooldown);
    revealing.current = true;
    later("reveal", 250, () => {
      revealing.current = false;
      pokes.current = 0;
      setMode("photo");
      track("portrait_reveal", { how: "poked" });
      triggerShutterSound();
      say("Fine. Meet the real me.", " Switched to real photo.");
      later("anim", 540, () => {
        setAngry(false);
        setAnim("idle");
      });
      later("pill", 2600, () => setPill(null));
    });
  };

  const handleToggleClick = () => {
    clearTimers();
    revealing.current = false;
    pokes.current = 0;
    setInteracted(true);
    setAngry(false);
    setAnim("idle");
    setPill(null);

    const next: PortraitMode = mode === "clay" ? "photo" : "clay";
    setMode(next);
    if (next === "photo") track("portrait_reveal", { how: "button" });
    setAnnouncement(
      next === "photo"
        ? "Revealed real photo of Bogdan Mihalca."
        : "Switched to interactive clay bust."
    );
    triggerShutterSound();
  };

  const isMeltdown = anim === "meltdown-4" || anim === "meltdown-5";
  const isHeated = isMeltdown || anim === "poke-3";
  const toggleLabel =
    // Starts with the word on the button, so voice control finds it
    mode === "clay"
      ? `Real photo: see what ${person.firstName} looks like`
      : "3D clay: back to the interactive bust";

  const clayIsInitialLcp = priority && defaultMode === "clay";
  const photoIsInitialLcp = priority && defaultMode === "photo";

  if (clayIsInitialLcp) {
    preload("/images/bust/center.webp", {
      as: "image",
      fetchPriority: "high",
    });
  }

  return (
    <div
      ref={frameRef}
      data-mode={mode}
      data-meltdown={isMeltdown || undefined}
      className={`portrait-frame ${className}`.trim()}
    >
      <div className="portrait-stage">
        {/* Layer A: 2.5D Matte-Clay Miniature Stage */}
        <div
          className="clay-stage"
          data-heated={isHeated || undefined}
          aria-hidden={mode === "photo" || undefined}
        >
          <div className="clay-halo" aria-hidden="true" />
          <div className="clay-floor" aria-hidden="true" />
          <div className="clay-heat" aria-hidden="true" />

          <div ref={tiltRef} className="clay-tilt">
            <div className="clay-motion" data-anim={anim}>
              {(["center", "angry"] as const).map((id) => {
                const first = id === "center" && clayIsInitialLcp;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={id}
                    src={`/images/bust/${id}.webp`}
                    alt={
                      id === "center"
                        ? "Clay miniature bust of Bogdan Mihalca"
                        : ""
                    }
                    width={768}
                    height={768}
                    loading={first ? "eager" : "lazy"}
                    fetchPriority={first ? "high" : "low"}
                    decoding={first ? "sync" : "async"}
                    draggable={false}
                    data-active={
                      (!turns && (id === "angry") === angry) || undefined
                    }
                    className="clay-frame"
                  />
                );
              })}
              <div ref={hostRef} aria-hidden="true" hidden={!turns} />

              {isMeltdown && <ClaySteamPuffs gradId={steamGradId} />}
            </div>
          </div>
        </div>

        {/* Layer B: Real portrait with GPU Circular Iris Wipe */}
        <div className="photo-layer" aria-hidden={mode === "clay" || undefined}>
          <span className="photo-view">
            <Image
              src={photoSrc}
              alt={photoAlt}
              fill
              sizes="(min-width: 1024px) 300px, 240px"
              preload={photoIsInitialLcp}
              loading={photoIsInitialLcp ? undefined : near ? "eager" : "lazy"}
              fetchPriority={
                photoIsInitialLcp
                  ? "high"
                  : defaultMode === "clay"
                    ? "low"
                    : undefined
              }
              draggable={false}
              className="portrait-real-img object-cover object-top"
            />
            </span>
        </div>

        {/* 1. Primary Interactive Surface Trigger (sibling to toggle button) */}
        <button
          type="button"
          className="portrait-hit"
          aria-label={
            mode === "clay"
              ? "Interactive clay miniature of Bogdan Mihalca — activate to poke"
              : photoAlt
          }
          onClick={handleStageClick}
        />

        {/* Reaction Pill (top/upper-bottom floating caption) */}
        <div
          className="portrait-pill"
          data-open={Boolean(pill) || undefined}
          aria-hidden="true"
        >
          {pill}
        </div>

        {/* Quiet First-Visit Micro-Hint (clay mode only, permanently dismissed on first interaction) */}
        {mode === "clay" && (
          <div
            className="portrait-hint"
            data-dismissed={interacted || undefined}
            aria-hidden="true"
          >
            <span className="hint-desktop">Poke me</span>
            <span className="hint-touch">Tap to poke</span>
          </div>
        )}

        {/* 2. Sibling Explicit Mode Toggle Pill Button (bottom-right) */}
        <button
          type="button"
          className="portrait-toggle"
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={handleToggleClick}
        >
          {mode === "clay" ? <ApertureIcon /> : <ClaySparkIcon />}
          <span>{mode === "clay" ? "Real photo" : "3D clay"}</span>
        </button>
      </div>

      {/* Screen-reader live region for poke reactions and mode transitions */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
