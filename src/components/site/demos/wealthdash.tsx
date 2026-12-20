import { RollingNumber } from "./rolling-number";

// Fixed demo data and demo rates: nothing here is fetched
const pockets = [
  { name: "Everyday", euros: 2140 },
  { name: "Savings", euros: 18900 },
  { name: "Investments", euros: 26170.36 },
  { name: "Travel", euros: 1000 },
];
const rates = { EUR: 1, RON: 5.09, USD: 1.17 };
export type Currency = keyof typeof rates;

const total = pockets.reduce((sum, { euros }) => sum + euros, 0);
const largest = Math.max(...pockets.map(({ euros }) => euros));

/** The next round number above a value: 133,207 becomes 150,000 */
function roundUp(value: number) {
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 3, 4, 5, 8, 10].find((s) => s * power >= value)!;
  return step * power;
}

interface WealthDashDemoProps {
  currency?: Currency;
  /** Empty, then filling up: how the demo starts when it comes into view */
  phase?: "still" | "empty" | "filling";
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onSwitch?: (currency: Currency) => void;
}

export function WealthDashDemo({
  currency = "EUR",
  phase = "still",
  live,
  onSwitch,
}: WealthDashDemoProps) {
  const rate = rates[currency];
  const format = (euros: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      currencyDisplay: currency === "RON" ? "code" : "narrowSymbol",
      ...options,
    }).format(euros * rate);
  const shown = (value: string) =>
    phase === "empty" ? value.replace(/\d/g, "0") : value;
  const whole = { maximumFractionDigits: 0 };
  const scale = roundUp(largest * rate);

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
        <p className="label text-[var(--wd-muted)]">Demo data and rates</p>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label text-[var(--wd-muted)]">Net worth</p>
          <p className="text-[34px] leading-tight font-semibold tracking-[-0.03em] md:text-[42px]">
            <RollingNumber value={shown(format(total))} />
          </p>
          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="sr-only"
          >
            {onSwitch && live === "polite" ? `Net worth ${format(total)}` : ""}
          </p>
        </div>
        <div
          role="group"
          aria-label="Currency"
          className="num mb-2 inline-flex gap-0.5 rounded-lg border border-[var(--wd-line)] p-[3px] text-xs"
        >
          {(Object.keys(rates) as Currency[]).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={code === currency}
              onClick={onSwitch && (() => onSwitch(code))}
              className="min-h-7 cursor-pointer rounded-md px-2.5 text-[var(--wd-muted)] aria-pressed:bg-[var(--wd)] aria-pressed:text-[var(--wd-on)]"
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <dl className="mt-3">
        {pockets.map(({ name, euros }, i) => (
          <div
            key={name}
            className="grid grid-cols-[88px_1fr_88px] items-center gap-3 border-t border-[var(--wd-line)] py-[9px] text-sm md:grid-cols-[104px_1fr_104px]"
          >
            <dt>{name}</dt>
            <dd
              aria-hidden
              className="h-1.5 overflow-hidden rounded-full bg-[var(--wd-track)]"
            >
              <span
                className={`block h-full rounded-full bg-[var(--wd)] transition-[width] duration-300 motion-reduce:transition-none ${phase === "filling" ? "fill-in" : ""} ${phase === "empty" ? "invisible" : ""}`}
                style={{
                  width: `${((euros * rate) / scale) * 100}%`,
                  animationDelay: `${i * 110}ms`,
                }}
              />
            </dd>
            <dd className="num text-right text-[12.5px]">
              <RollingNumber value={shown(format(euros, whole))} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="label mt-1 text-right text-[var(--wd-muted)]">
        Full bar: {format(scale / rate, whole)}
      </p>
    </figure>
  );
}
