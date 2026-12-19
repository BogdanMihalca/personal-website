/** Drawn, because the Latin font files do not include the arrow character. */
export function Arrow() {
  return (
    <svg
      viewBox="0 0 12 12"
      className="ml-[0.2em] inline-block size-[0.75em]"
      aria-hidden
    >
      <path
        d="M1 6h10M7 2l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
    </svg>
  );
}
