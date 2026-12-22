import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { WorldControls } from "@/components/site/home/scene/live";
import {
  bestOf,
  keepScore,
  onScore,
  scoresOnServer,
  scoresSoFar,
} from "../core/hunts";
import type { Clue, SoundEffect } from "../core/types";
import { Icon } from "./icons";

interface Props {
  city: string;
  name: string;
  clues: Clue[];
  controls: Pick<WorldControls, "hunt" | "cheer" | "pointOut" | "visit">;
  onSound: (sound: SoundEffect) => void;
  onAgain: () => void;
  onClose: () => void;
}

const verdict = (score: number, all: number) =>
  score === all
    ? "Every one on the first try. You could give the tour."
    : score >= all / 2
      ? "You know your way around."
      : "Now you know where everything is. Once more?";

/** A round of clues. The answer to each is a click on the right place. */
export function FindIt({
  city,
  name,
  clues,
  controls,
  onSound,
  onAgain,
  onClose,
}: Props) {
  const { hunt, cheer, pointOut, visit } = controls;
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  /** The wrong place that was clicked last */
  const [wrong, setWrong] = useState<string | null>(null);
  const [state, setState] = useState<"look" | "found" | "shown">("look");
  const best = bestOf(
    useSyncExternalStore(onScore, scoresSoFar, scoresOnServer),
    city
  );
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const clue = clues.at(at);
  const over = at >= clues.length;

  useEffect(() => {
    hunt((place) => {
      if (state !== "look" || !clue) return;
      if (place !== clue.place) {
        onSound("wrong");
        return setWrong(place);
      }
      setState("found");
      if (wrong === null) setScore(score + 1);
      cheer(place);
      onSound("right");
    });
    return () => hunt(null);
  }, [hunt, cheer, onSound, clue, state, wrong, score]);

  useEffect(() => card.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    if (state !== "look") next.current?.focus({ preventScroll: true });
  }, [state]);

  const step = () => {
    if (state === "shown") visit(null);
    if (at === clues.length - 1) {
      keepScore(city, score);
      if (score === clues.length) cheer(null);
      onSound(score === clues.length ? "win" : "applause");
    }
    setWrong(null);
    setState("look");
    setAt(at + 1);
    card.current?.focus({ preventScroll: true });
  };

  return (
    <section
      ref={card}
      tabIndex={-1}
      aria-label={`Find it in ${name}`}
      className="hud-card hud-hunt"
    >
      <header className="flex items-center gap-3">
        <p className="label text-muted">Find it</p>
        <ol className="flex gap-1.5" aria-hidden>
          {clues.map(({ place }, i) => (
            <li
              key={place}
              className="hunt-dot"
              data-state={i < at ? "done" : i === at ? "now" : undefined}
            />
          ))}
        </ol>
        <span className="sr-only">
          {over ? "Finished" : `Clue ${at + 1} of ${clues.length}`}
        </span>
        <p className="label ml-auto tabular-nums">
          {score} {score === 1 ? "point" : "points"}
        </p>
        <button
          type="button"
          className="pill-part -my-2 -mr-2"
          aria-label="Stop the game"
          title="Close (Esc)"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </header>
      <div role="status">
        {clue && !over && (
          <>
            <p className="mt-2 text-[18px] leading-snug font-semibold">
              {clue.clue}
            </p>
            {state === "look" && wrong && (
              <p className="mt-1.5 text-[15px] leading-snug text-body">
                That is {wrong}. Look again.
              </p>
            )}
            {state !== "look" && (
              <p className="quiz-story text-[15px] leading-snug text-body">
                <b className="text-ink">{clue.place}.</b> {clue.story}
              </p>
            )}
          </>
        )}
        {over && (
          <>
            <p className="mt-2 text-[22px] leading-tight font-semibold">
              {score} of {clues.length}
            </p>
            <p className="mt-1 text-[15px] leading-snug text-body">
              {verdict(score, clues.length)}
              {best !== null && ` Your best here: ${best}.`}
            </p>
          </>
        )}
      </div>
      <div className="mt-3 flex items-center gap-2">
        {over ? (
          <button type="button" className="hud-chip" onClick={onAgain}>
            Play again
          </button>
        ) : state === "look" && clue ? (
          <>
            <button
              type="button"
              className="hud-chip"
              onClick={() => {
                setState("shown");
                pointOut(clue.place);
              }}
            >
              Show me
            </button>
            <p className="text-[14px] text-muted">Click the right place.</p>
          </>
        ) : (
          <button ref={next} type="button" className="hud-chip" onClick={step}>
            {at === clues.length - 1 ? "See the score" : "Next clue"}
          </button>
        )}
      </div>
    </section>
  );
}
