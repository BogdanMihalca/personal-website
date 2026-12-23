import type { ReactNode, SVGProps } from "react";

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
    <g fill="light-dark(#16233b, #000)">
      {/* Wide and soft to the right, away from the light, and dark where it stands */}
      <ellipse cx="36" cy="55.500" rx="25" ry="4.200" opacity=".09" />
      <ellipse cx="33" cy="55" rx="17" ry="2.600" opacity=".14" />
    </g>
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
  "research-platform": Neural,
  "fake-news-detector": Lens,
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

/** Neutral clay for metal parts: the same in both themes, like the city */
const CLAY = { light: "#e6e9ec", mid: "#c5ccd2", dark: "#98a3ac" };

/** The station's ISS: panels either side of a white module */
function Iss() {
  // Long, narrow wings in pairs on one truss, which is what sets it apart
  const wing = (x: number) => (
    <g key={x}>
      <rect x={x} y="8" width="6" height="19" rx="1.4" fill="var(--gold)" />
      <rect
        x={x}
        y="33"
        width="6"
        height="19"
        rx="1.4"
        fill={shade("--gold", 14)}
      />
      <path
        d={`M${x} 13h6M${x} 18h6M${x} 23h6M${x} 38h6M${x} 43h6M${x} 48h6`}
        stroke={shade("--gold", 32)}
        strokeWidth=".9"
      />
      <path d={`M${x + 3} 27v6`} stroke={CLAY.dark} strokeWidth="1.6" />
    </g>
  );
  return (
    <>
      <ellipse cx="32" cy="59" rx="20" ry="3" fill="var(--ink)" opacity=".09" />
      <g transform="translate(5.5 5) scale(.83) rotate(-24 32 30)">
        {[1, 9.5, 48.5, 57].map(wing)}
        <rect
          x="1"
          y="28.6"
          width="62"
          height="2.8"
          rx="1.4"
          fill={CLAY.dark}
        />
        {/* The modules in a row across the truss, and one to the side */}
        <rect
          x="28.5"
          y="14"
          width="7"
          height="33"
          rx="3.5"
          fill={CLAY.light}
        />
        <path
          d="M32 14a3.5 3.5 0 0 1 3.5 3.5v26A3.5 3.5 0 0 1 32 47z"
          fill={CLAY.mid}
        />
        <path
          d="M28.5 23.5h7M28.5 36.5h7"
          stroke={CLAY.dark}
          strokeWidth="1.1"
        />
        <rect
          x="21.5"
          y="37.5"
          width="21"
          height="5.4"
          rx="2.7"
          fill={CLAY.light}
        />
        <circle cx="25" cy="40.2" r="1.2" fill="var(--sea)" />
        <rect
          x="22"
          y="21"
          width="6"
          height="5"
          rx="1"
          fill={tint("--roof", 30)}
        />
      </g>
    </>
  );
}

/** A shield with a lock in it */
function LockShield() {
  return (
    <>
      <Ground />
      <path
        d="M32 7l19 6.5V28c0 12.5-8.5 21-19 26C21.5 49 13 40.5 13 28V13.5z"
        fill="var(--roof)"
      />
      <path
        d="M32 7l19 6.5V28c0 12.5-8.5 21-19 26z"
        fill={shade("--roof", 14)}
      />
      <path d="M17 16.5L32 11v5L17 21z" fill={tint("--roof", 30)} />
      <path
        d="M26.5 31v-3.5a5.5 5.5 0 0 1 11 0V31"
        stroke={tint("--roof", 72)}
        strokeWidth="3"
      />
      <rect
        x="23.5"
        y="30"
        width="17"
        height="12.5"
        rx="3.5"
        fill={tint("--roof", 78)}
      />
      <circle cx="32" cy="36" r="2.2" fill={shade("--roof", 10)} />
    </>
  );
}

/** A cloud with a small satellite above it */
function Cloud() {
  return (
    <>
      <Ground />
      <g transform="rotate(-24 46 15)">
        <rect x="35" y="12" width="7" height="6" rx="1.5" fill="var(--gold)" />
        <rect x="50" y="12" width="7" height="6" rx="1.5" fill="var(--gold)" />
        <rect x="42" y="11" width="8" height="8" rx="2.5" fill={CLAY.light} />
      </g>
      <path
        d="M17 50a10 10 0 0 1-1.5-19.9 14 14 0 0 1 27-3.6A11 11 0 0 1 46 50z"
        fill={tint("--sea", 46)}
      />
      <path
        d="M17 50a10 10 0 0 1-9.4-6.6Q28 48 55.6 40.5A11 11 0 0 1 46 50z"
        fill={tint("--sea", 12)}
      />
      <ellipse cx="27" cy="29" rx="6" ry="3" fill="white" opacity=".45" />
    </>
  );
}

