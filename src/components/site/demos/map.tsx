import { useId } from "react";
import { RollingNumber } from "./rolling-number";

// Illustration only: a made-up town, made-up bins, not a real route
const COLUMNS = [40, 120, 200, 280, 360, 440];
const ROWS = [36, 100, 164, 228];
const KM_PER_UNIT = 0.012;

/** Street corners where a bin can stand, as [column, row] */
const corners: [number, number][] = [];
for (let row = 0; row < ROWS.length; row += 1) {
  for (let column = 0; column < COLUMNS.length; column += 1) {
    if (column === 0 && row === 3) continue; // the depot
    corners.push([column, row]);
  }
}
const at = ([column, row]: [number, number]) => [COLUMNS[column], ROWS[row]];
const DEPOT: [number, number] = [0, 3];

/** The bins on the first visit, in the order a planner typed them */
export const firstBins = [16, 2, 9, 4, 20, 13];

/** One leg along the streets: across first, then up or down */
const leg = (from: [number, number], to: [number, number]) => {
  const [x1, y1] = at(from);
  const [x2, y2] = at(to);
  return {
    d: `L${x2} ${y1}L${x2} ${y2}`,
    units: Math.abs(x2 - x1) + Math.abs(y2 - y1),
  };
};

/** From the depot past every bin and back, in this order */
function trip(order: number[]) {
  const points = [DEPOT, ...order.map((i) => corners[i]), DEPOT];
  const [x, y] = at(DEPOT);
  let d = `M${x} ${y}`;
  let units = 0;
  for (let i = 1; i < points.length; i += 1) {
    const step = leg(points[i - 1], points[i]);
    d += step.d;
    units += step.units;
  }
  return { d, km: units * KM_PER_UNIT };
}

/** The shortest round trip: every order is tried, there are only a few bins */
function shortestOrder(bins: number[]) {
  let best = bins;
  let bestKm = trip(bins).km;
  const permute = (done: number[], rest: number[]) => {
    if (!rest.length) {
      const { km } = trip(done);
      if (km < bestKm - 1e-9) [best, bestKm] = [done, km];
      return;
    }
    rest.forEach((bin, i) =>
      permute([...done, bin], [...rest.slice(0, i), ...rest.slice(i + 1)])
    );
  };
  permute([], bins);
  return best;
}

const km = (value: number) => `${value.toFixed(1)} km`;
import { clay } from "./clay";

/** The town: land, river, park, an industrial zone drawn by hand, the streets */
function Town() {
  const blocks: [number, number, number, number, boolean][] = [];
  COLUMNS.slice(0, -1).forEach((x, column) =>
    ROWS.slice(0, -1).forEach((y, row) => {
      if (column === 2 && row === 1) return; // the park
      const roofs = (column + row) % 3 === 0;
      blocks.push([x + 9, y + 9, 31, 46, roofs]);
      blocks.push([x + 44, y + 9, 27, 46, !roofs && column % 2 === 1]);
    })
  );
  return (
    <g>
      <rect width="520" height="260" fill={clay("--gold", 10)} />
      {/* The river, with the far bank beyond the last street */}
      <path
        d="M468 -10C452 50 492 92 474 140S486 220 470 270H530V-10Z"
        fill={clay("--sea", 34)}
      />
      <path
        d="M468 -10C452 50 492 92 474 140S486 220 470 270"
        fill="none"
        stroke={clay("--sea", 55)}
        strokeWidth="2"
      />
      {blocks.map(([x, y, width, height, roof], i) => (
        <g key={i}>
          <rect
            x={x}
            y={y + 3}
            width={width}
            height={height}
            rx="6"
            fill={clay("--ink", 12)}
          />
          <rect
            x={x}
            y={y}
            width={width}
            height={height}
            rx="6"
            fill={roof ? clay("--roof", 26) : clay("--gold", 22)}
          />
        </g>
      ))}
      <rect
        x="209"
        y="109"
        width="62"
        height="46"
        rx="12"
        fill={clay("--hill", 40)}
      />
      {[
        [224, 124],
        [250, 140],
        [256, 120],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" fill={clay("--hill", 75)} />
      ))}
      {/* Streets: a soft band with a quiet centre line */}
      <g fill="none" strokeLinecap="round">
        {COLUMNS.map((x) => (
          <path
            key={`c${x}`}
            d={`M${x} 20V244`}
            stroke="var(--surface)"
            strokeWidth="9"
          />
        ))}
        {ROWS.map((y) => (
          <path
            key={`r${y}`}
            d={`M24 ${y}H456`}
            stroke="var(--surface)"
            strokeWidth={y === 164 ? 12 : 9}
          />
        ))}
        {ROWS.map((y) => (
          <path
            key={`l${y}`}
            d={`M24 ${y}H456`}
            stroke={clay("--ink", 14)}
            strokeWidth="0.8"
            strokeDasharray="5 6"
          />
        ))}
      </g>
      {/* The industrial zone, drawn with the polygon tool */}
      <path
        d="M292 44H432V92L392 150H292Z"
        fill={clay("--roof", 18)}
        fillOpacity="0.55"
        stroke="var(--roof)"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      {[
        [292, 44],
        [432, 44],
        [432, 92],
        [392, 150],
        [292, 150],
      ].map(([x, y]) => (
        <rect
          key={`${x}${y}`}
          x={x - 3}
          y={y - 3}
          width="6"
          height="6"
          rx="1"
          fill="var(--surface)"
          stroke="var(--roof)"
          strokeWidth="1.2"
        />
      ))}
      <g className="label text-[14px]! md:text-[9.5px]!" fill="var(--muted)">
        <text x="300" y="60">
          Industrial zone
        </text>
        <text x="240" y="152" textAnchor="middle">
          Park
        </text>
        <text x="514" y="30" textAnchor="end">
          River
        </text>
      </g>
    </g>
  );
}

