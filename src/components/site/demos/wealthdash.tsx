import { type CSSProperties, type KeyboardEvent, useId } from "react";
import { RollingNumber } from "./rolling-number";

// Fixed demo data and FX rates mirroring wealthdash.app (zero network calls)
export const rates = { EUR: 1, USD: 1.09, RON: 4.98 };
export type Currency = keyof typeof rates;
export type WealthDashTab = "overview" | "goals" | "investments";

export interface DemoTransaction {
  id: string;
  merchant: string;
  category:
    "Food & Coffee" | "Groceries" | "Transport" | "Subscriptions" | "Everyday";
  euros: number;
  aiSorted?: boolean;
}

const initialTransactions: DemoTransaction[] = [
  {
    id: "tx-1",
    merchant: "Carrefour Market",
    category: "Groceries",
    euros: 38.2,
  },
  {
    id: "tx-2",
    merchant: "Cloud Storage",
    category: "Subscriptions",
    euros: 19.99,
  },
];

const quickPresets = [
  { label: "coffee 4.50", raw: "coffee 4.50" },
  { label: "taxi 12", raw: "taxi 12" },
  { label: "OCR 24.60", raw: "bistro receipt 24.60" },
];

const baseAccounts = [
  { name: "Revolut Main", native: "EUR", euros: 2480.7 },
  { name: "Emergency Vault", native: "EUR", euros: 6052.03 },
  { name: "ETFs & Deposits", native: "EUR · USD", euros: 39717.27 },
];

const baseIncome = 6003.33;
const baseExpenses = 2862.31;

const budgetLines: {
  category: DemoTransaction["category"];
  label: string;
  spentEuros: number;
  limitEuros: number;
}[] = [
  {
    category: "Food & Coffee",
    label: "Dining & Coffee",
    spentEuros: 317.7,
    limitEuros: 450,
  },
  {
    category: "Groceries",
    label: "Groceries",
    spentEuros: 264.4,
    limitEuros: 420,
  },
];

const holdings = [
  { ticker: "VWCE", meta: "All-World ETF", euros: 17920, gain: "+12.4%" },
  { ticker: "3% TD", meta: "Term deposit", euros: 6080, gainEuros: 182 },
  { ticker: "IWDA", meta: "MSCI World", euros: 2700, gain: "+9.1%" },
  { ticker: "AGGH", meta: "Global Bond", euros: 1720, gain: "+1.8%" },
];

const allocation = [
  { label: "Equities", share: 72.5, color: "var(--wdc-brand)" },
  { label: "Deposits", share: 21.4, color: "var(--sea)" },
  { label: "Bonds", share: 6.1, color: "var(--gold)" },
];

// Theme-adaptive tokens using CSS light-dark() so Light and Dark modes both have crisp card elevation
const themeTokens = {
  "--wdc-shell": "light-dark(#f4f8f6, #0a1d28)",
  "--wdc-header": "light-dark(#eef4f1, #0d2432)",
  "--wdc-card": "light-dark(#ffffff, #112b3b)",
  "--wdc-well": "light-dark(#f2f6f4, #0c202d)",
  "--wdc-line": "light-dark(#d9e4df, #1e3d4f)",
  "--wdc-track": "light-dark(#e2ece7, #193545)",
  "--wdc-brand": "light-dark(#0d7a58, #0f7d5b)",
  "--wdc-brand-soft": "light-dark(rgba(13,122,88,0.12), rgba(52,211,153,0.16))",
  "--wdc-brand-ink": "light-dark(#0a6347, #6ee7b7)",
  "--wdc-hero-from": "light-dark(#0c7554, #0e664b)",
  "--wdc-hero-to": "light-dark(#12946b, #148763)",
  "--wdc-muted": "light-dark(#566963, #92aebc)",
} as CSSProperties;

