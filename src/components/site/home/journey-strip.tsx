import { getImageProps } from "next/image";
import type { ReactNode } from "react";
import { isOpen, journey, type Photo } from "@/content/journey";
import { home } from "@/site.config";
import { Arrow } from "../arrow";
import { Horizon } from "../horizon";
import { CityStamp } from "../spot-art";

const coordinates = (lat: number, lon: number) =>
  `${Math.abs(lat).toFixed(2)}°${lat < 0 ? "S" : "N"} ${Math.abs(lon).toFixed(2)}°${lon < 0 ? "W" : "E"}`;

function Thumb({ photo }: { photo: Photo }) {
  const { src, width, height, alt } = photo;
  const { props } = getImageProps({
    src,
    width,
    height,
    alt,
    sizes: "(min-width: 1024px) 180px, 45vw",
    loading: "lazy",
  });
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        {...props}
        alt={alt}
        className="aspect-[4/3] w-full rounded-lg object-cover"
      />
      <figcaption className="meta mt-1.5 leading-snug text-muted">
        <span className="font-medium text-ink">{photo.place}</span>
        {photo.when && ` · ${photo.when}`}
        <br />
        {photo.caption}
      </figcaption>
    </figure>
  );
}

/**
 * The cities in life order. Stories and photos are plain HTML here, so they are
 * there without the 3D world that the open cities lead to.
 */
export function JourneyStrip(): ReactNode {
  const open = journey.filter(isOpen);
  if (!home.scene.pack || open.length === 0) return null;

  return (
    <section id="journey" aria-labelledby="journey-title" data-tone="journey">
      <Horizon shape="steep" />
      <div className="wrap relative pt-(--chapter) pb-[calc(var(--chapter)*0.5+5.4vw)]">
        <i className="thread" aria-hidden />
        <header
          data-reveal
          className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"
        >
          <h2
            id="journey-title"
            className="text-[36px] leading-none font-semibold tracking-[-0.025em] md:text-[52px]"
          >
            <span className="rise">The route so far</span>
          </h2>
          <p className="max-w-[34ch] text-muted">
            Cities open one by one. Follow an arrow to walk around.
          </p>
        </header>

        <ol data-reveal className="route-band">
          {journey.map((stop) => (
            <li key={stop.id} data-open={isOpen(stop) || undefined}>
              <CityStamp city={stop.id} />
              <h3 className="mt-3 text-[26px] leading-tight font-semibold tracking-[-0.02em]">
                {isOpen(stop) ? (
                  <a
                    href={`#world/${stop.id}`}
                    className="decoration-sea decoration-2 underline-offset-4 after:absolute after:inset-0 hover:underline"
                  >
                    {stop.city}
                    <Arrow />
                  </a>
                ) : (
                  stop.city
                )}
              </h3>
              <p className="label mt-1 text-muted">
                {coordinates(stop.lat, stop.lon)}
              </p>
              <p className="mt-2.5 max-w-[30ch] leading-snug text-body">
                {stop.story}
              </p>
              <p className="meta mt-2 text-muted">
                {isOpen(stop)
                  ? stop.relation
                  : `${stop.relation} · coming soon`}
              </p>
            </li>
          ))}
        </ol>

        {open.map((stop) => (
          <div
            key={stop.id}
            data-reveal
            className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 lg:mt-14 lg:grid-cols-5 lg:gap-x-5"
          >
            {stop.photos.map((photo) => (
              <Thumb key={photo.id} photo={photo} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
