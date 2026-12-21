"use client";

import { getPosition } from "suncalc";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import { openStop } from "@/content/journey";
import { watchIss } from "@/lib/iss-live";
import { loadPack } from "@/scenes";
import { named } from "@/scenes/types";
import { home } from "@/site.config";
import { leaveWorld, onWorldChange, worldCity } from "../../world/address";
import { find } from "../../world/finds";
import type { HudProps } from "../../world/hud";
import { takeOver } from "../../world/take-over";
import { lightFor, still, type Daytime, type Light } from "./light";
import { followPointer } from "./pointer";
import { createStage, POSTER_TIME, type Anchor, type Stage } from "./stage";
import { useScreen } from "./use-screen";

const FIRST_LAUNCH = 3; // seconds after the scene appears
const NEXT_LAUNCH = 40;
const MINUTE = 60_000;

const OPENING = 1.1; // seconds from the page to full screen

export type Choice = "live" | Exclude<Daytime, "dawn">;
const choices: Choice[] = ["live", "day", "golden", "night"];

interface Place {
  lat: number;
  lon: number;
  timeZone: string;
}

/** The hour of the day in a city, with minutes as a fraction */
export function hourNow(timeZone = home.timeZone) {
  const [hour, minute] = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  })
    .format()
    .split(":")
    .map(Number);
  return hour + minute / 60;
}

/**
 * The light for a choice. Live follows the real sun over the city, and a
 * number is an hour of today there.
 */
function lightOf(choice: Choice | number, place: Place): Light {
  if (typeof choice === "string" && choice !== "live") return still(choice);
  const altitude = (date: Date) =>
    getPosition(date, place.lat, place.lon).altitude;
  const ahead =
    choice === "live" ? 0 : (choice - hourNow(place.timeZone)) * 60 * MINUTE;
  const at = new Date(Date.now() + ahead);
  const soon = new Date(+at + 10 * MINUTE);
  return lightFor(altitude(at), altitude(soon) > altitude(at));
}

/** What the full-screen view can do with the scene */
export interface WorldControls {
  canvas: HTMLCanvasElement;
  light(choice: Choice | number): void;
  /** Flies to a photo pin, or back to the whole city */
  visit(index: number | null): void;
  /** Runs after every frame */
  follow(listener: ((frame: WorldFrame) => void) | null): void;
}

/** A flight from one city to the next, while the clouds pass */
export interface Travel {
  from: string;
  to: string;
  /** True once the next city is built and has the screen */
  landed: boolean;
}
export interface WorldFrame {
  pins: Anchor[];
  night: number;
}

