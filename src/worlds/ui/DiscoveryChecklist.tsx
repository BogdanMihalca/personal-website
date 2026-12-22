import { useState, useSyncExternalStore } from "react";
import {
  countFound,
  foundOnServer,
  foundSoFar,
  isFound,
  onFind,
} from "../core/finds";
import {
  countSolved,
  onSolve,
  solvedOnServer,
  solvedSoFar,
} from "../core/quizzes";
import type { CityConfig } from "../core/types";

/** The easter eggs of a city: hints first, names once they are found. */
export function DiscoveryChecklist({
  city,
  open,
  onOpen,
}: {
  city: CityConfig;
  open: boolean;
  onOpen: (open: boolean) => void;
}) {
  const found = useSyncExternalStore(onFind, foundSoFar, foundOnServer);
  const quizzes = countSolved(
    useSyncExternalStore(onSolve, solvedSoFar, solvedOnServer),
    city
  );
  const { easterEggs } = city;
  const count = countFound(found, city);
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
        className="hud-chip"
        aria-expanded={open}
        aria-label={`Secrets: ${count} of ${easterEggs.length} found`}
        title="Secrets checklist"
        onClick={() => onOpen(!open)}
      >
        <span key={bumps} className="hud-star text-gold" aria-hidden>
          ✦
        </span>
        <span className="tabular-nums">
          {count}/{easterEggs.length}
        </span>
      </button>
      {open && (
        <div className="hud-card hud-finds">
          <p className="label text-muted">Secrets of {city.name}</p>
          <ul className="mt-1.5">
            {easterEggs.map(({ id, label, hint, requiresNight }) => {
              const done = isFound(found, city.id, id);
              return (
                <li key={id} data-found={done || undefined}>
                  <span aria-hidden>{done ? "✦" : "·"}</span>
                  <span>
                    {done ? label : hint}
                    {done && <span className="sr-only"> (found)</span>}
                    {!done && requiresNight && (
                      <small className="label ml-1.5 text-muted">night</small>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2.5 flex justify-between border-t border-line pt-2.5">
            Questions answered
            <span className="tabular-nums">
              {quizzes.done}/{quizzes.total}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
