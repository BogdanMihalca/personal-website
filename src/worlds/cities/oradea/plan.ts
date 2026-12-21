import type { Spot } from "../../core/types";

// Where things are in Oradea. The scene, its houses and its easter eggs share this.

export const PLINTH = {
  x: [-25, 16] as [number, number],
  z: [-14, 9] as [number, number],
};

/** The Crișul Repede. It runs straight where the model is cut. */
export const river = (at: number) => {
  const x = Math.min(14.6, Math.max(-23.6, at));
  return 1.3 * Math.sin(0.16 * x + 0.4) + 0.5 * Math.sin(0.31 * x);
};
export const RIVER_WIDTH = 2;

/** A line along the river. South is positive. */
export const along = (from: number, to: number, away: number, steps = 40) =>
  Array.from({ length: steps + 1 }, (_, i): Spot => {
    const x = from + (i / steps) * (to - from);
    return [x, river(x) + away];
  });

export const UNIRII: Spot = [-4.3, 5.4];
export const EAGLE: Spot = [-8.9, 5.7];
export const CITY_HALL: Spot = [-6.9, 2.3];
export const MOON_CHURCH: Spot = [-0.1, 5.3];
export const THEATRE: Spot = [-6.3, -4.3];
export const CITADEL: Spot = [10.6, 5.5];
export const CAMPUS: Spot = [8.6, -4.6];
export const CIUPERCA: Spot = [-13, -11.7];
export const PAVILION: Spot = [-13, -11.9];

export const BRIDGE = { weir: -14, tram: -3.4, walkers: 3.6 };

export const TRAM: Spot[] = [
  [-2.2, -14],
  [-2.5, -9],
  [-2.9, -4.5],
  [-3.4, -1.6],
  [-3.4, 0.4],
  [-3.7, 3],
  [-3.6, 5.4],
  [-2, 7.4],
  [1.5, 8],
  [8, 8.45],
  [16, 8.5],
];
export const REPUBLICII: Spot[] = [
  [-8.6, -3],
  [-8.5, -5],
  [-7.9, -7.4],
  [-7.1, -10],
];
export const NORTH_ROAD: Spot[] = [
  [-25, -4.7],
  [-18, -5.4],
  [-11, -6.3],
  [-4, -6.6],
  [4, -6.9],
  [10, -7.1],
  [16, -7],
];
export const WEST_ROAD: Spot[] = [
  [-14, -5.8],
  [-14.1, -3],
  [-14, 3.2],
  [-13.6, 6],
  [-13.2, 9],
];
/** Up the hill in hairpins, to the mushroom */
export const ZIGZAG: Spot[] = [
  [-10.6, -7.6],
  [-13.4, -8.1],
  [-15.8, -8.8],
  [-13.4, -9.3],
  [-11, -9.8],
  [-12.6, -10.5],
  [-14.4, -10.9],
  [-13.1, -11.5],
];
