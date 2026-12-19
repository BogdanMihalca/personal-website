// Fixed demo data. Picking a card becomes interactive in the live layer.
const cards = [1, 2, 3, 5, 8, 13];
const picked = 5;
const votes = [
  { name: "A", points: 5 },
  { name: "M", points: 5 },
  { name: "J", points: 13, outlier: true },
  { name: "You", points: picked },
];

export function PlanFlipPanel() {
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
        <p className="label">Demo data</p>
      </div>

      <div className="p-5">
        <p className="label text-[var(--pf-muted)]">Story</p>
        <p className="font-medium">Export transactions to CSV</p>

        <ul
          className="mt-5 grid grid-cols-6 gap-2 md:gap-2.5"
          aria-label={`Estimate cards, ${picked} picked`}
        >
          {cards.map((card) => (
            <li
              key={card}
              className={`flex aspect-[5/7] max-h-[76px] items-center justify-center rounded-lg border text-lg font-semibold md:text-[22px] ${
                card === picked
                  ? "-translate-y-2 border-[var(--pf)] bg-[var(--pf)] text-[var(--pf-on)]"
                  : "border-[var(--pf-line)] bg-[var(--pf-card)]"
              }`}
            >
              {card}
            </li>
          ))}
        </ul>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Votes">
          {votes.map((vote) => (
            <li
              key={vote.name}
              className={`flex items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-[13px] ${
                vote.outlier
                  ? "border-[var(--pf-flag)] text-[var(--pf-flag)]"
                  : "border-[var(--pf-line)]"
              }`}
            >
              <b className="flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--pf-line)] bg-[var(--pf-card)] px-1 text-xs">
                {vote.name}
              </b>
              {vote.points}
              {vote.outlier && <span>outlier</span>}
            </li>
          ))}
        </ul>

        <p className="mt-4 border-l-2 border-[var(--pf)] pl-3 text-sm">
          J&apos;s 13 probably includes the bank-format edge cases. Split that
          into its own story.
        </p>
      </div>
    </figure>
  );
}
