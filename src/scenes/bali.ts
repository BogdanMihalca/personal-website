import { baliShapes } from "./shapes/bali";
import type { CityPack, Spot } from "./types";

const coast = (x: number) => 3 + Math.sin(x * 0.1) * 1.2;

const AGUNG: Spot = [-6, -14.6];
const GATE: Spot = [-4.5, -2.6];

/** Bali from the sea: surf, a village, rice terraces and the volcano. */
export const bali: CityPack = {
  coast,
  beach: [-34, 30],
  terraces: 0.42,
  palette: {
    ground: "#ddd3b6",
    walls: ["#d9c9a8", "#c98f6e", "#e4d6bc", "#bfae92"],
    roofs: ["#6b5338", "#7d6142", "#b86a4b", "#5d4a33"],
    courtyard: "#7fa067",
    hill: "#6fae4c",
    tree: "#3f7d3a",
    sand: "#efdcae",
    shore: "#5fd0c8",
    deep: "#1b6f9a",
    stone: "#cfc4ab",
    street: "#c9bda3",
  },
  grid: {
    chamfered: false,
    step: 1.2,
    x: [0, 0],
    z: [0, 0],
    isOpen: () => true,
  },
  oldTown: { x: [-15, 7], z: [-3.6, 1.6] },
  streets: [
    {
      spots: [
        [-34, -1],
        [-22, -2.4],
        [-13, -4.8],
        [-7, -6.6],
        [0, -6.2],
        [7, -4],
        [15, -2.6],
        [30, -2],
      ],
      width: 0.5,
      traffic: "scooters",
    },
  ],
  hills: [
    { at: AGUNG, size: [11, 6.4, 4.6], cone: true },
    { at: [-24, -9], size: [9, 2.6, 4.6] },
    { at: [-13, -10], size: [7, 3.2, 4] },
    { at: [3, -10.5], size: [8, 2.8, 4.4] },
    { at: [16, -9], size: [9, 2.4, 4.6] },
    { at: [26, -12], size: [8, 3, 4.6] },
  ],
  surf: [-26, 22],
  monkey: [GATE[0] + 1.4, GATE[1] + 0.8],
  shapes: baliShapes,
  landmarks: [
    {
      kind: "plume",
      at: AGUNG,
      name: "Mount Agung",
      quip: "The highest on the island. Sunrise hikes start at night.",
      label: 2.2,
      hover: 0.8,
    },
    {
      kind: "gate",
      at: GATE,
      name: "Temple gate",
      quip: "Split down the middle, on purpose.",
      label: 2.4,
      hover: 1,
    },
    {
      kind: "rock",
      at: [9, coast(9) + 1.6],
      afloat: true,
      name: "Temple on the rock",
      quip: "Cut off by the sea at high tide.",
      label: 2.3,
      hover: 1,
    },
    {
      kind: "warung",
      at: [-1, coast(-1) - 1.9],
      name: "Warung",
      quip: "Nasi goreng first, then the waves.",
      label: 1.3,
      hover: 0.4,
    },
    { kind: "pavilion", at: [-14, coast(-14) - 1.7] },
    { kind: "pavilion", at: [17, coast(17) - 1.7], turn: 0.4 },
  ],
  movers: {
    scooter: { name: "Scooter", quip: "Up the hill on two wheels." },
    surfer: { name: "Surfer", quip: "Waiting for the next set." },
    monkey: { name: "Monkey", quip: "Mind your sunglasses." },
  },
  finds: [
    { id: "rocket", title: "Lift-off", hint: "Something waits on a pad" },
    { id: "station", title: "Contact", hint: "Point at the ISS" },
    { id: "trick", title: "Barrel roll", hint: "Tap a plane" },
    { id: "Monkey", title: "Cheeky", hint: "Someone small plays by the gate" },
    { id: "Surfer", title: "Set wave", hint: "Look past the breakers" },
    {
      id: "Scooter",
      title: "Two wheels",
      hint: "Something winds up the hills",
    },
    { id: "Warung", title: "Nasi goreng", hint: "Lunch by the beach" },
    { id: "Mount Agung", title: "Summit", hint: "Smoke at the very top" },
    { id: "night", title: "Lights on", hint: "Wait until it gets dark" },
    { id: "photo", title: "Postcard", hint: "Open a photo" },
  ],
  pad: { desktop: 13.2, phone: 6.2 },
};
