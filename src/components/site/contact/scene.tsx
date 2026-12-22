import type { CSSProperties } from "react";

/** Clay for the dish; the shades follow the light, see site.css */
const clay = (shade: 1 | 2 | 3 | 4) => `var(--clay-${shade})`;

function Bowl() {
  return (
    <>
      <g className="dish-waves">
        <path d="M86.7 35.7A16 16 0 0 1 107.3 35.7" />
        <path d="M79 26.5A28 28 0 0 1 115 26.5" />
        <path d="M71.3 17.4A40 40 0 0 1 122.7 17.4" />
      </g>
      <path d="M37 92a60 60 0 0 0 120 0z" fill={clay(1)} />
      <path d="M157 92a60 60 0 0 1-77 57.500Q132 138 141 92z" fill={clay(2)} />
      <ellipse cx="97" cy="92" rx="60" ry="9" fill={clay(3)} />
      {/* The light of the hour catches the edge */}
      <path className="dish-rim" d="M37 92a60 9 0 0 1 120 0a60 60 0 0 1-22 46" />
      <path
        d="M97 92V52"
        stroke={clay(4)}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="97" cy="48" r="6" fill="var(--roof)" />
    </>
  );
}

/** The same dish in the strip over the form, for when the hill is out of sight */
export function MiniDish() {
  return (
    <svg className="mini-dish" viewBox="12 -4 170 170" aria-hidden>
      <path d="M78 164l12-54h14l12 54z" fill={clay(4)} />
      <g className="dish-head">
        <g className="dish-scan">
          <Bowl />
        </g>
      </g>
    </svg>
  );
}

const tufts = [
  [150, 236, 1],
  [196, 213, 0.8],
  [232, 200, 1.1],
  [372, 198, 1.1],
  [408, 208, 0.8],
  [444, 219, 1],
];

/**
 * The station on its hill, right on the edge of the card below. The head turns
 * around its mount: by topic, towards the form, and down when sending fails.
 */
export function Scene() {
  return (
    <svg className="station-scene" viewBox="0 0 460 260" aria-hidden>
      {/* What it sends reaches over the whole page */}
      <g className="signal-rings">
        {Array.from({ length: 15 }, (_, i) => (
          <ellipse
            key={i}
            style={{ "--i": i } as CSSProperties}
            cx="300"
            cy="112"
            rx={130 + i * 100}
            ry={112 + i * 88}
          />
        ))}
      </g>

      {/* From the form to the dish; the packets run along it while one types */}
      {[
        ["route-wide", "M-78 262C-70 176 120 150 258 196"],
        ["route-narrow", "M24 262C40 180 140 160 258 196"],
      ].map(([name, d]) => (
        <g key={name} className={name}>
          <path className="route" d={d} />
          <path className="packets" d={d} />
        </g>
      ))}

      <path
        d="M84 262C150 214 224 190 300 190S420 208 476 262Z"
        fill="var(--hill-near)"
      />
      <path
        d="M300 190c76 0 120 18 176 72H360c10-32-14-60-60-72Z"
        fill="var(--hill-shade)"
      />
      <g
        fill="none"
        stroke="var(--hill-shade)"
        strokeWidth="2.4"
        strokeLinecap="round"
      >
        {tufts.map(([x, y, size]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${size})`}
            d="M0 0q-1-7-6-11M1 0q0-8 1-14M3 0q1-6 6-10"
          />
        ))}
      </g>

      <g transform="translate(300 192) scale(1.2) translate(-97 -158)">
        <ellipse cx="97" cy="158" rx="50" ry="6" fill="rgb(7 21 33 / 0.22)" />
        <path d="M78 158l12-48h14l12 48z" fill={clay(3)} />
        <path d="M78 158l12-48h6l-6 48z" fill={clay(1)} />
        <rect x="64" y="150" width="66" height="10" rx="5" fill={clay(4)} />
        <circle className="dish-lamp" cx="120" cy="155" r="2.6" />
        <g className="dish-head">
          <g className="dish-scan">
            <g className="dish-beam">
              <path d="M97 -4V-112" />
              <g className="beam-iss">
                <path
                  d="M75 -138h13v14h-13zM106 -138h13v14h-13z"
                  fill="var(--gold)"
                />
                <path d="M75 -131h44" stroke={clay(4)} strokeWidth="2" />
                <rect
                  x="92"
                  y="-142"
                  width="10"
                  height="22"
                  rx="5"
                  fill={clay(1)}
                  stroke={clay(4)}
                />
              </g>
            </g>
            <Bowl />
          </g>
        </g>
      </g>
    </svg>
  );
}
