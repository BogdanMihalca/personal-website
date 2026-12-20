"use client";

import { getPosition } from "suncalc";
import { useEffect, useRef, useState } from "react";
import { watchIss } from "@/lib/iss-live";
import { loadPack } from "@/scenes";
import { labelled } from "@/scenes/types";
import { home } from "@/site.config";
import { lightFor, still, type Daytime, type Light } from "./light";
import { createStage, POSTER_TIME, type Anchor, type Stage } from "./stage";
import { useScreen } from "./use-screen";

const FIRST_LAUNCH = 3; // seconds after the scene appears
const NEXT_LAUNCH = 40;
const MINUTE = 60_000;

type Choice = "live" | Exclude<Daytime, "dawn">;
const choices: Choice[] = ["live", "day", "golden", "night"];

/** The light for a choice. Live follows the real sun over the home city. */
function lightOf(choice: Choice): Light {
  if (choice !== "live") return still(choice);
  const altitude = (date: Date) =>
    getPosition(date, home.lat, home.lon).altitude;
  const now = new Date();
  const soon = new Date(+now + 10 * MINUTE);
  return lightFor(altitude(now), altitude(soon) > altitude(now));
}

/** Resolves once the browser has drawn what changed */
const nextPaint = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => setTimeout(resolve))
  );

const pill =
  "label absolute top-0 left-0 rounded-sm border border-line bg-surface px-1.5 py-[3px] text-[9px] leading-none whitespace-nowrap text-accent transition-opacity duration-150 md:text-[10px]";

/** The moving scene on top of the poster. This file loads after first paint. */
export function LiveScene({ pack }: { pack: string | null }) {
  const screen = useScreen();
  if (!screen || screen.reducedMotion) return null;
  // A new theme, pack or screen size gets a new canvas
  return (
    <Scene
      key={`${pack ?? "generic"}:${screen.dark}:${screen.phone}`}
      pack={pack}
      {...screen}
    />
  );
}

interface SceneProps {
  pack: string | null;
  dark: boolean;
  phone: boolean;
  reducedMotion: boolean;
}

