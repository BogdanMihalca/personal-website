import type { ReactNode } from "react";
import type { Occasion, Season } from "@/content/seasons";

const BULBS = ["#ffcf85", "#e5764f", "#7fb2ff", "#8fcf9f"];

/** Strings of lights clamped across the house row (x = 210..1350) */
function Lights() {
  const spans = Array.from({ length: 7 }, (_, i) => ({
    x: 210 + i * 162,
    sag: 18 + ((i * 7) % 3) * 5,
  }));
  return (
    <>
      {spans.map(({ x, sag }) => (
        <g key={x}>
          <path
            d={`M${x} -66q81 ${sag * 2} 162 0`}
            fill="none"
            stroke="var(--wire)"
            strokeWidth="1.2"
          />
          {Array.from({ length: 9 }, (_, i) => {
            const t = (i + 0.5) / 9;
            return (
              <circle
                key={i}
                className="bulb"
                cx={(x + t * 162).toFixed(1)}
                cy={(-64 + 4 * sag * t * (1 - t)).toFixed(1)}
                r="2.5"
                fill={BULBS[i % BULBS.length]}
              />
            );
          })}
        </g>
      ))}
    </>
  );
}

/** Sant Jordi: roses along the street, one book beside them */
function Roses() {
  return (
    <>
      {[96, 402, 668, 1010, 1296].map((x, i) => (
        <g key={x} transform={`translate(${x} 0) scale(${i % 2 ? 0.9 : 1.15})`}>
          <path
            d="M0 0V-44M0-16q11-2 14-11-11 0-14 7M0-26q-11-2-13-10 10 0 13 6"
            stroke="#4f9a63"
            strokeWidth="2.6"
            fill="#4f9a63"
          />
          <path
            d="M0-42c-12 0-15-9-13-18 4 2 6 1 8-2 3 2 7 2 10 0 2 3 4 4 8 2 2 9-1 18-13 18z"
            fill="#d8434e"
          />
          <path
            d="M-6-57q6 6 12 0M-8-50q8 7 16 0"
            fill="none"
            stroke="#8f2430"
            strokeWidth="1.8"
          />
        </g>
      ))}
    </>
  );
}

const BEACH = [70, 214, 470, 596, 902, 1088, 1240, 1386];

/** Umbrellas and towels along the water */
function Umbrellas() {
  return (
    <>
      {BEACH.map((x, i) => {
        const color = ["#e5764f", "#f1c25b", "#7fb2ff"][i % 3];
        return (
          <g key={x} transform={`translate(${x} 0) rotate(${(i % 3) * 5 - 5})`}>
            <path d="M0 0V-32" stroke="#cfc4ae" strokeWidth="2" />
            <path d="M-24-28a24 19 0 0 1 48 0z" fill={color} />
            <path d="M-8-28a8 19 0 0 1 16 0z" fill="#f6f1e4" />
            <rect x="10" y="-4" width="26" height="4" rx="2" fill={color} />
          </g>
        );
      })}
    </>
  );
}

/** Halloween */
function Pumpkins() {
  return (
    <>
      {[132, 430, 545, 780, 905, 1180, 1330].map((x, i) => (
        <g key={x} transform={`translate(${x} 0) scale(${1 + (i % 3) * 0.22})`}>
          <ellipse cx="-6" cy="-9" rx="8" ry="9" fill="#d9702e" />
          <ellipse cx="6" cy="-9" rx="8" ry="9" fill="#d9702e" />
          <ellipse cx="0" cy="-9.5" rx="7" ry="9.5" fill="#f08c3f" />
          <path
            d="M0-18q0-5 4-6"
            stroke="#5c7a52"
            strokeWidth="2.4"
            fill="none"
          />
          <path
            className="lantern"
            d="M-6-11l3-4 3 4zM1-11l3-4 3 4zM-7-7q7 6 15 0-3 6-7.5 6T-7-7z"
          />
        </g>
      ))}
    </>
  );
}

