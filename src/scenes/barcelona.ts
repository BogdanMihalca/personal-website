import type { CityPack, Spot } from "./types";

const coast = (x: number) =>
  1.6 + Math.sin(x * 0.12) * 0.8 + (x < -9 ? (-9 - x) * 0.09 : 0);

const near = (x: number, z: number, [cx, cz]: number[], radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

/** Avinguda Diagonal, which cuts across the whole grid */
const diagonal = (x: number) => -2.6 + (x - 2) * 0.32;

/** Port Vell, between the old town and Barceloneta */
const PORT: CityPack["basin"] = { x: [-13.4, -9.3], z: -0.5 };

/** The towers of the cable car: on the beach, and halfway on a pier */
const BEACH_TOWER: Spot = [-5.5, coast(-5.5) - 0.95];
const PIER_TOWER: Spot = [-13.6, 1.9];

/** Barcelona seen from the sea, with Collserola at the back. */
export const barcelona: CityPack = {
  coast,
  beach: [-8.8, 34],
  basin: PORT,
  palette: {
    ground: "#e6dcc8",
    walls: ["#f0e3cd", "#e9cfae", "#ecd9c6", "#e7dccb"],
    roofs: ["#c96f4a", "#c65d3b", "#d68a63", "#dba07c", "#b9583a", "#e3bd98"],
    courtyard: "#7f9d62",
    hill: "#7f9f66",
    tree: "#56793f",
    sand: "#f0ddb4",
    shore: "#7fd0c6",
    deep: "#1f7a9c",
    stone: "#dfcbb2",
    street: "#cdc3b2",
  },
  grid: {
    chamfered: true,
    step: 1.3,
    x: [-27.3, 23.4],
    z: [-12.2, 1],
    isOpen: (x, z) =>
      Math.abs(z - diagonal(x)) < 0.98 ||
      near(x, z, [2.1, -6.3], 1.75) || // Sagrada Família
      near(x, z, [8.6, -3.4], 1.2) || // Glòries
      near(x, z, [-18.6, -1.2], 4.4) || // Montjuïc
      (x < -21 && z > -5.5) || // the fields around the airport
      (x < -2.6 && x > -14.2 && z > -4.2), // the old town
  },
  oldTown: { x: [-13.8, -3], z: [-3.7, 2.2] },
  streets: [
    {
      spots: Array.from({ length: 11 }, (_, i): Spot => {
        const x = -13.4 + i * 3.8;
        return [x, diagonal(x)];
      }),
      width: 0.62,
    },
  ],
  hills: [
    // Collserola
    { at: [-30, -13.6], size: [8, 1.8, 4] },
    { at: [-29.5, -6], size: [8, 0.45, 5] }, // fields by the airport
    { at: [-22, -13.4], size: [8, 2.1, 4] },
    { at: [-14.2, -14], size: [7, 2.7, 4.2] },
    { at: [-6.8, -14.4], size: [7.4, 3.7, 4.6] },
    { at: [1.6, -14.2], size: [7, 2.4, 4] },
    { at: [9, -14.4], size: [7.6, 2.9, 4.3] },
    { at: [16.8, -14], size: [7, 2.2, 4] },
    { at: [24, -13.6], size: [7.4, 2.6, 4] },
    { at: [-18.6, -1.2], size: [6, 2.7, 4.4] }, // Montjuïc
  ],
  landmarks: [
    {
      kind: "spires",
      at: [2.1, -6.3],
      scale: 1.22,
      turn: 0.12,
      name: "Sagrada Família",
      quip: "Still in beta since 1882.",
      label: 7,
      hover: 2.6,
    },
    {
      kind: "bullet",
      at: [8.6, -3.4],
      name: "Torre Glòries",
      quip: "Better night mode than most apps.",
      label: 4.6,
      hover: 2,
    },
    {
      kind: "sail",
      at: [-7.5, coast(-7.5) + 0.6],
      name: "Hotel W",
      quip: "Sunrise runs & specialty coffee.",
      label: 5,
      hover: 2,
    },
    {
      kind: "fortress",
      at: [-18.6, -1.2],
      name: "Montjuïc",
      quip: "10K hill repeats — legs still negotiating.",
      label: 1.5,
      hover: 0.2,
    },
    {
      kind: "column",
      at: [-11.4, -1.35],
      scale: 1.22,
      name: "Columbus",
      quip: "Pointing out to sea since 1888.",
      label: 4.4,
      hover: 2.2,
    },
    {
      kind: "marina",
      at: [-11.3, 1.35],
      name: "Port Vell",
      quip: "The one port I never have to kill.",
      label: 1.2,
      hover: 0.1,
    },
    {
      kind: "cargo",
      at: [-19.2, coast(-19.2) + 0.5],
      name: "Port of Barcelona",
      quip: "Real containers. No Dockerfile.",
      label: 2.9,
      hover: 0.8,
    },
    { kind: "cruise", at: [-11.6, 6.2], turn: 1.25, afloat: true },
    {
      kind: "airport",
      at: [-28.6, 0.2],
      name: "El Prat Airport",
      quip: "Where the next chapter boards.",
      label: 2.6,
      hover: 0.5,
    },
    {
      kind: "cafe",
      at: [-2.6, coast(-2.6) - 2.05],
      name: "Coffee stop",
      quip: "Specialty coffee. The exact address follows.",
      label: 1.1,
      hover: 0.3,
    },
    { kind: "twins", at: [3, coast(3) - 2.1], turn: 0.1 }, // Port Olímpic
    { kind: "pylon", at: BEACH_TOWER },
    { kind: "pylon", at: PIER_TOWER, scale: 1.15 },
    {
      kind: "temple",
      at: [-6.8, -14],
      name: "Tibidabo",
      quip: "Highest viewport in town.",
      label: 2.6,
      hover: 0.6,
    },
    { kind: "mast", at: [-13.4, -13.6] }, // Collserola tower
  ],
  movers: {
    runner: { name: "A runner", quip: "Easy 10K, they said." },
    cabin: {
      name: "Cable car",
      quip: "From the beach to the hill, over the port.",
    },
  },
  finds: [
    { id: "rocket", title: "Lift-off", hint: "Something waits on a pad" },
    { id: "station", title: "Contact", hint: "Point at the ISS" },
    { id: "trick", title: "Barrel roll", hint: "Tap a plane" },
    { id: "A runner", title: "10K", hint: "Someone is in a hurry by the sea" },
    { id: "Coffee stop", title: "Caffeine", hint: "Follow the steam" },
    { id: "Cable car", title: "Red cabin", hint: "Look up over the port" },
    { id: "Columbus", title: "That way", hint: "He is pointing at something" },
    { id: "El Prat Airport", title: "Boarding", hint: "Head south-west" },
    { id: "night", title: "Lights on", hint: "Wait until it gets dark" },
    { id: "photo", title: "Postcard", hint: "Open a photo" },
  ],
  cableCar: [
    { at: BEACH_TOWER, height: 3.15 },
    { at: PIER_TOWER, height: 3.65 },
    { at: [-16.6, -0.4], height: 1.1 },
  ],
  departures: [
    [-32.6, 0.06, 1.7],
    [-29, 0.06, 1.7],
    [-25.6, 0.1, 1.7],
    [-20, 2.6, 2.6],
    [-12, 6.6, 3.4],
    [-2, 11, 2],
    [10, 16, -2],
  ],
  pad: { desktop: 13.2, phone: 6.2 },
};
