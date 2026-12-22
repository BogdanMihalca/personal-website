/** Shared color-mix tint helper for interactive product demos. */
export const clay = (color: string, share: number) =>
  `color-mix(in oklab, var(${color}) ${share}%, var(--surface))`;