/** Deterministic natural-language expense parser for the live demo. */
export function parseQuickExpense(
  raw: string,
  rate: number
): Omit<DemoTransaction, "id"> | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;
  const match = cleaned.match(/(\d+(?:[.,]\d{1,2})?)/);
  const parsedAmount = match ? Number(match[1].replace(",", ".")) : 4.5;
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return null;

  const words = cleaned
    .replace(/(\d+(?:[.,]\d{1,2})?)/g, "")
    .replace(/[€$£]/g, "")
    .trim();
  const lower = (words || "Coffee").toLowerCase();

  let category: DemoTransaction["category"] = "Everyday";
  if (
    /(coffee|cafe|latte|espresso|lunch|dinner|bistro|ramen|pizza|food|meal|receipt)/.test(
      lower
    )
  ) {
    category = "Food & Coffee";
  } else if (
    /(grocer|market|carrefour|lidl|supermarket|fruit|bread)/.test(lower)
  ) {
    category = "Groceries";
  } else if (
    /(taxi|uber|bolt|metro|train|bus|fuel|flight|parking)/.test(lower)
  ) {
    category = "Transport";
  } else if (
    /(cloud|icloud|netflix|spotify|sub|saas|apple|openai)/.test(lower)
  ) {
    category = "Subscriptions";
  }

  const merchant = (words || "Coffee")
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    merchant,
    category,
    euros: Math.min(parsedAmount / rate, 2400),
    aiSorted: true,
  };
}

interface WealthDashDemoProps {
  currency?: Currency;
  tab?: WealthDashTab;
  calmMode?: boolean;
  draft?: string;
  addedTransactions?: DemoTransaction[];
  goalBoosts?: { emergency: number; trip: number };
  /** Empty, then filling up: how the demo starts when it comes into view */
  phase?: "still" | "empty" | "filling";
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onSwitchCurrency?: (currency: Currency) => void;
  onSelectTab?: (tab: WealthDashTab) => void;
  onToggleCalm?: () => void;
  onDraftChange?: (value: string) => void;
  onAddRawExpense?: (raw: string) => void;
  onBoostGoal?: (goal: "emergency" | "trip", euros: number) => void;
  onReset?: () => void;
}

const tabs: { id: WealthDashTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "goals", label: "Goals" },
  { id: "investments", label: "Investments" },
];

