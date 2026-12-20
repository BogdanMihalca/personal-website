import { getImageProps } from "next/image";
import { person } from "@/site.config";

const light = (color: string, percent: number) =>
  `color-mix(in oklab, var(${color}), var(--gold-mist) ${percent}%)`;

/** The photo from the site config. Until there is one, evening hills. */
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
  return (
    <svg
      role="img"
      aria-label={`Placeholder for a portrait of ${name}`}
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      className={`aspect-[4/5] rounded-2xl ${className}`}
    >
      <rect width="400" height="500" fill={light("--gold", 60)} />
      <circle cx="262" cy="196" r="62" fill={light("--gold", 18)} />
      <path d="M0 300q90-60 190-30t210-24v254H0z" fill={light("--roof", 46)} />
      <path d="M0 356q120-50 230-10t170-18v172H0z" fill={light("--roof", 18)} />
      <path d="M0 428q130-44 240-8t160-14v94H0z" fill="var(--sea)" />
    </svg>
  );
}
