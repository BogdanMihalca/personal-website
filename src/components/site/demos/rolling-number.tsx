import type { CSSProperties } from "react";

/** A figure whose digits roll to their new value. The styles are in site.css. */
export function RollingNumber({ value }: { value: string }) {
  const characters = [...value];
  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="rolling-number">
        {characters.map((character, i) => {
          // Counted from the right, so a digit keeps its place: ones stay ones
          const key = characters.length - i;
          return /\d/.test(character) ? (
            <span
              key={key}
              className="rolling-digit"
              style={{ "--digit": character } as CSSProperties}
            />
          ) : (
            <span key={`${key}${character}`}>{character}</span>
          );
        })}
      </span>
    </>
  );
}
