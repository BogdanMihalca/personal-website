import type { ReactNode } from "react";

const shade = (color: string, percent: number) =>
  `color-mix(in oklab, var(${color}), #071521 ${percent}%)`;
const tint = (color: string, percent: number) =>
  `color-mix(in oklab, var(${color}), white ${percent}%)`;

/** What stands on the stamp of each city */
export const stamps: Record<string, ReactNode> = {
  // A fortress with five points
  oradea: (
    <>
      <path
        d="M32 8l6 13 14-2-8 12 8 13-14-2-6 13-6-13-14 2 8-13-8-12 14 2z"
        fill="var(--gold)"
      />
      <path
        d="M32 8l6 13 14-2-8 12 8 13-14-2-6 13z"
        fill={shade("--gold", 14)}
      />
      <circle cx="32" cy="31" r="6" fill={tint("--gold", 70)} />
    </>
  ),
  barcelona: (
    <>
      <path
        d="M14 54V38l3-12 3 12 3-18 3 18 4-28 2-5 2 5 4 28 3-18 3 18 3-12 3 12v16z"
        fill="var(--roof)"
      />
      <path
        d="M32 5l2 5 4 28 3-18 3 18 3-12 3 12v16H32z"
        fill={shade("--roof", 14)}
      />
    </>
  ),
  bangkok: (
    <>
      <path d="M32 5l2 17 8 12 6 9H16l6-9 8-12z" fill="var(--gold)" />
      <path d="M32 5l2 17 8 12 6 9H32z" fill={shade("--gold", 14)} />
      <path d="M12 43h40v4H12zM8 49h48v5H8z" fill={tint("--roof", 20)} />
    </>
  ),
  // A split gate in front of a volcano
  bali: (
    <>
      <path d="M6 50l19-31q7-5 14 0l19 31z" fill={tint("--hill", 45)} />
      <path d="M14 54V40h4v-7h4v-6l6-9v36z" fill="var(--hill)" />
      <path d="M50 54V40h-4v-7h-4v-6l-6-9v36z" fill={shade("--hill", 14)} />
    </>
  ),
};
