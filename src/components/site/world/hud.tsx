"use client";

import { getImageProps } from "next/image";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { isOpen, journey, type Photo, type Stop } from "@/content/journey";
import type { CityPack } from "@/scenes/types";
import { LocalTime } from "../local-time";
import { hourNow, type Travel, type WorldControls } from "../home/scene/live";
import { leaveWorld } from "./address";
import { find, foundSoFar, onFind } from "./finds";
import { Lens } from "./lens";

export interface HudProps {
  stop: Stop;
  finds: NonNullable<CityPack["finds"]>;
  controls: WorldControls;
  travel: Travel | null;
  /** The clouds hide the screen: time to build the next city */
  onCover(): void;
  onLanded(): void;
}

const axis = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(2)}°${value >= 0 ? positive : negative}`;

const clock = (hour: number) =>
  `${String(Math.floor(hour) % 24).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;

/** Everything on top of the full-screen city. */
export function Hud(props: HudProps) {
  const { stop, finds, controls, travel } = props;
  const { photos } = stop;
  const [chosen, setChosen] = useState<number | null>(null);
  const [pinsShown, setPinsShown] = useState(true);
  const pins = useRef<(HTMLButtonElement | null)[]>([]);

  // Plain styles and no state: this runs after every frame
  const { follow, visit } = controls;
  const glow = useRef<((night: number) => void) | null>(null);
  useEffect(() => {
    follow((frame) => {
      frame.pins.forEach(({ x, y, onScreen }, i) => {
        const pin = pins.current[i];
        if (!pin) return;
        pin.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        pin.style.visibility = onScreen ? "" : "hidden";
      });
      glow.current?.(frame.night);
    });
    return () => follow(null);
  }, [follow]);

  // A new city: its card comes in again
  const placeCard = useRef<HTMLDivElement>(null);
  useEffect(() => {
    find(`visited:${stop.id}`);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    placeCard.current?.animate(
      [{ opacity: 0, transform: "translateY(16px)" }, {}],
      { duration: 320, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
    );
  }, [stop.id]);
  // A new city starts with the whole view and no photo open
  const [seen, setSeen] = useState(stop.id);
  if (seen !== stop.id) {
    setSeen(stop.id);
    setChosen(null);
  }

  const open = (index: number | null) => {
    if (index !== null) find("photo");
    else if (chosen !== null) pins.current[chosen]?.focus();
    setChosen(index);
    visit(index);
  };

  return (
    <div
      className="hud"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || chosen === null) return;
        event.stopPropagation(); // the first Esc only closes the photo
        open(null);
      }}
    >
      <Lens canvas={controls.canvas} glow={glow} />

      <div ref={placeCard} className="hud-card hud-place">
        <h2 className="text-[26px] leading-none font-bold tracking-[-0.02em] md:text-[38px]">
          {stop.city}
        </h2>
        <p className="label mt-2 text-muted">
          <LocalTime timeZone={stop.timeZone} /> · {axis(stop.lat, "N", "S")}{" "}
          {axis(stop.lon, "E", "W")}
        </p>
        <p className="mt-1.5 max-w-[34ch] text-[15px] leading-snug text-body max-md:hidden">
          {stop.story}
        </p>
      </div>

      <div className="hud-tools">
        {photos.length > 0 && (
          <button
            type="button"
            className="chip hud-chip"
            aria-pressed={pinsShown}
            onClick={() => {
              setPinsShown(!pinsShown);
              if (pinsShown && chosen !== null) open(null);
            }}
          >
            Photos
          </button>
        )}
        {finds.length > 0 && <Finds finds={finds} />}
        <button type="button" className="chip hud-chip" onClick={leaveWorld}>
          Close
          <kbd className="num text-[11px] text-muted max-md:hidden">Esc</kbd>
        </button>
      </div>

      {pinsShown && (
        <div role="group" aria-label="Photos on the map">
          {photos.map((photo, i) => (
            <button
              key={photo.id}
              ref={(element) => {
                pins.current[i] = element;
              }}
              type="button"
              className="hud-pin"
              aria-label={`Photo: ${photo.place}`}
              aria-pressed={chosen === i}
              onClick={() => open(chosen === i ? null : i)}
            >
              <Picture photo={photo} sizes="64px" />
            </button>
          ))}
        </div>
      )}

      <Sun
        key={`sun-${stop.id}`}
        controls={controls}
        timeZone={stop.timeZone}
      />
      <Route current={stop} />

      {travel && (
        <Flight
          key={`flight-${travel.to}`}
          travel={travel}
          onCover={props.onCover}
          onLanded={props.onLanded}
        />
      )}

      {chosen !== null && photos[chosen] && (
        <PhotoCard
          key={`photo-${stop.id}-${chosen}`}
          photo={photos[chosen]}
          stop={stop}
          count={`${chosen + 1} / ${photos.length}`}
          onStep={(by) => open((chosen + by + photos.length) % photos.length)}
          onClose={() => open(null)}
        />
      )}
    </div>
  );
}

