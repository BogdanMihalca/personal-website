import type { ReactNode, SVGProps } from "react";
import { stamps } from "@/scenes/stamps";

type ArtProps = SVGProps<SVGSVGElement> & {
  size?: number;
  children: ReactNode;
};

/** Small drawings in the style of the city model: soft shapes, light from the
 * top left. Decoration only, so hidden from screen readers. */
function Art({ children, size = 64, ...props }: ArtProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

const shade = (color: string, percent: number) =>
  `color-mix(in oklab, var(${color}), #071521 ${percent}%)`;
const tint = (color: string, percent: number) =>
  `color-mix(in oklab, var(${color}), white ${percent}%)`;

function Ground() {
  return (
    <ellipse cx="32" cy="55" rx="25" ry="4" fill="var(--ink)" opacity=".09" />
  );
}

/** WealthDash: coins in a pocket */
function Coins() {
  const coin = (x: number, y: number, color: string) => (
    <g key={`${x}${y}`}>
      <ellipse cx={x} cy={y + 3.5} rx="11" ry="5" fill={shade(color, 28)} />
      <ellipse cx={x} cy={y} rx="11" ry="5" fill={`var(${color})`} />
      <ellipse cx={x - 1} cy={y - 0.6} rx="7" ry="2.7" fill={tint(color, 35)} />
    </g>
  );
  return (
    <>
      <Ground />
      {coin(25, 24, "--gold")}
      {coin(39, 19, "--wd")}
      {coin(33, 12, "--gold")}
      <path
        d="M9 28q0-4 4-4 19 8 38 0 4 0 4 4v15q0 11-11 11H20Q9 54 9 43z"
        fill="var(--wd)"
      />
      <path
        d="M9 28q0-4 4-4 19 8 38 0 4 0 4 4v3q-23 9-46 0z"
        fill={tint("--wd", 28)}
      />
      <path
        d="M15 40q17 6 34 0"
        stroke={shade("--wd", 35)}
        strokeWidth="1.6"
        strokeDasharray="3 4"
      />
    </>
  );
}

/** PlanFlip: three cards, one of them turned */
function Cards() {
  return (
    <>
      <Ground />
      <rect
        x="13"
        y="14"
        width="25"
        height="36"
        rx="5"
        transform="rotate(-13 25 50)"
        fill={shade("--pf", 22)}
      />
      <rect
        x="19"
        y="11"
        width="25"
        height="37"
        rx="5"
        fill={tint("--pf", 18)}
      />
      <g transform="rotate(13 39 50)">
        <rect x="26" y="13" width="26" height="38" rx="5" fill="#e7dcc3" />
        <rect x="25" y="11.5" width="26" height="38" rx="5" fill="#faf5ea" />
        <path
          d="M38 22.5a5 5 0 1 1 0 10c-3 0-4 2-4 6h8.5"
          stroke="#1d6b53"
          strokeWidth="2.6"
        />
      </g>
    </>
  );
}

/** The map case study: a folded map with a pin */
function MapPin() {
  return (
    <>
      <Ground />
      <path d="M7 27l16-6v28L7 55z" fill={tint("--hill", 35)} />
      <path d="M23 21l17 6v28l-17-6z" fill={shade("--hill", 4)} />
      <path d="M40 27l17-6v28l-17 6z" fill={tint("--hill", 22)} />
      <path
        d="M12 46q11-9 20-5t18-4"
        stroke="#fff"
        strokeWidth="2"
        strokeDasharray=".1 4.5"
      />
      <path
        d="M40 37q-11-12-11-19a11 11 0 0 1 22 0q0 7-11 19z"
        fill="var(--roof)"
      />
      <circle cx="40" cy="18" r="4.5" fill={tint("--roof", 80)} />
    </>
  );
}

/** The fintech case study: a house that lets nothing in */
function Shield() {
  return (
    <>
      <Ground />
      <path
        d="M32 8q10 7 21 7 1 28-21 40Q10 43 11 15q11 0 21-7z"
        fill="var(--sea)"
      />
      <path d="M32 8q10 7 21 7 1 28-21 40z" fill={shade("--sea", 20)} />
      <rect x="23" y="28" width="18" height="14" rx="4" fill="var(--gold)" />
      <path
        d="M27 28v-4a5 5 0 0 1 10 0v4"
        stroke="var(--gold)"
        strokeWidth="2.8"
      />
      <circle cx="32" cy="35" r="2" fill={shade("--gold", 60)} />
    </>
  );
}

const workArt: Record<string, () => ReactNode> = {
  wealthdash: Coins,
  planflip: Cards,
  "mapbox-migration": MapPin,
  "fintech-platform": Shield,
};

/** The drawing that goes with a product or case study. */
export function WorkArt({
  slug,
  ...props
}: Omit<ArtProps, "children"> & { slug: string }) {
  const Drawing = workArt[slug];
  return Drawing ? (
    <Art {...props}>
      <Drawing />
    </Art>
  ) : null;
}

// What a category is about, by words in its name. Categories come and go with
// the post automation, so anything else gets the paper plane.
const glyphs: [RegExp, string, ReactNode][] = [
  [
    /\bai\b|artificial|machine|data/i,
    "--sea",
    <>
      <path
        d="M20 22l22-5M20 22l8 22M42 17l4 20M28 44l18-7M20 22l26 15"
        stroke={shade("--sea", 10)}
        strokeWidth="2"
      />
      <circle cx="20" cy="22" r="6.5" fill="var(--sea)" />
      <circle cx="42" cy="17" r="5" fill="var(--gold)" />
      <circle cx="46" cy="37" r="6.5" fill={tint("--sea", 25)} />
      <circle cx="28" cy="44" r="5" fill="var(--roof)" />
    </>,
  ],
  [
    /secur|privacy/i,
    "--roof",
    <>
      <path
        d="M24 29v-6a8 8 0 0 1 16 0v6"
        stroke={shade("--roof", 25)}
        strokeWidth="4"
      />
      <rect x="18" y="28" width="28" height="21" rx="6" fill="var(--roof)" />
      <circle cx="32" cy="38" r="3.5" fill={tint("--roof", 75)} />
    </>,
  ],
  [
    /cloud|devops|infra/i,
    "--sea",
    <>
      <path
        d="M20 45a9 9 0 0 1-1-18 13 13 0 0 1 25-2 10 10 0 0 1 1 20z"
        fill={tint("--sea", 30)}
      />
      <path
        d="M20 45a9 9 0 0 1-8-5q20 4 41-4a10 10 0 0 1-8 9z"
        fill="var(--sea)"
      />
    </>,
  ],
  [
    /space|science|future/i,
    "--gold",
    <>
      <circle cx="32" cy="32" r="12" fill="var(--gold)" />
      <path
        d="M41 24a12 12 0 0 1-17 17q12 0 17-17z"
        fill={shade("--gold", 18)}
      />
      <path
        d="M22 37c-9 5-13 9-11 11s13-3 25-12 19-17 17-19-7 0-13 4"
        stroke={shade("--gold", 35)}
        strokeWidth="2.4"
      />
    </>,
  ],
  [
    /software|program|develop|code|web|mobile|tech|hardware/i,
    "--hill",
    <>
      <rect
        x="12"
        y="16"
        width="40"
        height="30"
        rx="6"
        fill={shade("--hill", 18)}
      />
      <path d="M12 22q0-6 6-6h28q6 0 6 6v2H12z" fill={tint("--hill", 28)} />
      <path
        d="M25 30l-5 4.5 5 4.5M39 30l5 4.5-5 4.5M34 29l-4 11"
        stroke="#fff"
        strokeWidth="2.4"
      />
    </>,
  ],
  [
    /business|startup|product|career|work/i,
    "--hill",
    <>
      <path d="M32 50V28" stroke={shade("--hill", 25)} strokeWidth="3" />
      <path d="M32 34Q16 34 15 19q16 0 17 15z" fill="var(--hill)" />
      <path d="M32 29q0-14 17-15 0 15-17 15z" fill={tint("--hill", 28)} />
      <path d="M21 50h22" stroke={shade("--gold", 25)} strokeWidth="4" />
    </>,
  ],
];

const other: (typeof glyphs)[number] = [
  /./,
  "--roof",
  <>
    <path d="M12 31l40-16-13 34-9-13z" fill={tint("--roof", 30)} />
    <path d="M52 15L30 36v12l5-6.5z" fill={shade("--roof", 18)} />
    <path d="M52 15L12 31l18 5z" fill="var(--roof)" />
  </>,
];

const glyph = (category?: string | null) =>
  glyphs.find(([words]) => words.test(category ?? "")) ?? other;

export const categoryColor = (category: string) => `var(${glyph(category)[1]})`;

export function CategoryArt({
  category,
  ...props
}: Omit<ArtProps, "children"> & { category?: string | null }) {
  const [, color, drawing] = glyph(category);
  return (
    <Art {...props}>
      <circle
        cx="32"
        cy="32"
        r="31"
        fill={`color-mix(in oklab, var(${color}) 14%, transparent)`}
      />
      {drawing}
    </Art>
  );
}

/** An espresso that steams when one points at it */
export function CoffeeArt({ size = 64 }: { size?: number }) {
  return (
    <Art size={size} className="coffee">
      <Ground />
      <g className="steam" stroke="var(--muted)" strokeWidth="1.8">
        <path d="M24 19q-4-4 0-7t0-7" />
        <path d="M32 18q-4-4 0-7t0-7" />
        <path d="M40 19q-4-4 0-7t0-7" />
      </g>
      <ellipse cx="32" cy="52" rx="22" ry="4.5" fill={tint("--gold", 62)} />
      <path
        d="M46 29h4a6 6 0 0 1 0 13h-6"
        stroke={tint("--roof", 12)}
        strokeWidth="4"
      />
      <path d="M15 25h34v9q0 17-17 17T15 34z" fill="var(--roof)" />
      <path d="M37 25h12v9q0 17-17 17 8-6 5-26z" fill={shade("--roof", 14)} />
      <ellipse cx="32" cy="25" rx="17" ry="4.5" fill={tint("--roof", 45)} />
      <ellipse cx="32" cy="25.5" rx="13.5" ry="3" fill="#5a3422" />
    </Art>
  );
}

/** The profile of a run: up, over and home */
export function RunArt({ size = 64 }: { size?: number }) {
  return (
    <Art size={size} className="run">
      <path
        d="M3 50q8-2 13-12t12-5 11-15 12 8 10 24z"
        fill="color-mix(in oklab, var(--hill) 32%, transparent)"
      />
      <path
        className="run-line"
        pathLength="1"
        d="M3 50q8-2 13-12t12-5 11-15 12 8 10 24"
        stroke="var(--hill)"
        strokeWidth="3"
      />
      <circle cx="41" cy="16.5" r="4" fill="var(--roof)" />
    </Art>
  );
}

/** A small clay mark per city, like a stamp in a passport */
export function CityStamp({ city }: { city: string }) {
  return (
    <Art size={64}>
      <Ground />
      {stamps[city]}
    </Art>
  );
}
