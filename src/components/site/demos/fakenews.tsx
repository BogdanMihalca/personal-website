// One saved result of the live model, and the accuracy table of the dissertation.
// Nothing is sent anywhere: the live app at its own address does the reading.

const LABELS = [
  "fake_news",
  "misinformation",
  "propaganda",
  "real_news",
  "satire",
] as const;

/** The paragraph and what the live model said about it, in percent */
const SAMPLE = {
  text: "Schimbarea bruscă a politicii externe a SUA – presiunea asupra Ucrainei pentru a încheia pacea, dorința aparentă a administrației Trump de a-și îmbunătăți relațiile cu Rusia și amenințarea militară care se profilează asupra Europei de Est – este resimțită în mod deosebit de acut în Estonia.",
  scores: [0.59, 98.93, 0.1, 0.25, 0.13],
};

/** Accuracy on the test data from FakeRom and the new articles together */
const MODELS = [
  { name: "Naive Bayes", fakerom: 32.2, improved: 82.92 },
  { name: "Log. Regression", fakerom: 19.9, improved: 90.88 },
  { name: "SVM", fakerom: 21.64, improved: 94.65 },
  { name: "BERT", fakerom: 72.21, improved: 96.53 },
  { name: "RoBERTa", fakerom: 59.77, improved: 94.43 },
];

export type FakeNewsView = "detector" | "models";
export type TrainingData = "fakerom" | "improved";

import { clay } from "./clay";

const percent = (value: number) => `${value.toFixed(2)}%`;

/** Five spokes, and the shape the scores draw over them */
function Radar({ scores }: { scores: number[] }) {
  const point = (i: number, share: number) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / LABELS.length;
    return [
      70 + Math.cos(angle) * 46 * share,
      66 + Math.sin(angle) * 46 * share,
    ];
  };
  const ring = (share: number) =>
    LABELS.map((_, i) => point(i, share).join(",")).join(" ");
  return (
    <svg
      viewBox="-26 0 192 136"
      className="block w-full max-w-[260px]"
      aria-hidden
    >
      {[0.33, 0.66, 1].map((share) => (
        <polygon
          key={share}
          points={ring(share)}
          fill="none"
          stroke={clay("--ink", 18)}
        />
      ))}
      {LABELS.map((label, i) => {
        const [x, y] = point(i, 1);
        const [lx, ly] = point(i, 1.32);
        return (
          <g key={label}>
            <line x1="70" y1="66" x2={x} y2={y} stroke={clay("--ink", 14)} />
            <text
              x={lx}
              y={ly + 3}
              textAnchor="middle"
              className="num"
              fontSize="7.5"
              fill="var(--muted)"
            >
              {label}
            </text>
          </g>
        );
      })}
      <polygon
        points={LABELS.map((_, i) =>
          point(i, Math.max(0.04, scores[i] / 100)).join(",")
        ).join(" ")}
        fill="color-mix(in oklab, var(--accent) 30%, transparent)"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        className="transition-all duration-700"
      />
    </svg>
  );
}

interface FakeNewsDemoProps {
  view?: FakeNewsView;
  /** False until the paragraph has been read */
  analysed?: boolean;
  data?: TrainingData;
  feedback?: "yes" | "no" | null;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onView?: (view: FakeNewsView) => void;
  onAnalyse?: () => void;
  onData?: (data: TrainingData) => void;
  onFeedback?: (answer: "yes" | "no") => void;
}

