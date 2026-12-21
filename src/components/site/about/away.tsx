"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { away } from "@/content/away";
import type { PassBook } from "@/lib/iss-passes";
import { home, person } from "@/site.config";
import { Countdown } from "../countdown";
import { passTime, useNextPass } from "../use-pass";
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
  /** A way out of the card, next to the button */
  link?: { href: string; label: string };
}

/** A card that answers one press. The button reaches over all of it. */
function Tile({
  title,
  children,
  line,
  action,
  onPress,
  announce = true,
  link,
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
      <span className="mt-auto">
        <button type="button" onClick={onPress} className="tile-button">
          {action}
        </button>
        {link && (
          // Over the button, which reaches across the whole card
          <a
            href={link.href}
            className="text-link relative z-1 ml-5 text-[15px]"
          >
            {link.label}
          </a>
        )}
      </span>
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
      line={
        laps
          ? away.laps[(laps - 1) % away.laps.length]
          : (away.training ?? away.trainingLine)
      }
      action={laps ? "Another lap" : "Run the hills"}
      onPress={() => setLaps(laps + 1)}
      link={
        person.strava ? { href: person.strava, label: "Strava" } : undefined
      }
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

const round = (value: number) => Math.round(value).toLocaleString("en-GB");

export function SpaceTile({
  art,
  book,
}: {
  art: ReactNode;
  book?: PassBook;
}) {
  const [live, setLive] = useState("Listening for the station…");
  const [asked, setAsked] = useState(false);
  const { pass } = useNextPass(book);
  const root = useRef<HTMLSpanElement>(null);

  // Works out the orbit only while the card is on screen
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let left = false;
    let visible = false;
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
      visible = isIntersecting;
      clearInterval(timer);
      timer = undefined;
      if (!isIntersecting) return;
      try {
        locate ??= await (await import("@/lib/iss-live")).watchIss();
        if (left || !visible || timer) return;
        update();
        timer = setInterval(update, 1000);
      } catch {
        if (!left) setLive("Orbit data is resting. Back soon.");
      }
    });
    if (root.current) observer.observe(root.current);
    return () => {
      left = true;
      visible = false;
      observer.disconnect();
      clearInterval(timer);
    };
  }, []);

  return (
    <Tile
      title="Space and where tech goes next"
      line={
        <span className="tabular-nums">
          {!asked ? (
            live
          ) : pass ? (
            <>
              Next pass {passTime(pass)}, look {pass.direction}, up to{" "}
              {pass.peak}°.{" "}
              <span className="num text-[13px] whitespace-nowrap text-ink">
                <Countdown book={book} />
              </span>
            </>
          ) : (
            "No visible pass this week. It still flies over by day."
          )}
        </span>
      }
      action={asked ? "Where is it now?" : "When is the next pass?"}
      onPress={() => setAsked(!asked)}
      announce={false}
    >
      <span ref={root} className="orbit-art" data-asked={asked || undefined}>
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

const hoursAndMinutes = (hours: number) => {
  const minutes = Math.round(hours * 60);
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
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
          ? `${hoursAndMinutes(sunset - sunrise)} of daylight: up ${clock(sunrise)}, down ${clock(sunset)}.`
          : "The arc shows where the sun or moon stands right now."
      }
      action={sun ? "Back to now" : "How long is the day?"}
      onPress={() => setSun(!sun)}
    >
      <StationClock
        timeZone={home.timeZone}
        label={`${home.city} now`}
        note={false}
        wholeDay={sun}
        sunrise={sunrise}
        sunset={sunset}
      />
    </Tile>
  );
}
