import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { countFound, foundOnServer, foundSoFar, onFind } from "../core/finds";
import { cities, findCity, isReady, kmBetween } from "../core/registry";
import {
  countSolved,
  onSolve,
  solvedOnServer,
  solvedSoFar,
} from "../core/quizzes";
import type { CityChapter, CityConfig, LiveWeather } from "../core/types";
import { conditionNames, getWeather } from "../core/weatherService";
import { Icon, StampMark, WeatherIcon } from "./icons";
import { useClock } from "./use-clock";

type Tab = "all" | "lived" | "travel";
const tabs: [Tab, string][] = [
  ["all", "All"],
  ["lived", "Lived & Origin"],
  ["travel", "Travel"],
];
const chapters: Record<CityChapter, string> = {
  origin: "Origin",
  home: "Home",
  lived: "Lived",
  travel: "Travel",
};
const inTab = (tab: Tab, { chapter }: CityConfig) =>
  tab === "all" || (tab === "travel") === (chapter === "travel");

/** Accents do not matter: "crisul" finds "Crișul" */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

interface Props {
  current: string;
  onGo: (city: string) => void;
  onClose: () => void;
}

/** Every city as a boarding pass. Finished ones carry their stamp. */
export function PassportDrawer({ current, onGo, onClose }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState<Record<string, LiveWeather | null>>(
    {}
  );
  const found = useSyncExternalStore(onFind, foundSoFar, foundOnServer);

  const solved = useSyncExternalStore(onSolve, solvedSoFar, solvedOnServer);

  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    search.current?.focus({ preventScroll: true });
    return () => {
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    let closed = false;
    for (const city of cities) {
      void getWeather(city).then((report) => {
        if (!closed) setWeather((all) => ({ ...all, [city.id]: report }));
      });
    }
    return () => {
      closed = true;
    };
  }, []);

  const words = plain(query).split(/\s+/).filter(Boolean);
  const shown = cities.filter((city) => {
    const text = plain(
      `${city.name} ${city.country} ${city.iataCode} ${city.subtitle} ${city.tagline}`
    );
    return inTab(tab, city) && words.every((word) => text.includes(word));
  });
  const total = cities.reduce((sum, city) => sum + city.easterEggs.length, 0);
  const all = cities.reduce((sum, city) => sum + countFound(found, city), 0);

  return (
    <div
      className="passport"
      data-passport
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="passport-title"
        data-lenis-prevent
        className="hud-card passport-panel"
        onKeyDown={(event) => {
          // Tab stays inside while it is open
          if (event.key !== "Tab") return;
          const stops = [
            ...panel.current!.querySelectorAll<HTMLElement>(
              "button:not(:disabled), input"
            ),
          ];
          const end = event.shiftKey ? stops[0] : stops.at(-1);
          if (document.activeElement !== end) return;
          event.preventDefault();
          (event.shiftKey ? stops.at(-1) : stops[0])?.focus();
        }}
      >
        <header className="passport-head">
          <div className="flex items-baseline gap-3">
            <h2
              id="passport-title"
              className="text-[24px] leading-none font-bold tracking-[-0.02em] md:text-[28px]"
            >
              Flight Log
            </h2>
            <p className="label text-muted">
              <span className="tabular-nums">
                {all}/{total}
              </span>{" "}
              secrets
            </p>
            <button
              type="button"
              className="hud-chip hud-icon ml-auto"
              aria-label="Close the flight log"
              title="Close (Esc)"
              onClick={onClose}
            >
              <Icon name="close" />
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <div role="group" aria-label="Chapters" className="hud-tabs">
              {tabs.map(([id, name]) => (
                <button
                  key={id}
                  type="button"
                  className="hud-tab"
                  aria-pressed={tab === id}
                  onClick={() => setTab(id)}
                >
                  {name}
                </button>
              ))}
            </div>
            <label className="passport-search">
              <Icon name="search" />
              <span className="sr-only">Search cities</span>
              <input
                ref={search}
                type="search"
                value={query}
                placeholder="City, country or code"
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  const [first] = shown.filter(isReady);
                  if (event.key === "Enter" && words.length && first) {
                    onGo(first.id);
                  }
                }}
              />
            </label>
          </div>
        </header>
        <ul className="passport-list grid grid-cols-1 gap-3 md:grid-cols-2">
          {shown.map((city) => (
            <li key={city.id}>
              <Ticket
                city={city}
                weather={weather[city.id]}
                found={countFound(found, city)}
                quizzes={countSolved(solved, city)}
                from={city.id === current ? undefined : findCity(current)}
                here={city.id === current}
                onGo={() => onGo(city.id)}
              />
            </li>
          ))}
        </ul>
        {shown.length === 0 && (
          <p role="status" className="px-5 pb-8 text-[15px] text-muted">
            No flight with that name yet.
          </p>
        )}
      </div>
    </div>
  );
}

function Ticket({
  city,
  weather,
  found,
  quizzes,
  from,
  here,
  onGo,
}: {
  city: CityConfig;
  weather: LiveWeather | null | undefined;
  found: number;
  quizzes: { done: number; total: number };
  /** The city one would leave from */
  from?: CityConfig;
  here: boolean;
  onGo: () => void;
}) {
  const time = useClock(city.timezone);
  const total = city.easterEggs.length;
  const done = total > 0 && found === total;
  const open = isReady(city);
  return (
    <button
      type="button"
      className="ticket"
      disabled={!open}
      aria-current={here ? "location" : undefined}
      onClick={onGo}
    >
      <span className="ticket-notch" aria-hidden />
      <span className="ticket-notch" aria-hidden />
      <span className="ticket-main">
        <span className="flex items-start justify-between gap-2">
          <span className="ticket-code num">{city.iataCode}</span>
          <span className="flex flex-wrap justify-end gap-1.5">
            {here && (
              <span className="hud-tag" data-current>
                Current
              </span>
            )}
            <span className="hud-tag">{chapters[city.chapter]}</span>
          </span>
        </span>
        <span className="mt-1.5 block text-[17px] leading-tight font-semibold">
          {city.name}
          <span className="font-normal text-muted">, {city.country}</span>
        </span>
        <span className="mt-2 flex items-center gap-3 text-[14px] text-body tabular-nums">
          <span>{time}</span>
          {weather && (
            <span className="inline-flex items-center gap-1.5">
              <WeatherIcon
                condition={weather.condition}
                isDay={weather.isDay}
              />
              <span className="sr-only">
                {conditionNames[weather.condition]},
              </span>
              {Math.round(weather.temperatureC)}°C
            </span>
          )}
        </span>
        <span className="ticket-way num">
          {from
            ? `${from.iataCode} → ${city.iataCode} · ${Math.round(kmBetween(from, city)).toLocaleString("en-GB")} km`
            : "You are here"}
        </span>
      </span>
      <span className="ticket-stub" data-done={done || undefined}>
        <StampMark icon={city.stampIcon} />
        <span className="label tabular-nums">
          {open ? `${found}/${total}` : "Scheduled"}
          {open && <span className="sr-only"> secrets found</span>}
        </span>
        {open && quizzes.total > 0 && (
          <span className="label text-muted tabular-nums">
            {quizzes.done}/{quizzes.total} <span aria-hidden>?</span>
            <span className="sr-only">questions answered</span>
          </span>
        )}
        {done && (
          <span className="ticket-mark label" aria-hidden>
            Complete
          </span>
        )}
      </span>
    </button>
  );
}
