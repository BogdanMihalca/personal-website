import type { CityPack } from "./types";

/** Any city by the water: a street grid, hills and the launch pad. */
export const generic: CityPack = {
  coast: (x) => 1.4 + Math.sin(x * 0.15) * 0.6,
  palette: {
    ground: "#e6e3db",
    wall: "#eeebe4",
    roofs: ["#c9a58c", "#b9b3a8", "#d8cbb8"],
    courtyard: "#9aa58a",
    hill: "#7d9683",
    tree: "#61796a",
    sand: "#e9dcc0",
    shore: "#6dbfc4",
    deep: "#33649f",
    stone: "#dcd2c2",
  },
  grid: {
    chamfered: false,
    columns: [-19, 20],
    rows: [-10, 0],
    isOpen: (x, z) => Math.abs(x + 3) < 0.6 || Math.abs(z + 5) < 0.6,
  },
  hills: Array.from({ length: 9 }, (_, i) => ({
    at: [-26 + i * 6.2, -13.2],
    size: [5 + (i % 2), 1.6 + ((i * 2) % 3) * 0.5, 2.4],
  })),
  landmarks: [],
  pad: { desktop: 13.2, phone: 9.5 },
};
