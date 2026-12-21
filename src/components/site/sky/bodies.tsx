import { getMoonIllumination } from "suncalc";

const R = 20;

/** The lit part of tonight's moon, seen from the north */
function litMoon() {
  const { fraction, phase } = getMoonIllumination(new Date());
  const bulge = (R * Math.abs(1 - 2 * fraction)).toFixed(1);
  const waxing = phase < 0.5;
  const outer = waxing ? 1 : 0;
  const inner = fraction > 0.5 ? outer : 1 - outer;
  return `M0-${R}A${R} ${R} 0 0 ${outer} 0 ${R}A${bulge} ${R} 0 0 ${inner} 0-${R}z`;
}

const CLOUD =
  "M14 34a12 12 0 0 1 3-23.5A17 17 0 0 1 49 9a13 13 0 0 1 20 9 8.5 8.5 0 0 1-1 16z";

/** Sun, moon and clouds behind the city. Where and whether: site.css. */
export function Bodies() {
  return (
    <div className="sky-bodies" aria-hidden>
      <i className="sky-sun" />
      <svg className="sky-moon" viewBox="-22 -22 44 44">
        <circle r={R} fill="#eae7de" opacity="0.1" />
        <path d={litMoon()} fill="#f1ead6" />
      </svg>
      {[1, 2, 3].map((cloud) => (
        <svg key={cloud} className="sky-cloud" viewBox="0 0 80 40">
          <path d={CLOUD} />
        </svg>
      ))}
    </div>
  );
}