interface MapDemoProps {
  /** Indexes into the street corners, in the order they were entered */
  bins?: number[];
  optimised?: boolean;
  /** The first route draws itself */
  drawing?: boolean;
  /** "off" keeps screen readers quiet while the demo plays by itself */
  live?: "off" | "polite";
  onToggle?: () => void;
  /** Adds or removes the bin at a street corner */
  onPick?: (corner: number) => void;
  onReset?: () => void;
}

export function MapDemo({
  bins = firstBins,
  optimised = false,
  drawing = false,
  live,
  onToggle,
  onPick,
  onReset,
}: MapDemoProps) {
  const maskId = useId();
  const entered = trip(bins);
  const bestOrder = shortestOrder(bins);
  const best = trip(bestOrder);
  const shown = optimised ? best : entered;
  const [depotX, depotY] = at(DEPOT);
  return (
    <figure
      aria-label="Waste collection route on a map, with demo data"
      className="demo-frame bg-surface"
    >
      <svg
        viewBox="0 0 520 260"
        className="block w-full"
        role="group"
        aria-label="Map"
      >
        <defs>
          {drawing && (
            <mask id={maskId} maskUnits="userSpaceOnUse">
              <path
                d={entered.d}
                pathLength={1}
                fill="none"
                stroke="#fff"
                strokeWidth="8"
                strokeDasharray="1"
                strokeDashoffset="calc(1 - var(--route, 0))"
              />
            </mask>
          )}
        </defs>
        <Town />
        {optimised && (
          <path
            d={entered.d}
            fill="none"
            stroke="var(--ink)"
            strokeWidth="1.4"
            strokeDasharray="3 4"
            opacity="0.3"
          />
        )}
        <path
          key={optimised ? "best" : "entered"}
          d={shown.d}
          pathLength={1}
          fill="none"
          stroke={optimised ? "var(--accent)" : "var(--ink)"}
          strokeWidth={optimised ? 3.2 : 2}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={optimised ? "1" : undefined}
          className={optimised ? "map-route-in" : undefined}
          mask={drawing && !optimised ? `url(#${maskId})` : undefined}
        />
        {/* The depot the truck leaves from and comes back to */}
        <g transform={`translate(${depotX} ${depotY})`}>
          <rect
            x="-11"
            y="-9"
            width="22"
            height="18"
            rx="4"
            fill="var(--ink)"
          />
          <path
            d="M-6 3h12M-6-2h12"
            stroke="var(--surface)"
            strokeWidth="1.6"
          />
        </g>
        <text
          x={depotX + 16}
          y={depotY + 4}
          className="label text-[15px]! md:text-[10px]!"
          fill="var(--ink)"
        >
          Depot
        </text>
        {corners.map((corner, i) => {
          const [x, y] = at(corner);
          const on = bins.includes(i);
          const visit = optimised ? bestOrder.indexOf(i) : bins.indexOf(i);
          return (
            <g key={i}>
              {on ? (
                <>
                  <ellipse
                    cx={x}
                    cy={y + 6}
                    rx="7"
                    ry="2.5"
                    fill="rgb(0 0 0 / 0.16)"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="8"
                    fill="var(--surface)"
                    stroke="var(--ink)"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y + 3.2}
                    textAnchor="middle"
                    className="num text-[12px] md:text-[9px]"
                    fill="var(--ink)"
                  >
                    {visit + 1}
                  </text>
                </>
              ) : (
                <circle cx={x} cy={y} r="3" fill={clay("--ink", 30)} />
              )}
              {onPick && (
                <circle
                  cx={x}
                  cy={y}
                  r="14"
                  fill="transparent"
                  className="cursor-pointer outline-none focus-visible:stroke-[var(--accent)] focus-visible:stroke-2"
                  role="button"
                  tabIndex={0}
                  aria-label={on ? `Remove bin ${visit + 1}` : "Add a bin here"}
                  onClick={() => onPick(i)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onPick(i);
                    }
                  }}
                />
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="demo-strip flex items-center justify-between gap-3">
        <div>
          <p className="label text-muted max-md:min-h-[2lh]">
            Simulated · {bins.length} bins ·{" "}
            {optimised ? "shortest round trip" : "as entered"}
          </p>
          <p
            role="status"
            aria-live={live}
            className="num text-sm max-md:min-h-[2lh]"
          >
            <RollingNumber value={km(shown.km)} />
            {optimised && entered.km - best.km > 0.05 && (
              <span className="whitespace-nowrap text-muted">
                {" "}
                was {km(entered.km)}
              </span>
            )}
          </p>
          <p className="text-[13px] text-muted">
            Tap a street corner to add or remove a bin.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onReset && (
            <button
              type="button"
              className="chip"
              onClick={onReset}
              aria-label="Reset bins"
            >
              Reset
            </button>
          )}
          <button
            type="button"
            className="chip shrink-0 border-ink"
            onClick={onToggle}
          >
            {optimised ? "As entered" : "Optimise"}
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
