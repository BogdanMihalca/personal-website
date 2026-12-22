"use client";

import { getPosition } from "suncalc";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
} from "react";
import { openCity } from "@/content/journey";
import { watchIss } from "@/lib/iss-live";
import { hourOf, skyAt } from "@/lib/sun-path";
import { hourIn } from "@/lib/time";
import { home } from "@/site.config";
import {
  leaveWorld,
  onWorldChange,
  worldCity,
  worldHref,
} from "@/worlds/core/address";
import { find, foundSoFar } from "@/worlds/core/finds";
import { findCity, loadScene } from "@/worlds/core/registry";
import { takeOver } from "@/worlds/core/take-over";
import {
  glassFor,
  lightFor,
  type Daytime,
  type Light,
} from "@/worlds/core/timeOfDay";
import type { LiveWeather, SoundEffect } from "@/worlds/core/types";
import {
  getWeather,
  skyFor,
  type WeatherChoice,
} from "@/worlds/core/weatherService";
import { followPointer } from "@/worlds/engine/pointer";
import {
  createFlight,
  type Flight,
  type SkyTone,
} from "@/worlds/engine/flight";
import {
  createStage,
  POSTER_TIME,
  type Anchor,
  type Discovery,
  type Stage,
} from "@/worlds/engine/stage";
import type { CityHudProps } from "@/worlds/ui/CityHud";
import { onSkyHour, setSkyHour, skyHour, useSkyHour } from "../../sky/hour";
import { useScreen } from "./use-screen";

const MINUTE = 60_000;
const OPENING = 1.1; // seconds from the page to full screen
/** How long the old city takes to fall away before the next one is built */
const LEAVING = 340; // ms

type Choice = "live" | Exclude<Daytime, "dawn">;
const choices: Choice[] = ["live", "day", "golden", "night"];

interface Place {
  lat: number;
  lon: number;
  timeZone: string;
}

/** Sunrise and sunset, from the script in the head of the page */
const sunTimes = () => {
  const [sunrise, sunset] = window.skySun ?? [7, 19];
  return { sunrise, sunset };
};

/** The hour of the day in a city, with minutes as a fraction */
const hourNow = (timeZone = home.timeZone) => hourIn(timeZone);

/**
 * The light for a choice. Live follows the real sun over the city, and a
 * number is an hour of today there.
 */
function lightOf(choice: "live" | number, place: Place): Light {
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
  light(choice: "live" | number): void;
  /** One step of a sweep through the day: no easing on top of it */
  sweep(hour: number): void;
  /** Tells the city which pins are shown */
  filter(name: string): void;
  /** Gets off whatever the camera rides along with */
  leaveRide(): void;
  blueprint(on: boolean): void;
  telemetry(): Telemetry;
  weather(choice: WeatherChoice): void;
  /** Finds the easter egg behind a pin */
  reveal(egg: string): void;
  /** While a listener is set, clicks on landmarks go to it and nowhere else */
  hunt(listener: ((place: string) => void) | null): void;
  /** Confetti over a landmark, or over the whole city */
  cheer(place: string | null): void;
  /** Flies to a landmark */
  pointOut(place: string): void;
  /** Flies to a pin, or back to the whole city */
  visit(pin: string | null): void;
  /** The city as it stands now, for the postcard */
  snapshot(): HTMLCanvasElement;
  ear: Stage["ear"];
  /** Where an object is, and notes that rise from a spot: for the sound */
  find: Stage["find"];
  sing: Stage["sing"];
  /** While the sound is on: what the scene plays, and which landmark the mouse is over */
  hear(
    listener: {
      play: (sound: SoundEffect) => void;
      note: (landmark: number) => void;
    } | null
  ): void;
  /** Runs after every frame */
  follow(listener: ((frame: WorldFrame) => void) | null): void;
}

/** What the drawing of the city costs */
export type Telemetry = ReturnType<Stage["telemetry"]> & {
  /** Drawn so far, to count them per second */
  frames: number;
};

/** A flight from one city to the next */
export interface Travel {
  from: string;
  to: string;
  /** True once the next city is built and has the screen */
  landed: boolean;
}
export interface WorldFrame {
  pins: (Anchor & { foot: Anchor })[];
  zoom: number;
  night: number;
  /** What the camera rides along with */
  riding: string | null;
}
/** A discovery with a number, so the same one can show twice */
export type Notice = Discovery & { key: number; isNew: boolean };

