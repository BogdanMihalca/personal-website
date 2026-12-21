import { oradeaShapes } from "./shapes";
import type { CityScene, Spot } from "../../core/types";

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
export const oradea: CityScene = {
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
      id: "omr-palace",
      kind: "palace",
      at: [-6.8, 3.4],
      turn: 0.06,
      name: "Black Eagle Palace",
      quip: "Art Nouveau, with a glass passage inside.",
      label: 2.3,
      hover: 1,
    },
    {
      id: "omr-clocktower",
      kind: "clocktower",
      at: [-1.4, 3],
      name: "City Hall",
      quip: "Climb the tower for the whole town in one look.",
      label: 4.6,
      hover: 2.2,
    },
    {
      id: "omr-starfort",
      kind: "starfort",
      at: FORTRESS,
      turn: 0.3,
      name: "Oradea Fortress",
      quip: "Five corners, all of them sharp.",
      label: 1.6,
      hover: 0.4,
    },
    {
      id: "omr-theatre",
      kind: "theatre",
      at: [-7.2, -2.6],
      name: "The theatre",
      quip: "Columns, velvet and a full house.",
      label: 2.1,
      hover: 0.8,
    },
    {
      id: "omr-classroom",
      kind: "classroom",
      at: [2.8, -6.4],
      name: "Classroom",
      quip: "When green flag clicked: say “Hello!”",
      label: 1.6,
      hover: 0.6,
    },
    { id: "omr-bridge", kind: "bridge", at: [TRAM_X, river(TRAM_X)] },
    { id: "omr-bridge-2", kind: "bridge", at: [5, river(5)], turn: 0.1 },
    { id: "omr-bridge-3", kind: "bridge", at: [-15, river(-15)], turn: -0.12 },
  ],
  movers: {
    tram: { id: "omr-tram", name: "Tram", quip: "Ding ding, over the river." },
    runner: {
      id: "omr-runner",
      name: "A runner",
      quip: "Along the river, before class.",
    },
  },
};