export function FakeNewsDemo({
  view = "detector",
  analysed = true,
  data = "improved",
  feedback = null,
  live,
  onView,
  onAnalyse,
  onData,
  onFeedback,
}: FakeNewsDemoProps) {
  const scores = analysed ? SAMPLE.scores : LABELS.map(() => 0);
  const top = scores.indexOf(Math.max(...scores));
  const best = MODELS.reduce((a, b) => (b[data] > a[data] ? b : a));

  return (
    <figure
      aria-label="Fake news detector: a saved result and the model comparison"
      className="demo-frame bg-surface"
    >
      <div className="p-5" style={{ background: clay("--roof", 9) }}>
        <div
          role="tablist"
          aria-label="View"
          className="mb-4 flex gap-2"
          onKeyDown={
            onView &&
            ((event) => {
              const order = ["detector", "models"] as const;
              const i = order.indexOf(view);
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                const nextIdx = (i + 1) % order.length;
                onView(order[nextIdx]);
                event.currentTarget
                  .querySelectorAll<HTMLButtonElement>('[role="tab"]')
                  [nextIdx]?.focus();
              } else if (event.key === "Home") {
                event.preventDefault();
                onView(order[0]);
                event.currentTarget
                  .querySelectorAll<HTMLButtonElement>('[role="tab"]')[0]
                  ?.focus();
              } else if (event.key === "End") {
                event.preventDefault();
                onView(order[1]);
                event.currentTarget
                  .querySelectorAll<HTMLButtonElement>('[role="tab"]')[1]
                  ?.focus();
              }
            })
          }
        >
          {(
            [
              ["detector", "Detector"],
              ["models", "Five models compared"],
            ] as const
          ).map(([id, name]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              tabIndex={view === id ? 0 : -1}
              className={`chip ${view === id ? "border-ink text-ink" : "text-muted"}`}
              onClick={onView && (() => onView(id))}
            >
              {name}
            </button>
          ))}
        </div>

        {view === "detector" ? (
          <div className="grid gap-4 md:grid-cols-[1fr_1.05fr]">
            <div className="rounded-lg border border-line bg-surface p-4 text-[13px]">
              <p className="label text-muted">Free text · Romanian</p>
              <p lang="ro" className="mt-2 leading-relaxed text-body">
                {SAMPLE.text}
              </p>
              <button
                type="button"
                className="chip mt-3 border-ink"
                onClick={onAnalyse}
              >
                {analysed ? "Read it again" : "Analyse"}
              </button>
            </div>
            <div className="rounded-lg border border-line bg-surface p-4">
              <div className="flex justify-center">
                <Radar scores={scores} />
              </div>
              <ul className="mt-2 grid gap-1.5 text-[12px]">
                {LABELS.map((label, i) => (
                  <li
                    key={label}
                    className="grid grid-cols-[104px_1fr_48px] items-center gap-2"
                  >
                    <span className="num text-muted">{label}</span>
                    <span
                      className="h-2 overflow-hidden rounded-full"
                      style={{ background: clay("--ink", 10) }}
                    >
                      <span
                        className="block h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none"
                        style={{
                          width: `${scores[i]}%`,
                          background:
                            i === top && analysed
                              ? "var(--accent)"
                              : clay("--ink", 40),
                        }}
                      />
                    </span>
                    <span className="num text-right">{percent(scores[i])}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-line bg-surface p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="label text-muted">
                Accuracy · test data from both sets
              </p>
              <div
                role="radiogroup"
                aria-label="Trained on"
                className="flex gap-1.5"
                onKeyDown={
                  onData &&
                  ((event) => {
                    const order = ["fakerom", "improved"] as const;
                    const i = order.indexOf(data);
                    if (
                      event.key === "ArrowRight" ||
                      event.key === "ArrowLeft" ||
                      event.key === "ArrowDown" ||
                      event.key === "ArrowUp"
                    ) {
                      event.preventDefault();
                      const nextIdx = (i + 1) % order.length;
                      onData(order[nextIdx]);
                      event.currentTarget
                        .querySelectorAll<HTMLButtonElement>('[role="radio"]')
                        [nextIdx]?.focus();
                    } else if (event.key === "Home") {
                      event.preventDefault();
                      onData(order[0]);
                      event.currentTarget
                        .querySelectorAll<HTMLButtonElement>('[role="radio"]')[0]
                        ?.focus();
                    } else if (event.key === "End") {
                      event.preventDefault();
                      onData(order[1]);
                      event.currentTarget
                        .querySelectorAll<HTMLButtonElement>('[role="radio"]')[1]
                        ?.focus();
                    }
                  })
                }
              >
                {(
                  [
                    ["fakerom", "FakeRom only"],
                    ["improved", "FakeRom + Veridica"],
                  ] as const
                ).map(([id, name]) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={data === id}
                    tabIndex={data === id ? 0 : -1}
                    className={`chip ${data === id ? "border-ink text-ink" : "text-muted"}`}
                    onClick={onData && (() => onData(id))}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-4 grid gap-2.5 text-[13px]">
              {MODELS.map((model) => (
                <li
                  key={model.name}
                  className="grid grid-cols-[112px_1fr_56px] items-center gap-3"
                >
                  <span>{model.name}</span>
                  <span
                    className="h-3 overflow-hidden rounded-full"
                    style={{ background: clay("--ink", 10) }}
                  >
                    <span
                      className="block h-full rounded-full transition-[width] duration-700 motion-reduce:transition-none"
                      style={{
                        width: `${model[data]}%`,
                        background:
                          model === best ? "var(--accent)" : clay("--sea", 70),
                      }}
                    />
                  </span>
                  <span className="num text-right">{percent(model[data])}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <figcaption className="demo-strip">
        <div role="status" aria-live={live} className="text-sm">
          {view === "models" ? (
            <p className="text-body">
              {data === "improved"
                ? "With the journalist-checked articles added, every model gained, and BERT came out on top."
                : "Trained on FakeRom alone, the models stumbled on newer articles. Even BERT stayed under 73%."}
            </p>
          ) : feedback ? (
            <p className="text-body">
              Thank you. On the live app, answers like this one help the model
              improve.
            </p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="label text-muted">
                {analysed
                  ? `Saved result · ${LABELS[top]} · ${percent(scores[top])}`
                  : "Saved result from the live model"}
              </p>
              {analysed && (
                <div className="flex items-center gap-2">
                  <span className="text-[13px] text-muted">Is it right?</span>
                  <button
                    type="button"
                    className="chip"
                    onClick={onFeedback && (() => onFeedback("yes"))}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={onFeedback && (() => onFeedback("no"))}
                  >
                    No
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
