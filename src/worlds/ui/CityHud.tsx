"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import type {
  Notice,
  Telemetry,
  Travel,
  WorldControls,
  WorldFrame,
} from "@/components/site/home/scene/live";
import { isDark } from "@/components/site/theme";
import { formatCoords, hourIn } from "@/lib/time";
import { track } from "@/lib/track";
import { enterWorld, leaveWorld } from "../core/address";
import {
  createAudio,
  onSound,
  setSound,
  soundIsOn,
} from "../core/audioManager";
import {
  countFound,
  find,
  foundOnServer,
  foundSoFar,
  onFind,
} from "../core/finds";
import { BLOOM, groupPins } from "../core/districts";
import { drawRound } from "../core/hunts";
import { cities, findCity, isReady, kmBetween } from "../core/registry";
import { glassFor } from "../core/timeOfDay";
import type {
  CityConfig,
  Clue,
  LiveWeather,
  PinCategory,
  SoundEffect,
} from "../core/types";
import {
  compass,
  conditionNames,
  type WeatherChoice,
} from "../core/weatherService";
import { CitySwitcherPill } from "./CitySwitcherPill";
import { DiscoveryChecklist } from "./DiscoveryChecklist";
import { FindIt } from "./FindIt";
import { Icon, WeatherIcon, type IconName } from "./icons";
import { Lens } from "./Lens";
import { PassportDrawer } from "./PassportDrawer";
import { PinDetailCard, PinPicture } from "./PinDetailCard";
import { passes, PinFilterBar, type PinFilter } from "./PinFilterBar";
import { Postcard, type PostcardFacts } from "./Postcard";
import { useClock } from "./use-clock";

export interface CityHudProps {
  city: CityConfig;
  controls: WorldControls;
  weather: LiveWeather | null;
  travel: Travel | null;
  notice: Notice | null;
  onNotice(notice: Notice | null): void;
  onLanded(): void;
}

/** From this close on, photo pins open into thumbnails */
const NEAR = 1.7;
const NOTICE = 9000; // ms
/** How far the pointer may leave an opened district before it closes, in px */
const LEAVE = 90;
/** Seconds a whole day takes when it plays */
const DAY = 12;
/** Secrets one needs before the drawing of the city gets its button */
const DRAFTSMAN = 5;

const placeOf = ({ coordinates: { lat, lng } }: CityConfig) =>
  formatCoords(lat, lng, 2);

function clock(hour: number) {
  const minutes = Math.round(hour * 60) % 1440;
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
}
const zoneOf = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "short" })
    .formatToParts()
    .find(({ type }) => type === "timeZoneName")?.value ?? "";

const pinIcons: Record<PinCategory, IconName> = {
  photo: "photo",
  coffee: "coffee",
  food: "food",
  trivia: "trivia",
  spot: "spot",
};

/** Everything on top of the full-screen city. */
export function CityHud(props: CityHudProps) {
  const { city, travel, onLanded, controls } = props;
  const [blueprint, setBlueprint] = useState(false);
  useEffect(() => controls.blueprint(blueprint), [controls, blueprint]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { key, metaKey, ctrlKey, altKey, repeat, target } = event;
      if (key.toLowerCase() !== "w" || metaKey || ctrlKey || altKey || repeat)
        return;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("textarea, select, input:not([type='range'])"))
      )
        return;
      setBlueprint((on) => !on);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      {/* A new city starts over: live light, no pin open */}
      <Panel
        key={city.id}
        {...props}
        blueprint={blueprint}
        onBlueprint={setBlueprint}
      />
      {travel && (
        <Flight
          key={`${travel.from}-${travel.to}`}
          travel={travel}
          onLanded={onLanded}
        />
      )}
    </>
  );
}

interface PanelProps extends CityHudProps {
  blueprint: boolean;
  onBlueprint: (on: boolean) => void;
}

