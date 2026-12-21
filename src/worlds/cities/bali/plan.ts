import type { Spot } from "../../core/types";

// Where things are on Bali. The scene, its villas and its easter eggs share this.

/** The south coast, with the headland of Uluwatu far to the west */
export const coast = (x: number) =>
  2 + Math.sin(x * 0.1) + 3.4 * Math.exp(-(((x + 20.5) / 3.6) ** 2));

export const BEACH: Spot = [-15.6, 30];
export const AGUNG: Spot = [-6, -14.6];
export const GATE: Spot = [-4.6, -3.1];
export const ULUWATU: Spot = [-20, 3.7];
export const TANAH_LOT: Spot = [9.6, coast(9.6) + 1.7];
export const TERRACES: Spot = [-13.2, -8.4];
export const WARUNG: Spot = [-1.4, coast(-1.4) - 2.05];
export const SHACK: Spot = [4.6, coast(4.6) - 2.05];
export const BAR: Spot = [-11.2, coast(-11.2) - 2.05];
export const FIRE: Spot = [-6.6, coast(-6.6) - 0.95];

/** The lane between the villas, from the cliffs to the east */
export const LANE: Spot[] = [
  [-34, -1.4],
  [-22, -2.2],
  [-16.5, -3],
  [-12.5, -2.2],
  [-9, -3.6],
  [-6.6, -5],
  [-3, -5.2],
  [0, -3.6],
  [3.4, -2.6],
  [7, -3.8],
  [11, -3.4],
  [16, -2.4],
  [30, -2],
];
/** And one up into the hills */
export const HILL_LANE: Spot[] = [
  [-6.6, -5],
  [-8.6, -6],
  [-10.6, -5.9],
  [-13.6, -5.2],
  [-17, -5.6],
];

// ---- the surf: the shader and the surfers follow the same waves

/** Between two crests */
export const CREST = 2.05;
/** The waves do not come in as straight lines */
export const bend = (x: number) =>
  Math.sin(x * 0.35) * 0.6 + Math.sin(x * 0.13 + 1) * 0.9;
