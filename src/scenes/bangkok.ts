import { bangkokShapes } from "./shapes/bangkok";
import type { CityPack, Spot } from "./types";

/** The Chao Phraya, in a wide bend */
const river = (x: number) => 1.2 + Math.sin(x * 0.09 + 0.6) * 3.2;
const along = (from: number, to: number, away: number) =>
  Array.from({ length: 25 }, (_, i): Spot => {
    const x = from + (i / 24) * (to - from);
    return [x, river(x) + away];
  });
const near = (x: number, z: number, [cx, cz]: Spot, radius: number) =>
  Math.hypot(x - cx, z - cz) < radius;

const SKYTRAIN = Array.from({ length: 15 }, (_, i): Spot => {
  const x = -40 + i * 5;
  return [x, -8.2 + Math.sin(x * 0.12) * 0.8];
});
const DAWN: Spot = [-12, -3.6];
const PALACE: Spot = [-3, 6];
const TOWERS: Spot = [12, -2.4];
const MARKET: Spot = [2.4, -0.6];

/** Bangkok along the river, with the skytrain behind the temples. */
export const bangkok: CityPack = {
  coast: () => 11,
  sea: false,
  beach: [0, 0],
  river: { spots: along(-44, 34, 0), width: 2.7 },
  riverBoats: 3,
  walk: along(-30, 26, 2.2),
  palette: {
    ground: "#e2dccb",
    walls: ["#efe6d6", "#e3d9c6", "#f1dfc8", "#dcdcd4"],
    roofs: ["#c65d3b", "#3f8a5a", "#b9b3a8", "#d9a441", "#8a8f96"],
    courtyard: "#7fa067",
    hill: "#6f9f5c",
    tree: "#4b7f3c",
    sand: "#e4d6b6",
    shore: "#9bb7a0",
    deep: "#6b7f62",
    stone: "#d8d2c4",
    street: "#c7c1b4",
  },
  grid: {
    chamfered: false,
    step: 1.1,
    x: [-28, 22],
    z: [-12, 8.5],
    isOpen: (x, z) =>
      SKYTRAIN.some(
        ([sx, sz]) => Math.abs(x - sx) < 2.6 && Math.abs(z - sz) < 0.7
      ) ||
      Math.abs(z + 4.6) < 0.6 ||
      near(x, z, DAWN, 2.2) ||
      near(x, z, PALACE, 2.4) ||
      near(x, z, TOWERS, 1.6) ||
      near(x, z, MARKET, 1.3),
  },
  streets: [
    { spots: SKYTRAIN, width: 0.6 },
    {
      spots: Array.from({ length: 14 }, (_, i): Spot => [-34 + i * 5, -4.6]),
      width: 0.55,
      traffic: "tuktuks",
    },
  ],
  rails: [{ spots: SKYTRAIN, height: 1.15, train: "skytrain" }],
  hills: Array.from({ length: 9 }, (_, i) => ({
    at: [-34 + i * 7.6, -15] as Spot,
    size: [6.6, 0.6 + (i % 3) * 0.25, 3.6] as [number, number, number],
  })),
  shapes: bangkokShapes,
  landmarks: [
    {
      kind: "dawn",
      at: DAWN,
      name: "Temple of Dawn",
      quip: "Best at sunset, despite the name.",
      label: 4.2,
      hover: 1.8,
    },
    {
      kind: "palace",
      at: PALACE,
      name: "Grand Palace",
      quip: "Gold roofs, all the way up.",
      label: 3.4,
      hover: 1.2,
    },
    {
      kind: "towers",
      at: TOWERS,
      scale: 1.15,
      name: "Glass towers",
      quip: "Rooftop views, sky-high prices.",
      label: 5,
      hover: 2.4,
    },
    {
      kind: "market",
      at: MARKET,
      name: "Night market",
      quip: "Mango sticky rice o'clock.",
      label: 1.1,
      hover: 0.3,
    },
  ],
  movers: {
    train: { name: "Skytrain", quip: "Above the traffic, and on time." },
    tuktuk: { name: "Tuk-tuk", quip: "Fixed price? Let's talk." },
    longtail: { name: "Longtail boat", quip: "Loud engine, long tail." },
  },
  finds: [
    { id: "rocket", title: "Lift-off", hint: "Something waits on a pad" },
    { id: "station", title: "Contact", hint: "Point at the ISS" },
    { id: "trick", title: "Barrel roll", hint: "Tap a plane" },
    {
      id: "Skytrain",
      title: "Next stop",
      hint: "Something runs above the street",
    },
    { id: "Tuk-tuk", title: "Three wheels", hint: "Find the loudest taxi" },
    { id: "Longtail boat", title: "Full throttle", hint: "Look on the river" },
    {
      id: "Temple of Dawn",
      title: "Sunrise",
      hint: "The tallest point by the water",
    },
    { id: "Night market", title: "Street food", hint: "Follow the lanterns" },
    { id: "night", title: "Lights on", hint: "Wait until it gets dark" },
    { id: "photo", title: "Postcard", hint: "Open a photo" },
  ],
  pad: { desktop: 15, phone: 6.2, z: 8 },
};
