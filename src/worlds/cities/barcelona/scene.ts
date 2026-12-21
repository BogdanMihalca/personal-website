import type { CityScene, Spot } from "../../core/types";
import {
  arch,
  breakwater,
  bunkers,
  cathedral,
  goldenFish,
  magicFountain,
  parkHouse,
  pergola,
} from "./assets/landmarks";
import { diagonal, PARK } from "./assets/quarters";
import { build } from "./build";

const coast = (x: number) =>
  1.6 + Math.sin(x * 0.12) * 0.8 + (x < -9 ? (-9 - x) * 0.09 : 0);

const near = (x: number, z: number, [cx, cz]: number[], radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

/** Port Vell, between the old town and Barceloneta */
const PORT: CityScene["basin"] = { x: [-13.4, -9.3], z: -0.5 };

/** The towers of the cable car: on the beach, and halfway on a pier */
const BEACH_TOWER: Spot = [-5.5, coast(-5.5) - 0.95];
const PIER_TOWER: Spot = [-13.6, 1.9];

/** Barcelona seen from the sea, with Collserola at the back. */
export const barcelona: CityScene = {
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
      Math.abs(z - diagonal(x)) < 1.95 ||
      near(x, z, [2.1, -6.3], 1.75) || // Sagrada Família
      near(x, z, [8.6, -3.4], 1.2) || // Glòries
      near(x, z, [-18.6, -1.2], 4.4) || // Montjuïc
      (x < -21 && z > -5.5) || // the fields around the airport
      near(x, z, [-13.7, -4.7], 2) || // Font Màgica
      near(x, z, [-1.3, -7.7], 0.6) || // a café in the Eixample
      (x < -1.2 && x > -14.6 && z > -4.9), // the old town and the park
  },
  streets: [
    {
      spots: Array.from({ length: 11 }, (_, i): Spot => {
        const x = -13.4 + i * 3.8;
        return [x, diagonal(x)];
      }),
      width: 0.74,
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
  shapes: {
    fish: goldenFish,
    pergola,
    bunkers,
    breakwater,
    fountain: magicFountain,
    cathedral,
    parkHouse,
    arch,
  },
  landmarks: [
    {
      id: "bcn-sagrada-familia",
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
      id: "bcn-torre-glories",
      kind: "bullet",
      at: [8.6, -3.4],
      name: "Torre Glòries",
      quip: "Better night mode than most apps.",
      label: 4.6,
      hover: 2,
    },
    {
      id: "bcn-hotel-w",
      kind: "sail",
      at: [-7.5, coast(-7.5) + 0.6],
      name: "Hotel W",
      quip: "Sunrise runs & specialty coffee.",
      label: 5,
      hover: 2,
    },
    {
      id: "bcn-montjuic",
      kind: "fortress",
      at: [-18.6, -1.2],
      name: "Montjuïc",
      quip: "10K hill repeats — legs still negotiating.",
      label: 1.5,
      hover: 0.2,
    },
    {
      id: "bcn-columbus",
      kind: "column",
      at: [-11.4, -1.35],
      scale: 1.22,
      name: "Columbus",
      quip: "Pointing out to sea since 1888.",
      label: 4.4,
      hover: 2.2,
    },
    {
      id: "bcn-port-vell",
      kind: "marina",
      at: [-11.3, 1.35],
      name: "Port Vell",
      quip: "The one port I never have to kill.",
      label: 1.2,
      hover: 0.1,
    },
    {
      id: "bcn-port",
      kind: "cargo",
      at: [-19.2, coast(-19.2) + 0.5],
      name: "Port of Barcelona",
      quip: "Real containers. No Dockerfile.",
      label: 2.9,
      hover: 0.8,
    },
    {
      id: "bcn-cruise-ship",
      kind: "cruise",
      at: [-11.6, 6.2],
      turn: 1.25,
      afloat: true,
    },
    {
      id: "bcn-el-prat",
      kind: "airport",
      at: [-28.6, 0.2],
      name: "El Prat Airport",
      quip: "Where the next chapter boards.",
      label: 2.6,
      hover: 0.5,
    },
    {
      id: "bcn-cafe-born",
      kind: "cafe",
      at: [-5.3, -0.9],
      turn: 0.3,
      name: "Café in the Born",
      quip: "Follow the steam.",
      egg: "caffeine-bcn",
      label: 1.1,
      hover: 0.3,
    },
    {
      id: "bcn-cafe-raval",
      kind: "cafe",
      at: [-12.6, -2.9],
      name: "Café in the Raval",
      quip: "Follow the steam.",
      egg: "caffeine-bcn",
      label: 1.1,
      hover: 0.3,
    },
    {
      id: "bcn-cafe-eixample",
      kind: "cafe",
      at: [-1.3, -7.7],
      name: "Café in the Eixample",
      quip: "Follow the steam.",
      egg: "caffeine-bcn",
      label: 1.1,
      hover: 0.3,
    },
    {
      id: "bcn-peix-dor",
      kind: "fish",
      at: [5.9, coast(5.9) - 1.25],
      scale: 0.86,
      turn: -0.12,
      name: "Peix d’Or",
      quip: "Frank Gehry’s fish, in gold steel since 1992.",
      label: 2.3,
      hover: 0.9,
    },
    {
      id: "bcn-port-olimpic",
      kind: "marina",
      at: [8.4, coast(8.4) + 1.05],
      scale: 0.72,
      afloat: true,
    },
    {
      id: "bcn-breakwater",
      kind: "breakwater",
      at: [8.4, coast(8.4) + 1.15],
      afloat: true,
    },
    {
      id: "bcn-forum",
      kind: "pergola",
      at: [16.6, coast(16.6) - 1.15],
      name: "Parc del Fòrum",
      quip: "A roof that makes electricity.",
      label: 2.3,
      hover: 0.9,
    },
    {
      id: "bcn-bunkers",
      kind: "bunkers",
      at: [1.6, -13.7],
      name: "Bunkers del Carmel",
      quip: "The whole city, and usually somebody with a guitar.",
      label: 1.2,
      hover: 0.2,
    },
    {
      id: "bcn-font-magica",
      kind: "fountain",
      at: [-14.1, -5.5],
      turn: 0.35,
      name: "Font Màgica",
      quip: "Wait for the dark, then click.",
      label: 1.7,
      hover: 0.4,
    },
    { id: "bcn-cathedral", kind: "cathedral", at: [-8.35, -2.35], turn: 0.3 },
    {
      id: "bcn-park-house",
      kind: "parkHouse",
      at: [PARK.at[0], PARK.at[1] - 0.05],
      name: "Parc de la Ciutadella",
      quip: "Rowing boats, parakeets and a very long lunch break.",
      label: 1.1,
      hover: 0.2,
    },
    { id: "bcn-arc-de-triomf", kind: "arch", at: [-3.4, -4.35], turn: 0.2 },
    {
      id: "bcn-twin-towers",
      kind: "twins",
      at: [3, coast(3) - 2.1],
      turn: 0.1,
    }, // Port Olímpic
    { id: "bcn-pylon", kind: "pylon", at: BEACH_TOWER },
    { id: "bcn-pylon-2", kind: "pylon", at: PIER_TOWER, scale: 1.15 },
    {
      id: "bcn-tibidabo",
      kind: "temple",
      at: [-6.8, -14],
      name: "Tibidabo",
      quip: "Highest viewport in town.",
      label: 2.6,
      hover: 0.6,
    },
    { id: "bcn-collserola-tower", kind: "mast", at: [-13.4, -13.6] }, // Collserola tower
  ],
  movers: {
    runner: {
      id: "bcn-runner",
      name: "A runner",
      quip: "Easy 10K, they said.",
    },
    cabin: {
      id: "bcn-cabin",
      name: "Cable car",
      quip: "From the beach to the hill, over the port.",
    },
  },

  build,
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
};
