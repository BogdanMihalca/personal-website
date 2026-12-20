import type { CSSProperties, KeyboardEvent, RefObject } from "react";

// Fixed demo data: the team always votes the same way
export const cards = [1, 2, 3, 5, 8, 13];
const team = [
  { name: "A", points: 5 },
  { name: "M", points: 5 },
  { name: "J", points: 13 },
];

/** The line the app's assistant shows after the reveal. */
function explain(picked: number) {
  if (picked === 13) {
    return "Two say 5, two say 13. You and J probably count the bank-format edge cases. Split those into their own story.";
  }
  if (picked <= 2) {
    return `Your ${picked} and J's 13 describe two different stories. Settle what the export has to cover before you vote again.`;
  }
  return "J's 13 probably includes the bank-format edge cases. Split that into its own story.";
}

interface PlanFlipDemoProps {
  picked?: number | null;
  /** Which card the arrow keys are on */
  focused?: number;
  /** The cards fly in from the deck */
  dealing?: boolean;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  deckRef?: RefObject<HTMLDivElement | null>;
  onKeyDown?: (event: KeyboardEvent) => void;
  onPick?: (card: number) => void;
  onReset?: () => void;
}

export function PlanFlipDemo({
  picked = null,
  focused = 0,
  dealing = false,
  live,
  deckRef,
  onKeyDown,
  onPick,
  onReset,
}: PlanFlipDemoProps) {
  const revealed = picked !== null;
  const votes = [...team, { name: "You", points: picked ?? 0 }];
  // Far from the team's 5, unless half the team agrees
  const isOutlier = (points: number) =>
    revealed && picked !== 13 && (points === 13 || points <= 2);

  return (
    <figure
      aria-label="PlanFlip example with demo data"
      className="overflow-hidden rounded-xl border border-[var(--pf-line)] bg-[var(--pf-bg)]"
    >
      <div className="flex items-center justify-between gap-3 bg-[var(--pf-band)] px-5 py-3 text-[var(--pf-band-on)]">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <i className="flex gap-[3px]" aria-hidden>
            <span className="h-[18px] w-[11px] -rotate-6 rounded-[3px] bg-current opacity-60" />
            <span className="h-[18px] w-[11px] rotate-6 rounded-[3px] bg-current" />
          </i>
          PlanFlip
        </p>
        <p className="meta">Demo data</p>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="meta text-[var(--pf-muted)]">Story</p>
            <p className="font-medium">Export transactions to CSV</p>
          </div>
          <button
            type="button"
            onClick={onReset}
            disabled={!revealed}
            className="min-h-8 cursor-pointer rounded-lg border border-[var(--pf-line)] px-3 text-[13px] disabled:invisible"
          >
            Deal again
          </button>
        </div>

        <div
          ref={deckRef}
          role="group"
          aria-label="Pick your estimate"
          onKeyDown={onKeyDown}
          className="mt-5 grid grid-cols-6 gap-2 md:gap-2.5"
        >
          {cards.map((card, i) => (
            <button
              key={card}
              type="button"
              tabIndex={i === focused ? 0 : -1}
              aria-pressed={card === picked}
              onClick={onPick && (() => onPick(card))}
              style={
                {
                  "--from-deck": `${(2.5 - i) * 60}%`,
                  animationDelay: `${i * 70}ms`,
                } as CSSProperties
              }
              className={`${dealing ? "deal-in" : ""} flex aspect-[5/7] max-h-[76px] w-full cursor-pointer items-center justify-center rounded-lg border border-[var(--pf-line)] bg-[var(--pf-card)] text-lg font-semibold transition-transform duration-200 hover:-translate-y-1 aria-pressed:-translate-y-2 aria-pressed:border-[var(--pf)] aria-pressed:bg-[var(--pf)] aria-pressed:text-[var(--pf-on)] motion-reduce:transition-none md:text-[22px]`}
            >
              {card}
            </button>
          ))}
        </div>

        {/* Room for a second row of votes, so the panel never grows */}
        <div className="mt-4 max-md:min-h-[156px] max-[22rem]:min-h-[178px]">
          <ul className="flex flex-wrap gap-2" aria-label="Votes">
            {votes.map(({ name, points }, i) => (
              <li
                key={name}
                className={`flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13px] ${
                  isOutlier(points)
                    ? "border-[var(--pf-flag)] text-[var(--pf-flag)]"
                    : "border-[var(--pf-line)]"
                }`}
              >
                <b className="flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--pf-line)] bg-[var(--pf-card)] px-1 text-xs">
                  {name}
                </b>
                {revealed ? (
                  <span
                    key={picked}
                    className="vote-flip"
                    style={{ animationDelay: `${i * 90}ms` }}
                  >
                    {points}
                    {isOutlier(points) && " outlier"}
                  </span>
                ) : (
                  <span className="text-[var(--pf-muted)]">
                    <span aria-hidden>?</span>
                    <span className="sr-only">not shown yet</span>
                  </span>
                )}
              </li>
            ))}
          </ul>

          <p
            role="status"
            aria-live={live}
            className="mt-4 min-h-[4.5em] border-l-2 border-[var(--pf)] pl-3 text-sm md:min-h-[3em]"
          >
            {revealed ? (
              <span key={picked} className="late [animation-delay:600ms]">
                {explain(picked)}
              </span>
            ) : (
              "Pick a card. The team's votes stay hidden until you do."
            )}
          </p>
        </div>
      </div>
    </figure>
  );
}
