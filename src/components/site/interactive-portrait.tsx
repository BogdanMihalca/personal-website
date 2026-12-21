"use client";

import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { preload } from "react-dom";
import { person } from "@/site.config";

export type PortraitMode = "clay" | "photo";
type BustFrame = "center" | "left" | "right" | "up" | "angry";
type BustAnim =
  | "idle"
  | "poke-1"
  | "poke-2"
  | "poke-3"
  | "meltdown-4"
  | "meltdown-5"
  | "exhale";

const BUST_FRAMES: readonly { id: BustFrame; src: string }[] = [
  { id: "center", src: "/images/bust/center.webp" },
  { id: "left", src: "/images/bust/left.webp" },
  { id: "right", src: "/images/bust/right.webp" },
  { id: "up", src: "/images/bust/up.webp" },
  { id: "angry", src: "/images/bust/angry.webp" },
];

const DEFAULT_PHOTO = {
  src: "/images/bogdan-portrait.jpg",
  alt: "Bogdan Mihalca smiling outdoors in Barcelona",
};

const COOLDOWN_MS = 3400;
const TRACK_RADIUS_PX = 420;
const LERP_FACTOR = 0.12;

export interface InteractivePortraitProps {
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
  import("./sound/foley")
    .then(({ playIfEnabled }) => playIfEnabled("shutter"))
    .catch(() => {});
}

