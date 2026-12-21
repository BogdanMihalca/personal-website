// Simulated: a made-up entry, nothing is published anywhere
export const STAGES = ["Headless CMS", "GraphQL", "Gatsby build", "Live page"];
const CHECKS = [
  "Headings in order",
  "Alt text on images",
  "Contrast AA",
  "Fits a phone",
];

const clay = (color: string, share: number) =>
  `color-mix(in oklab, var(${color}) ${share}%, var(--surface))`;

interface ResearchDemoProps {
  /** How far the entry has travelled: 0 is a draft, 4 is live */
  stage?: number;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onPublish?: () => void;
}

export function ResearchDemo({
  stage = 0,
  live,
  onPublish,
}: ResearchDemoProps) {
  const published = stage >= STAGES.length;
  return (
    <figure
      aria-label="Simulated headless publishing"
      className="overflow-hidden rounded-xl border border-line bg-surface"
    >
      <div
        className="grid gap-4 p-5 md:grid-cols-[1fr_1.1fr]"
        style={{ background: clay("--sea", 9) }}
      >
        {/* The entry as an editor sees it */}
        <div className="rounded-lg border border-line bg-surface p-4 text-[13px]">
          <p className="label text-muted">CMS entry</p>
          <p className="mt-2 font-display text-[17px] leading-snug font-semibold">
            Coastal resilience working group
          </p>
          <p className="mt-1 text-body">
            Open call for data on sea-level models. Join the group to share your
            datasets.
          </p>
          <p className="num mt-3 text-[11px] text-muted">
            Status: {published ? "published" : stage > 0 ? "building" : "draft"}
          </p>
        </div>
        {/* Where it goes */}
        <ol className="grid content-start gap-2 text-[13px]">
          {STAGES.map((name, i) => {
            const done = stage > i;
            const now = stage === i + 1 && !published;
            return (
              <li
                key={name}
                className="flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors duration-300"
                style={{
                  borderColor: done ? "var(--accent)" : "var(--line)",
                  background: done ? "var(--accent-soft)" : "var(--surface)",
                }}
              >
                <span
                  aria-hidden
                  className="num grid size-5 flex-none place-items-center rounded-full text-[10px]"
                  style={{
                    background: done ? "var(--accent)" : clay("--ink", 12),
                    color: done ? "var(--surface)" : "var(--muted)",
                  }}
                >
                  {done ? "✓" : i + 1}
                </span>
                {name}
                {now && (
                  <span className="ml-auto text-[11px] text-muted">
                    running
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <figcaption className="border-t border-line px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="label text-muted">
            Simulated · {published ? "live, static and fast" : "draft"}
          </p>
          <button
            type="button"
            className="chip shrink-0 border-ink"
            onClick={onPublish}
          >
            {published ? "Edit again" : "Publish"}
          </button>
        </div>
        <div role="status" aria-live={live}>
          <ul className="mt-2.5 grid min-h-[3.2em] grid-cols-2 gap-x-4 gap-y-1 text-[13px] md:grid-cols-4">
            {CHECKS.map((check) => (
              <li key={check} className={published ? "text-ink" : "text-muted"}>
                <span aria-hidden className={published ? "text-accent" : ""}>
                  {published ? "✓ " : "· "}
                </span>
                {check}
              </li>
            ))}
          </ul>
        </div>
      </figcaption>
    </figure>
  );
}
