import type { CityPack, Hill } from "./types";

const coast = (x: number) =>
  1.6 + Math.sin(x * 0.12) * 0.8 + (x < -9 ? (-9 - x) * 0.18 : 0);

const near = (x: number, z: number, [cx, cz]: number[], radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

/** Barcelona seen from the sea, with Collserola at the back. */
export const barcelona: CityPack = {
  coast,
  palette: {
    ground: "#e9e2d3",
    wall: "#ece8df",
    roofs: ["#d9ab86", "#cc8a60", "#c4622d", "#e2cfb5", "#e8dcc8", "#d6a27c"],
    courtyard: "#8f9b7a",
    hill: "#6f8c76",
    tree: "#526e5b",
    sand: "#ecd9b4",
    shore: "#74c9c8",
    deep: "#3a72b8",
    stone: "#dfcbb2",
  },
  grid: {
    chamfered: true,
    columns: [-19, 20],
    rows: [-10, 0],
    isOpen: (x, z) =>
      Math.abs(z + 2 - (x - 2) * 0.34) < 0.55 || // Avinguda Diagonal
      near(x, z, [2.1, -6.3], 1.2) || // Sagrada Família
      near(x, z, [8.4, -3.6], 0.9) || // Glòries
      near(x, z, [-15, -1.5], 4.6) || // Montjuïc
      (x < -9 && z > -4),
  },
  oldTown: { x: [-9.5, -2.5], z: [-3.6, -0.4] },
  hills: [
    // Collserola
    ...Array.from({ length: 9 }, (_, i): Hill => ({
      at: [-26 + i * 6.2, -13.2 - (i % 2) * 0.8],
      size: [5 + (i % 3), 1.9 + (i % 2) * 0.6 + (i === 3 ? 0.9 : 0), 2.4],
    })),
    { at: [-15, -1.5], size: [4.8, 2, 3.4] }, // Montjuïc
  ],
  landmarks: [
    {
      kind: "spires",
      at: [2.1, -6.3],
      scale: 1.25,
      name: "Sagrada Família",
      quip: "Still in beta since 1882.",
      label: 6.6,
      hover: 2.5,
    },
    {
      kind: "bullet",
      at: [8.4, -3.6],
      name: "Torre Glòries",
      quip: "Better night mode than most apps.",
      label: 4.2,
      hover: 1.8,
    },
    {
      kind: "sail",
      at: [-8.2, coast(-8.2) + 0.2],
      name: "Hotel W",
      quip: "Sunrise runs & specialty coffee.",
      label: 4.4,
      hover: 1.8,
    },
    {
      kind: "fortress",
      at: [-15, -1.5],
      base: 2,
      name: "Montjuïc",
      quip: "10K hill repeats — legs still negotiating.",
      label: 3.4,
      hover: 1.8,
    },
    { kind: "column", at: [-10.2, coast(-10.2) - 0.6] }, // Columbus
    {
      kind: "temple",
      at: [-7.4, -13.6],
      base: 3.3,
      name: "Tibidabo",
      quip: "Highest viewport in town.",
      label: 5.4,
      hover: 3.6,
    },
    { kind: "mast", at: [-13.4, -13.2], base: 1.8 }, // Collserola tower
  ],
  pad: { desktop: 13.2, phone: 9.5 },
};
