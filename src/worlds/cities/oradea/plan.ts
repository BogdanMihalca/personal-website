import type { Spot } from "../../core/types";

// Where things are in Oradea. The scene, its houses and its easter eggs share this.

/** The valley, and where it is lost in the mist */
export const EDGE = { at: [-4.5, -2.5] as Spot, size: [32, 18.5] as Spot };
/** The river, the roads and the rails run on until nobody sees them */
export const WEST = -38;
export const EAST = 30;

/** The Crișul Repede */
export const river = (x: number) =>
  1.3 * Math.sin(0.16 * x + 0.4) + 0.5 * Math.sin(0.31 * x);
export const RIVER_WIDTH = 2;

/** A line along the river. South is positive. */
export const along = (from: number, to: number, away: number, steps = 40) =>
  Array.from({ length: steps + 1 }, (_, i): Spot => {
    const x = from + (i / steps) * (to - from);
    return [x, river(x) + away];
  });

// The map is the one of the real city, pressed together: north is up. From west
// to east the bridges are Decebal, Sfântul Ladislau, Intelectualilor and Dacia.
export const UNIRII: Spot = [-4.7, 4.5];
/** At the north-west corner of the square, by the river */
export const CITY_HALL: Spot = [-8, 1.75];
/** On its east side */
export const EAGLE: Spot = [0.1, 4.05];
export const EAGLE_TURN = -1.02;
/** And on the corner south of the palace, with the tower towards the square */
export const MOON_CHURCH: Spot = [-1.1, 8.3];
export const MOON_TURN = 0.28;
export const SYNAGOGUE: Spot = [3.05, 3.75];
/** Across the river, looking down the bridge */
export const THEATRE: Spot = [-4.7, -5.9];
export const COLLEGE: Spot = [-3.7, -9.4];
export const STATION: Spot = [0.2, -13.5];
export const CITADEL: Spot = [11.3, 6.3];
/** The hills begin in the north-east. The west is the flat Crișana plain. */
export const CIUPERCA: Spot = [14.2, -10.4];
export const PAVILION: Spot = [14.2, -10.6];

export const BRIDGE = {
  decebal: -21,
  ladislau: -4.5,
  walkers: 3.3,
  dacia: 7.3,
};

/** Once around the city, over the two outer bridges. It ends where it begins. */
export const TRAM: Spot[] = [
  [-21, -1.6],
  [-21, 0.9],
  [-20.2, 3.2],
  [-17.5, 4.1],
  [-13, 3.9],
  [-10, 3.7],
  [-8.4, 4.4],
  [-7.6, 6],
  [-5.6, 6.9],
  [-3, 6.85],
  [-0.4, 6.75],
  [1.6, 6.3],
  [3.4, 5.4],
  [5.4, 5.05],
  [6.8, 4.5],
  [7.3, 3.3],
  [7.3, 0.2],
  [7.2, -3],
  [6.9, -6.4],
  [6.1, -9.4],
  [4.2, -11.4],
  [1, -12.2],
  [-4, -12.3],
  [-10, -12.1],
  [-15.5, -11.3],
  [-19.3, -9.4],
  [-20.8, -6.4],
];
/** The corso, for people on foot */
export const REPUBLICII: Spot[] = [
  [-3, -4.4],
  [-1.6, -5.8],
  [0, -7.4],
  [1.6, -9],
  [3, -10.5],
];
export const NORTH_ROAD = along(WEST, EAST, -2.9, 24);
export const SOUTH_ROAD: Spot[] = [
  [-38, 9.6],
  [-30, 10.2],
  [-22, 9.9],
  [-14, 10.4],
  [-6, 10.9],
  [2, 10.7],
  [10, 10.9],
  [18, 10.4],
  [30, 11.2],
];
export const LADISLAU_ROAD: Spot[] = [
  [-4.5, -3.9],
  [-4.5, -1],
  [-4.5, 2.7],
];
/** Up the hill in hairpins, to the terrace */
export const ZIGZAG: Spot[] = [
  [11.4, -6.5],
  [14.4, -7],
  [16.8, -7.7],
  [14.6, -8.2],
  [12.2, -8.7],
  [13.8, -9.4],
  [15.6, -9.8],
  [14.3, -10.3],
];
/** The main line, along the far edge of the city */
export const RAILWAY: Spot[] = [
  [-38, -13.9],
  [-28, -14.2],
  [-18, -14.6],
  [-8, -14.7],
  [2, -14.7],
  [9, -15.1],
  [15, -16.8],
  [21, -20],
];
