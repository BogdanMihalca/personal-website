"use client";

import { useEffect, useRef, useState } from "react";
import { watchIss } from "@/lib/iss-live";
import { loadPack } from "@/scenes";
import { createStage, POSTER_TIME, type Anchor, type Stage } from "./stage";
import { useScreen } from "./use-screen";

const FIRST_LAUNCH = 3; // seconds after the scene appears
const NEXT_LAUNCH = 40;
const pill =
  "label absolute top-0 left-0 rounded-sm border border-line bg-surface px-1.5 py-[3px] text-[9px] leading-none whitespace-nowrap text-accent transition-opacity duration-150 md:text-[10px]";

/** The moving scene on top of the poster. This file loads after first paint. */
export function LiveScene({ pack }: { pack: string | null }) {
  const screen = useScreen();
  // A new theme or screen size gets a new canvas
  return (
    screen && <Scene key={JSON.stringify(screen)} pack={pack} {...screen} />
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
  const landmarkLabel = useRef<HTMLSpanElement>(null);
  const launch = useRef(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    const frame = root.current!;
    const surface = canvas.current!;
    const stop = new AbortController();
    const { signal } = stop;
    let stage: Stage | undefined;
    let ticking = 0;
    let trackTimer: ReturnType<typeof setInterval> | undefined;

    async function start() {
      const city = await loadPack(pack);
      if (signal.aborted) return;
      stage = createStage(surface, { pack: city, dark, phone });
      const scene = stage;

      const fit = () =>
        scene.resize(
          frame.clientWidth,
          frame.clientHeight,
          Math.min(devicePixelRatio, phone ? 1.5 : 1.75)
        );
      fit();
      await scene.prepare();
      if (signal.aborted) return;

      // ---- time: stops with the loop, so nothing jumps when it resumes
      let time = POSTER_TIME;
      let nextLaunch = time + FIRST_LAUNCH;
      let lastFrame = 0;
      let visible = false;
      let shown: string | null = null;
      let anchors = scene.anchors();

      function draw() {
        scene.render(time, reducedMotion ? POSTER_TIME : time);
        anchors = scene.anchors();
        place(stationLabel.current, anchors.station, phone ? -50 : -66);
        place(padLabel.current, anchors.pad, 14);
        const landmark = anchors.landmarks.find(({ name }) => name === shown);
        if (landmark) place(landmarkLabel.current, landmark.label, -20);
        else if (landmarkLabel.current) hide(landmarkLabel.current);
      }

      function tick(now: number) {
        ticking = requestAnimationFrame(tick);
        // 30 frames a second are enough on a phone
        if (phone && now - lastFrame < 32) return;
        time += Math.min(0.1, (now - lastFrame) / 1000);
        lastFrame = now;
        if (!reducedMotion && time > nextLaunch) {
          scene.launch(time);
          nextLaunch = time + NEXT_LAUNCH;
        }
        draw();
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

      launch.current = () => {
        scene.launch(time);
        nextLaunch = time + NEXT_LAUNCH;
        resume();
      };

      // ---- the real station
      watchIss()
        .then((locate) => {
          if (signal.aborted) return;
          const update = () => {
            const at = locate(new Date());
            if (!at || !stationLabel.current) return;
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
      let drag: { x: number; y: number; yaw: number; pitch: number } | null =
        null;
      const nearest = (event: PointerEvent, reach: number) => {
        const box = surface.getBoundingClientRect();
        const distance = ({ x, y }: Anchor) =>
          Math.hypot(
            x - (event.clientX - box.left),
            y - (event.clientY - box.top)
          );
        if (distance(anchors.pad) < 30) return { pad: true, name: null };
        const [best] = anchors.landmarks
          .map(({ name, hover }) => ({ name, away: distance(hover) }))
          .filter(({ away }) => away < reach)
          .sort((a, b) => a.away - b.away);
        return { pad: false, name: best?.name ?? null };
      };
      const show = (name: string | null) => {
        if (name === shown) return;
        shown = name;
        if (name) landmarkLabel.current!.textContent = name;
        redraw();
      };

      surface.addEventListener(
        "pointerdown",
        (event) => {
          if (event.button !== 0) return;
          drag = { x: event.clientX, y: event.clientY, ...scene.view };
          surface.setPointerCapture(event.pointerId);
        },
        { signal }
      );
      surface.addEventListener(
        "pointermove",
        (event) => {
          if (drag) {
            scene.look(
              drag.yaw - (event.clientX - drag.x) * 0.005,
              drag.pitch + (event.clientY - drag.y) * 0.003
            );
            redraw();
          } else if (event.pointerType === "mouse") {
            show(nearest(event, 60).name);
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
          const { pad, name } = nearest(event, 70);
          if (pad) launch.current();
          else if (event.pointerType !== "mouse") {
            show(name === shown ? null : name);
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
          if (!drag && event.pointerType === "mouse") show(null);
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
      // No WebGL, for example. The poster stays.
      console.info("The 3D scene is off:", error);
    });
    return () => {
      stop.abort();
      clearInterval(trackTimer);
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
      <span
        ref={landmarkLabel}
        aria-hidden
        className={`${pill} pointer-events-none opacity-0`}
      />
      <button
        ref={padLabel}
        type="button"
        onClick={() => launch.current()}
        className={`${pill} min-h-6 cursor-pointer`}
      >
        {phone ? "LC-01 · tap" : "LC-01 · tap to launch"}
      </button>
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

function hide(label: HTMLElement) {
  label.style.opacity = "0";
}
