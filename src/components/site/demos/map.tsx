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

const clay = (color: string, share: number) =>
  `color-mix(in oklab, var(${color}) ${share}%, var(--surface))`;

/** A small clay town under the route: blocks, a park and a river */
function Town() {
  const blocks: [number, number, number, number][] = [];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 9; column += 1) {
      if ((row === 1 || row === 2) && column > 3 && column < 6) continue;
      const x = column * 60 - 14 + (row % 2) * 8;
      blocks.push([x, row * 58 + 8, 46, 40]);
    }
  }
  return (
    <g>
      <rect width="520" height="220" fill={clay("--gold", 12)} />
      <path
        d="M-10 206C90 176 150 214 250 200S420 150 530 176V230H-10Z"
        fill={clay("--sea", 30)}
      />
      {blocks.map(([x, y, width, height], i) => (
        <g key={i}>
          <rect
            x={x}
            y={y + 4}
            width={width}
            height={height}
            rx="9"
            fill={clay("--ink", 14)}
          />
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx="9"
            fill={i % 5 === 2 ? clay("--roof", 30) : clay("--gold", 24)}
          />
        </g>
      ))}
      <rect
        x="226"
        y="68"
        width="120"
        height="92"
        rx="22"
        fill={clay("--hill", 36)}
      />
      {[
        [250, 92],
        [276, 138],
        [318, 96],
        [322, 136],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x + 2} cy={y + 3} r="9" fill={clay("--hill", 62)} />
          <circle cx={x} cy={y} r="9" fill={clay("--hill", 78)} />
        </g>
      ))}
    </g>
  );
}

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
          {drawing && (
            <mask id="map-draw" maskUnits="userSpaceOnUse">
              <path
                d={path(asEntered)}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth="6"
                strokeDasharray="1"
                strokeDashoffset="calc(1 - var(--route, 0))"
              />
            </mask>
          )}
        </defs>
        <Town />
        <path
          d={path(asEntered)}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.6"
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
        {stops.map(([x, y]) => (
          <g key={x}>
            <ellipse cx={x} cy={y + 5} rx="7" ry="3" fill="rgb(0 0 0 / 0.16)" />
            <circle
              cx={x}
              cy={y}
              r="6"
              fill="var(--surface)"
              stroke="var(--ink)"
              strokeWidth="2"
            />
          </g>
        ))}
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