export function WealthDashDemo({
  currency = "EUR",
  tab = "overview",
  calmMode = false,
  draft = "",
  addedTransactions = [],
  goalBoosts = { emergency: 0, trip: 0 },
  phase = "still",
  live = "off",
  onSwitchCurrency,
  onSelectTab,
  onToggleCalm,
  onDraftChange,
  onAddRawExpense,
  onBoostGoal,
  onReset,
}: WealthDashDemoProps) {
  const baseId = useId();
  const rate = rates[currency];

  const addedSpend = addedTransactions.reduce((sum, tx) => sum + tx.euros, 0);
  const baseTotal = baseAccounts.reduce((sum, acc) => sum + acc.euros, 0);
  const netWorth = Math.max(0, baseTotal - addedSpend);
  const monthlyExpenses = baseExpenses + addedSpend;
  const netSavings = Math.max(0, baseIncome - monthlyExpenses);

  const format = (euros: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      currencyDisplay: currency === "RON" ? "code" : "narrowSymbol",
      ...options,
    }).format(euros * rate);

  const whole = { maximumFractionDigits: 0 };
  const exact = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
  const shown = (value: string) =>
    phase === "empty" ? value.replace(/\d/g, "0") : value;

  const accounts = baseAccounts.map((account, index) => {
    if (index === 0) {
      return {
        ...account,
        euros: Math.max(0, account.euros - addedSpend - goalBoosts.emergency),
      };
    }
    if (index === 1) {
      return { ...account, euros: account.euros + goalBoosts.emergency };
    }
    return account;
  });

  const transactions = [...addedTransactions, ...initialTransactions].slice(
    0,
    2
  );

  const emergencySaved = Math.min(12000, 6052.03 + goalBoosts.emergency);
  const emergencyPct = Math.round((emergencySaved / 12000) * 100);
  const tripSaved = Math.min(4000, 1200 + goalBoosts.trip);
  const tripPct = Math.round((tripSaved / 4000) * 100);

  const hasChanges =
    addedTransactions.length > 0 ||
    goalBoosts.emergency > 0 ||
    goalBoosts.trip > 0;
  const latestAdded = addedTransactions[0];

  // Every event handler evaluates to undefined on the server so DemoLoader can serialize initial HTML
  const handleTabKeys =
    onSelectTab &&
    ((event: KeyboardEvent<HTMLDivElement>) => {
      const currentIndex = tabs.findIndex((item) => item.id === tab);
      const nextIndex = {
        ArrowRight: (currentIndex + 1) % tabs.length,
        ArrowLeft: (currentIndex - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (nextIndex === undefined) return;
      event.preventDefault();
      onSelectTab(tabs[nextIndex].id);
      event.currentTarget
        .querySelectorAll<HTMLButtonElement>('[role="tab"]')
        [nextIndex]?.focus();
    });

  return (
    <figure
      aria-label="WealthDash interactive workspace with demo data"
      style={themeTokens}
      className="@container demo-frame bg-[var(--wdc-shell)]"
    >
      {/* Top chrome bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--wdc-line)] bg-[var(--wdc-header)] px-3.5 py-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[-0.01em]">
            <span
              aria-hidden
              className="inline-flex size-5 items-center justify-center rounded-md bg-[var(--wdc-hero-from)] bg-[linear-gradient(135deg,var(--wdc-hero-from),var(--wdc-hero-to))] text-[11px] font-bold text-[#ffffff] shadow-xs"
            >
              W.
            </span>
            WealthDash
          </span>

          <div
            role="tablist"
            aria-label="WealthDash sections"
            onKeyDown={handleTabKeys}
            className="flex items-center gap-0.5 rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-well)] p-0.5"
          >
            {tabs.map((item) => {
              const selected = tab === item.id;
              return (
                <button
                  key={item.id}
                  id={`${baseId}-tab-${item.id}`}
                  type="button"
                  role="tab"
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  onClick={onSelectTab && (() => onSelectTab(item.id))}
                  className="relative min-h-6 cursor-pointer rounded-md px-2.5 text-[11px] font-medium text-[var(--wdc-muted)] transition-colors hover:text-[var(--ink)] aria-selected:bg-[var(--wdc-card)] aria-selected:font-semibold aria-selected:text-[var(--ink)] aria-selected:shadow-2xs aria-selected:after:absolute aria-selected:after:inset-x-2 aria-selected:after:bottom-0 aria-selected:after:border-b-[1.5px] aria-selected:after:border-[var(--wdc-brand)]"
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-pressed={calmMode}
            onClick={onToggleCalm}
            className="min-h-6 cursor-pointer rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-card)] px-2 text-[11px] font-medium text-[var(--wdc-muted)] transition-colors hover:border-[var(--wdc-brand)] hover:text-[var(--ink)] aria-pressed:border-transparent aria-pressed:bg-[var(--wdc-brand)] aria-pressed:font-semibold aria-pressed:text-[#ffffff]"
          >
            Calm
          </button>

          <div
            role="group"
            aria-label="Display currency"
            className="inline-flex gap-0.5 rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-well)] p-0.5 text-[11px] tabular-nums"
          >
            {(Object.keys(rates) as Currency[]).map((code) => (
              <button
                key={code}
                type="button"
                data-sound="coin"
                aria-pressed={code === currency}
                onClick={onSwitchCurrency && (() => onSwitchCurrency(code))}
                className="min-h-6 cursor-pointer rounded-md px-1.5 font-medium text-[var(--wdc-muted)] transition-colors hover:text-[var(--ink)] aria-pressed:bg-[var(--wdc-brand)] aria-pressed:font-semibold aria-pressed:text-[#ffffff]"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI row + unified quick-capture bar */}
      <div className="border-b border-[var(--wdc-line)] px-3.5 py-2.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-[var(--wdc-hero-from)] bg-[linear-gradient(135deg,var(--wdc-hero-from),var(--wdc-hero-to))] px-3 py-2 text-[#ffffff] shadow-xs">
            <p className="text-[11px] font-medium text-[rgb(255_255_255/0.84)]">
              Total Balance
            </p>
            <p className="mt-0.5 font-display text-base leading-tight font-semibold tracking-[-0.02em] text-[#ffffff] tabular-nums @[480px]:text-lg">
              <RollingNumber value={shown(format(netWorth, whole))} />
            </p>
          </div>

          <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] px-3 py-2">
            <p className="text-[11px] font-medium text-[var(--wdc-muted)]">
              Monthly Spend
            </p>
            <p className="mt-0.5 font-display text-base leading-tight font-semibold tracking-[-0.02em] tabular-nums @[480px]:text-lg">
              <RollingNumber value={shown(format(monthlyExpenses, whole))} />
            </p>
          </div>

          <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] px-3 py-2">
            {calmMode ? (
              <>
                <p className="text-[11px] font-medium text-[var(--wdc-muted)]">
                  Privacy
                </p>
                <p className="mt-0.5 truncate text-xs leading-tight font-semibold @[480px]:text-sm">
                  Zero bank login
                </p>
              </>
            ) : (
              <>
                <p className="text-[11px] font-medium text-[var(--wdc-muted)]">
                  Daily Streak
                </p>
                <p className="mt-0.5 truncate font-display text-sm leading-tight font-semibold tracking-[-0.015em] tabular-nums @[480px]:text-base">
                  14d{" "}
                  <span className="font-sans text-[11px] font-medium text-[var(--wdc-muted)]">
                    · Lvl 5
                  </span>
                </p>
              </>
            )}
          </div>
        </div>

        <form
          onSubmit={
            onAddRawExpense &&
            ((event) => {
              event.preventDefault();
              onAddRawExpense(draft.trim() || "coffee 4.50");
            })
          }
          className="mt-2 flex flex-wrap items-center gap-1.5"
        >
          <label htmlFor={`${baseId}-quick`} className="sr-only">
            Type an expense in plain words
          </label>
          <div className="flex h-8 min-w-[160px] grow items-center rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-card)] pr-1 pl-2.5 focus-within:border-[var(--wdc-brand)]">
            <input
              id={`${baseId}-quick`}
              type="text"
              {...(onDraftChange
                ? {
                    value: draft,
                    onChange: (event) => onDraftChange(event.target.value),
                  }
                : { defaultValue: draft, readOnly: true })}
              placeholder='Type "coffee 4.50"…'
              className="h-7 min-w-0 grow rounded bg-transparent text-base text-[var(--ink)] outline-offset-2 outline-[var(--wdc-brand)] placeholder:text-[var(--wdc-muted)] focus-visible:outline-2 md:text-xs"
            />
            <button
              // Before the live demo takes over there is nothing to submit to
              type={onAddRawExpense ? "submit" : "button"}
              className="h-6 shrink-0 cursor-pointer rounded-md bg-[var(--wdc-brand)] px-2.5 text-[11px] font-semibold text-[#ffffff] transition-opacity hover:opacity-90"
            >
              Add
            </button>
          </div>

          {quickPresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={onAddRawExpense && (() => onAddRawExpense(preset.raw))}
              className="h-7 cursor-pointer rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-card)] px-2 text-[11px] font-medium text-[var(--wdc-muted)] transition-colors hover:border-[var(--wdc-brand)] hover:text-[var(--ink)] max-[440px]:hidden"
            >
              + {preset.label}
            </button>
          ))}
          {/* Always laid out, so it never pushes a new row in on narrow screens */}
          <button
            type="button"
            onClick={onReset}
            disabled={!hasChanges}
            aria-hidden={!hasChanges || undefined}
            aria-label="Reset demo entries"
            className="min-h-8 min-w-8 cursor-pointer disabled:invisible rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-well)] px-2 text-[11px] font-medium text-[var(--wdc-muted)] hover:text-[var(--ink)] max-md:min-h-11 max-md:min-w-11"
          >
            ↺
          </button>
        </form>
      </div>

      <p role="status" aria-live={live} aria-atomic="true" className="sr-only">
        {live === "polite"
          ? `${tab[0].toUpperCase()}${tab.slice(1)} in ${currency}. Balance ${format(netWorth, whole)}.${
              latestAdded
                ? ` Latest: ${latestAdded.merchant} (${latestAdded.category}).`
                : ""
            }`
          : ""}
      </p>

      {/* The panels share one cell, so switching tabs never changes the height */}
      <div className="grid [&>[role=tabpanel]]:[grid-area:1/1]">
        {/* Panel 1: Overview */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-overview`}
          className={tab === "overview" ? undefined : "invisible"}
          inert={tab !== "overview"}
        >
          <div className="grid gap-2.5 p-3.5 @[500px]:grid-cols-2">
            <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] p-3">
              <ul className="divide-y divide-[var(--wdc-line)] text-xs">
                {accounts.map((account) => (
                  <li
                    key={account.name}
                    className="flex items-center justify-between gap-2 py-1.5 first:pt-0"
                  >
                    <span className="truncate font-medium">
                      {account.name}{" "}
                      <span className="text-[11px] font-normal text-[var(--wdc-muted)]">
                        {account.native}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      <RollingNumber
                        value={shown(format(account.euros, whole))}
                      />
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-2 space-y-2 border-t border-[var(--wdc-line)] pt-2.5 text-[11px]">
                {budgetLines.map((line, i) => {
                  const extra = addedTransactions
                    .filter((tx) => tx.category === line.category)
                    .reduce((sum, tx) => sum + tx.euros, 0);
                  const spent = line.spentEuros + extra;
                  const pct = Math.min(
                    100,
                    Math.round((spent / line.limitEuros) * 100)
                  );
                  return (
                    <div
                      key={line.label}
                      className="grid grid-cols-[1fr_auto] text-[var(--wdc-muted)]"
                    >
                      <dt className="font-medium">{line.label}</dt>
                      <dd className="tabular-nums">
                        {format(spent, whole)} /{" "}
                        {format(line.limitEuros, whole)}
                      </dd>
                      <dd
                        aria-hidden
                        className="col-span-2 mt-1 h-1.5 overflow-hidden rounded-full bg-[var(--wdc-track)]"
                      >
                        <span
                          className={`block h-full rounded-full bg-[var(--wdc-brand)] transition-[width] duration-300 motion-reduce:transition-none ${
                            phase === "filling" ? "fill-in" : ""
                          } ${phase === "empty" ? "invisible" : ""}`}
                          style={{
                            width: `${pct}%`,
                            animationDelay: `${i * 90}ms`,
                          }}
                        />
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] p-3 text-xs">
              <ul className="divide-y divide-[var(--wdc-line)]">
                {transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between gap-2 py-1.5 first:pt-0"
                  >
                    <span className="flex min-w-0 items-center gap-1.5 truncate">
                      <span className="truncate font-medium">
                        {tx.merchant}
                      </span>
                      {tx.aiSorted && (
                        <span className="rounded bg-[var(--wdc-brand-soft)] px-1.5 py-0.2 text-[11px] font-semibold text-[var(--wdc-brand-ink)]">
                          AI
                        </span>
                      )}
                      <span className="truncate text-[11px] text-[var(--wdc-muted)]">
                        {tx.category}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium text-[var(--wdc-muted)] tabular-nums">
                      −{format(tx.euros, exact)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-2.5 rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-well)] p-2.5 text-[11px] leading-snug">
                <p className="flex items-center justify-between font-semibold">
                  <span className="text-[var(--wdc-brand-ink)]">
                    AI Weekly Recap
                  </span>
                  <span className="rounded bg-[var(--wdc-card)] px-1.5 py-0.2 text-[11px] font-semibold text-roof-ink">
                    Hike +33%
                  </span>
                </p>
                <p className="mt-1 text-[var(--wdc-muted)]">
                  {latestAdded
                    ? `Sorted "${latestAdded.merchant}" into ${latestAdded.category}. Monthly surplus: ${format(netSavings, whole)}.`
                    : `52% savings rate (${format(netSavings, whole)} surplus). Cloud Storage rose to ${format(19.99, exact)}/mo.`}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Goals */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-goals`}
          className={tab === "goals" ? undefined : "invisible"}
          inert={tab !== "goals"}
        >
          <div className="p-3.5">
            <div className="grid gap-2.5 @[480px]:grid-cols-2">
              <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Emergency Fund</span>
                  <span className="rounded bg-[var(--wdc-brand-soft)] px-1.5 py-0.2 text-[11px] font-semibold text-[var(--wdc-brand-ink)] tabular-nums">
                    {emergencyPct}%
                  </span>
                </div>
                <p className="mt-1 font-semibold tabular-nums">
                  {format(emergencySaved, whole)}{" "}
                  <span className="text-[11px] font-normal text-[var(--wdc-muted)]">
                    / {format(12000, whole)}
                  </span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--wdc-track)]">
                  <span
                    className="block h-full rounded-full bg-[var(--wdc-brand)] transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${emergencyPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={onBoostGoal && (() => onBoostGoal("emergency", 500))}
                  className="mt-2.5 min-h-6 cursor-pointer rounded-md border border-[var(--wdc-line)] bg-[var(--wdc-well)] px-2.5 text-[11px] font-medium transition-colors hover:border-[var(--wdc-brand)]"
                >
                  + Allocate {format(500, whole)}
                </button>
              </div>

              <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">1 Month Trip</span>
                  <span className="text-[11px] font-semibold text-[var(--wdc-muted)] tabular-nums">
                    {tripPct}%
                  </span>
                </div>
                <p className="mt-1 font-semibold tabular-nums">
                  {format(tripSaved, whole)}{" "}
                  <span className="text-[11px] font-normal text-[var(--wdc-muted)]">
                    / {format(4000, whole)}
                  </span>
                </p>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[var(--wdc-track)]">
                  <span
                    className="block h-full rounded-full bg-[var(--sea)] transition-[width] duration-300 motion-reduce:transition-none"
                    style={{ width: `${tripPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={onBoostGoal && (() => onBoostGoal("trip", 250))}
                  className="mt-2.5 min-h-6 cursor-pointer rounded-md border border-[var(--wdc-line)] bg-[var(--wdc-well)] px-2.5 text-[11px] font-medium transition-colors hover:border-[var(--wdc-brand)]"
                >
                  + Allocate {format(250, whole)}
                </button>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-[var(--wdc-muted)]">
              AI Pacing: allocate {format(1829, whole)}/mo from your net surplus
              to hit the Mar 30 target.
            </p>
          </div>
        </div>

        {/* Panel 3: Investments */}
        <div
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-investments`}
          className={tab === "investments" ? undefined : "invisible"}
          inert={tab !== "investments"}
        >
          <div className="p-3.5">
            <div className="rounded-xl border border-[var(--wdc-line)] bg-[var(--wdc-card)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold tabular-nums">
                  {format(28420, whole)}{" "}
                  <span className="text-[11px] font-normal text-[var(--wdc-muted)]">
                    invested portfolio
                  </span>{" "}
                  <span className="text-[11px] font-semibold text-[var(--wdc-brand-ink)]">
                    +7.6%
                  </span>
                </span>
                <span className="text-[11px] text-[var(--wdc-muted)]">
                  Equities 72% · Deposits 22% · Bonds 6%
                </span>
              </div>
              <div
                aria-hidden
                className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-[var(--wdc-track)]"
              >
                {allocation.map((segment) => (
                  <span
                    key={segment.label}
                    className="h-full"
                    style={{
                      width: `${segment.share}%`,
                      backgroundColor: segment.color,
                    }}
                  />
                ))}
              </div>
              <ul className="mt-2.5 grid grid-cols-2 gap-1.5 text-[11px]">
                {holdings.map((holding) => (
                  <li
                    key={holding.ticker}
                    className="flex items-center justify-between rounded-lg border border-[var(--wdc-line)] bg-[var(--wdc-well)] px-2.5 py-1.5"
                  >
                    <span className="truncate">
                      <strong className="font-semibold">
                        {holding.ticker}
                      </strong>{" "}
                      <span className="text-[var(--wdc-brand-ink)] tabular-nums">
                        {"gainEuros" in holding && holding.gainEuros !== undefined
                          ? `+${format(holding.gainEuros, whole)}`
                          : holding.gain}
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">
                      {format(holding.euros, whole)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="demo-strip">
        <p className="label text-muted">Simulated · demo money, nothing is saved</p>
      </figcaption>
    </figure>
  );
}
