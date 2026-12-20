import type { CityPack } from "./types";

/** Any city by the water: a street grid, hills and the launch pad. */
export const generic: CityPack = {
  coast: (x) => 1.4 + Math.sin(x * 0.15) * 0.6,
  grid: {
    chamfered: false,
    columns: [-16, 12],
    rows: [-11, 0],
    isOpen: (x, z) => Math.abs(x + 3) < 0.6 || Math.abs(z + 5) < 0.6,
  },
  hills: Array.from({ length: 7 }, (_, i) => ({
    at: [-19 + i * 6.4, -12.6],
    size: [4.8 + (i % 2), 1.6 + ((i * 2) % 3) * 0.5, 2],
  })),
  landmarks: [],
  pad: { desktop: 13.2, phone: 9.5 },
};
