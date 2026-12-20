// Purely simulated: generic names, and no script is ever added to the page
const remotes = [
  { name: "Remote A", x: 30 },
  { name: "Remote B", x: 200 },
  { name: "Remote C", x: 370 },
];

interface PlatformDemoProps {
  /** How often the button was pressed */
  attempts?: number;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onInject?: () => void;
}

export function PlatformDemo({
  attempts = 0,
  live,
  onInject,
}: PlatformDemoProps) {
  const blocked = attempts > 0;
  return (
    <figure
      aria-label="Simulated Content Security Policy example"
      className="overflow-hidden rounded-xl border border-line bg-surface"
    >
      <svg
        viewBox="0 0 520 190"
        className="block w-full font-sans"
        role="img"
        aria-label={`One shell application loading three remote applications.${blocked ? " A script that tried to reach the shell was stopped." : ""}`}
      >
        <path
          d="M260 68V100H90V124M260 100V124M260 100H430V124"
          fill="none"
          stroke="var(--muted)"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <g fontSize="15" textAnchor="middle" fill="var(--ink)">
          <rect
            x="190"
            y="24"
            width="140"
            height="44"
            rx="8"
            fill="var(--page)"
            stroke="var(--ink)"
          />
          <text x="260" y="51" fontWeight="600">
            Shell
          </text>
          {remotes.map(({ name, x }) => (
            <g key={name}>
              <rect
                x={x}
                y="124"
                width="120"
                height="42"
                rx="8"
                fill="var(--surface)"
                stroke="var(--line)"
              />
              <text x={x + 60} y="150">
                {name}
              </text>
            </g>
          ))}
        </g>
        {blocked && (
          <g key={attempts} fill="none" stroke="var(--alert)">
            <rect
              className="flash"
              x="190"
              y="24"
              width="140"
              height="44"
              rx="8"
              strokeWidth="2"
            />
            <rect
              className="packet [transform-box:fill-box] [transform-origin:center]"
              x="334"
              y="40"
              width="16"
              height="12"
              rx="2"
              fill="var(--alert)"
            />
          </g>
        )}
      </svg>
      <figcaption className="border-t border-line px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          <p className="label text-muted max-[22rem]:min-h-[3lh]">
            Simulated ·{" "}
            <span className={blocked ? "text-alert-ink" : ""}>
              {blocked
                ? `${attempts} blocked · CSP violation`
                : "policy active"}
            </span>
          </p>
          <button
            type="button"
            className="chip shrink-0 border-ink"
            onClick={onInject}
          >
            Inject script
          </button>
        </div>
        <div
          role="log"
          aria-live={live}
          className="mt-2.5 min-h-[10em] text-sm md:min-h-[6em]"
        >
          {blocked ? (
            <div key={attempts} className="late [animation-delay:450ms]">
              <p className="num text-[12px] [overflow-wrap:anywhere] text-alert-ink">
                Refused to execute inline script because it violates the
                directive &quot;script-src &#39;self&#39;&quot;.
              </p>
              <p className="mt-1.5 text-body">
                The Content Security Policy lists where scripts may come from.
                This one came from nowhere on the list, so the browser never ran
                it.
              </p>
            </div>
          ) : (
            <p className="text-body">
              Try to run a script that is not part of the app.
            </p>
          )}
        </div>
      </figcaption>
    </figure>
  );
}
