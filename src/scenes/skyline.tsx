import type { Dress } from "@/content/seasons";
import { occasionArt, seasonAir, shining, Trees } from "./season-art";

/** The city as a flat outline, for the foot of every page. Its colours come
    from the hour, see "The sky over the footer" in site.css. */
const GROUND = 180;

/** A city as a tiny outline around a point on the ground, 160 wide */
export const miniatures: Record<string, string> = {
  // Gabled houses, the city hall with its tower, a church with an onion dome
  oradea:
    "M-80 0v-16l9-8 9 8v-6h12v-5l8-7 8 7v5h4v-28h4v-14h2v-6l5-9 5 9v6h2v14h4v28h22v-6l8-7 8 7v8h7v-23c-5-5-3-11 3-14l1-7 1 7c6 3 8 9 3 14v23h6v-7l8-7 8 7v24z",
  // The beach tower, the basilica, the bullet and the hill with its church
  barcelona:
    "M-80 0v-20h9v-25c11 3 17 13 18 25h9v-9h11v-19l3-19 3 19v-6l3-23 3 23v-12l4-36 1-7 1 7 4 36v12l3-23 3 23v6l3-19 3 19v32h9v-7h9v-16c0-17 4-26 8-26s8 9 8 26v16h7c10-9 16-12 22-12v-9l2-6 2 6v9c6 1 10 4 14 8v20z",
};

/** Houses between the landmarks: always the same, but not in a pattern */
const houses = Array.from({ length: 62 }, (_, i) => {
  const height = 42 + ((i * 37) % 23) + (i % 7 === 0 ? 12 : 0);
  return { x: 210 + i * 18.4, width: 18.6, height };
});
const windows = houses.flatMap(({ x, height }, i) =>
  [0, 1, 2, 3, 4, 5, 6].flatMap((floor) =>
    [4, 10].flatMap((across, side) =>
      (i * 5 + floor * 3 + side * 7) % 4 === 0 && floor * 9 + 12 < height
        ? [[x + across, GROUND - height + 7 + floor * 9]]
        : []
    )
  )
);

const outlines: Record<string, string[]> = {
  barcelona: [
    // Hill with the fortress, then the cable car tower
    "M0 180V150C50 118 110 96 160 96l0-8h8v-6h8v6h30v8C250 100 280 130 310 180Z",
    "M352 180l5-82h-5v-7h18v7h-5l5 82h-4l-5-40-5 40Z",
    // Columbus
    "M405 180l2-10h4l2-62h-3v-4h3l1-11 4-4 4 4 1 11h3v4h-3l2 62h4l2 10Z",
    // The sail by the sea
    "M470 180V84c24 6 42 44 46 96Z",
    // Sagrada Família
    "M640 180v-44l5-34 5 34v-12l5-38 5 38v-8l7-66 2-12 2 12 7 66v8l5-38 5 38v12l5-34 5 34v44Z",
    // Two towers on the beach, the bullet
    "M812 180V92h20v88ZM840 180V98h18v82Z",
    "M930 180v-52c0-30 8-46 14-46s14 16 14 46v52Z",
    // The church on the hill at the back
    "M1150 180c60-34 120-58 168-60v-12h6v-12l5-12 5 12v12h6v12c40 4 72 20 100 36v24Z",
  ],
};

const lights: Record<string, [number, number][]> = {
  barcelona: [
    [361, 94],
    [480, 118],
    [490, 136],
    [486, 154],
    [818, 104],
    [826, 120],
    [818, 138],
    [846, 112],
    [852, 130],
    [942, 104],
    [946, 122],
    [940, 140],
    [1331, 104],
  ],
};

const stars = Array.from({ length: 34 }, (_, i) => ({
  x: (i * 211) % 1440,
  y: 6 + ((i * 47) % 70),
  r: 0.7 + (i % 3) * 0.35,
}));

/** The landmarks stand taller than drawn, so the houses do not hide them */
const TALLER = 1.24;
const lift = (y: number) => GROUND - (GROUND - y) * TALLER;

/** Every third house in the same plaster */
const plaster = [0, 1, 2].map((tone) =>
  houses
    .filter((_, i) => (i * 7 + (i >> 2)) % 3 === tone)
    .map(
      ({ x, width, height }) =>
        `M${x.toFixed(1)} ${GROUND}v${-height}h${width}v${height}z`
    )
    .join("")
);

export function Skyline({ city, dress }: { city: string; dress: Dress }) {
  const { season, occasions } = dress;
  const lit = occasions.filter((id) => shining.includes(id));
  const unlit = occasions.filter((id) => !shining.includes(id));
  return (
    <svg
      className="skyline"
      viewBox={`0 0 1440 ${GROUND}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <g className="sky-stars" fill="#eae7de">
        {stars.map(({ x, y, r }) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g
        fill="var(--far)"
        transform={`translate(0 ${lift(0)}) scale(1 ${TALLER})`}
      >
        {outlines[city]?.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {plaster.map((d, i) => (
        <path key={i} d={d} fill={`var(--house-${i + 1})`} />
      ))}
      <g fill="var(--window)">
        {/* Somebody goes to bed, somebody comes home: three groups take turns */}
        {[0, 1, 2, 3].map((group) => (
          <g key={group} className={group ? "sky-window" : undefined}>
            {windows
              .filter((_, i) => (i % 5 === 0 ? 1 + ((i / 5) % 3) : 0) === group)
              .map(([x, y]) => (
                <rect
                  key={`${x} ${y}`}
                  x={x.toFixed(1)}
                  y={y}
                  width="2.6"
                  height="3.6"
                  rx="0.6"
                />
              ))}
          </g>
        ))}
        {lights[city]?.map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={lift(y)} r="1.7" />
        ))}
      </g>
      {/* The rest is drawn for ground at 0 */}
      <g transform={`translate(0 ${GROUND})`}>
        {seasonAir[season]}
        <g className="street">
          <Trees season={season} beach={unlit.includes("umbrellas")} />
          {unlit.map((id) => (
            <g key={id} className={id}>
              {occasionArt[id]}
            </g>
          ))}
        </g>
        {lit.map((id) => (
          <g key={id} className={id}>
            {occasionArt[id]}
          </g>
        ))}
      </g>
    </svg>
  );
}