const loadHud = () => import("../../world/hud").then(({ Hud }) => Hud);
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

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
  // Reduced motion keeps the poster, unless the visitor asks for the world:
  // then the scene runs still, without the long moves
  const [asked, setAsked] = useState(() => worldCity() !== null);
  useEffect(
    () => onWorldChange(() => worldCity() !== null && setAsked(true)),
    []
  );
  if (!screen || (screen.reducedMotion && !asked)) return null;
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
  const relight = useRef<(choice: Choice | number) => void>(() => {});
  const setWorld = useRef<(open: boolean, atOnce: boolean) => void>(() => {});
  /** The full screen outlives the scene of one city, so it lives here */
  const world = useRef({
    share: 0,
    wanted: false,
    fades: false,
    release: undefined as (() => void) | undefined,
    /** The scene is being swapped for the next city, not shut down */
    swapping: false,
  });
  const follower = useRef<((frame: WorldFrame) => void) | null>(null);
  const depart = useRef(() => {});
  const sky = useRef<HTMLDivElement>(null);
  const [controls, setControls] = useState<WorldControls>();
  const [Hud, setHud] = useState<ComponentType<HudProps>>();
  /** True once the view fills the screen */
  const [full, setFull] = useState(false);
  const address = useSyncExternalStore(onWorldChange, worldCity, () => null);
  /** The city the address asks for, if it can be visited */
  const wanted = openStop(address)?.id ?? null;
  const inWorld = !!wanted;
  /** The city that is built. Away from home only in full screen. */
  const [built, setBuilt] = useState(() => wanted ?? pack);
  const [travel, setTravel] = useState<Travel | null>(null);
  const city = openStop(built);
  const [choice, setChoice] = useState<Choice>("live");
  const [launches, setLaunches] = useState(0);
  const [live, setLive] = useState(false);
  const [spots, setSpots] = useState<{ name: string; quip?: string }[]>([]);
  const [finds, setFinds] = useState<HudProps["finds"]>([]);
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
      const model = await loadPack(built);
      // Building the city takes a moment, so a theme switch shows first
      await nextPaint();
      if (signal.aborted) return;
      setFinds(model.finds ?? []);
      setSpots(named(model).map(({ name, quip }) => ({ name, quip })));
      stage = await createStage(surface, {
        pack: model,
        dark,
        phone,
        signal,
        pins: openStop(built)?.photos,
      });
      const scene = stage;
      const here = openStop(built) ?? home;
      const away = world.current;
      const arriving = away.swapping;
      away.swapping = false;

      const fit = () =>
        scene.resize(
          frame.clientWidth,
          frame.clientHeight,
          Math.min(devicePixelRatio, phone ? 1.5 : 1.75)
        );
      fit();
      let light: Choice | number = "live";
      scene.setLight(lightOf(light, here), true);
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
        if (away.share > 0) {
          const { haze, zenith } = scene.sky();
          const style = sky.current!.style;
          style.setProperty("--haze", haze);
          style.setProperty("--zenith", zenith);
          style.setProperty("--night-share", String(scene.night()));
          follower.current?.({ pins: anchors.pins, night: scene.night() });
        }
      }

      // ---- full screen: the hero grows until it is everything
      function stepWorld(seconds: number) {
        if (away.share === Number(away.wanted)) return;
        away.share += ((away.wanted ? 1 : -1) * seconds) / OPENING;
        away.share = Math.min(1, Math.max(0, away.share));
        const open = easeInOut(away.share);
        scene.expand(open);
        sky.current!.style.opacity = String(open);
        frame.style.opacity = away.fades ? String(open) : "";
                setFull(away.share === 1);
        // Still opening, or the first frame after a pause took no time at all:
        // only a world that is closing gives the page back
        if (away.share > 0 || away.wanted) return;
        away.release?.();
        away.release = undefined;
        frame.style.opacity = "";
        // Another city was on screen: the hero gets its own back
        if (built !== pack) setBuilt(pack);
        else fit();
      }
      setWorld.current = (open, atOnce) => {
        if (open === away.wanted) return;
        away.wanted = open;
        show(null);
        if (!open) scene.visit(null);
        // Away from home, there is no hero to shrink back into
        if (!open && built !== pack) away.fades = true;
        if (open && !away.release) {
          const box = frame.parentElement!.getBoundingClientRect();
          away.fades =
            built !== pack || box.bottom < 80 || box.top > innerHeight - 80;
          const { width, height } = box;
          scene.startFrom(
            away.fades
              ? { left: 0, top: (innerHeight - height) / 2, width, height }
              : box
          );
          away.release = takeOver(frame);
          scene.expand(0.0001);
          fit();
        }
        if (atOnce) stepWorld(OPENING);
        resume();
      };
      depart.current = () => {
        show(null);
        scene.depart();
        resume();
      };
      // The next city of a flight takes over where the last one left
      if (away.release) {
        scene.startFrom({
          left: 0,
          top: 0,
          width: innerWidth,
          height: innerHeight,
        });
        scene.expand(easeInOut(away.share));
        sky.current!.style.opacity = String(easeInOut(away.share));
        fit();
        if (arriving && !reducedMotion) scene.arrive();
      }

      function tick(now: number) {
        ticking = requestAnimationFrame(tick);
        // 30 frames a second are enough on a phone
        if (phone && now - lastFrame < 32) return;
        const seconds = Math.min(0.1, (now - lastFrame) / 1000);
        time += seconds;
        lastFrame = now;
        if (!reducedMotion) {
          stepWorld(seconds);
          scene.pullBack(away.wanted ? 0 : scrollY / passed);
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
        const runs =
          (visible || away.release) &&
          !document.hidden &&
          (!reducedMotion || scene.isFlying());
        if (!runs) return pause();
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
        find("rocket");
        fire();
        resume();
      };
      relight.current = (next) => {
        light = next;
        if (next === "night") find("night");
        scene.setLight(lightOf(light, here), reducedMotion);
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
        if (name) find(name);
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
        if (on) find("station");
        scene.linkStation(on);
        passCard?.toggleAttribute("data-linked", on);
        redraw();
      };

      followPointer({
        surface,
        scene,
        signal,
        isWorld: () => !!away.release,
        onMove: redraw,
        onPoint(event) {
          const over = event && nearest(event, 60);
          show(over?.name ?? null);
          link(!!over?.station);
          surface.style.cursor =
            over && (over.pad || over.craft >= 0 || over.name) ? "pointer" : "";
        },
        onTap(event) {
          const { pad, craft, station, name } = nearest(event, 70);
          if (pad) launch.current();
          else if (craft >= 0) {
            find("trick");
            scene.trick(craft, time);
          } else if (event.pointerType !== "mouse") {
            show(name === shown ? null : name);
            link(station && !linked);
          }
        },
      });
      // The same with the keyboard
      frame.addEventListener(
        "keydown",
        ({ key, target }) => {
          if (!away.release || (target as Element).matches("input")) return;
          const { yaw, pitch } = scene.goal;
          if (key === "ArrowLeft") scene.look(yaw - 0.12, pitch);
          else if (key === "ArrowRight") scene.look(yaw + 0.12, pitch);
          else if (key === "ArrowUp") scene.look(yaw, pitch + 0.08);
          else if (key === "ArrowDown") scene.look(yaw, pitch - 0.08);
          else if (key === "+" || key === "=") scene.zoom(1.2);
          else if (key === "-") scene.zoom(1 / 1.2);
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
        passed = frame.parentElement!.getBoundingClientRect().bottom + scrollY;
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
        if (away.swapping) return;
        away.release?.();
        away.release = undefined;
        away.share = 0;
        away.wanted = false;
      });

      draw();
      setLive(true);
      setControls({
        canvas: surface,
        light: (next) => relight.current(next),
        visit: (index) => scene.visit(index),
        follow: (listener) => (follower.current = listener),
      });
      if (arriving) {
        setTravel((trip) => trip && { ...trip, landed: true });
      }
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
  }, [built, pack, dark, phone, reducedMotion]);

  // The address decides. A link straight into the world skips the flight.
  const first = useRef(true);
  useEffect(() => {
    if (!controls) return;
    if (inWorld) {
      loadHud()
        .then((component) => setHud(() => component))
        .catch(() => {}); // offline: the view still turns, Back leaves it
    }
    setWorld.current(inWorld, first.current);
    first.current = false;
  }, [controls, inWorld]);

  // A different city in the address while in full screen: fly there
  useEffect(() => {
    if (!full || !wanted || wanted === built || travel) return;
    setTravel({ from: built!, to: wanted, landed: false });
    depart.current();
  }, [full, wanted, built, travel]);
  /** The clouds cover the screen: the next city can be built behind them */
  const cover = () => {
    if (!travel || travel.to === built) return;
    world.current.swapping = true;
    setBuilt(travel.to);
  };

  return (
    <div
      ref={root}
      data-scene={live ? "live" : undefined}
      data-lenis-prevent={inWorld || undefined}
      role={inWorld ? "dialog" : undefined}
      aria-label={inWorld ? `${city?.city ?? ""}, full screen` : undefined}
      tabIndex={inWorld ? -1 : undefined}
      onKeyDown={(event) => {
        if (event.key === "Escape" && inWorld) leaveWorld();
      }}
      className={`absolute inset-0 overflow-hidden transition-opacity duration-500 ${live ? "" : "invisible opacity-0"}`}
    >
      <div ref={sky} className="world-sky" aria-hidden />
      <canvas
        key={built ?? "generic"}
        ref={canvas}
        aria-hidden
        className="relative size-full cursor-grab touch-pan-y active:cursor-grabbing"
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
                if (event.key !== "Escape" || activeLandmark !== name) return;
                event.stopPropagation();
                selectLandmark.current(null);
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
      <div className="scene-bar wrap pointer-events-none absolute inset-x-0 bottom-[calc(var(--hills)+10px)] flex items-center justify-between gap-3">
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
        <p
          className={`label ml-auto rounded-full bg-page px-2 text-[10px] text-muted ${city ? "max-md:sr-only" : ""}`}
        >
          Launches: <span className="tabular-nums">{launches}</span>
        </p>
        {city && (
          <a
            href={`#world/${city.id}`}
            aria-label="Explore world"
            onPointerEnter={loadHud}
            onFocus={loadHud}
            className="explore pointer-events-auto"
          >
            Explore<span className="max-md:hidden">&nbsp;world</span>
            <svg viewBox="0 0 12 12" aria-hidden>
              <path d="M3 9l6-6M4 3h5v5" />
            </svg>
          </a>
        )}
      </div>
      {full && city && controls && Hud && (
        <Hud
          stop={city}
          finds={finds}
          controls={controls}
          travel={travel}
          onCover={cover}
          onLanded={() => setTravel(null)}
        />
      )}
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
