import { getImageProps } from "next/image";
import { home, person } from "@/site.config";
import { posterPreloads, posterVars } from "./home/posters";

/**
 * The photo from the site config. Until there is one, a matte frame around a
 * crop of the city miniature: no stand-in art pretending to be a person.
 */
export function Portrait({ className = "" }: { className?: string }) {
  const { portrait, name } = person;
  if (portrait) {
    // Only the attributes: the Image component would add 5 KB of JavaScript
    const { props } = getImageProps({
      ...portrait,
      sizes: "(min-width: 1024px) 300px, 240px",
      className: `aspect-[4/5] rounded-2xl object-cover ${className}`,
    });
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={portrait.alt} />;
  }
  if (!home.scene.pack) return null;
  return (
    <div
      className={`portrait-frame aspect-[4/5] rounded-2xl ${className}`}
      role="img"
      aria-label={`A miniature of ${home.city}, where a portrait of ${name} will go`}
    >
      {/* The crop is the largest picture on the page: fetch it early */}
      {posterPreloads.map(({ href, media }) => (
        <link
          key={href}
          rel="preload"
          as="image"
          href={href}
          media={media}
          type="image/avif"
          fetchPriority="high"
        />
      ))}
      <div className="poster size-full rounded-[10px]" style={posterVars} />
    </div>
  );
}
