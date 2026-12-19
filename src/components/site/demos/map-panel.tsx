// Illustration only: not a real route, and no distances until the live layer.
const stops = [
  [40, 180],
  [120, 120],
  [210, 60],
  [380, 70],
  [470, 150],
  [250, 190],
];
const path = (order: number[]) =>
  `M${order.map((i) => stops[i].join(" ")).join(" L")}`;

export function MapPanel() {
  return (
    <figure className="overflow-hidden rounded-xl border border-line bg-surface">
      <svg
        viewBox="0 0 520 220"
        className="block w-full"
        role="img"
        aria-label="Illustration: a tangled dashed route between six stops, redrawn as one clean loop"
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
        </defs>
        <rect width="520" height="220" fill="url(#map-grid)" />
        <path
          d={path([0, 2, 1, 3, 5, 4])}
          fill="none"
          stroke="var(--muted)"
          strokeOpacity="0.6"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <path
          d={path([0, 1, 2, 3, 4, 5])}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <g fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.6">
          {stops.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" />
          ))}
        </g>
      </svg>
      <figcaption className="label flex flex-wrap gap-x-5 gap-y-1 border-t border-line px-5 py-2.5 text-muted">
        <span>Illustration</span>
        <span>- - Before</span>
        <span className="text-accent">— Optimised</span>
      </figcaption>
    </figure>
  );
}