/** A small planet of thought with nodes in orbit */
function Neural() {
  return (
    <>
      <Ground />
      <ellipse
        cx="32"
        cy="31"
        rx="25"
        ry="9"
        stroke={shade("--sea", 8)}
        strokeWidth="2"
        transform="rotate(-18 32 31)"
      />
      <circle cx="32" cy="31" r="12" fill="var(--sea)" />
      <path
        d="M41 23a12 12 0 0 1-16.5 17.3Q37 39 41 23z"
        fill={shade("--sea", 22)}
      />
      <circle cx="27.5" cy="26.5" r="3.6" fill={tint("--sea", 48)} />
      <circle cx="10" cy="39" r="4" fill="var(--gold)" />
      <circle cx="54" cy="23" r="3.4" fill="var(--roof)" />
      <circle cx="47" cy="40" r="2.6" fill={tint("--sea", 30)} />
    </>
  );
}

/** Fake News Detector: a lens over a folded newspaper */
function Lens() {
  return (
    <>
      <Ground />
      <g transform="rotate(-8 30 32)">
        <rect x="9" y="13" width="34" height="38" rx="3" fill={CLAY.mid} />
        <rect x="7" y="11" width="34" height="38" rx="3" fill={CLAY.light} />
        <rect
          x="11"
          y="16"
          width="26"
          height="5"
          rx="1.5"
          fill="#16233b"
          opacity=".75"
        />
        <path
          d="M11 26h12M11 30h12M11 34h12M11 38h26M11 42h20"
          stroke="#16233b"
          strokeWidth="1.6"
          opacity=".3"
        />
        <rect
          x="26"
          y="25"
          width="11"
          height="10"
          rx="1.5"
          fill="var(--roof)"
          opacity=".8"
        />
      </g>
      <path d="M45 44l9 9" stroke={shade("--gold", 30)} strokeWidth="6" />
      <circle cx="38" cy="37" r="11" fill={tint("--sea", 55)} opacity=".55" />
      <circle cx="38" cy="37" r="11" stroke="var(--gold)" strokeWidth="3.5" />
      <path
        d="M32 32a7 7 0 0 1 6-3"
        stroke="white"
        strokeWidth="2"
        opacity=".8"
      />
    </>
  );
}

/** A terminal with a prompt */
function Terminal() {
  return (
    <>
      <Ground />
      <rect
        x="10"
        y="13"
        width="44"
        height="33"
        rx="7"
        fill={shade("--hill", 34)}
      />
      <rect
        x="10"
        y="13"
        width="44"
        height="8"
        rx="4"
        fill={tint("--hill", 14)}
      />
      <rect x="10" y="17" width="44" height="4" fill={tint("--hill", 14)} />
      <circle cx="16" cy="17" r="1.4" fill="var(--roof)" />
      <circle cx="21" cy="17" r="1.4" fill="var(--gold)" />
      <path d="M18 29l5 4-5 4" stroke="#eae7de" strokeWidth="2.6" />
      <path d="M27 38h10" stroke="var(--gold)" strokeWidth="2.6" />
      <path d="M26 51l2-5h8l2 5z" fill={shade("--hill", 20)} />
    </>
  );
}

/** A tram on its rails */
function Rail() {
  return (
    <>
      <Ground />
      <path d="M32 8v8" stroke={CLAY.dark} strokeWidth="2" />
      <path d="M8 52h48" stroke={CLAY.dark} strokeWidth="2.4" />
      <rect x="11" y="16" width="42" height="30" rx="9" fill="var(--roof)" />
      <path
        d="M11 34h42v3a9 9 0 0 1-9 9H20a9 9 0 0 1-9-9z"
        fill={shade("--roof", 16)}
      />
      <rect
        x="16"
        y="21"
        width="13"
        height="10"
        rx="3"
        fill={tint("--sea", 60)}
      />
      <rect
        x="35"
        y="21"
        width="13"
        height="10"
        rx="3"
        fill={tint("--sea", 60)}
      />
      <circle cx="21" cy="49" r="3" fill={CLAY.dark} />
      <circle cx="43" cy="49" r="3" fill={CLAY.dark} />
    </>
  );
}