/** Three bursts over the roofs, only once it is dark */
function Fireworks() {
  return (
    <>
      {[
        [330, -128, "#ffcf85"],
        [742, -140, "#e58a9a"],
        [1100, -124, "#8fc4ff"],
      ].map(([x, y, color], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g
            className="burst"
            style={{ animationDelay: `${i * -1.1}s` }}
            stroke={String(color)}
            strokeWidth="2"
            strokeLinecap="round"
          >
            {Array.from({ length: 12 }, (_, ray) => (
              <path
                key={ray}
                transform={`rotate(${ray * 30})`}
                d={ray % 2 ? "M0-10V-24" : "M0-12V-32M0-37v.1"}
              />
            ))}
          </g>
        </g>
      ))}
    </>
  );
}

// All of them lower than the lowest roof
const TREES = Array.from({ length: 21 }, (_, i) => ({
  x: 28 + i * 69 + ((i * 29) % 23),
  size: 0.62 + ((i * 7) % 5) * 0.07,
}));

const LEAVES: Record<Season, [string, string] | null> = {
  spring: ["#8fbf6f", "#f3b6c2"], // fresh green, and some in blossom
  summer: ["#4f8a55", "#5f9a5c"],
  autumn: ["#d98a3a", "#c4572f"],
  winter: null, // bare
};

/** The trees along the street, which show the time of the year */
export function Trees({ season, beach }: { season: Season; beach: boolean }) {
  const leaves = LEAVES[season];
  // Umbrellas need room
  const free = TREES.filter(
    ({ x }) => !beach || BEACH.every((spot) => Math.abs(spot - x) > 34)
  );
  return free.map(({ x, size }, i) => (
    <g key={x} transform={`translate(${x} 0) scale(${size.toFixed(2)})`}>
      <path
        d="M0 0V-24M0-10l-7-9M0-13l7-10M0-20l-4-8M-7-19l-4-3M7-23l4-3M0-24l3-7"
        fill="none"
        stroke="#7a5c48"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {leaves && (
        <g fill={leaves[i % 3 === 1 ? 1 : 0]}>
          <circle cx="-6" cy="-23" r="7.5" />
          <circle cx="6" cy="-24" r="8" />
          <circle cx="0" cy="-31" r="8" />
        </g>
      )}
    </g>
  ));
}

/** What moves in the air of each season. Drawn for ground at 0. */
export const seasonAir: Record<Season, ReactNode> = {
  // Swallows
  spring: (
    <g fill="none" stroke="var(--bird)" strokeWidth="2" strokeLinecap="round">
      {[
        [420, -138, 1],
        [452, -126, 0.75],
        [560, -146, 0.8],
        [905, -134, 1],
        [940, -146, 0.7],
      ].map(([x, y, size]) => (
        <path
          key={x}
          className="bird"
          transform={`translate(${x} ${y}) scale(${size})`}
          d="M-11-4q7-3 11 4 4-7 11-4"
        />
      ))}
    </g>
  ),
  summer: null, // the beach has enough to show
  autumn: (
    <g>
      {Array.from({ length: 16 }, (_, i) => (
        <g
          key={i}
          transform={`translate(${40 + i * 91} ${-6 - ((i * 17) % 34)})`}
        >
          <path
            className="leaf"
            style={{ animationDelay: `${((i * 1.7) % 7) - 7}s` }}
            d="M0 0q4-5 8 0-4 5-8 0z"
            fill={i % 2 ? "#d98a3a" : "#c4572f"}
          />
        </g>
      ))}
    </g>
  ),
  // Smoke anchored to the house roof heights (42–65px)
  winter: (
    <g fill="var(--smoke)">
      {[246, 577, 762, 1018, 1129].map((x, i) => (
        <g key={x} transform={`translate(${x} ${-48 - (i % 2) * 14})`}>
          {[0, 1, 2].map((puff) => (
            <circle
              key={puff}
              className="smoke"
              style={{ animationDelay: `${-puff * 1.6 - i * 0.7}s` }}
              cx={puff * 3}
              cy={-puff * 9}
              r={3 + puff * 1.4}
            />
          ))}
        </g>
      ))}
    </g>
  ),
};

export const occasionArt: Record<Occasion, ReactNode> = {
  lights: <Lights />,
  rose: <Roses />,
  umbrellas: <Umbrellas />,
  pumpkins: <Pumpkins />,
  fireworks: <Fireworks />,
};

/** These shine by themselves, the others get dark with the evening */
export const shining: Occasion[] = ["lights", "fireworks"];
