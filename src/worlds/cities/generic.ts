import type { CityConfig, CityScene } from "../core/types";

/** Any city by the water: a street grid and hills. */
export const generic: CityScene = {
  coast: (x) => 1.4 + Math.sin(x * 0.15) * 0.6,
  beach: [-44, 36],
  palette: {
    ground: "#e6e3db",
    walls: ["#eeebe4", "#e6ddd0", "#f0e6d4", "#dfe1de"],
    roofs: ["#c9a58c", "#b9b3a8", "#d8cbb8"],
    courtyard: "#9aa58a",
    hill: "#7d9683",
    tree: "#61796a",
    sand: "#e9dcc0",
    shore: "#6dbfc4",
    deep: "#33649f",
    stone: "#dcd2c2",
    street: "#cfc9bd",
  },
  grid: {
    chamfered: false,
    step: 1.35,
    x: [-32, 24],
    z: [-11, 1],
    isOpen: (x, z) => Math.abs(x + 3) < 0.9 || Math.abs(z + 5) < 0.9,
  },
  streets: [
    {
      spots: Array.from({ length: 14 }, (_, i) => [-38 + i * 5.2, -5]),
      width: 0.55,
    },
  ],
  hills: Array.from({ length: 11 }, (_, i) => ({
    at: [-35 + i * 6.2, -13.2],
    size: [5 + (i % 2), 1.6 + ((i * 2) % 3) * 0.5, 2.4],
  })),
  landmarks: [],
};

/** What the stage knows about a home without a city of its own */
export const genericCity: Pick<
  CityConfig,
  "airspace" | "defaultCamera" | "framing" | "pins" | "easterEggs"
> = {
  airspace: {
    issPass: true,
    commercialPlanes: 1,
    lightAircraft: 0,
    helicopters: 0,
    customSkyEntities: ["birds"],
  },
  defaultCamera: {
    position: [-12.62, 31.72, 45.69],
    target: [-4.6, 2.9, -4],
  },
  framing: "coastal",
  pins: [],
  easterEggs: [],
};
