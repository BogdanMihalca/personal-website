import { getImageProps } from "next/image";
import { person } from "@/site.config";

/** The photo from the site config, or a frame that says it is still missing. */
export function Portrait({ className = "" }: { className?: string }) {
  const { portrait, name } = person;
  if (portrait) {
    // Only the attributes: the Image component would add 5 KB of JavaScript
    const { props } = getImageProps({
      ...portrait,
      sizes: "(min-width: 1024px) 300px, 240px",
      className: `aspect-[4/5] rounded-xl object-cover ${className}`,
    });
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={portrait.alt} />;
  }
  return (
    <div
      role="img"
      aria-label={`Placeholder for a portrait of ${name}`}
      className={`flex aspect-[4/5] items-end rounded-xl border border-line bg-surface p-4 ${className}`}
    >
      <span className="label text-muted">Portrait to follow</span>
    </div>
  );
}
