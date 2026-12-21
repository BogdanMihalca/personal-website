import type { Spot } from "../../core/types";

// Where things are in Bangkok. The scene, its houses and its easter eggs share this.

/** The city, and where it is lost in the haze */
export const EDGE = { at: [-4.5, -2.5] as Spot, size: [32, 18.5] as Spot };
/** The river, the roads and the rails run on until nobody sees them */
export const WEST = -38;
export const EAST = 30;

/** The Chao Phraya in its wide bend */
export const river = (x: number) => 1.5 + 2.4 * Math.sin(0.13 * x + 0.5);
export const RIVER_WIDTH = 3;

export const along = (from: number, to: number, away: number, steps = 40) =>
  Array.from({ length: steps + 1 }, (_, i): Spot => {
    const x = from + (i / steps) * (to - from);
    return [x, river(x) + away];
  });

export const WAT_ARUN: Spot = [-9.4, 4.1];
export const PALACE: Spot = [-7.2, -3.1];
export const MARKET: Spot = [-1.75, -1.5];
export const MAHANAKHON: Spot = [10.2, -4.4];
export const STATE_TOWER: Spot = [6.2, -0.5];
export const STATION: Spot = [12, -0.7];
export const PARK: Spot = [-17.5, -11.3];

/** The Rama VIII bridge crosses here */
export const BRIDGE_X = 1.4;
export const BRIDGE_TOP = 0.46;
/** Height of its road, from ramp to ramp */
export const deck = (z: number) => {
  const up = Math.min(1, Math.max(0, (7.6 - z) / 2.4));
  const down = Math.min(1, Math.max(0, (z + 1.8) / 2.4));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return BRIDGE_TOP * smooth(up) * smooth(down);
};

/** The skytrain, on its viaduct */
export const SKYTRAIN: Spot[] = [
  [-38, -8],
  [-31, -8.4],
  [-25, -8.7],
  [-18, -8.8],
  [-11, -8.5],
  [-5, -7.6],
  [0.5, -5.9],
  [5, -3.4],
  [8.6, -1.5],
  [12, -0.7],
  [16, -0.3],
  [22, -0.6],
  [30, -1.6],
];
export const RAIL_HEIGHT = 1.05;

export const TUKTUK_ROAD: Spot[] = [
  [-38, -5],
  [-31, -5.1],
  [-25, -5.4],
  [-17, -5.7],
  [-10, -5.5],
  [-4.6, -4.6],
  [-1, -3.4],
  [BRIDGE_X, -2.2],
];
export const BRIDGE_ROAD: Spot[] = [
  [BRIDGE_X, 9],
  [BRIDGE_X, 4],
  [BRIDGE_X, -2.2],
  [1.8, -5.2],
  [3, -9],
  [3.4, -14],
  [3.2, -21.5],
];
/** And from its foot out of the city */
export const SOUTH_RAMP: Spot[] = [
  [BRIDGE_X, 7.3],
  [BRIDGE_X, 12],
  [BRIDGE_X, 17.5],
];
export const SOUTH_ROAD: Spot[] = [
  [-38, 7.4],
  [-31, 7],
  [-25, 6.6],
  [-16, 6.4],
  [-9, 7.4],
  [-2, 7.7],
  [5, 7.9],
  [16, 7.7],
  [23, 8],
  [30, 7.6],
];
/** Once around the night market */
export const LOOP: Spot[] = [
  [-3.95, -2.9],
  [-1.7, -3.1],
  [0.3, -2.7],
  [0.6, -1.4],
  [0.2, -0.15],
  [-1.8, -0.02],
  [-3.9, -0.25],
  [-4.3, -1.5],
];
