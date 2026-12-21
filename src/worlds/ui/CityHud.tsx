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
  Travel,
  WorldControls,
  WorldFrame,
} from "@/components/site/home/scene/live";
import { hourNow } from "@/components/site/home/scene/live";
import { enterWorld, leaveWorld } from "../core/address";
import {
  createAudio,
  onSound,
  setSound,
  soundIsOn,
} from "../core/audioManager";
import { find } from "../core/finds";
import { cities, findCity, isReady, kmBetween } from "../core/registry";
import { glassFor } from "../core/timeOfDay";
import type { CityConfig, LiveWeather, PinCategory } from "../core/types";
import {
  compass,
  conditionNames,
  type WeatherChoice,
} from "../core/weatherService";
import { CitySwitcherPill } from "./CitySwitcherPill";
import { DiscoveryChecklist } from "./DiscoveryChecklist";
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

const axis = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(2)}°${value >= 0 ? positive : negative}`;
const placeOf = ({ coordinates: { lat, lng } }: CityConfig) =>
  `${axis(lat, "N", "S")} ${axis(lng, "E", "W")}`;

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
  const { city, travel, onLanded } = props;
  return (
    <>
      {/* A new city starts over: live light, no pin open */}
      <Panel key={city.id} {...props} />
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

function Panel(props: CityHudProps) {
  const { city, controls, weather, notice, onNotice } = props;
  const { follow, visit, reveal, light, weather: setSky } = controls;
  const root = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const glow = useRef<((night: number) => void) | null>(null);

  const [filter, setFilter] = useState<PinFilter>("all");
  const [chosen, setChosen] = useState<string | null>(null);
  const [findsOpen, setFindsOpen] = useState(false);
  const [passport, setPassport] = useState(false);
  const [skyOpen, setSkyOpen] = useState(false);
  const [postcard, setPostcard] = useState<PostcardFacts | null>(null);
  const [hour, setHour] = useState<number | null>(null);
  const [sky, setSkyChoice] = useState<WeatherChoice>("live");

  const shown = useMemo(
    () => city.pins.filter(({ category }) => passes(filter, category)),
    [city, filter]
  );
  const at = shown.findIndex(({ id }) => id === chosen);
  const pin = shown[at];

  // Plain styles and no state: this runs after every frame
  useEffect(() => {
    const world = root.current!.closest<HTMLElement>("[data-world]");
    follow(({ pins: places, zoom, night }: WorldFrame) => {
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
      const glass = glassFor(night);
      if (world && world.dataset.glass !== glass) world.dataset.glass = glass;
      glow.current?.(night);
    });
    return () => {
      follow(null);
      delete world?.dataset.glass;
    };
  }, [follow, city]);

  const open = useCallback(
    (id: string | null) => {
      if (id === null && chosen) pins.current.get(chosen)?.focus();
      setChosen(id);
      visit(id);
      const { egg } = city.pins.find((pin) => pin.id === id) ?? {};
      if (egg) reveal(egg);
    },
    [chosen, visit, reveal, city]
  );
  const go = (id: string) => {
    setPassport(false);
    enterWorld(id);
  };
  const time = (next: number | null) => {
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
      else if (chosen && !passport) open(null);
      else if (passport) setPassport(false);
      else if (findsOpen) setFindsOpen(false);
      else if (skyOpen) setSkyOpen(false);
      else return;
      event.preventDefault();
      event.stopPropagation();
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [postcard, chosen, passport, findsOpen, skyOpen, open]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => onNotice(null), NOTICE);
    return () => clearTimeout(timer);
  }, [notice, onNotice]);

  const now = useClock(city.timezone);
  const takePostcard = () => {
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
    <div ref={root} className="hud">
      <Lens canvas={controls.canvas} glow={glow} />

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
          <SoundButton city={city} controls={controls} notice={notice} />
          <button
            type="button"
            className="hud-chip hud-icon"
            aria-label={`Take a postcard of ${city.name}`}
            onClick={takePostcard}
          >
            <Icon name="camera" />
          </button>
          <DiscoveryChecklist
            city={city}
            open={findsOpen}
            onOpen={setFindsOpen}
          />
          <button
            type="button"
            className="hud-chip hud-view"
            aria-expanded={skyOpen}
            onClick={() => setSkyOpen(!skyOpen)}
          >
            View
          </button>
          <button
            type="button"
            className="hud-chip"
            aria-label="Close the city"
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
            now={hour ?? hourNow(city.timezone)}
            sky={sky}
            onHour={time}
            onSky={makeSky}
          />
        </div>
      </div>

      {notice && !postcard && (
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
          pin={pin}
          city={city.name}
          count={`${at + 1} / ${shown.length}`}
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
      <h2 className="text-[26px] leading-none font-bold tracking-[-0.02em] md:text-[38px]">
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
      ) : (
        weather && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[14px] leading-snug tabular-nums">
            <WeatherIcon condition={weather.condition} isDay={weather.isDay} />
            {Math.round(weather.temperatureC)}°C ·{" "}
            {conditionNames[weather.condition]}
            <span className="max-md:hidden">
              · {Math.round(weather.windSpeedKmh)} km/h{" "}
              {compass(weather.windDirectionDeg)}
            </span>
          </p>
        )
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
  onHour: (hour: number | null) => void;
  onSky: (sky: WeatherChoice) => void;
}

/** Moves the sun through today, and swaps the weather. Live puts both back. */
function SkyControls({ hour, now, sky, onHour, onSky }: SkyControlsProps) {
  return (
    <div className="hud-card hud-sun">
      <label className="flex items-center gap-3 px-2.5">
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

/** Off until asked for. The browser remembers the choice. */
function SoundButton({
  city,
  controls,
  notice,
}: Pick<CityHudProps, "city" | "controls" | "notice">) {
  const on = useSyncExternalStore(onSound, soundIsOn, () => false);
  const audio = useRef<ReturnType<typeof createAudio> | null>(null);
  const { ear } = controls;
  useEffect(() => {
    if (!on) return;
    const playing = createAudio(city.soundscape ?? [], ear);
    audio.current = playing;
    return () => {
      audio.current = null;
      playing.stop();
    };
  }, [on, city, ear]);
  useEffect(() => {
    if (!notice) return;
    const { sound, egg } = notice;
    if (sound || egg) audio.current?.play(sound ?? "chime");
  }, [notice]);
  return (
    <button
      type="button"
      className="hud-chip hud-icon"
      aria-pressed={on}
      aria-label="Sound of the city"
      onClick={() => setSound(!on)}
    >
      <Icon name={on ? "sound" : "muted"} />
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
