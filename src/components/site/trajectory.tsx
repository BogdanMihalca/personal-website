import { distanceKm } from "@/lib/distance";
import { miniatures } from "@/scenes/skyline";
import { worldHref } from "@/worlds/core/address";
import { hasRouteCity } from "@/worlds/route/list";
import { home } from "@/site.config";
import { Arrow } from "./arrow";
import { RouteModel } from "./route";

const WIDTH = 1000;
const EDGE = 86; // room for the city at each end
const GROUND = 150;

/** The way from the earlier cities to the current one, as orbit arcs. */
export function Trajectory() {
  const stops = [...home.previousCities, home];
  if (stops.length < 2) return null;
  const step = (WIDTH - 2 * EDGE) / (stops.length - 1);
  const x = (i: number) => EDGE + i * step;
  const arc = (i: number) =>
    `M${x(i)} ${GROUND}Q${x(i) + step / 2} ${GROUND - Math.min(290, step * 0.4)} ${x(i + 1)} ${GROUND}`;
  // The whole route in one path, for the plane that flies it on scroll
  const route = stops
    .slice(1)
    .map((_, i) => arc(i))
    .join(" ")
    .replace(/ M[\d.]+ [\d.]+/g, " ");
  const total = stops
    .slice(1)
    .reduce((sum, stop, i) => sum + distanceKm(stops[i], stop), 0);

  // Only cities that exist as a miniature, see src/worlds/route/cities.ts
  const ends = stops.map(({ city }) => city.toLowerCase());
  const modelled = ends.length === 2 && ends.every(hasRouteCity);
  const drawing = (
    <svg
      viewBox={`0 0 ${WIDTH} 165`}
      className="w-full overflow-visible"
      aria-hidden
    >
      {stops.map(({ city }, i) => (
        <path
          key={city}
          d={miniatures[city.toLowerCase()]}
          transform={`translate(${x(i)} ${GROUND})`}
          fill="color-mix(in oklab, var(--sea) 38%, var(--tone-about))"
        />
      ))}
      {stops.slice(1).map(({ city }, i) => (
        <path
          key={city}
          d={arc(i)}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.5"
          strokeDasharray="1.5 8"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {stops.map(({ city }, i) => (
        // Lines without length: their round ends stay 12 px on every screen
        <g key={city} strokeLinecap="round">
          <path
            d={`M${x(i)} ${GROUND}h.01`}
            stroke="var(--accent)"
            strokeWidth="12"
            vectorEffect="non-scaling-stroke"
          />
          {i < stops.length - 1 && (
            <path
              d={`M${x(i)} ${GROUND}h.01`}
              stroke="var(--page)"
              strokeWidth="8"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </g>
      ))}
      <path
        className="arc-plane"
        d="M-9-6 10 0-9 6-5 0Z"
        fill="var(--roof)"
        style={{ offsetPath: `path("${route}")` }}
      />
    </svg>
  );

  return (
    <figure className="wrap py-6 md:py-10">
      <div className="arc-card plate">
        {/* One of the quiet ways into the full-screen city */}
        <a
          href={home.scene.pack ? worldHref(home.scene.pack) : undefined}
          aria-label={
            home.scene.pack ? `Explore ${home.city} in 3D` : undefined
          }
          className="arc-link block"
        >
          {modelled ? (
            <RouteModel from={ends[0]} to={ends[1]}>
              {drawing}
            </RouteModel>
          ) : (
            drawing
          )}
        </a>
        <figcaption className="meta mt-2 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 text-muted">
          <span className="text-[16px]">
            {stops.map(({ city }, i) => (
              <span key={city}>
                {i > 0 && (
                  <>
                    <span className="sr-only"> to </span>
                    <Arrow />{" "}
                  </>
                )}
                {city}
              </span>
            ))}
            {home.scene.pack && (
              <span className="ml-3 text-[13px] text-muted">
                · Click to open {home.city} in 3D →
              </span>
            )}
          </span>
          <span className="text-right">
            <span className="block font-display text-[32px] leading-none font-semibold tracking-[-0.02em] text-ink tabular-nums md:text-[40px]">
              <span data-count>
                {Math.round(total).toLocaleString("en-GB")}
              </span>{" "}
              km
            </span>
            <span className="label">in a straight line</span>
          </span>
        </figcaption>
      </div>
    </figure>
  );
}
