import { useSyncExternalStore } from "react";
import { countFound, foundOnServer, foundSoFar, onFind } from "../core/finds";
import type { CityConfig, LiveWeather } from "../core/types";
import { Icon } from "./icons";

interface Props {
  city: CityConfig;
  weather: LiveWeather | null;
  /** The cities one can visit */
  ready: CityConfig[];
  open: boolean;
  onGo: (city: string) => void;
  onOpen: () => void;
}

/** The stub of the boarding pass: where one is, and the way to everywhere else */
export function CitySwitcherPill(props: Props) {
  const { city, weather, ready, open, onGo, onOpen } = props;
  const found = useSyncExternalStore(onFind, foundSoFar, foundOnServer);
  const at = ready.findIndex(({ id }) => id === city.id);
  const step = (by: number) => ready[(at + by + ready.length) % ready.length];
  const arrow = (by: 1 | -1) => (
    <button
      type="button"
      className="pill-part"
      disabled={ready.length < 2}
      aria-label={`Fly to ${step(by).name}`}
      title={`Fly to ${step(by).name}`}
      onClick={() => onGo(step(by).id)}
    >
      <Icon name={by > 0 ? "right" : "left"} />
    </button>
  );
  return (
    <nav aria-label="Cities" className="hud-card hud-pill">
      {arrow(-1)}
      <button
        type="button"
        className="pill-part pill-stub"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onOpen}
      >
        <b className="num">{city.iataCode}</b>
        <span className="font-semibold">{city.name}</span>
        {weather && (
          <span className="tabular-nums">
            {Math.round(weather.temperatureC)}°C
          </span>
        )}
        <span className="tabular-nums">
          {countFound(found, city)}/{city.easterEggs.length}
          <span className="sr-only"> secrets found. Open the flight log</span>
        </span>
      </button>
      {arrow(1)}
    </nav>
  );
}
