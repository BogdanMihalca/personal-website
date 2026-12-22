import { getImageProps } from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { onSolve, solve, solvedOnServer, solvedSoFar } from "../core/quizzes";
import type {
  PinCategory,
  PinQuiz,
  SoundEffect,
  WorldPin,
} from "../core/types";
import { Icon } from "./icons";

const categories: Record<PinCategory, string> = {
  photo: "Photo",
  coffee: "Coffee",
  food: "Food",
  trivia: "Trivia",
  spot: "Spot",
};

export function PinPicture({
  src,
  alt,
  sizes,
}: {
  src: string;
  alt: string;
  sizes: string;
}) {
  // Only the attributes: the Image component brings more code than it is worth
  const { props } = getImageProps({
    src,
    width: 1200,
    height: 900,
    sizes,
    alt,
  });
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...props} alt={alt} />;
}

interface Props {
  /** The city and the pin, to remember its quiz by */
  id: string;
  pin: WorldPin;
  city: string;
  count: string;
  onStep: (by: number) => void;
  onSound: (sound: SoundEffect) => void;
  onClose: () => void;
}

/** What stands behind a pin. Previous and Next stay within the chosen filter. */
export function PinDetailCard({
  id,
  pin,
  city,
  count,
  onStep,
  onSound,
  onClose,
}: Props) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus({ preventScroll: true }), []);
  const { title, neighborhood, summary, photoUrl, placeholder, meta, quiz } =
    pin;

  return (
    <section className="hud-card hud-photo" aria-label={title}>
      {photoUrl && (
        <div className="relative">
          <PinPicture
            src={photoUrl}
            alt={
              placeholder
                ? `${title} in the model city, standing in for a photo`
                : title
            }
            sizes="(min-width: 720px) 400px, 100vw"
          />
          {placeholder && (
            <span className="absolute top-3 left-3 rounded-md bg-surface px-2 py-1 text-[13px] font-medium text-ink">
              Placeholder
            </span>
          )}
        </div>
      )}
      <div className="p-4 md:p-5">
        <p className="flex flex-wrap items-center gap-2">
          <span className="hud-tag" data-category={pin.category}>
            {categories[pin.category]}
          </span>
          <span className="label text-muted">
            {neighborhood}, {city}
            {pin.dateTaken && ` · ${pin.dateTaken}`}
          </span>
          {placeholder && !photoUrl && (
            <span className="label text-muted">Placeholder</span>
          )}
        </p>
        <h3 className="mt-2 text-[22px] leading-tight font-semibold">
          {title}
        </h3>
        {quiz ? (
          <Quiz id={id} quiz={quiz} summary={summary} onSound={onSound} />
        ) : (
          <p className="mt-1.5 text-[16px] leading-snug text-body">{summary}</p>
        )}
        {(meta?.order || meta?.tip) && (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[15px] leading-snug">
            {meta.order && (
              <>
                <dt className="text-muted">Order</dt>
                <dd>{meta.order}</dd>
              </>
            )}
            {meta.tip && (
              <>
                <dt className="text-muted">Tip</dt>
                <dd>{meta.tip}</dd>
              </>
            )}
          </dl>
        )}
        {meta?.mapsUrl && (
          <a
            href={meta.mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-[15px] text-accent underline underline-offset-4"
          >
            Open in Maps
          </a>
        )}
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            className="hud-chip hud-icon"
            aria-label="Previous pin"
            title="Previous pin"
            onClick={() => onStep(-1)}
          >
            <Icon name="left" />
          </button>
          <button
            type="button"
            className="hud-chip hud-icon"
            aria-label="Next pin"
            title="Next pin"
            onClick={() => onStep(1)}
          >
            <Icon name="right" />
          </button>
          <span className="label grow text-center text-muted">{count}</span>
          <button
            ref={close}
            type="button"
            className="hud-chip"
            onClick={onClose}
          >
            Back<span className="sr-only"> to the city</span>
          </button>
        </div>
      </div>
    </section>
  );
}

/** One tap answers. The story behind the pin comes after it, not to spoil it. */
function Quiz({
  id,
  quiz: { question, options, correctIndex, explanation },
  summary,
  onSound,
}: {
  id: string;
  quiz: PinQuiz;
  summary: string;
  onSound: Props["onSound"];
}) {
  const solved = useSyncExternalStore(
    onSolve,
    solvedSoFar,
    solvedOnServer
  ).includes(id);
  const [picked, setPicked] = useState<number | null>(null);
  const answer = picked ?? (solved ? correctIndex : null);
  const done = answer !== null;
  const right = answer === correctIndex;
  return (
    <div className="mt-2">
      <p className="text-[16px] leading-snug font-medium text-body">
        {question}
      </p>
      <div role="group" aria-label={question} className="mt-3 grid gap-1.5">
        {options.map((option, i) => (
          <button
            key={option}
            type="button"
            className="quiz-option"
            data-state={
              !done
                ? undefined
                : i === correctIndex
                  ? "right"
                  : i === answer
                    ? "wrong"
                    : "rest"
            }
            aria-disabled={done}
            onClick={() => {
              if (done) return;
              setPicked(i);
              onSound(i === correctIndex ? "right" : "wrong");
              if (i === correctIndex) solve(id);
            }}
          >
            {option}
            {done && i === correctIndex && <Icon name="check" />}
            {done && !right && i === answer && <Icon name="close" />}
          </button>
        ))}
      </div>
      <div role="status">
        {done && (
          <div className="quiz-story">
            <p className="text-[15px] font-semibold">
              {right ? "Right." : `Not quite. It is: ${options[correctIndex]}.`}
            </p>
            <p className="mt-1 text-[15px] leading-snug text-body">
              {explanation}
            </p>
            <p className="mt-2 text-[15px] leading-snug text-body">{summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}