function Panel(props: PanelProps) {
  const { city, controls, weather, notice, onNotice } = props;
  const { blueprint, onBlueprint } = props;
  const { follow, visit, reveal, light, weather: setSky, sweep } = controls;
  const root = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const glow = useRef<((night: number) => void) | null>(null);
  const beacons = useRef(new Map<string, HTMLButtonElement>());
  const zoomed = useRef(false);

  const [filter, setFilter] = useState<PinFilter>("all");
  const [chosen, setChosen] = useState<string | null>(null);
  const [findsOpen, setFindsOpen] = useState(false);
  const [passport, setPassport] = useState(false);
  const [skyOpen, setSkyOpen] = useState(false);
  const [postcard, setPostcard] = useState<PostcardFacts | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [sky, setSkyChoice] = useState<WeatherChoice>("live");
  const [riding, setRiding] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const found = useSyncExternalStore(onFind, foundSoFar, foundOnServer);
  const [round, setRound] = useState<{ key: number; clues: Clue[] } | null>(
    null
  );

  useEffect(() => {
    const since = performance.now();
    track("world_open", { city: city.id });
    return () =>
      track("world_leave", {
        city: city.id,
        seconds: Math.round((performance.now() - since) / 1000),
      });
  }, [city]);

  // The last secret of a city is worth a party
  const { cheer } = controls;
  const count = countFound(found, city);
  const before = useRef(count);
  useEffect(() => {
    if (count > before.current && count === city.easterEggs.length) cheer(null);
    before.current = count;
  }, [count, city, cheer]);

  const shown = useMemo(
    () => city.pins.filter(({ category }) => passes(filter, category)),
    [city, filter]
  );
  // From afar "All" shows a handful of districts. One opens into its pins under
  // the pointer or the keyboard, and all of them do close up.
  const groups = useMemo(() => groupPins(city), [city]);
  const [opened, setOpened] = useState<string | null>(null);
  /** The district the camera flew to */
  const [arrived, setArrived] = useState<string | null>(null);
  const grouped = filter === "all" && groups.length > 0 && !round;
  const at = shown.findIndex(({ id }) => id === chosen);
  const pin = shown[at];

  // Plain styles and no state: this runs after every frame
  useEffect(() => {
    const world = root.current!.closest<HTMLElement>("[data-world]");
    follow(({ pins: places, zoom, night, riding: vehicle }: WorldFrame) => {
      setRiding(vehicle);
      places.forEach(({ x, y, onScreen, foot }, i) => {
        const button = pins.current.get(city.pins[i]?.id);
        if (!button) return;
        button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        button.style.visibility = onScreen ? "visible" : "hidden";
        // The stem down to the ground, which leans a little with the camera
        const [dx, dy] = [foot.x - x, foot.y - y];
        button.style.setProperty(
          "--fall",
          `${Math.hypot(dx, dy).toFixed(1)}px`
        );
        button.style.setProperty(
          "--lean",
          `${Math.atan2(-dx, dy).toFixed(3)}rad`
        );
        const side = x < 130 ? "left" : x > innerWidth - 130 ? "right" : "";
        if (button.dataset.side !== side) button.dataset.side = side;
      });
      const near = String(zoom > NEAR);
      if (root.current && root.current.dataset.near !== near) {
        root.current.dataset.near = near;
      }
      // Screen-space decluttering: hide overlapping unselected pins in dense views & cap near-zoom photo expansions
      const kept: { x: number; y: number }[] = [];
      const together = grouped && zoom < BLOOM;
      zoomed.current = zoom >= BLOOM;
      const inside = new Set<number>();
      groups.forEach(({ name, members }) => {
        const beacon = beacons.current.get(name);
        if (!beacon) return;
        const middle = { x: 0, y: 0 };
        for (const i of members) {
          middle.x += (places[i]?.x ?? 0) / members.length;
          middle.y += (places[i]?.y ?? 0) / members.length;
        }
        const { x, y } = middle;
        const inView =
          x > 24 && x < innerWidth - 24 && y > 60 && y < innerHeight - 60;
        beacon.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        beacon.style.visibility = together && inView ? "visible" : "hidden";
        if (!together) return;
        if (name === opened) kept.push(middle);
        else members.forEach((i) => inside.add(i));
      });
      let expandedPhotos = 0;
      const MIN_GAP = filter === "all" ? 34 : 26;
      places.forEach(({ x, y, onScreen }, i) => {
        const pin = city.pins[i];
        if (!pin) return;
        const button = pins.current.get(pin.id);
        if (!button) return;
        const isChosen = chosen === pin.id;
        if (!onScreen || (inside.has(i) && !isChosen)) {
          button.style.visibility = "hidden";
          delete button.dataset.expanded;
          return;
        }
        if (isChosen) {
          button.style.visibility = "visible";
          button.dataset.expanded = "";
          kept.push({ x, y });
          return;
        }
        const crowded = kept.some((p) => Math.hypot(p.x - x, p.y - y) < MIN_GAP);
        if (crowded) {
          button.style.visibility = "hidden";
          delete button.dataset.expanded;
          return;
        }
        kept.push({ x, y });
        if (zoom > NEAR && pin.thumbnailUrl && expandedPhotos < 3) {
          expandedPhotos += 1;
          button.dataset.expanded = "";
        } else {
          delete button.dataset.expanded;
        }
      });
      const glass = blueprint || isDark() ? "dark" : glassFor(night);
      if (world && world.dataset.glass !== glass) world.dataset.glass = glass;
      glow.current?.(blueprint ? 0 : night);
    });
    return () => {
      follow(null);
      delete world?.dataset.glass;
    };
  }, [follow, city, blueprint, filter, chosen, groups, grouped, opened]);

  // An open district closes once the pointer is well away from all of its pins
  useEffect(() => {
    if (!opened) return;
    const onMove = ({ pointerType, clientX, clientY }: PointerEvent) => {
      if (pointerType === "touch") return;
      const members = groups.find(({ name }) => name === opened)?.members ?? [];
      const near = [
        beacons.current.get(opened),
        ...members.map((i) => pins.current.get(city.pins[i].id)),
      ].some((element) => {
        if (!element || element.style.visibility === "hidden") return false;
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return (
          clientX > left - LEAVE &&
          clientX < right + LEAVE &&
          clientY > top - LEAVE &&
          clientY < bottom + LEAVE
        );
      });
      if (!near) setOpened(null);
    };
    addEventListener("pointermove", onMove);
    return () => removeEventListener("pointermove", onMove);
  }, [opened, groups, city]);
  const flyTo = ({ name, heart }: (typeof groups)[number]) => {
    setOpened(name);
    setArrived(name);
    visit(heart.id);
    // The beacon goes away up close, so the keyboard moves on to its pins
    requestAnimationFrame(() => pins.current.get(heart.id)?.focus());
  };

  // The day in fast motion: the light on every frame, the clock now and then
  const from = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let at = from.current;
    let frame = requestAnimationFrame(function step(now) {
      at = (at + (Math.min(100, now - last) / 1000) * (24 / DAY)) % 24;
      last = now;
      sweep(at);
      setHour(Math.floor(at * 4) / 4);
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, sweep]);
  const { filter: tellFilter } = controls;
  useEffect(() => tellFilter(filter), [tellFilter, filter]);

  const open = useCallback(
    (id: string | null) => {
      if (id === null && chosen) pins.current.get(chosen)?.focus();
      setChosen(id);
      visit(id);
      const pin = city.pins.find((pin) => pin.id === id);
      if (!pin) return;
      track("pin_open", {
        city: city.id,
        pin: pin.id,
        pin_type: pin.category,
      });
      if (pin.egg) reveal(pin.egg);
    },
    [chosen, visit, reveal, city]
  );
  const play = () => {
    if (chosen) open(null);
    controls.leaveRide();
    onNotice(null);
    setFindsOpen(false);
    setSkyOpen(false);
    setRound({
      key: (round?.key ?? 0) + 1,
      clues: drawRound(city.clues ?? []),
    });
  };
  /** The sounds of the game go the way of every other sound */
  const [ding, setDing] = useState<Ding | null>(null);
  const ring = useCallback((sound: Ding["sound"]) => setDing({ sound }), []);
  const go = (id: string) => {
    setPassport(false);
    enterWorld(id);
  };
  const time = (next: number | null) => {
    setPlaying(false);
    setHour(next);
    light(next ?? "live");
  };
  const makeSky = (next: WeatherChoice) => {
    setSkyChoice(next);
    setSky(next);
    if (next === "live") time(null);
  };

  // Esc closes the topmost thing. With nothing open it leaves the world.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const { key, metaKey, ctrlKey } = event;
      if ((metaKey || ctrlKey) && key.toLowerCase() === "k") {
        event.preventDefault();
        event.stopPropagation();
        setPassport((shown) => !shown);
        return;
      }
      if (key !== "Escape") return;
      if (postcard) setPostcard(null);
      else if (riding && !passport) controls.leaveRide();
      else if (chosen && !passport) open(null);
      else if (passport) setPassport(false);
      else if (findsOpen) setFindsOpen(false);
      else if (round) setRound(null);
      else if (skyOpen) setSkyOpen(false);
      else if (arrived && zoomed.current) {
        // Back out over the whole city, on the beacon it came from
        setArrived(null);
        setOpened(null);
        visit(null);
      } else leaveWorld();
      event.preventDefault();
      event.stopPropagation();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [
    postcard,
    chosen,
    passport,
    findsOpen,
    skyOpen,
    round,
    open,
    riding,
    controls,
    arrived,
    visit,
  ]);

  useEffect(() => {
    if (!skyOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!(event.target as Element)?.closest?.(".hud-side")) {
        setSkyOpen(false);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [skyOpen]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => onNotice(null), NOTICE);
    return () => clearTimeout(timer);
  }, [notice, onNotice]);

  const now = useClock(city.timezone);
  const { travel } = props;
  const leaving = !!travel && !travel.landed;
  useEffect(() => {
    if (leaving) ring("jet");
  }, [leaving, ring]);
  const takePostcard = () => {
    ring("shutter");
    const egg = city.easterEggs.find(({ meshName }) => meshName === "postcard");
    const isNew = !!egg && find(city.id, egg.id);
    if (egg && isNew) {
      onNotice({
        egg: egg.id,
        title: egg.label,
        text: egg.note ?? "Yours to keep.",
        isNew,
        key: Date.now(),
      });
    }
    const temperature = weather && `${Math.round(weather.temperatureC)}°C, `;
    const condition =
      sky === "live"
        ? weather && conditionNames[weather.condition]
        : skyNames[sky];
    setPostcard({
      time: `${hour === null ? now : clock(hour)} ${zoneOf(city.timezone)}`,
      weather: `${temperature ?? ""}${condition ?? "Clear"}`,
      place: placeOf(city),
    });
  };

  return (
    <div
      ref={root}
      className="hud"
      data-riding={riding ? "" : undefined}
      data-hunting={round ? "" : undefined}
      data-blueprint={blueprint ? "" : undefined}
      data-flying={leaving ? "" : undefined}
      inert={leaving}
    >
      <Lens canvas={controls.canvas} glow={glow} />

      {grouped && (
        <div role="group" aria-label="Districts">
          {groups.map((group) => (
            <button
              key={group.name}
              ref={(element) => {
                if (element) beacons.current.set(group.name, element);
                else beacons.current.delete(group.name);
              }}
              type="button"
              className="hud-beacon"
              data-open={opened === group.name || undefined}
              aria-label={`${group.name}: ${group.members.length} pins`}
              onPointerEnter={(event) => {
                if (event.pointerType !== "touch") setOpened(group.name);
              }}
              onFocus={() => setOpened(group.name)}
              onClick={() => flyTo(group)}
            >
              <span className="beacon-count" aria-hidden>
                {group.members.length}
              </span>
              <span aria-hidden>{group.name}</span>
            </button>
          ))}
        </div>
      )}
      <div role="group" aria-label="Pins on the map">
        {shown.map(({ id, category, title, thumbnailUrl }) => (
          <button
            key={id}
            ref={(element) => {
              if (element) pins.current.set(id, element);
              else pins.current.delete(id);
            }}
            type="button"
            className="hud-pin"
            data-category={category}
            aria-label={`${title}, ${category}`}
            aria-pressed={chosen === id}
            onClick={() => open(chosen === id ? null : id)}
          >
            <span className="pin-stem" aria-hidden />
            <span className="pin-mark">
              <Icon name={pinIcons[category]} />
              {thumbnailUrl && (
                <PinPicture src={thumbnailUrl} alt="" sizes="96px" />
              )}
            </span>
            <span className="pin-name" aria-hidden>
              {title}
            </span>
          </button>
        ))}
      </div>

      <PlaceCard
        city={city}
        now={now}
        hour={hour}
        sky={sky}
        weather={weather}
      />

      <div className="hud-side">
        <div className="hud-tools">
          <SoundButton
            city={city}
            controls={controls}
            notice={notice}
            ding={ding}
          />
          {!!city.clues?.length && (
            <button
              type="button"
              className="hud-chip hud-icon"
              aria-pressed={!!round}
              aria-label={`Play “Find it” in ${city.name}`}
              title="Find it: a game"
              onClick={() => (round ? setRound(null) : play())}
            >
              <Icon name="find" />
            </button>
          )}
          <button
            type="button"
            className="hud-chip hud-icon"
            aria-label={`Take a postcard of ${city.name}`}
            title="Take a postcard"
            onClick={takePostcard}
          >
            <Icon name="camera" />
          </button>
          {(blueprint || found.length >= DRAFTSMAN) && (
            <button
              type="button"
              className="hud-chip hud-icon"
              aria-pressed={blueprint}
              aria-keyshortcuts="W"
              aria-label="Blueprint of the city"
              title="Blueprint (W)"
              onClick={() => onBlueprint(!blueprint)}
            >
              <Icon name="wireframe" />
            </button>
          )}
          <DiscoveryChecklist
            city={city}
            open={findsOpen}
            onOpen={setFindsOpen}
          />
          <button
            type="button"
            className="hud-chip hud-view"
            aria-expanded={skyOpen}
            aria-label="View: pins, time and weather"
            title="Pins, time & weather"
            onClick={() => setSkyOpen(!skyOpen)}
          >
            View
            {(filter !== "all" || hour !== null || sky !== "live") && (
              <i className="ml-1 inline-block size-1.5 rounded-full bg-accent" aria-hidden />
            )}
          </button>
          <button
            type="button"
            className="hud-chip"
            aria-label="Close the city"
            title="Close city (Esc)"
            onClick={leaveWorld}
          >
            <span className="max-md:hidden">Close</span>
            <kbd className="num text-[11px] text-muted max-md:hidden">Esc</kbd>
            <span className="md:hidden">
              <Icon name="close" />
            </span>
          </button>
        </div>
        <div className="hud-controls" data-open={skyOpen || undefined}>
          <PinFilterBar
            filter={filter}
            onFilter={(next) => {
              const { category } =
                city.pins.find(({ id }) => id === chosen) ?? {};
              if (category && !passes(next, category)) open(null);
              setFilter(next);
            }}
          />
          <SkyControls
            hour={hour}
            now={hour ?? hourIn(city.timezone)}
            sky={sky}
            playing={playing}
            onPlay={() => {
              from.current = hour ?? hourIn(city.timezone);
              setPlaying(!playing);
            }}
            onHour={time}
            onSky={makeSky}
          />
        </div>
      </div>

      {blueprint && <TelemetryBadge telemetry={controls.telemetry} />}

      {riding && (
        <div className="hud-card hud-ride" role="status">
          <span>
            Riding: <b>{riding}</b>
          </span>
          <button
            type="button"
            className="pill-part"
            onClick={controls.leaveRide}
          >
            Exit <kbd className="num text-[11px] text-muted">Esc</kbd>
          </button>
        </div>
      )}

      {round && (
        <FindIt
          key={round.key}
          city={city.id}
          name={city.name}
          clues={round.clues}
          controls={controls}
          onSound={ring}
          onAgain={play}
          onClose={() => setRound(null)}
        />
      )}

      {notice && !postcard && !round && (
        <Toast
          key={notice.key}
          notice={notice}
          onClose={() => onNotice(null)}
        />
      )}
      <p role="status" className="sr-only">
        {notice && `${notice.title}. ${notice.text}`}
      </p>

      <CitySwitcherPill
        city={city}
        weather={weather}
        ready={cities.filter(isReady)}
        open={passport}
        onGo={go}
        onOpen={() => setPassport(!passport)}
      />

      {pin && (
        <PinDetailCard
          key={pin.id}
          id={`${city.id}:${pin.id}`}
          pin={pin}
          city={city.name}
          count={`${at + 1} / ${shown.length}`}
          onSound={ring}
          onStep={(by) =>
            open(shown[(at + by + shown.length) % shown.length].id)
          }
          onClose={() => open(null)}
        />
      )}
      {passport && (
        <PassportDrawer
          current={city.id}
          onGo={go}
          onClose={() => setPassport(false)}
        />
      )}
      {postcard && (
        <Postcard
          city={city}
          facts={postcard}
          snapshot={controls.snapshot}
          onClose={() => setPostcard(null)}
        />
      )}
    </div>
  );
}

