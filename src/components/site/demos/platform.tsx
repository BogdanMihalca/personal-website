// Purely simulated: generic names, and no script is ever added to the page
const remotes = [
  { name: "Remote A", x: 30, color: "--sea" },
  { name: "Remote B", x: 200, color: "--hill" },
  { name: "Remote C", x: 370, color: "--roof" },
];

const clay = (color: string, share: number) =>
  `color-mix(in oklab, var(${color}) ${share}%, var(--surface))`;

/** A block of clay: its side below, its top above */
function Slab(props: { x: number; y: number; width: number; color: string }) {
  const { color, y, ...box } = props;
  return (
    <>
      <rect {...box} y={y + 6} height="44" rx="10" fill={clay(color, 62)} />
      <rect {...box} y={y} height="44" rx="10" fill={clay(color, 26)} />
    </>
  );
}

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
        <rect width="520" height="190" fill={clay("--sea", 9)} />
        <path
          d="M260 68V100H90V124M260 100V124M260 100H430V124"
          fill="none"
          stroke={clay("--ink", 30)}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <g fontSize="15" textAnchor="middle" fill="var(--ink)">
          <Slab x={190} y={24} width={140} color="--gold" />
          <text x="260" y="51" fontWeight="600">
            Shell
          </text>
          {remotes.map(({ name, x, color }) => (
            <g key={name}>
              <Slab x={x} y={124} width={120} color={color} />
              <text x={x + 60} y="151">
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