const loadHud = () => import("@/worlds/ui/CityHud").then((ui) => ui.CityHud);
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
  const landmarkLabel = useRef<HTMLDivElement>(null);
  const floatLabel = useRef<HTMLSpanElement>(null);
  const landmarkButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const selectLandmark = useRef<(name: string | null) => void>(() => {});
  const clickLandmark = useRef<(name: string) => void>(() => {});
  const relight = useRef<(choice: "live" | number) => void>(() => {});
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
  /** Resolves once the old city is out of sight, for the next one */
  const depart = useRef<(to: string) => Promise<void>>(() => Promise.resolve());
  /** The flight between two cities outlives the scenes of both */
  const flight = useRef<Flight | null>(null);
  const sky = useRef<HTMLDivElement>(null);
  const [controls, setControls] = useState<WorldControls>();
  const [Hud, setHud] = useState<ComponentType<CityHudProps>>();
  /** True once the view fills the screen */
  const [full, setFull] = useState(false);
  const address = useSyncExternalStore(onWorldChange, worldCity, () => null);
  /** The city the address asks for, if it can be visited */
  const wanted = openCity(address)?.id ?? null;
  const inWorld = !!wanted;
  /** The city that is built. Away from home only in full screen. */
  const [built, setBuilt] = useState(() => wanted ?? pack);
  const [travel, setTravel] = useState<Travel | null>(null);
  const city = openCity(built);
  // The same hour as the arcs on Contact and About, and the sky in the footer
  const shownHour = useSkyHour();
  const [live, setLive] = useState(false);
  const [spots, setSpots] = useState<{ name: string; quip?: string }[]>([]);
  const [activeLandmark, setActiveLandmark] = useState<string | null>(null);
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    const frame = root.current!;
    const surface = canvas.current!;
    const stop = new AbortController();
    const { signal } = stop;
    let stage: Stage | undefined;
    let ticking = 0;
    let trackTimer: ReturnType<typeof setInterval> | undefined;
    let slowTimer: ReturnType<typeof setInterval> | undefined;

    async function start() {
      const config = findCity(built);
      const [model, generic] = await Promise.all([
        loadScene(built),
        config ??
          import("@/worlds/cities/generic").then((city) => city.genericCity),
      ]);
      // Building the city takes a moment, so a theme switch shows first
      await nextPaint();
      if (signal.aborted) return;
      stage = await createStage(surface, {
        pack: model,
        city: generic,
        dark,
        phone,
        signal,
      });
      const scene = stage;
      scene.setCalm(reducedMotion);
      const here: Place = config
        ? {
            lat: config.coordinates.lat,
            lon: config.coordinates.lng,
            timeZone: config.timezone,
          }
        : home;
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
      let light: "live" | number = away.wanted
        ? "live"
        : (skyHour() ?? "live");
      scene.setLight(lightOf(light, here), true);

      // ---- weather: the real one, until somebody asks for another
      let report: LiveWeather | null = null;
      let weatherChoice: WeatherChoice = "live";
      const applyWeather = (instant = false) => {
        const eggs = scene.setWeather(skyFor(weatherChoice, report), instant);
        eggs.forEach(({ id, label, note = "" }) => {
          // Only the first time: rain is no surprise twice
          if (config && find(config.id, id)) {
            tell({ egg: id, title: label, text: note, sound: "chime" }, true);
          }
        });
        redraw();
      };
      const askWeather = async () => {
        if (!config || document.hidden) return;
        const next = await getWeather(config);
        if (signal.aborted || (next === report && next)) return;
        report = next;
        setWeather(next);
        applyWeather();
      };

      // ---- time: stops with the loop, so nothing jumps when it resumes
      let time = POSTER_TIME;
      let lastFrame = 0;
      let visible = false;
      let passed = 1; // how far one scrolls until the hero is gone
      let shown: string | null = null;
      let linked = false;
      let notices = 0;
      let frames = 0;

      scene.setWeather(skyFor("live", null), true);
      await scene.prepare();
      if (signal.aborted) return;
      setSpots(
        scene.anchors().targets.map(({ name, quip }) => ({ name, quip }))
      );

      let anchors = scene.anchors();
      const passCard = document.querySelector("[data-pass-card]");

      /** Without the seconds since the last frame, nothing eases */
      function draw(seconds?: number) {
        frames += 1;
        scene.render(time, {
          seconds,
          flying: reducedMotion ? POSTER_TIME : time,
        });
        anchors = scene.anchors();
        if (anchors.station) {
          // Above the station, or below it when it flies close to the top
          const above = phone ? -50 : -66;
          const fits = anchors.station.y + above > 8;
          placeInsideOrAvoidHud(
            stationLabel.current,
            anchors.station,
            frame,
            fits ? above : -above - 14,
            away.share > 0
          );
        } else if (stationLabel.current) hide(stationLabel.current);
        if (floatLabel.current) {
          const { float } = anchors;
          if (float) {
            floatLabel.current.textContent = float.text;
            placeInsideOrAvoidHud(floatLabel.current, float, frame, -44, false);
          } else hide(floatLabel.current);
        }
        anchors.targets.forEach((item, index) => {
          const button = landmarkButtons.current[index];
          if (button) {
            button.style.transform = `translate(calc(${item.hover.x.toFixed(1)}px - 50%), calc(${item.hover.y.toFixed(1)}px - 50%))`;
          }
        });
        const landmark = anchors.targets.find(({ name }) => name === shown);
        if (landmark) {
          // Close up its top may be out of the picture
          const { label, hover } = landmark;
          const above = label.onScreen && label.y > 90;
          placeInside(landmarkLabel.current, above ? label : hover, frame);
        } else if (landmarkLabel.current) hide(landmarkLabel.current);
        if (away.share > 0) {
          const { haze, zenith } = scene.sky();
          const style = sky.current!.style;
          style.setProperty("--haze", haze);
          style.setProperty("--zenith", zenith);
          follower.current?.({
            pins: anchors.pins,
            zoom: anchors.zoom,
            night: scene.night(),
            riding: scene.riding(),
          });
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
        // The full screen has its own controls and starts from the real sky; the
        // page gets back the hour it was showing
        relight.current(open ? "live" : (skyHour() ?? "live"));
        weatherChoice = "live";
        applyWeather();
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
          frame.dataset.glass = glassFor(scene.night());
          scene.expand(0.0001);
          fit();
        }
        if (atOnce) stepWorld(OPENING);
        resume();
      };
      const tone = (): SkyTone => ({ ...scene.sky(), night: scene.night() });
      depart.current = (to) => {
        show(null);
        link(false);
        resume();
        const next = findCity(to);
        if (reducedMotion || !config || !next) {
          // Without motion: a quick fade from one city to the other
          return surface
            .animate([{ opacity: 1 }, { opacity: 0 }], {
              duration: reducedMotion ? 160 : LEAVING,
              easing: "ease-in",
              fill: "forwards",
            })
            .finished.then(
              () => {},
              () => {} // the scene went first
            );
        }
        // Up out of the city and into the clouds
        scene.depart();
        flight.current?.dispose();
        flight.current = createFlight(frame, {
          from: config.coordinates,
          to: next.coordinates,
          phone,
          sky: tone(),
        });
        return flight.current.covered;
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
      }

      function tick(now: number) {
        // A city that was left must not draw again, nor move its labels
        if (signal.aborted) return void (ticking = 0);
        ticking = requestAnimationFrame(tick);
        // 30 frames a second are enough on a phone
        if (phone && now - lastFrame < 32) return;
        const seconds = Math.min(0.1, (now - lastFrame) / 1000);
        time += seconds;
        lastFrame = now;
        if (!reducedMotion) {
          stepWorld(seconds);
          scene.pullBack(away.wanted ? 0 : scrollY / passed);
        }
        draw(reducedMotion ? undefined : seconds);
        if (reducedMotion && !scene.isBusy()) pause();
      }
      function pause() {
        cancelAnimationFrame(ticking);
        ticking = 0;
      }
      /** Runs only on screen; without motion, only while something happens. */
      function resume() {
        const runs =
          !signal.aborted &&
          (visible || away.release) &&
          !document.hidden &&
          (!reducedMotion || scene.isBusy());
        if (!runs) return pause();
        if (ticking) return;
        lastFrame = performance.now();
        ticking = requestAnimationFrame(tick);
      }
      /** For changes that happen while the loop stands still. */
      function redraw() {
        if (!ticking && !signal.aborted) draw();
      }

      // ---- easter eggs
      function tell(discovery: Discovery, isNew: boolean) {
        setNotice({ ...discovery, isNew, key: (notices += 1) });
      }
      function discover(discovery: Discovery | null) {
        if (!discovery) return;
        const isNew =
          !!discovery.egg && !!config && find(config.id, discovery.egg);
        tell(discovery, isNew);
        // On the page there is no card, so the label says it
        if (!away.release && shown) {
          landmarkLabel.current!.children[1].textContent = discovery.text;
        }
        dispatchEvent(new CustomEvent("worldegg", { detail: discovery.egg }));
        resume();
      }

      relight.current = (next) => {
        light = next;
        scene.setLight(lightOf(light, here), reducedMotion);
        redraw();
      };
      const stopSky = onSkyHour(() => {
        if (!away.wanted) relight.current(skyHour() ?? "live");
      });
      signal.addEventListener("abort", stopSky);
      slowTimer = setInterval(() => {
        if (light === "live") relight.current(light);
        void askWeather();
      }, 5 * MINUTE);

      // ---- the real station
      if (anchors.station) {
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
              if ((visible || away.release) && !document.hidden) update();
            }, 1000);
          })
          .catch(() => {}); // no data: the station rests where the poster has it
      }

      // ---- pointer: drag to look around, hover to read, click to find
      const nearest = (event: PointerEvent, atLeast: number) => {
        const box = surface.getBoundingClientRect();
        const px = event.clientX - box.left;
        const py = event.clientY - box.top;
        const distance = ({ x, y }: Anchor) => Math.hypot(x - px, y - py);
        /** To the line from its middle up to just under its label */
        const along = (from: Anchor, to: Anchor) => {
          const dx = (to.x - from.x) * 0.75;
          const dy = (to.y - from.y) * 0.75;
          const share =
            ((px - from.x) * dx + (py - from.y) * dy) /
            (dx * dx + dy * dy || 1);
          const t = Math.min(1, Math.max(0, share));
          return Math.hypot(from.x + dx * t - px, from.y + dy * t - py);
        };
        if (anchors.station && distance(anchors.station) < 44) {
          return { station: true, name: null };
        }
        // Whatever is hit closest to its middle, for its size
        const [best] = anchors.targets
          .filter(({ hover }) => hover.ahead)
          .map(({ name, hover, label, reach }) => ({
            name,
            off: along(hover, label) / Math.min(150, Math.max(atLeast, reach)),
          }))
          .filter(({ off }) => off < 1)
          .sort((a, b) => a.off - b.off);
        return { station: false, name: best?.name ?? null };
      };
      let noted: ((landmark: number) => void) | null = null;
      const show = (name: string | null) => {
        if (name === shown) return;
        shown = name;
        setActiveLandmark(name);
        scene.choose(name);
        const index = anchors.targets.findIndex((item) => item.name === name);
        const landmark = anchors.targets[index];
        if (landmark) noted?.(index);
        if (landmark) {
          const [title, quip] = landmarkLabel.current!.children;
          title.textContent = landmark.name;
          // In the game a remark would say too much
          quip.textContent = hunter ? "" : (landmark.quip ?? "");
        }
        redraw();
      };
      selectLandmark.current = show;
      let hunter: ((place: string) => void) | null = null;
      clickLandmark.current = (name) => {
        show(name);
        if (hunter) return hunter(name);
        discover(scene.trigger(name));
        // On board, a label on the vehicle would only be in the way
        if (scene.riding()) show(null);
        resume();
      };
      /** The beam from the station to the city, and the card about the next pass */
      const link = (on: boolean) => {
        if (on === linked) return;
        linked = on;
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
          const over = event && nearest(event, 26);
          show(over?.name ?? null);
          link(!!over?.station);
          const { offsetX, offsetY } = event ?? { offsetX: -1, offsetY: -1 };
          surface.style.cursor =
            over &&
            (over.station || over.name || scene.isPlayful(offsetX, offsetY))
              ? "pointer"
              : "";
        },
        onDrag: ({ offsetX, offsetY }) =>
          void scene.pokeAir(offsetX, offsetY, true),
        onTap(event) {
          const { station, name } = nearest(event, 34);
          const { offsetX, offsetY } = event;
          if (!station && scene.pokeAir(offsetX, offsetY)) return resume();
          if (event.pointerType !== "mouse") link(station && !linked);
          if (station) discover(scene.contact());
          else if (name) clickLandmark.current(name);
          else {
            show(null);
            if (scene.pokeGround(offsetX, offsetY)) resume();
          }
        },
      });
      // The same with the keyboard
      frame.addEventListener(
        "keydown",
        ({ key, target }) => {
          if (
            !away.release ||
            (target as Element).closest("input, [data-passport]")
          )
            return;
          const { yaw, pitch } = scene.goal;
          if (key === "ArrowLeft") scene.look(yaw - 0.12, pitch);
          else if (key === "ArrowRight") scene.look(yaw + 0.12, pitch);
          else if (key === "ArrowUp") scene.look(yaw, pitch + 0.08);
          else if (key === "ArrowDown") scene.look(yaw, pitch - 0.08);
          else if (key === "+" || key === "=") scene.zoom(1.2);
          else if (key === "-") scene.zoom(1 / 1.2);
          else return;
          redraw();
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
        if (stationLabel.current) hide(stationLabel.current);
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
        sweep(hour) {
          light = hour;
          scene.setLight(lightOf(hour, here), true);
          redraw();
        },
        filter(name) {
          scene.setFilter(name);
          resume();
        },
        leaveRide() {
          scene.leave();
          redraw();
        },
        blueprint(on) {
          scene.setBlueprint(on);
          redraw();
        },
        telemetry: () => ({ ...scene.telemetry(), frames }),
        weather: (next) => {
          weatherChoice = next;
          applyWeather(reducedMotion);
        },
        reveal: (egg) => discover(scene.reveal(egg)),
        hunt(listener) {
          hunter = listener;
          show(null);
        },
        cheer(place) {
          scene.cheer(place);
          resume();
        },
        pointOut(place) {
          scene.pointOut(place);
          show(place);
          redraw();
        },
        visit: (pin) => {
          scene.visit(pin);
          redraw();
        },
        snapshot: () => scene.snapshot(time),
        ear: scene.ear,
        find: scene.find,
        sing: scene.sing,
        hear(listener) {
          scene.hear(listener && listener.play);
          noted = listener && listener.note;
        },
        follow: (listener) => {
          follower.current = listener;
          if (listener) {
            listener({
              pins: anchors.pins,
              zoom: anchors.zoom,
              night: scene.night(),
              riding: scene.riding(),
            });
          }
        },
      });
      void askWeather();
      if (arriving) {
        // Down through the clouds. The city takes over while they hide it all.
        let shown = false;
        const reveal = () => {
          if (shown) return;
          shown = true;
          if (!reducedMotion) scene.arrive();
          surface.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: reducedMotion ? 200 : 380,
            easing: "ease-out",
          });
          resume();
        };
        const trip = flight.current;
        const touchDown = () => {
          reveal();
          if (trip && flight.current === trip) {
            trip.dispose();
            flight.current = null;
          }
          setTravel((travel) => travel && { ...travel, landed: true });
        };
        if (trip) void trip.land(tone(), reveal).then(touchDown);
        else touchDown();
      }

      if (process.env.NODE_ENV === "development") {
        // How the checks read and play the scene
        Object.assign(window, {
          __game: {
            describe: () => "A model city. Click things, scrub time, fly.",
            observe: () => ({
              city: built,
              full: away.share === 1,
              found: foundSoFar(),
              ...scene.inspect(),
              targets: Object.fromEntries(
                scene
                  .anchors()
                  .targets.map(({ name, egg, hover }) => [
                    name,
                    { egg, x: hover.x, y: hover.y, onScreen: hover.onScreen },
                  ])
              ),
            }),
            act: ({ use }: { use?: string }) =>
              use === "iss"
                ? discover(scene.contact())
                : use && clickLandmark.current(use),
            setState: (state: {
              hour?: number;
              weather?: WeatherChoice;
              pin?: string | null;
            }) => {
              if (state.hour !== undefined) {
                light = state.hour;
                scene.setLight(lightOf(light, here), true);
              }
              if (state.weather) {
                weatherChoice = state.weather;
                applyWeather(true);
              }
              if (state.pin !== undefined) scene.visit(state.pin);
            },
          },
        });
      }
    }

    start().catch(() => {
      if (signal.aborted) return;
      // No WebGL, for example. The poster stays.
    });
    return () => {
      stop.abort();
      clearInterval(trackTimer);
      clearInterval(slowTimer);
      const left = stage?.dispose();
      if (process.env.NODE_ENV === "development" && left) {
        // What the last city left on the graphics card: should be nothing
        const log = ((window as { __left?: unknown[] }).__left ??= []);
        log.push({ city: built, ...left });
      }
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
    setWorld.current(inWorld, first.current || reducedMotion);
    first.current = false;
  }, [controls, inWorld, reducedMotion]);

  // A different city in the address while in full screen: fly there
  useEffect(() => {
    if (!full || !wanted || wanted === built || travel) return;
    setTravel({ from: built!, to: wanted, landed: false });
    setNotice(null);
    void depart.current(wanted).then(() => {
      // Somebody left the world on the way
      if (worldCity() === null) {
        flight.current?.dispose();
        flight.current = null;
        setTravel(null);
        return;
      }
      world.current.swapping = true;
      setWeather(null);
      setBuilt(wanted);
    });
  }, [full, wanted, built, travel]);
  // A flight never outlives the scene, nor the full screen
  useEffect(() => {
    if (inWorld) return;
    flight.current?.dispose();
    flight.current = null;
  }, [inWorld]);
  useEffect(
    () => () => {
      flight.current?.dispose();
      flight.current = null;
    },
    []
  );

  return (
    <div
      ref={root}
      data-scene={live ? "live" : undefined}
      data-lenis-prevent={inWorld || undefined}
      role={inWorld ? "dialog" : undefined}
      aria-label={inWorld ? `${city?.name ?? ""}, full screen` : undefined}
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
        className={`${pill} pointer-events-none opacity-0`}
      >
        ISS
      </span>
      <span
        ref={floatLabel}
        aria-hidden
        className={`${pill} pointer-events-none tabular-nums opacity-0`}
      />
      <div
        ref={landmarkLabel}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-5 w-max max-w-[min(230px,calc(100vw-24px))] rounded-md border border-line bg-surface px-2.5 py-1.5 opacity-0 shadow-md transition-opacity duration-150"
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
              onClick={() => clickLandmark.current(name)}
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
              aria-pressed={
                name ===
                (shownHour === null ? "live" : skyAt(shownHour, sunTimes()))
              }
              onClick={() =>
                setSkyHour(name === "live" ? null : hourOf(name, sunTimes()))
              }
              className="relative min-h-8 min-w-[44px] cursor-pointer rounded-full px-3 text-muted uppercase after:absolute after:inset-x-0 after:-inset-y-2 max-md:min-h-11 aria-pressed:bg-ink aria-pressed:text-page"
            >
              {name}
            </button>
          ))}
        </div>
        {city && (
          <a
            href={worldHref(city.id)}
            aria-label="Explore world"
            onPointerEnter={loadHud}
            onFocus={loadHud}
            className="explore pointer-events-auto ml-auto"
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
          city={city}
          controls={controls}
          weather={weather}
          travel={travel}
          notice={notice}
          onNotice={setNotice}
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

/** Clamps floating ISS/plane pills inside the frame and avoids HUD cards when fullscreen. */
function placeInsideOrAvoidHud(
  label: HTMLElement | null,
  anchor: Anchor,
  frame: HTMLElement,
  dy: number,
  avoidHud: boolean
) {
  if (!label) return;
  const w = label.offsetWidth || 72;
  const h = label.offsetHeight || 22;
  const half = Math.min(w / 2 + 12, frame.clientWidth / 2);
  const clampedX = Math.min(
    Math.max(anchor.x, half),
    Math.max(half, frame.clientWidth - half)
  );
  const clampedY = Math.min(
    Math.max(anchor.y + dy, 12),
    Math.max(12, frame.clientHeight - h - 56)
  );
  let visible = anchor.onScreen;
  if (visible && avoidHud) {
    const rect = {
      left: clampedX - w / 2,
      right: clampedX + w / 2,
      top: clampedY,
      bottom: clampedY + h,
    };
    const hudEls = frame.querySelectorAll<HTMLElement>(".hud-place, .hud-side");
    for (const el of hudEls) {
      const box = el.getBoundingClientRect();
      if (
        rect.right > box.left - 8 &&
        rect.left < box.right + 8 &&
        rect.bottom > box.top - 8 &&
        rect.top < box.bottom + 8
      ) {
        visible = false;
        break;
      }
    }
  }
  place(label, { ...anchor, x: clampedX, y: clampedY, onScreen: visible }, 0);
}

/** The same, above the point and never cut off at the sides or bottom controls. */
function placeInside(
  label: HTMLElement | null,
  anchor: Anchor,
  frame: HTMLElement
) {
  if (!label) return;
  const { x, y, ahead } = anchor;
  const half = Math.min(label.offsetWidth / 2 + 8, frame.clientWidth / 2);
  const inside = Math.min(
    Math.max(x, half),
    Math.max(half, frame.clientWidth - half)
  );
  const maxTop = Math.max(8, frame.clientHeight - label.offsetHeight - 48);
  const top = Math.min(maxTop, Math.max(8, y - label.offsetHeight - 6));
  place(label, { ...anchor, x: inside, y: top, onScreen: ahead }, 0);
}

function hide(label: HTMLElement) {
  label.style.opacity = "0";
}
