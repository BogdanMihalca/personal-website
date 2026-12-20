import type { CityPack, Hill } from "./types";

const coast = (x: number) =>
  1.6 + Math.sin(x * 0.12) * 0.8 + (x < -9 ? (-9 - x) * 0.18 : 0);

const near = (x: number, z: number, [cx, cz]: number[], radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

/** Barcelona seen from the sea, with Collserola at the back. */
export const barcelona: CityPack = {
  coast,
  grid: {
    chamfered: true,
    columns: [-13, 12],
    rows: [-11, 0],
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
    ...Array.from({ length: 7 }, (_, i): Hill => ({
      at: [-19 + i * 6.4, -12.6],
      size: [4.6 + (i % 3), 1.8 + (i % 2) * 0.7 + (i === 2 ? 0.9 : 0), 2],
    })),
    { at: [-15, -1.5], size: [4.8, 1.9, 3.6] }, // Montjuïc
  ],
  landmarks: [
    {
      kind: "spires",
      at: [2.1, -6.3],
      scale: 1.25,
      name: "Sagrada Família",
      label: 6.1,
      hover: 2.5,
    },
    {
      kind: "bullet",
      at: [8.4, -3.6],
      name: "Torre Glòries",
      label: 4.2,
      hover: 1.8,
    },
    {
      kind: "sail",
      at: [-8.2, coast(-8.2) + 0.2],
      name: "Hotel W",
      label: 4.4,
      hover: 1.8,
    },
    {
      kind: "castle-hill",
      at: [-15, -1.5],
      name: "Montjuïc",
      label: 2.4,
      hover: 1.2,
    },
    { kind: "column", at: [-10.2, coast(-10.2) - 0.6] }, // Columbus
    {
      kind: "temple",
      at: [-4.2, -12.6],
      name: "Tibidabo",
      label: 4.2,
      hover: 2.8,
    },
    { kind: "mast", at: [-9.6, -12.6] }, // Collserola tower
  ],
  pad: { desktop: 13.2, phone: 9.5 },
};