function Picture({ photo, sizes }: { photo: Photo; sizes: string }) {
  const { src, width, height, alt } = photo;
  // Only the attributes: the Image component brings more code than it is worth
  const { props } = getImageProps({ src, width, height, sizes, alt });
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={alt} />;
}

interface PhotoCardProps {
  photo: Photo;
  stop: Stop;
  count: string;
  onStep: (by: number) => void;
  onClose: () => void;
}

function PhotoCard({ photo, stop, count, onStep, onClose }: PhotoCardProps) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus({ preventScroll: true }), []);

  return (
    <section className="hud-card hud-photo" aria-label={photo.place}>
      <div className="relative">
        <Picture photo={photo} sizes="(min-width: 720px) 400px, 100vw" />
        {photo.placeholder && (
          <span className="absolute top-3 left-3 rounded-md bg-surface px-2 py-1 text-[13px] font-medium text-ink">
            Placeholder
          </span>
        )}
      </div>
      <div className="p-4 md:p-5">
        <p className="label text-muted">
          {photo.place}, {stop.city}
          {photo.when && ` · ${photo.when}`}
        </p>
        <p className="mt-1.5 text-[17px] leading-snug">{photo.caption}</p>
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            className="chip hud-chip"
            onClick={() => onStep(-1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="chip hud-chip"
            onClick={() => onStep(1)}
          >
            Next
          </button>
          <span className="label grow text-center text-muted">{count}</span>
          <button
            ref={close}
            type="button"
            className="chip hud-chip"
            onClick={onClose}
          >
            Back<span className="sr-only"> to the city</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/** Moves the sun over the city through today. */
function Sun({
  controls,
  timeZone,
}: {
  controls: WorldControls;
  timeZone: string;
}) {
  const [hour, setHour] = useState<number | null>(null);
  const shown = hour ?? hourNow(timeZone);
  return (
    <div className="hud-card hud-sun">
      <label className="flex grow items-center gap-3">
        <span className="sr-only">Time of day</span>
        <input
          type="range"
          min={0}
          max={23.75}
          step={0.25}
          value={Math.round(shown * 4) / 4}
          aria-valuetext={clock(shown)}
          style={{ "--at": shown / 24 } as CSSProperties}
          onChange={(event) => {
            const next = Number(event.target.value);
            setHour(next);
            controls.light(next);
            if (next < 5 || next > 22) find("night");
          }}
        />
        <span className="num w-[5ch] text-sm" aria-hidden>
          {clock(shown)}
        </span>
      </label>
      <button
        type="button"
        className="chip hud-chip"
        aria-pressed={hour === null}
        onClick={() => {
          setHour(null);
          controls.light("live");
        }}
      >
        Live
      </button>
    </div>
  );
}

function Finds({ finds }: Pick<HudProps, "finds">) {
  const found = useSyncExternalStore(onFind, foundSoFar);
  const [open, setOpen] = useState(false);
  const count = finds.filter(({ id }) => found.includes(id)).length;
  // The star jumps whenever something new is found
  const [last, setLast] = useState(count);
  const [bumps, setBumps] = useState(0);
  if (count !== last) {
    setLast(count);
    if (count > last) setBumps(bumps + 1);
  }
  return (
    <div className="relative">
      <button
        type="button"
        className="chip hud-chip"
        aria-expanded={open}
        aria-label={`Discoveries: ${count} of ${finds.length}`}
        onClick={() => setOpen(!open)}
      >
        <span key={bumps} className="hud-star text-gold" aria-hidden>
          ✦
        </span>
        <span className="num">
          {count}/{finds.length}
        </span>
      </button>
      {open && (
        <ul className="hud-card hud-finds" aria-label="Discoveries">
          {finds.map(({ id, title, hint }) => {
            const done = found.includes(id);
            return (
              <li key={id} className={done ? "" : "text-muted"}>
                <span aria-hidden>{done ? "✦" : "·"}</span>
                {done ? title : hint}
                {done && <span className="sr-only"> (found)</span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** The journey, with the cities one can visit and the ones still to come. */
function Route({ current }: { current: Stop }) {
  const found = useSyncExternalStore(onFind, foundSoFar);
  return (
    <nav aria-label="Journey" className="hud-card hud-route">
      <ol>
        {journey.map((stop) => {
          const here = stop.id === current.id;
          return (
            <li
              key={stop.id}
              data-here={here || undefined}
              data-visited={found.includes(`visited:${stop.id}`) || undefined}
            >
              <i aria-hidden />
              {isOpen(stop) ? (
                <a
                  href={`#world/${stop.id}`}
                  aria-current={here ? "location" : undefined}
                  className="font-semibold"
                >
                  {stop.city}
                </a>
              ) : (
                <span className="text-muted">{stop.city}</span>
              )}
              <small>{isOpen(stop) ? stop.relation : "Coming soon"}</small>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const RADIUS_KM = 6371;
/** The distance between two cities over the Earth, in kilometres */
function distance(from: Stop, to: Stop) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(rad(to.lat - from.lat) / 2) ** 2 +
    Math.cos(rad(from.lat)) *
      Math.cos(rad(to.lat)) *
      Math.sin(rad(to.lon - from.lon) / 2) ** 2;
  return Math.round(2 * RADIUS_KM * Math.asin(Math.sqrt(a)));
}

const SWEEP = 900; // ms until the clouds cover everything
const FLIGHT = 2200;

interface FlightProps {
  travel: Travel;
  onCover(): void;
  onLanded(): void;
}

/**
 * Clouds sweep across while a small plane follows the arc to the next city.
 * A click skips it; without motion it only takes as long as the build.
 */
function Flight({ travel, onCover, onLanded }: FlightProps) {
  const from = journey.find(({ id }) => id === travel.from);
  const to = journey.find(({ id }) => id === travel.to);
  const [quick] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [started] = useState(() => performance.now());
  const [skipped, setSkipped] = useState(quick);
  const [leaving, setLeaving] = useState(false);
  const cover = useRef(onCover);
  const landed = useRef(onLanded);
  useEffect(() => {
    cover.current = onCover;
    landed.current = onLanded;
  });

  useEffect(() => {
    const timer = setTimeout(() => cover.current(), skipped ? 0 : SWEEP);
    return () => clearTimeout(timer);
  }, [skipped]);
  useEffect(() => {
    if (!travel.landed) return;
    const rest = skipped ? 0 : FLIGHT - 700 - (performance.now() - started);
    const out = setTimeout(() => setLeaving(true), Math.max(0, rest));
    const done = setTimeout(
      () => landed.current(),
      Math.max(0, rest) + (skipped ? 0 : 700)
    );
    return () => {
      clearTimeout(out);
      clearTimeout(done);
    };
  }, [travel.landed, skipped, started]);

  if (!from || !to) return null;
  return (
    <div
      className="flight"
      data-landed={travel.landed || undefined}
      data-leaving={leaving || undefined}
      data-quick={skipped || undefined}
      onClick={() => setSkipped(true)}
    >
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} style={{ "--i": i } as CSSProperties} />
      ))}
      <svg viewBox="0 0 400 120" aria-hidden>
        <path className="flight-arc" d="M20 105Q200-30 380 105" />
        <path className="flight-plane" d="M-7-4 7 0-7 4-4 0Z" />
      </svg>
      <p role="status" className="flight-text">
        <span className="text-[22px] font-semibold md:text-[30px]">
          {from.city} → {to.city}
        </span>
        <span className="label mt-2 block text-muted">
          {distance(from, to).toLocaleString("en-GB")} km ·{" "}
          <LocalTime timeZone={to.timeZone} /> there
        </span>
        <span className="sr-only">Flying to {to.city}</span>
      </p>
    </div>
  );
}
