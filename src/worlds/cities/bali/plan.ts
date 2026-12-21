import type { Spot } from "../../core/types";

// Where things are on Bali. The scene, its villas and its easter eggs share this.
// One looks north-east from the sea: Tanah Lot is on the left, the Bukit with
// Uluwatu on the right, and the volcano far behind on the right.

/** The coast from Tanah Lot down to the headland of Uluwatu */
export const coast = (x: number) =>
  2 + Math.sin(x * 0.1) + 2.1 * Math.exp(-(((x - 12.6) / 3.4) ** 2));

export const BEACH: Spot = [-32, 7.6];
export const AGUNG: Spot = [5.4, -14.6];
export const GATE: Spot = [-3.4, -3.1];
export const TANAH_LOT: Spot = [-19.6, coast(-19.6) + 1.8];
export const JATILUWIH: Spot = [-16.4, -9.2];
export const TERRACES: Spot = [-2.6, -8.6];
export const WARUNG: Spot = [-6.6, coast(-6.6) - 2.05];
export const SHACK: Spot = [-12.6, coast(-12.6) - 2.05];
export const BAR: Spot = [3.2, coast(3.2) - 2.05];
export const FIRE: Spot = [-1.4, coast(-1.4) - 0.95];

/** The cliff of Uluwatu: its middle, how far it reaches, and how high it is */
export const CLIFF = {
  at: [12.6, 2.3] as Spot,
  size: [4.3, 3.5] as Spot,
  height: 2.15,
};
export const ULUWATU: Spot = [11.6, 3.5];
/** The edge of the cliff at this angle, worn by the sea */
export const cliffEdge = (angle: number) => {
  const worn =
    1 +
    0.05 * Math.sin(angle * 5 + 0.6) +
    0.03 * Math.sin(angle * 11 + 2) +
    0.018 * Math.sin(angle * 23);
  return [
    Math.sign(Math.cos(angle)) *
      Math.abs(Math.cos(angle)) ** 0.8 *
      CLIFF.size[0] *
      worn,
    Math.sign(Math.sin(angle)) *
      Math.abs(Math.sin(angle)) ** 0.8 *
      CLIFF.size[1] *
      worn,
  ] as Spot;
};

/**
 * The rice country: one long ridge from Jatiluwih in the north-west, past
 * Tegallalang, up into the foot of Mount Agung. Side valleys cut into its front,
 * which is long and gentle. Its back falls off quickly.
 */
export const ridge = (x: number, z: number) => {
  const crest = -12.6 + 1.1 * Math.sin(x * 0.17 + 1) + 0.5 * Math.sin(x * 0.43);
  const front = 6 + 1.1 * Math.sin(x * 0.29 + 0.8);
  const away = (z - crest) / (z > crest ? front : 5.2);
  if (Math.abs(away) >= 1) return 0;
  const high =
    2.35 +
    0.55 * Math.sin(x * 0.19 + 3.9) +
    0.32 * Math.sin(x * 0.47 + 1.2) +
    0.5 * Math.exp(-(((x - 2.5) / 6) ** 2));
  const valley =
    Math.max(0, Math.sin(x * 0.62 + z * 0.25 + 0.4)) ** 2 *
    Math.max(0, Math.sin(Math.max(0, away) * Math.PI));
  return high * (1 - away * away) ** 1.35 * (1 - 0.42 * valley);
};

/** The lane between the villas, from the north to the Bukit */
export const LANE: Spot[] = [
  [-38, -2],
  [-24, -2.4],
  [-19, -3.4],
  [-15, -3.8],
  [-11.4, -2.6],
  [-8, -3.6],
  [-5, -5.2],
  [-1.4, -5],
  [1, -3.6],
  [4.5, -2.2],
  [8.5, -3.4],
  [14, -4.2],
  [26, -3.4],
];
/** And one up to the rice fields */
export const HILL_LANE: Spot[] = [
  [-1.4, -5],
  [-2.7, -6],
  [-5, -6.1],
  [-8.4, -5.6],
  [-12, -5.8],
];

// ---- the surf: the shader and the surfers follow the same waves

/** Between two crests */
export const CREST = 2.05;
/** The waves do not come in as straight lines */
export const bend = (x: number) =>
  Math.sin(x * 0.35) * 0.6 + Math.sin(x * 0.13 + 1) * 0.9;
/** The stage of the kecak, on the cliff behind the temple */
export const KECAK: Spot = [14.5, 3.1];
export const MONKEYS: Spot[] = [
  [12.9, 4.3],
  [10.3, 2.2],
  [13.1, 1.6],
];
/** The monster waits for its one night a year */
export const OGOH: Spot = [0.7, -1.7];