/** A sprout for the slow, long-term topics */
function Sprout() {
  return (
    <>
      <Ground />
      <path d="M32 50V28" stroke={shade("--hill", 25)} strokeWidth="3" />
      <path d="M32 34Q16 34 15 19q16 0 17 15z" fill="var(--hill)" />
      <path d="M32 29q0-14 17-15 0 15-17 15z" fill={tint("--hill", 28)} />
      <path d="M20 50h24l-2 5H22z" fill="var(--roof)" />
      <path d="M20 50h24v1.5H20z" fill={tint("--roof", 30)} />
    </>
  );
}

/** The paper plane of the route */
function Plane() {
  return (
    <>
      <Ground />
      <path d="M10 33l42-17-13 33-9-12z" fill={tint("--roof", 32)} />
      <path d="M52 16L30 37v12l5-6.5z" fill={shade("--roof", 18)} />
      <path d="M52 16L10 33l20 4z" fill="var(--roof)" />
    </>
  );
}

/** The ground station's dish */
function Dish() {
  return (
    <>
      <Ground />
      <path d="M27 54l4-17h4l4 17z" fill={CLAY.mid} />
      <g transform="rotate(-28 32 30)">
        <path d="M12 30a20 20 0 0 0 40 0z" fill={CLAY.light} />
        <ellipse cx="32" cy="30" rx="20" ry="3.4" fill={CLAY.mid} />
        <path d="M32 30V16" stroke={CLAY.dark} strokeWidth="2" />
        <circle cx="32" cy="15" r="2.6" fill="var(--roof)" />
      </g>
      <path
        d="M46 10q4 4 0 8M50 7q7 7 0 14"
        stroke="var(--accent)"
        strokeWidth="2"
      />
    </>
  );
}

/** A red cabin on the cable over the harbour */
function CableCar() {
  return (
    <>
      <Ground />
      <path d="M2 14L62 26" stroke={CLAY.dark} strokeWidth="1.6" />
      <path d="M32 20v8" stroke={CLAY.dark} strokeWidth="2" />
      <rect x="20" y="27" width="24" height="22" rx="6" fill="var(--roof)" />
      <path
        d="M20 41h24v2a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z"
        fill={shade("--roof", 18)}
      />
      <rect
        x="24"
        y="31"
        width="16"
        height="7"
        rx="2.5"
        fill={tint("--sea", 62)}
      />
    </>
  );
}

/** An espresso on its saucer */
function Espresso() {
  return (
    <>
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
    </>
  );
}

const named = { iss: Iss, dish: Dish, plane: Plane, cable: CableCar };

/** One of the station's own drawings, by name */
export function StationArt({
  name,
  ...props
}: Omit<ArtProps, "children"> & { name: keyof typeof named }) {
  const Drawing = named[name];
  return (
    <Art {...props}>
      <Drawing />
    </Art>
  );
}

// What a category is about, by words in its name. Categories come and go with
// the post automation, so anything else gets the paper plane.
const glyphs: [RegExp, string, () => ReactNode][] = [
  [/\bai\b|artificial|machine|data/i, "--sea", Neural],
  [/secur|privacy/i, "--roof", LockShield],
  [/food|coffee|cook/i, "--roof", Espresso],
  [/place|cities|barcelona/i, "--accent", MapPin],
  [/\blife\b/i, "--wd", Sprout],
  [/cloud|devops|infra/i, "--sea", Cloud],
  [/space|science|future/i, "--gold", Iss],
  [/transport|mobility|travel|auto/i, "--roof", Rail],
  [
    /sustain|climate|energy|business|startup|product|career|work/i,
    "--hill",
    Sprout,
  ],
  [
    /software|program|develop|code|web|mobile|tech|hardware/i,
    "--hill",
    Terminal,
  ],
];

const other: (typeof glyphs)[number] = [/./, "--roof", Plane];

const glyph = (category?: string | null) =>
  glyphs.find(([words]) => words.test(category ?? "")) ?? other;

export const categoryColor = (category: string) => `var(${glyph(category)[1]})`;

/** A category's clay drawing: no disc behind it, the shape stands alone */
export function CategoryArt({
  category,
  ...props
}: Omit<ArtProps, "children"> & { category?: string | null }) {
  const [, , Drawing] = glyph(category);
  return (
    <Art {...props}>
      <Drawing />
    </Art>
  );
}

/** An espresso that steams when one points at it */
export function CoffeeArt({ size = 64 }: { size?: number }) {
  return (
    <Art size={size} className="coffee">
      <Espresso />
    </Art>
  );
}