const skyNames: Record<WeatherChoice, string> = {
  live: "Live",
  clear: "Clear",
  cloudy: "Cloudy",
  rain: "Rain",
  fog: "Fog",
};

interface PlaceCardProps {
  city: CityConfig;
  now: string;
  hour: number | null;
  sky: WeatherChoice;
  weather: LiveWeather | null;
}

/** Name, time, coordinates and weather. It always says whether they are real. */
function PlaceCard({ city, now, hour, sky, weather }: PlaceCardProps) {
  const preview = hour !== null || sky !== "live";
  return (
    <div className="hud-card hud-place">
      <h2 className="text-[26px] leading-none font-semibold tracking-[-0.02em] md:text-[38px]">
        {city.name}
      </h2>
      <p className="label mt-2.5 flex items-center gap-2">
        <span className="hud-badge" data-preview={preview || undefined}>
          {preview ? "Preview" : "Live"}
        </span>
        <span className="tabular-nums">
          {hour === null ? now : `Viewing ${clock(hour)}`}
        </span>
      </p>
      <p className="label mt-1.5 text-muted">{placeOf(city)}</p>
      {sky !== "live" ? (
        <p className="mt-1.5 text-[14px] leading-snug">
          {skyNames[sky]}, chosen by you
        </p>
      ) : weather ? (
        <p className="mt-1.5 flex items-center gap-1.5 text-[14px] leading-snug tabular-nums">
          <WeatherIcon condition={weather.condition} isDay={weather.isDay} />
          {Math.round(weather.temperatureC)}°C ·{" "}
          {conditionNames[weather.condition]}
          <span className="max-md:hidden">
            · {Math.round(weather.windSpeedKmh)} km/h{" "}
            {compass(weather.windDirectionDeg)}
          </span>
        </p>
      ) : (
        <p className="mt-1.5 text-[14px] leading-snug text-muted">
          Weather unavailable · sky simulated
        </p>
      )}
      <p className="hud-tagline mt-2 max-w-[34ch] text-[15px] leading-snug text-body max-md:hidden">
        {city.tagline}
      </p>
    </div>
  );
}

