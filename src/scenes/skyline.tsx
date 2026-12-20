/** The city at night as a flat outline, for the foot of the home page. */
const GROUND = 180;

/** Houses between the landmarks: always the same, but not in a pattern */
const houses = Array.from({ length: 62 }, (_, i) => {
  const height = 22 + ((i * 37) % 23) + (i % 7 === 0 ? 12 : 0);
  return { x: 210 + i * 18.4, width: 17, height };
});
const windows = houses.flatMap(({ x, height }, i) =>
  [0, 1, 2, 3].flatMap((floor) =>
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

export function Skyline({ city }: { city: string }) {
  return (
    <svg
      className="skyline"
      viewBox={`0 0 1440 ${GROUND}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <g fill="#eae7de" opacity="0.55">
        {stars.map(({ x, y, r }) => (
          <circle key={x} cx={x} cy={y} r={r} />
        ))}
      </g>
      <g fill="#122c42">
        {outlines[city]?.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path
        fill="#0e2437"
        d={houses
          .map(
            ({ x, width, height }) =>
              `M${x.toFixed(1)} ${GROUND}v${-height}h${width}v${height}z`
          )
          .join("")}
      />
      <g fill="#ffcf85">
        {windows.map(([x, y]) => (
          <rect
            key={`${x} ${y}`}
            x={x.toFixed(1)}
            y={y}
            width="2.6"
            height="3.6"
            rx="0.6"
            opacity="0.8"
          />
        ))}
        {lights[city]?.map(([x, y]) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r="1.7" />
        ))}
      </g>
    </svg>
  );
}
