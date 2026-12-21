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

// The map is the one of the real city, pressed together: north is up. The old
// town follows one grid, and here that grid lies along the axes. The tram runs
// past the north end of the square, with City Hall and Saint Ladislaus on the
// river side of it. From west to east the bridges are Decebal, Sfântul
// Ladislau, Intelectualilor and Dacia.
export const UNIRII: Spot = [-4.85, 6.1];
export const SQUARE_SIZE: Spot = [4.2, 4.9];
/** North-west of the square, by the river */
export const CITY_HALL: Spot = [-8.65, 1.75];
/** Between the tram and the river, right by the bridge */
export const LADISLAUS: Spot = [-6.05, 1.85];
/** On the west side of the square: the bishop's palace, then his cathedral */
export const BISHOP: Spot = [-8.35, 5.15];
export const NICHOLAS: Spot = [-8, 7.85];
/** On its east side, one wing along the square and one along the street south */
export const EAGLE: Spot = [-0.1, 6.45];
/** And at the south-east corner, with the tower towards the square */
export const MOON_CHURCH: Spot = [-1.75, 9.5];
export const MOON_SCALE = 0.95;
export const SYNAGOGUE: Spot = [2.65, 3.75];
/** Across the river, east of the bridge, looking south over its own square */
export const THEATRE: Spot = [-3.2, -6];
export const COLLEGE: Spot = [-5.4, -9.4];
export const STATION: Spot = [0.2, -13.5];
export const CITADEL: Spot = [11.3, 6.3];
/** The hills begin in the north-east. The west is the flat Crișana plain. */
export const CIUPERCA: Spot = [14.2, -10.4];
export const PAVILION: Spot = [14.2, -10.6];

export const BRIDGE = {
  decebal: -21,
  ladislau: -4.5,
  walkers: 4.2,
  dacia: 7.3,
};

/** Once around the city, over the two outer bridges. It ends where it begins. */
export const TRAM: Spot[] = [
  [-21, -1.6],
  [-21, 0.9],
  [-20.2, 3],
  [-17.5, 3.8],
  [-13.5, 3.5],
  [-10.5, 3.1],
  [-7.5, 3.02],
  [-4.5, 3.02],
  [-1.6, 3.12],
  [0.2, 3.5],
  [1.4, 4.45],
  [2.6, 5.15],
  [3.9, 5.3],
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
  [-1.4, -4.4],
  [-0.2, -5.8],
  [1.3, -7.4],
  [2.7, -8.8],
  [3.9, -10.2],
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
  [-4.5, 2.95],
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
/** The thermal baths, upstream on the north bank */
export const SPRINGS: Spot = [11.1, -4];