interface SkyControlsProps {
  hour: number | null;
  now: number;
  sky: WeatherChoice;
  playing: boolean;
  onPlay: () => void;
  onHour: (hour: number | null) => void;
  onSky: (sky: WeatherChoice) => void;
}

/** Moves the sun through today, and swaps the weather. Live puts both back. */
function SkyControls({
  hour,
  now,
  sky,
  playing,
  onPlay,
  onHour,
  onSky,
}: SkyControlsProps) {
  return (
    <div className="hud-card hud-sun">
      <div className="flex items-center gap-1 pr-2.5 pl-0.5">
        <button
          type="button"
          className="pill-part hud-play"
          aria-pressed={playing}
          aria-label="Play the whole day"
          title={playing ? "Pause" : "Play the whole day"}
          onClick={onPlay}
        >
          <Icon name={playing ? "pause" : "play"} />
        </button>
        <label className="flex grow items-center gap-3">
          <span className="sr-only">Time of day</span>
          <input
            type="range"
            min={0}
            max={23.75}
            step={0.25}
            value={Math.min(23.75, Math.round(now * 4) / 4)}
            aria-valuetext={clock(now)}
            onChange={(event) => onHour(Number(event.target.value))}
          />
          <span className="num w-[5ch] text-sm" aria-hidden>
            {clock(now)}
          </span>
        </label>
      </div>
      <div role="group" aria-label="Weather" className="hud-tabs">
        {(Object.keys(skyNames) as WeatherChoice[]).map((name) => (
          <button
            key={name}
            type="button"
            className="hud-tab"
            aria-pressed={sky === name && (name !== "live" || hour === null)}
            onClick={() => onSky(name)}
          >
            {skyNames[name]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** What the graphics card is doing, in the margin of the drawing */
function TelemetryBadge({
  telemetry,
}: {
  telemetry: WorldControls["telemetry"];
}) {
  const [read, setRead] = useState<Omit<Telemetry, "frames"> & { fps: number }>(
    () => ({ ...telemetry(), fps: 0 })
  );
  useEffect(() => {
    let { frames } = telemetry();
    let last = performance.now();
    const timer = setInterval(() => {
      const next = telemetry();
      const now = performance.now();
      const fps = Math.round(((next.frames - frames) * 1000) / (now - last));
      ({ frames } = next);
      last = now;
      setRead({ ...next, fps });
    }, 500);
    return () => clearInterval(timer);
  }, [telemetry]);
  const { fps, calls, triangles, geometries } = read;
  return (
    <dl className="hud-card hud-telemetry num">
      {(
        [
          ["FPS", fps],
          ["Draw calls", calls],
          ["Triangles", triangles],
          ["Geometries", geometries],
        ] as const
      ).map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value.toLocaleString("en-GB")}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A sound that belongs to no discovery. A new object plays it again. */
interface Ding {
  sound: SoundEffect;
}

/** Off until asked for. The browser remembers the choice. */
function SoundButton({
  city,
  controls,
  notice,
  ding,
}: Pick<CityHudProps, "city" | "controls" | "notice"> & {
  ding: Ding | null;
}) {
  const on = useSyncExternalStore(onSound, soundIsOn, () => false);
  const audio = useRef<ReturnType<typeof createAudio> | null>(null);
  const { ear, find, sing, hear } = controls;
  const { soundscape, instrument = "bells" } = city;
  useEffect(() => {
    if (!on) return;
    const playing = createAudio(soundscape ?? [], ear, { find, sing });
    audio.current = playing;
    hear({
      play: playing.play,
      note: (landmark) => playing.note(instrument, landmark),
    });
    return () => {
      hear(null);
      audio.current = null;
      playing.stop();
    };
  }, [on, soundscape, instrument, ear, find, sing, hear]);
  useEffect(() => {
    if (!notice) return;
    if (notice.sound) audio.current?.play(notice.sound);
  }, [notice]);
  useEffect(() => {
    if (ding) audio.current?.play(ding.sound);
  }, [ding]);
  return (
    <button
      type="button"
      className="hud-chip hud-icon"
      aria-pressed={on}
      aria-label="Sound of the city"
      title={on ? "Mute city sound" : "Turn on city sound"}
      onClick={() => setSound(!on)}
    >
      {on ? (
        <span className="hud-bars" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : (
        <Icon name="muted" />
      )}
    </button>
  );
}

function Toast({ notice, onClose }: { notice: Notice; onClose: () => void }) {
  return (
    <div className="hud-card hud-toast">
      {notice.isNew && (
        <span className="hud-star text-gold" aria-hidden>
          ✦
        </span>
      )}
      <div>
        <p className="text-[15px] leading-tight font-semibold">
          {notice.title}
        </p>
        <p className="mt-0.5 text-[14px] leading-snug text-body">
          {notice.text}
        </p>
      </div>
      <button
        type="button"
        className="pill-part"
        aria-label="Dismiss"
        title="Dismiss"
        onClick={onClose}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}

const STRIP = 560; // ms

/** The strip between two cities. It hides nothing and blocks nothing. */
function Flight({
  travel,
  onLanded,
}: Pick<CityHudProps, "onLanded"> & { travel: Travel }) {
  const landed: RefObject<() => void> = useRef(onLanded);
  useEffect(() => {
    landed.current = onLanded;
  });
  const [started] = useState(() => performance.now());
  useEffect(() => {
    if (!travel.landed) return;
    const rest = STRIP - (performance.now() - started);
    const timer = setTimeout(() => landed.current(), Math.max(120, rest));
    return () => clearTimeout(timer);
  }, [travel.landed, started]);

  const from = findCity(travel.from);
  const to = findCity(travel.to);
  if (!from || !to) return null;
  const km = Math.round(kmBetween(from, to));
  return (
    <p role="status" className="hud-card flight num">
      <span className="sr-only">
        Flying from {from.name} to {to.name},{" "}
      </span>
      <b aria-hidden>{from.iataCode}</b>
      <span className="flight-line" aria-hidden />
      <b aria-hidden>{to.iataCode}</b>
      <span>{km.toLocaleString("en-GB")} km</span>
    </p>
  );
}
