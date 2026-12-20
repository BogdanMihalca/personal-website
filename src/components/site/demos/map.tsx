import { RollingNumber } from "./rolling-number";

// Illustration only: made-up stops, not a real route
const stops = [
  [40, 180],
  [120, 120],
  [210, 60],
  [380, 70],
  [470, 150],
  [250, 190],
];
const asEntered = [0, 2, 1, 3, 5, 4];
const shortest = [0, 1, 2, 3, 4, 5];
const KM_PER_UNIT = 0.04;

const path = (order: number[]) =>
  `M${order.map((i) => stops[i].join(" ")).join(" L")}`;

const distance = (order: number[]) =>
  order.slice(1).reduce((sum, stop, i) => {
    const [x, y] = stops[stop];
    const [fromX, fromY] = stops[order[i]];
    return sum + Math.hypot(x - fromX, y - fromY);
  }, 0) * KM_PER_UNIT;

const before = distance(asEntered);
const after = distance(shortest);
const km = (value: number) => `${value.toFixed(1)} km`;

interface MapDemoProps {
  optimised?: boolean;
  /** The first route draws itself */
  drawing?: boolean;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onToggle?: () => void;
}

export function MapDemo({
  optimised = false,
  drawing = false,
  live,
  onToggle,
}: MapDemoProps) {
  return (
    <figure
      aria-label="Route optimisation example with demo data"
      className="overflow-hidden rounded-xl border border-line bg-surface"
    >
      <svg
        viewBox="0 0 520 220"
        className="block w-full"
        role="img"
        aria-label={
          optimised
            ? "Six stops joined in the shortest order"
            : "Six stops joined in the order they were entered, with detours"
        }
      >
        <defs>
          <pattern
            id="map-grid"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path d="M40 0H0V40" fill="none" stroke="var(--line)" />
          </pattern>
          {drawing && (
            <mask id="map-draw" maskUnits="userSpaceOnUse">
              <path
                d={path(asEntered)}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth="6"
                strokeDasharray="1"
                className="draw-route"
              />
            </mask>
          )}
        </defs>
        <rect width="520" height="220" fill="url(#map-grid)" />
        <path
          d={path(asEntered)}
          fill="none"
          stroke="var(--muted)"
          strokeWidth="1.5"
          strokeDasharray="4 5"
          className="transition-opacity duration-300 motion-reduce:transition-none"
          opacity={optimised ? 0.35 : 1}
          mask={drawing ? "url(#map-draw)" : undefined}
        />
        <path
          d={path(shortest)}
          pathLength={1}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeDasharray="1"
          strokeDashoffset={optimised ? 0 : 1}
          opacity={optimised ? 1 : 0}
          className={
            optimised
              ? "transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
              : ""
          }
        />
        <g fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.6">
          {stops.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" />
          ))}
        </g>
      </svg>
      <figcaption className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
        <div>
          <p className="meta text-muted">
            Demo data · {optimised ? "optimised" : "as entered"}
          </p>
          <p
            role="status"
            aria-live={live}
            className="num text-sm max-[22rem]:min-h-[3em]"
          >
            <RollingNumber value={km(optimised ? after : before)} />
            {optimised && (
              <span className="whitespace-nowrap text-muted">
                {" "}
                was {km(before)}
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          className="chip shrink-0 border-ink"
          onClick={onToggle}
        >
          {optimised ? "Reset" : "Optimise"}
        </button>
      </figcaption>
    </figure>
  );
}