function Scene({ pack, dark, phone, reducedMotion }: SceneProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stationLabel = useRef<HTMLSpanElement>(null);
  const padLabel = useRef<HTMLButtonElement>(null);
  const landmarkLabel = useRef<HTMLDivElement>(null);
  const landmarkButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const selectLandmark = useRef<(name: string | null) => void>(() => {});
  const launch = useRef(() => {});
  const relight = useRef<(choice: Choice) => void>(() => {});
  const [choice, setChoice] = useState<Choice>("live");
  const [launches, setLaunches] = useState(0);
  const [live, setLive] = useState(false);
  const [spots, setSpots] = useState<{ name: string; quip?: string }[]>([]);
  const [activeLandmark, setActiveLandmark] = useState<string | null>(null);

  useEffect(() => {
    const frame = root.current!;
    const surface = canvas.current!;
    const stop = new AbortController();
    const { signal } = stop;
    let stage: Stage | undefined;
    let ticking = 0;
    let trackTimer: ReturnType<typeof setInterval> | undefined;
    let lightTimer: ReturnType<typeof setInterval> | undefined;

    async function start() {
      const city = await loadPack(pack);
      // Building the city takes a moment, so a theme switch shows first
      await nextPaint();
      if (signal.aborted) return;
      setSpots(labelled(city).map(({ name, quip }) => ({ name, quip })));
      stage = await createStage(surface, { pack: city, dark, phone, signal });
      const scene = stage;

      const fit = () =>
        scene.resize(
          frame.clientWidth,
          frame.clientHeight,
          Math.min(devicePixelRatio, phone ? 1.5 : 1.75)
        );
      fit();
      let light: Choice = "live";
      scene.setLight(lightOf(light), true);
      await scene.prepare();
      if (signal.aborted) return;

      // ---- time: stops with the loop, so nothing jumps when it resumes
      let time = POSTER_TIME;
      let nextLaunch = time + FIRST_LAUNCH;
      let lastFrame = 0;
      let visible = false;
      let passed = 1; // how far one scrolls until the hero is gone
      let shown: string | null = null;
      let linked = false;
      let anchors = scene.anchors();
      const passCard = document.querySelector("[data-pass-card]");

      /** Without the seconds since the last frame, nothing eases */
      function draw(seconds?: number) {
        scene.render(time, {
          seconds,
          flying: reducedMotion ? POSTER_TIME : time,
        });
        anchors = scene.anchors();
        // Above the station, or below it when it flies close to the top
        const above = phone ? -50 : -66;
        const fits = anchors.station.y + above > 4;
        place(
          stationLabel.current,
          anchors.station,
          fits ? above : -above - 14
        );
        place(padLabel.current, anchors.pad, 14);
        anchors.landmarks.forEach((item, index) => {
          const button = landmarkButtons.current[index];
          if (button) {
            button.style.transform = `translate(calc(${item.hover.x.toFixed(1)}px - 50%), calc(${item.hover.y.toFixed(1)}px - 50%))`;
          }
        });
        const landmark = anchors.landmarks.find(({ name }) => name === shown);
        if (landmark) placeInside(landmarkLabel.current, landmark.label, frame);
        else if (landmarkLabel.current) hide(landmarkLabel.current);
      }

      function tick(now: number) {
        ticking = requestAnimationFrame(tick);
        // 30 frames a second are enough on a phone
        if (phone && now - lastFrame < 32) return;
        const seconds = Math.min(0.1, (now - lastFrame) / 1000);
        time += seconds;
        lastFrame = now;
        if (!reducedMotion) {
          scene.pullBack(scrollY / passed);
          if (time > nextLaunch) fire();
        }
        draw(reducedMotion ? undefined : seconds);
        if (reducedMotion && !scene.isFlying()) pause();
      }
      function pause() {
        cancelAnimationFrame(ticking);
        ticking = 0;
      }
      /** Runs only on screen; without motion, only while a rocket flies. */
      function resume() {
        const wanted =
          visible && !document.hidden && (!reducedMotion || scene.isFlying());
        if (!wanted) return pause();
        if (ticking) return;
        lastFrame = performance.now();
        ticking = requestAnimationFrame(tick);
      }
      /** For changes that happen while the loop stands still. */
      const redraw = () => {
        if (!ticking) draw();
      };

      function fire() {
        nextLaunch = time + NEXT_LAUNCH;
        if (scene.launch(time)) setLaunches((count) => count + 1);
      }
      launch.current = () => {
        fire();
        resume();
      };
      relight.current = (next) => {
        light = next;
        scene.setLight(lightOf(light), reducedMotion);
        redraw();
      };
      lightTimer = setInterval(() => {
        if (light === "live") relight.current(light);
      }, 5 * MINUTE);

      // ---- the real station
      watchIss()
        .then((locate) => {
          if (signal.aborted) return;
          const update = () => {
            if (!stationLabel.current) return;
            const at = locate(new Date());
            if (!at) {
              stationLabel.current.textContent = "ISS";
              return;
            }
            scene.trackStation(at.lap);
            stationLabel.current.textContent = phone
              ? "ISS · live"
              : `ISS · ${Math.round(at.altitudeKm)} km · live`;
            redraw();
          };
          update();
          trackTimer = setInterval(() => {
            if (visible && !document.hidden) update();
          }, 1000);
        })
        .catch(() => {}); // no data: the station rests where the poster has it

      // ---- pointer: drag to look around, hover or tap a landmark
      let drag: {
        x: number;
        y: number;
        yaw: number;
        pitch: number;
        active: boolean;
      } | null = null;
      const nearest = (event: PointerEvent, reach: number) => {
        const box = surface.getBoundingClientRect();
        const distance = ({ x, y }: Anchor) =>
          Math.hypot(
            x - (event.clientX - box.left),
            y - (event.clientY - box.top)
          );
        const none = { pad: false, station: false, craft: -1, name: null };
        if (distance(anchors.pad) < 30) return { ...none, pad: true };
        if (distance(anchors.station) < 44) return { ...none, station: true };
        const craft = anchors.aircraft.findIndex((at) => distance(at) < 30);
        if (craft >= 0) return { ...none, craft };
        const [best] = anchors.landmarks
          .map(({ name, hover }) => ({ name, away: distance(hover) }))
          .filter(({ away }) => away < reach)
          .sort((a, b) => a.away - b.away);
        return { ...none, name: best?.name ?? null };
      };
      const show = (name: string | null) => {
        if (name === shown) return;
        shown = name;
        setActiveLandmark(name);
        scene.choose(name);
        const landmark = anchors.landmarks.find((item) => item.name === name);
        if (landmark) {
          const [title, quip] = landmarkLabel.current!.children;
          title.textContent = landmark.name;
          quip.textContent = landmark.quip ?? "";
        }
        redraw();
      };
      selectLandmark.current = show;
      /** The beam from the station to the city, and the card about the next pass */
      const link = (on: boolean) => {
        if (on === linked) return;
        linked = on;
        scene.linkStation(on);
        passCard?.toggleAttribute("data-linked", on);
        redraw();
      };

      surface.addEventListener(
        "pointerdown",
        (event) => {
          if (event.button !== 0) return;
          const isTouch = event.pointerType === "touch";
          drag = {
            x: event.clientX,
            y: event.clientY,
            ...scene.goal,
            active: !isTouch,
          };
          if (!isTouch) surface.setPointerCapture(event.pointerId);
        },
        { signal }
      );
      surface.addEventListener(
        "pointermove",
        (event) => {
          if (drag) {
            const dx = event.clientX - drag.x;
            const dy = event.clientY - drag.y;
            if (!drag.active) {
              if (Math.hypot(dx, dy) < 6) return;
              if (Math.abs(dy) > Math.abs(dx)) {
                drag = null;
                return;
              }
              drag.active = true;
              surface.setPointerCapture(event.pointerId);
            }
            scene.look(drag.yaw - dx * 0.005, drag.pitch + dy * 0.003);
            redraw();
          } else if (event.pointerType === "mouse") {
            const box = surface.getBoundingClientRect();
            scene.glance(
              1 - ((event.clientX - box.left) / box.width) * 2,
              ((event.clientY - box.top) / box.height) * 2 - 1
            );
            const over = nearest(event, 60);
            show(over.name);
            link(over.station);
            surface.style.cursor =
              over.pad || over.craft >= 0 || over.name ? "pointer" : "";
          }
        },
        { signal }
      );
      surface.addEventListener(
        "pointerup",
        (event) => {
          const tapped =
            drag &&
            Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6;
          drag = null;
          if (!tapped) return;
          const { pad, craft, station, name } = nearest(event, 70);
          if (pad) launch.current();
          else if (craft >= 0) scene.trick(craft, time);
          else if (event.pointerType !== "mouse") {
            show(name === shown ? null : name);
            link(station && !linked);
          }
        },
        { signal }
      );
      // The browser takes the pointer over when a finger scrolls the page
      surface.addEventListener("pointercancel", () => (drag = null), {
        signal,
      });
      surface.addEventListener(
        "pointerleave",
        (event) => {
          if (drag || event.pointerType !== "mouse") return;
          scene.glance(0, 0);
          show(null);
          link(false);
        },
        { signal }
      );
      // Without a graphics context the poster comes back
      surface.addEventListener(
        "webglcontextlost",
        () => {
          pause();
          visible = false;
          setLive(false);
        },
        { signal }
      );

      const onScreen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        passed = frame.getBoundingClientRect().bottom + scrollY;
        resume();
      });
      onScreen.observe(frame);
      const onResize = new ResizeObserver(() => {
        fit();
        redraw();
      });
      onResize.observe(frame);
      document.addEventListener("visibilitychange", resume, { signal });
      signal.addEventListener("abort", () => {
        onScreen.disconnect();
        onResize.disconnect();
        pause();
      });

      draw();
      setLive(true);
    }

    start().catch((error) => {
      if (signal.aborted) return;
      // No WebGL, for example. The poster stays.
      console.info("The 3D scene is off:", error);
    });
    return () => {
      stop.abort();
      clearInterval(trackTimer);
      clearInterval(lightTimer);
      stage?.dispose();
    };
  }, [pack, dark, phone, reducedMotion]);

  return (
    <div
      ref={root}
      data-scene={live ? "live" : undefined}
      className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ${live ? "" : "invisible opacity-0"}`}
    >
      <canvas
        ref={canvas}
        aria-hidden
        className="size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      <span
        ref={stationLabel}
        aria-hidden
        className={`${pill} pointer-events-none`}
      >
        ISS
      </span>
      <div
        ref={landmarkLabel}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 w-max max-w-[min(230px,calc(100vw-24px))] rounded-md border border-line bg-surface px-2.5 py-1.5 opacity-0 shadow-md transition-opacity duration-150"
      >
        <p className="text-sm font-semibold text-ink" />
        <p className="text-sm leading-snug text-muted" />
      </div>
      {spots.length > 0 && (
        <div
          role="group"
          aria-label="Landmarks in the scene"
          className="pointer-events-none absolute inset-0"
        >
          {spots.map(({ name, quip }, index) => (
            <button
              key={name}
              ref={(element) => {
                landmarkButtons.current[index] = element;
              }}
              type="button"
              aria-label={quip ? `${name}: ${quip}` : name}
              aria-pressed={activeLandmark === name}
              onFocus={() => selectLandmark.current(name)}
              onBlur={() => {
                if (activeLandmark === name) selectLandmark.current(null);
              }}
              onClick={() =>
                selectLandmark.current(activeLandmark === name ? null : name)
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") selectLandmark.current(null);
              }}
              className="sr-only focus:not-sr-only focus:pointer-events-auto focus:absolute focus:top-0 focus:left-0 focus:size-11 focus:rounded-full focus:border-2 focus:border-accent focus:bg-surface/40"
            />
          ))}
        </div>
      )}
      <button
        ref={padLabel}
        type="button"
        onClick={() => launch.current()}
        className={`${pill} min-h-6 cursor-pointer after:absolute after:-inset-x-2 after:-inset-y-2.5`}
      >
        {phone ? "LC-01 · tap" : "LC-01 · tap to launch"}
      </button>
      <div className="wrap pointer-events-none absolute inset-x-0 bottom-[calc(var(--hills)+10px)] flex items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Light in the scene"
          className="label pointer-events-auto flex rounded-full border border-line bg-surface p-0.5 text-[10px]"
        >
          {choices.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === choice}
              onClick={() => {
                setChoice(name);
                relight.current(name);
              }}
              className="relative min-h-6 cursor-pointer rounded-full px-2.5 text-muted uppercase after:absolute after:inset-x-0 after:-inset-y-2.5 aria-pressed:bg-ink aria-pressed:text-page"
            >
              {name}
            </button>
          ))}
        </div>
        <p className="label rounded-full bg-page px-2 text-[10px] text-muted">
          Launches: <span className="tabular-nums">{launches}</span>
        </p>
      </div>
    </div>
  );
}

function place(
  label: HTMLElement | null,
  { x, y, onScreen }: Anchor,
  dy: number
) {
  if (!label) return;
  label.style.transform = `translate(calc(${x.toFixed(1)}px - 50%), ${(y + dy).toFixed(1)}px)`;
  label.style.opacity = onScreen ? "1" : "0";
}

/** The same, above the point and never cut off at the sides or bottom controls. */
function placeInside(
  label: HTMLElement | null,
  { x, y, onScreen }: Anchor,
  frame: HTMLElement
) {
  if (!label) return;
  const half = Math.min(label.offsetWidth / 2 + 8, frame.clientWidth / 2);
  const inside = Math.min(
    Math.max(x, half),
    Math.max(half, frame.clientWidth - half)
  );
  const maxTop = Math.max(8, frame.clientHeight - label.offsetHeight - 48);
  const top = Math.min(maxTop, Math.max(8, y - label.offsetHeight - 6));
  place(label, { x: inside, y: top, onScreen }, 0);
}

function hide(label: HTMLElement) {
  label.style.opacity = "0";
}
