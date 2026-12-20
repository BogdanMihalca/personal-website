import { oradeaShapes } from "./shapes/oradea";
import type { CityPack, Spot } from "./types";

/** The Crișul Repede, winding through the middle of town */
const river = (x: number) => -0.2 + Math.sin(x * 0.11) * 1.1;
const along = (from: number, to: number, away: number) =>
  Array.from({ length: 21 }, (_, i): Spot => {
    const x = from + (i / 20) * (to - from);
    return [x, river(x) + away];
  });
const near = (x: number, z: number, [cx, cz]: Spot, radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

const TRAM_X = -4;
const SQUARE: Spot = [TRAM_X, 3.1]; // Piața Unirii
const FORTRESS: Spot = [8.4, 4.4];

/** Oradea from the south, with the hills of vineyards at the back. */
export const oradea: CityPack = {
  coast: () => 11,
  sea: false,
  beach: [0, 0],
  river: { spots: along(-44, 34, 0), width: 1.5 },
  walk: along(-30, 26, -1.45),
  palette: {
    ground: "#e3ddcf",
    walls: ["#f2d7c9", "#d9e8d4", "#f3e3a8", "#e2d4ea"],
    roofs: ["#a8553b", "#8c4a36", "#b9683f", "#6f7f78", "#c27a52"],
    courtyard: "#8aa271",
    hill: "#8ba56e",
    tree: "#5e7f45",
    sand: "#e4d6b6",
    shore: "#6fb3a8",
    deep: "#3f7f86",
    stone: "#d6ccbb",
    street: "#cbc4b6",
  },
  grid: {
    chamfered: false,
    step: 1.2,
    x: [-27, 21],
    z: [-11.5, 7.5],
    isOpen: (x, z) =>
      Math.abs(x - TRAM_X) < 0.75 ||
      Math.abs(z + 5.2) < 0.7 ||
      near(x, z, SQUARE, 2.3) ||
      near(x, z, FORTRESS, 2.9) ||
      near(x, z, [-7.2, -2.6], 1.4) || // the theatre
      near(x, z, [2.8, -6.4], 1.1), // the classroom
  },
  oldTown: { x: [-10, 1.5], z: [1.2, 5.6] },
  streets: [
    {
      spots: Array.from({ length: 14 }, (_, i): Spot => [-34 + i * 5, -5.2]),
      width: 0.6,
    },
    {
      spots: Array.from({ length: 5 }, (_, i): Spot => [TRAM_X, -11 + i * 4.5]),
      width: 0.5,
      traffic: null,
    },
  ],
  rails: [
    {
      spots: Array.from({ length: 5 }, (_, i): Spot => [TRAM_X, -11 + i * 4.5]),
      height: 0,
      train: "tram",
    },
  ],
  hills: Array.from({ length: 10 }, (_, i) => ({
    at: [-34 + i * 6.8, -14.2 + (i % 2) * 0.6] as Spot,
    size: [6.4, 1.3 + ((i * 3) % 4) * 0.35, 4] as [number, number, number],
  })),
  shapes: oradeaShapes,
  landmarks: [
    {
      kind: "palace",
      at: [-6.8, 3.4],
      turn: 0.06,
      name: "Black Eagle Palace",
      quip: "Art Nouveau, with a glass passage inside.",
      label: 2.3,
      hover: 1,
    },
    {
      kind: "clocktower",
      at: [-1.4, 3],
      name: "City Hall",
      quip: "Climb the tower for the whole town in one look.",
      label: 4.6,
      hover: 2.2,
    },
    {
      kind: "starfort",
      at: FORTRESS,
      turn: 0.3,
      name: "Oradea Fortress",
      quip: "Five corners, all of them sharp.",
      label: 1.6,
      hover: 0.4,
    },
    {
      kind: "theatre",
      at: [-7.2, -2.6],
      name: "The theatre",
      quip: "Columns, velvet and a full house.",
      label: 2.1,
      hover: 0.8,
    },
    {
      kind: "classroom",
      at: [2.8, -6.4],
      name: "Classroom",
      quip: "When green flag clicked: say “Hello!”",
      label: 1.6,
      hover: 0.6,
    },
    { kind: "bridge", at: [TRAM_X, river(TRAM_X)] },
    { kind: "bridge", at: [5, river(5)], turn: 0.1 },
    { kind: "bridge", at: [-15, river(-15)], turn: -0.12 },
  ],
  movers: {
    tram: { name: "Tram", quip: "Ding ding, over the river." },
    runner: { name: "A runner", quip: "Along the river, before class." },
  },
  finds: [
    { id: "rocket", title: "Lift-off", hint: "Something waits on a pad" },
    { id: "station", title: "Contact", hint: "Point at the ISS" },
    { id: "trick", title: "Barrel roll", hint: "Tap a plane" },
    {
      id: "Tram",
      title: "Ding ding",
      hint: "Something yellow crosses a bridge",
    },
    {
      id: "Classroom",
      title: "Green flag",
      hint: "Where the first code was taught",
    },
    {
      id: "Oradea Fortress",
      title: "Five points",
      hint: "A star on the ground",
    },
    {
      id: "Black Eagle Palace",
      title: "Black eagle",
      hint: "Look for a bird of stone",
    },
    { id: "A runner", title: "Morning run", hint: "Someone jogs by the water" },
    { id: "night", title: "Lights on", hint: "Wait until it gets dark" },
    { id: "photo", title: "Postcard", hint: "Open a photo" },
  ],
  pad: { desktop: 13.2, phone: 6.2, z: 5 },
};
