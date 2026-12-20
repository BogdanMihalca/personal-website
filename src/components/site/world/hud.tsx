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
import { hourNow, type WorldControls } from "../home/scene/live";
import { leaveWorld } from "./address";
import { find, foundSoFar, onFind } from "./finds";
import { Lens } from "./lens";

export interface HudProps {
  stop: Stop;
  finds: NonNullable<CityPack["finds"]>;
  controls: WorldControls;
}

const axis = (value: number, positive: string, negative: string) =>
  `${Math.abs(value).toFixed(2)}°${value >= 0 ? positive : negative}`;

const clock = (hour: number) =>
  `${String(Math.floor(hour) % 24).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;

/** Everything on top of the full-screen city. */
export function Hud({ stop, finds, controls }: HudProps) {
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

      <div className="hud-card hud-place">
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

      <Sun controls={controls} />
      <Route current={stop} />

      {chosen !== null && (
        <PhotoCard
          key={chosen}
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
function Sun({ controls }: { controls: WorldControls }) {
  const [hour, setHour] = useState<number | null>(null);
  const shown = hour ?? hourNow();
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
  return (
    <div className="relative">
      <button
        type="button"
        className="chip hud-chip"
        aria-expanded={open}
        aria-label={`Discoveries: ${count} of ${finds.length}`}
        onClick={() => setOpen(!open)}
      >
        <span className="text-gold" aria-hidden>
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
  return (
    <nav aria-label="Journey" className="hud-card hud-route">
      <ol>
        {journey.map((stop) => {
          const here = stop.id === current.id;
          return (
            <li key={stop.id} data-here={here || undefined}>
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