/** Directional frame selection with explicit hysteresis thresholds. */
function selectDirectionWithHysteresis(
  prev: Exclude<BustFrame, "angry">,
  nx: number,
  ny: number
): Exclude<BustFrame, "angry"> {
  if (prev === "left") {
    if (nx > 0.26) return "right";
    if (nx <= -0.16) return "left";
    return Math.abs(nx) <= 0.26 && ny < -0.35 ? "up" : "center";
  }
  if (prev === "right") {
    if (nx < -0.26) return "left";
    if (nx >= 0.16) return "right";
    return Math.abs(nx) <= 0.26 && ny < -0.35 ? "up" : "center";
  }
  if (prev === "up") {
    if (nx < -0.26) return "left";
    if (nx > 0.26) return "right";
    if (ny <= -0.22) return "up";
    return "center";
  }
  if (nx < -0.26) return "left";
  if (nx > 0.26) return "right";
  if (Math.abs(nx) <= 0.26 && ny < -0.35) return "up";
  return "center";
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
      <svg width="0" height="0" className=" steam-defs">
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
 * Dual-layer 2.5D matte-clay miniature bust + real Barcelona photo portrait.
 *
 * Layer A ("clay"): Cursor-tracking 2.5D clay bust with escalating comedic
 * poke reactions and P0 meltdown.
 * Layer B ("photo"): Real Barcelona portrait revealed via GPU circular iris wipe.
 */
export function InteractivePortrait({
  defaultMode = "clay",
  priority = defaultMode === "clay",
  className = "",
}: InteractivePortraitProps) {
  const rawId = useId();
  const steamGradId = `clay-steam-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const photoSrc = person.portrait?.src ?? DEFAULT_PHOTO.src;
  const photoAlt = person.portrait?.alt ?? DEFAULT_PHOTO.alt;

  const frameRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<PortraitMode>(defaultMode);
  const [trackedDir, setTrackedDir] =
    useState<Exclude<BustFrame, "angry">>("center");
  const [forcedFrame, setForcedFrame] = useState<BustFrame | null>(null);
  const [anim, setAnim] = useState<BustAnim>("idle");
  const [pill, setPill] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [interacted, setInteracted] = useState(false);
  const [warmAltAssets, setWarmAltAssets] = useState(false);

  const pokeCountRef = useRef(0);
  const revealPendingRef = useRef(false);
  const trackedDirRef = useRef<Exclude<BustFrame, "angry">>("center");
  const lockedTrackRef = useRef(false);

  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const postWipeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    if (postWipeTimerRef.current) clearTimeout(postWipeTimerRef.current);
    cooldownTimerRef.current = null;
    flashTimerRef.current = null;
    animTimerRef.current = null;
    pillTimerRef.current = null;
    revealTimerRef.current = null;
    postWipeTimerRef.current = null;
  };

  // Cleanup all timers on unmount
  useEffect(() => clearTimers, []);

  // Lazy-preload & decode alternate frames after mount once near viewport
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    let cancelled = false;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    const preloadAlternates = () => {
      if (cancelled) return;
      setWarmAltAssets(true);
      for (const { src } of BUST_FRAMES) {
        const img = new window.Image();
        img.decoding = "async";
        img.src = src;
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          idleTimer = setTimeout(preloadAlternates, 90);
        }
      },
      { rootMargin: "260px 0px" }
    );
    observer.observe(frame);

    return () => {
      cancelled = true;
      observer.disconnect();
      if (idleTimer) clearTimeout(idleTimer);
    };
  }, []);

  // Global cursor tracking + 3D clay bust tilt (active only in "clay" mode on fine pointers without reduced motion)
  useEffect(() => {
    const frame = frameRef.current;
    const tilt = tiltRef.current;
    if (!frame || !tilt) return;

    const resetTilt = () => {
      tilt.style.transform = "";
      tilt.style.filter = "";
    };

    if (mode !== "clay") {
      resetTilt();
      return;
    }

    const finePointer = matchMedia("(pointer: fine)");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    let inViewport = true;
    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const canTrack = () =>
      inViewport && finePointer.matches && !reducedMotion.matches;

    const stopRaf = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const stepLerp = () => {
      rafId = null;
      if (!canTrack()) {
        resetTilt();
        return;
      }

      currentX += (targetX - currentX) * LERP_FACTOR;
      currentY += (targetY - currentY) * LERP_FACTOR;

      const settled =
        Math.abs(targetX - currentX) < 0.0012 &&
        Math.abs(targetY - currentY) < 0.0012;

      if (settled) {
        currentX = targetX;
        currentY = targetY;
      }

      if (Math.abs(currentX) < 0.001 && Math.abs(currentY) < 0.001) {
        resetTilt();
      } else {
        tilt.style.transform = `perspective(900px) rotateY(${(currentX * 10).toFixed(2)}deg) rotateX(${(-currentY * 7).toFixed(2)}deg) translateZ(0)`;
        tilt.style.filter = `drop-shadow(${(-currentX * 6).toFixed(2)}px 14px 20px var(--bust-shadow))`;
      }

      if (!lockedTrackRef.current) {
        const nextDir = selectDirectionWithHysteresis(
          trackedDirRef.current,
          currentX,
          currentY
        );
        if (nextDir !== trackedDirRef.current) {
          trackedDirRef.current = nextDir;
          setTrackedDir(nextDir);
        }
      }

      if (!settled) {
        rafId = requestAnimationFrame(stepLerp);
      }
    };

    const wakeLerp = () => {
      if (rafId === null && canTrack()) {
        rafId = requestAnimationFrame(stepLerp);
      }
    };

    const onWindowPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !canTrack()) return;
      const rect = frame.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.46;
      targetX = Math.max(
        -1,
        Math.min(1, (event.clientX - cx) / TRACK_RADIUS_PX)
      );
      targetY = Math.max(
        -1,
        Math.min(1, (event.clientY - cy) / TRACK_RADIUS_PX)
      );
      wakeLerp();
    };

    const onMouseLeaveWindow = () => {
      targetX = 0;
      targetY = 0;
      wakeLerp();
    };

    const onMediaChange = () => {
      if (!canTrack()) {
        stopRaf();
        currentX = 0;
        currentY = 0;
        targetX = 0;
        targetY = 0;
        resetTilt();
        if (trackedDirRef.current !== "center") {
          trackedDirRef.current = "center";
          setTrackedDir("center");
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting;
          if (!inViewport) {
            stopRaf();
          } else if (
            Math.abs(targetX - currentX) > 0.002 ||
            Math.abs(targetY - currentY) > 0.002
          ) {
            wakeLerp();
          }
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(frame);

    window.addEventListener("pointermove", onWindowPointerMove, {
      passive: true,
    });
    document.documentElement.addEventListener(
      "mouseleave",
      onMouseLeaveWindow,
      { passive: true }
    );
    window.addEventListener("blur", onMouseLeaveWindow);
    finePointer.addEventListener("change", onMediaChange);
    reducedMotion.addEventListener("change", onMediaChange);

    return () => {
      stopRaf();
      observer.disconnect();
      window.removeEventListener("pointermove", onWindowPointerMove);
      document.documentElement.removeEventListener(
        "mouseleave",
        onMouseLeaveWindow
      );
      window.removeEventListener("blur", onMouseLeaveWindow);
      finePointer.removeEventListener("change", onMediaChange);
      reducedMotion.removeEventListener("change", onMediaChange);
      resetTilt();
    };
  }, [mode]);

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

  const scheduleCooldown = () => {
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    cooldownTimerRef.current = setTimeout(() => {
      pokeCountRef.current = 0;
      lockedTrackRef.current = false;
      setForcedFrame(null);
      setPill(null);
      setAnim("exhale");
      animTimerRef.current = setTimeout(() => setAnim("idle"), 360);
    }, COOLDOWN_MS);
  };

  const handleStageClick = () => {
    setInteracted(true);

    if (mode === "photo") {
      const calmLine = "Much calmer in real life.";
      setPill(calmLine);
      setAnnouncement(calmLine);
      if (pillTimerRef.current) clearTimeout(pillTimerRef.current);
      pillTimerRef.current = setTimeout(() => setPill(null), 2200);
      return;
    }

    if (revealPendingRef.current) return;

    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    if (animTimerRef.current) clearTimeout(animTimerRef.current);
    if (pillTimerRef.current) clearTimeout(pillTimerRef.current);

    const next = pokeCountRef.current + 1;
    pokeCountRef.current = next;

    if (next === 1) {
      lockedTrackRef.current = false;
      setForcedFrame(null);
      setAnim("poke-1");
      animTimerRef.current = setTimeout(() => setAnim("idle"), 260);
      const line = "Careful with the clay.";
      setPill(line);
      setAnnouncement(line);
      scheduleCooldown();
      return;
    }

    if (next === 2) {
      lockedTrackRef.current = true;
      setForcedFrame("center");
      setAnim("poke-2");
      flashTimerRef.current = setTimeout(() => {
        lockedTrackRef.current = false;
        setForcedFrame(null);
      }, 320);
      animTimerRef.current = setTimeout(() => setAnim("idle"), 320);
      const line = "Trying to ship here.";
      setPill(line);
      setAnnouncement(line);
      scheduleCooldown();
      return;
    }

    if (next === 3) {
      lockedTrackRef.current = true;
      setForcedFrame("angry");
      setAnim("poke-3");
      flashTimerRef.current = setTimeout(() => {
        lockedTrackRef.current = false;
        setForcedFrame(null);
      }, 600);
      animTimerRef.current = setTimeout(() => setAnim("idle"), 600);
      const line = "One more click and it's a P0.";
      setPill(line);
      setAnnouncement(line);
      scheduleCooldown();
      return;
    }

    if (next === 4) {
      lockedTrackRef.current = true;
      setForcedFrame("angry");
      setAnim("meltdown-4");
      const line = "Okay, that's a P0 incident.";
      setPill(line);
      setAnnouncement(line);
      scheduleCooldown();
      return;
    }

    if (next === 5) {
      lockedTrackRef.current = true;
      setForcedFrame("angry");
      setAnim("meltdown-5");
      const line = "Paging on-call...";
      setPill(line);
      setAnnouncement(line);
      scheduleCooldown();
      return;
    }

    // Poke 6: Comedic real-photo iris wipe payoff
    if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
    revealPendingRef.current = true;
    lockedTrackRef.current = true;
    setForcedFrame("angry");
    setAnim("meltdown-5");

    revealTimerRef.current = setTimeout(() => {
      revealPendingRef.current = false;
      pokeCountRef.current = 0;
      setMode("photo");
      triggerShutterSound();

      const payoff = "Fine. Meet the real me.";
      setPill(payoff);
      setAnnouncement(`${payoff} Switched to real photo.`);

      // Reset clay state quietly once covered by the iris wipe
      postWipeTimerRef.current = setTimeout(() => {
        lockedTrackRef.current = false;
        setForcedFrame(null);
        setAnim("idle");
      }, 540);

      pillTimerRef.current = setTimeout(() => {
        setPill(null);
      }, 2600);
    }, 250);
  };

  const handleToggleClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    clearTimers();
    revealPendingRef.current = false;
    pokeCountRef.current = 0;
    lockedTrackRef.current = false;
    setInteracted(true);
    setForcedFrame(null);
    setAnim("idle");
    setPill(null);

    const nextMode: PortraitMode = mode === "clay" ? "photo" : "clay";
    setMode(nextMode);
    setAnnouncement(
      nextMode === "photo"
        ? "Revealed real photo of Bogdan Mihalca."
        : "Switched to interactive clay bust."
    );
    triggerShutterSound();
  };

  const activeBustFrame: BustFrame = forcedFrame ?? trackedDir;
  const isMeltdown = anim === "meltdown-4" || anim === "meltdown-5";
  const isHeated = isMeltdown || anim === "poke-3";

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
          <div className="clay-heat" aria-hidden="true" />

          <div ref={tiltRef} className="clay-tilt">
            <div className="clay-motion" data-anim={anim}>
              {BUST_FRAMES.map(({ id, src }) => {
                const isCenter = id === "center";
                const isLcpCenter = isCenter && clayIsInitialLcp;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={id}
                    src={src}
                    alt={
                      isCenter
                        ? "Clay miniature bust of Bogdan Mihalca"
                        : ""
                    }
                    aria-hidden={isCenter ? undefined : true}
                    width={768}
                    height={768}
                    loading={
                      isLcpCenter || warmAltAssets ? "eager" : "lazy"
                    }
                    fetchPriority={
                      isLcpCenter
                        ? "high"
                        : defaultMode === "clay" && !isCenter
                          ? "low"
                          : undefined
                    }
                    decoding={isLcpCenter ? "sync" : "async"}
                    draggable={false}
                    data-active={activeBustFrame === id || undefined}
                    className="clay-frame"
                  />
                );
              })}

              {isMeltdown && <ClaySteamPuffs gradId={steamGradId} />}
            </div>
          </div>
        </div>

        {/* Layer B: Real Barcelona Portrait with GPU Circular Iris Wipe */}
        <div
          className="photo-layer"
          aria-hidden={mode === "clay" || undefined}
        >
          <Image
            src={photoSrc}
            alt={photoAlt}
            fill
            sizes="(min-width: 1024px) 300px, 240px"
            preload={photoIsInitialLcp}
            loading={
              photoIsInitialLcp
                ? undefined
                : defaultMode === "photo" || warmAltAssets
                  ? "eager"
                  : "lazy"
            }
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
            <span className="hint-desktop">POKE ME · OR SWITCH TO IRL</span>
            <span className="hint-touch">TAP TO POKE</span>
          </div>
        )}

        {/* 2. Sibling Explicit Mode Toggle Pill Button (bottom-right) */}
        <button
          type="button"
          className="portrait-toggle"
          aria-label={
            mode === "clay"
              ? "Reveal real photo"
              : "Switch to interactive clay bust"
          }
          title={
            mode === "clay"
              ? "Reveal real photo"
              : "Switch to interactive clay bust"
          }
          onClick={handleToggleClick}
        >
          {mode === "clay" ? <ApertureIcon /> : <ClaySparkIcon />}
          <span>{mode === "clay" ? "IRL" : "CLAY"}</span>
        </button>
      </div>

      {/* Screen-reader live region for poke reactions and mode transitions */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
