"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { away } from "@/content/away";
import { home } from "@/site.config";
import { StationClock } from "../contact/station-clock";

interface TileProps {
  title: string;
  /** The drawing, or the clock */
  children: ReactNode;
  /** One concrete line; it changes when the button is pressed */
  line: ReactNode;
  action: string;
  onPress: () => void;
  /** Off for figures that change by themselves every second */
  announce?: boolean;
}

/** A card that answers one press. The button reaches over all of it. */
function Tile({
  title,
  children,
  line,
  action,
  onPress,
  announce = true,
}: TileProps) {
  return (
    <li className="away-tile plate small-art">
      {children}
      <h3 className="mt-3 text-[18px]">{title}</h3>
      <p
        className="mt-1 mb-4 text-[15px] leading-snug text-body"
        aria-live={announce ? "polite" : "off"}
      >
        {line}
      </p>
      <button type="button" onClick={onPress} className="tile-button">
        {action}
      </button>
    </li>
  );
}

export function CoffeeTile({ art }: { art: ReactNode }) {
  const [shots, setShots] = useState(0);
  return (
    <Tile
      title="Specialty coffee"
      line={away.shots[shots - 1] ?? away.brew ?? away.coffeeLine}
      action={
        shots === away.shots.length ? "Start the day over" : "Pull a shot"
      }
      onPress={() => setShots((shots + 1) % (away.shots.length + 1))}
    >
      {/* A new key plays the steam again */}
      <span key={shots} data-steaming={shots || undefined}>
        {art}
      </span>
    </Tile>
  );
}

const HILLS =
  "M2 46C18 44 22 30 36 28S54 40 68 34 86 6 104 10 128 40 146 40 170 30 178 26";

export function RunTile() {
  const [laps, setLaps] = useState(0);
  return (
    <Tile
      title="Hybrid training and running"
      line={away.training ?? away.trainingLine}
      action={laps ? "Another lap" : "Run the hills"}
      onPress={() => setLaps(laps + 1)}
    >
      <svg viewBox="0 0 180 56" className="hills" aria-hidden>
        <path
          d={`${HILLS}V54H2Z`}
          fill="color-mix(in oklab, var(--hill) 26%, transparent)"
        />
        <path
          d={HILLS}
          fill="none"
          stroke="var(--hill)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle
          key={laps}
          r="5"
          fill="var(--roof)"
          className="pacer"
          data-running={laps || undefined}
          style={{ offsetPath: `path("${HILLS}")` }}
        />
      </svg>
    </Tile>
  );
}

/** The next pass the status bar knows about; see status-bar.tsx */
function nextPass(): string {
  const list =
    document.querySelector<HTMLElement>("[data-passes]")?.dataset.passes;
  const passes: { start: number; direction: string; peak: number }[] =
    JSON.parse(list ?? "[]");
  const next = passes.find(({ start }) => start > Date.now());
  if (!next) return "No visible pass this week. It still flies over by day.";
  const when = new Intl.DateTimeFormat("en-GB", {
    timeZone: home.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(next.start);
  return `Next pass ${when}. Rises ${next.direction}, up to ${next.peak}°.`;
}

const round = (value: number) => Math.round(value).toLocaleString("en-GB");

export function SpaceTile({ art }: { art: ReactNode }) {
  const [live, setLive] = useState("Listening for the station…");
  const [pass, setPass] = useState<string | null>(null);
  const root = useRef<HTMLSpanElement>(null);

  // Works out the orbit only while the card is on screen
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let left = false;
    let locate: Awaited<
      ReturnType<(typeof import("@/lib/iss-live"))["watchIss"]>
    >;
    const update = () => {
      const at = locate(new Date());
      if (at)
        setLive(
          `ISS ${round(at.rangeKm)} km from ${home.city}, at ${round(at.speedKmh)} km/h.`
        );
    };
    const observer = new IntersectionObserver(async ([{ isIntersecting }]) => {
      clearInterval(timer);
      timer = undefined;
      if (!isIntersecting) return;
      try {
        locate ??= await (await import("@/lib/iss-live")).watchIss();
        if (left || timer) return;
        update();
        timer = setInterval(update, 1000);
      } catch {
        setLive("Orbit data is resting. Back soon.");
      }
    });
    if (root.current) observer.observe(root.current);
    return () => {
      left = true;
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <Tile
      title="Space and where tech goes next"
      line={<span className="tabular-nums">{pass ?? live}</span>}
      action={pass ? "Where is it now?" : "When is the next pass?"}
      onPress={() => setPass(pass ? null : nextPass())}
      announce={pass !== null}
    >
      <span ref={root} className="orbit-art">
        {art}
      </span>
    </Tile>
  );
}

const clock = (hour: number) => {
  const minutes = Math.round(hour * 60);
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
};

export function CityTile({
  sunrise,
  sunset,
}: {
  sunrise: number;
  sunset: number;
}) {
  const [sun, setSun] = useState(false);
  return (
    <Tile
      title={`Exploring ${home.city}`}
      line={
        sun
          ? `Sun up ${clock(sunrise)}, down ${clock(sunset)} today.`
          : "The arc shows where the sun or moon stands right now."
      }
      action={sun ? "Back to now" : "How long is the day?"}
      onPress={() => setSun(!sun)}
    >
      <StationClock
        timeZone={home.timeZone}
        label={`${home.city} now`}
        note={false}
        sunrise={sunrise}
        sunset={sunset}
      />
    </Tile>
  );
}
