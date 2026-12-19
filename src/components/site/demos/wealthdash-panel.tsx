// Fixed demo data. The currency switch becomes interactive in the live layer.
const pockets = [
  { name: "Everyday", amount: 2140 },
  { name: "Savings", amount: 18900 },
  { name: "Investments", amount: 26170.36 },
  { name: "Travel", amount: 1000 },
];
const total = pockets.reduce((sum, pocket) => sum + pocket.amount, 0);

const euros = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

export function WealthDashPanel() {
  return (
    <figure
      aria-label="WealthDash example with demo data"
      className="rounded-xl border border-[var(--wd-line)] bg-[var(--wd-bg)] p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <i className="size-[18px] rounded-[5px] bg-[var(--wd)]" />
          WealthDash
        </p>
        <p className="label text-[var(--wd-muted)]">Demo data</p>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label text-[var(--wd-muted)]">Net worth</p>
          <p className="text-[34px] leading-tight font-semibold tracking-[-0.03em] tabular-nums md:text-[42px]">
            {euros.format(total)}
          </p>
        </div>
        <p
          className="num mb-2 inline-flex gap-0.5 rounded-lg border border-[var(--wd-line)] p-[3px] text-xs text-[var(--wd-muted)]"
          aria-label="Currency: EUR"
        >
          <span className="rounded-md bg-[var(--wd)] px-2.5 py-1 text-[var(--wd-on)]">
            EUR
          </span>
          <span className="px-2.5 py-1">RON</span>
          <span className="px-2.5 py-1">USD</span>
        </p>
      </div>

      <dl className="mt-3">
        {pockets.map((pocket) => (
          <div
            key={pocket.name}
            className="grid grid-cols-[92px_1fr_92px] items-center gap-3 border-t border-[var(--wd-line)] py-[9px] text-sm md:grid-cols-[104px_1fr_104px]"
          >
            <dt>{pocket.name}</dt>
            <dd
              aria-hidden
              className="h-1.5 overflow-hidden rounded-full bg-[var(--wd-track)]"
            >
              <span
                className="block h-full rounded-full bg-[var(--wd)]"
                style={{ width: `${(pocket.amount / total) * 100}%` }}
              />
            </dd>
            <dd className="num text-right text-[12.5px]">
              {euros.format(pocket.amount)}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
