import type { Spot } from "../../core/types";

// Where things are in Bangkok. The scene, its houses and its easter eggs share this.

/** The city, and where it is lost in the haze */
export const EDGE = { at: [-4.5, -2.5] as Spot, size: [32, 18.5] as Spot };
/** The river, the roads and the rails run on until nobody sees them */
export const WEST = -38;
export const EAST = 30;

/**
 * The Chao Phraya in its wide bend. One looks east from Thonburi: north is on the
 * left, the water flows to the right.
 */
export const river = (x: number) => 1.5 + 2.4 * Math.sin(0.13 * x + 0.5);
export const RIVER_WIDTH = 3;

export const along = (from: number, to: number, away: number, steps = 40) =>
  Array.from({ length: steps + 1 }, (_, i): Spot => {
    const x = from + (i / steps) * (to - from);
    return [x, river(x) + away];
  });

export const WAT_ARUN: Spot = [-1.2, 5.6];
export const PALACE: Spot = [-7.8, -3.1];
export const WAT_PHO: Spot = [-2.9, -2];
export const MARKET: Spot = [-13.5, -5.1];
export const ICONSIAM: Spot = [9.2, 6.6];
export const STATE_TOWER: Spot = [9.8, -0.3];
export const MAHANAKHON: Spot = [14.4, -7.2];
export const PARK: Spot = [7.5, -13.2];

const smooth = (t: number) => {
  const share = Math.min(1, Math.max(0, t));
  return share * share * (3 - 2 * share);
};

/** The Rama VIII bridge, upstream. Its pylon stands on the near bank. */
export const RAMA: Spot = [-20.7, river(-20.7) - 3];
export const BRIDGE_TOP = 0.46;
/** Height of its road from ramp to ramp, counted from the middle of the model */
export const deck = (z: number) =>
  BRIDGE_TOP * smooth((7.6 - z) / 2.4) * smooth((z + 1.8) / 2.4);

/** Saphan Taksin, downstream: a road on either side of the railway */
export const TAKSIN: Spot = [15, river(15)];
export const TAKSIN_TOP = 0.72;
export const taksinDeck = (z: number) =>
  TAKSIN_TOP * smooth((8.4 - z) / 2.6) * smooth((z + 4) / 2.6);
/** From the middle of the bridge to the middle of each road */
export const CARRIAGEWAY = 0.77;

/** The Silom line. It comes out of downtown, crosses the river and is gone. */
export const SKYTRAIN: Spot[] = [
  [17.4, -25],
  [17.3, -20],
  [17, -13],
  [16.2, -8],
  [15.2, -5],
  [15, -3],
  [15, 0],
  [15, 3],
  [15, 6],
  [15, 9],
  [15.1, 13],
  [15.4, 17],
];
export const RAIL_HEIGHT = 1.05;
export const STATION: Spot = [15, -0.1];
/** The next one, at the foot of the Mahanakhon. Both trains stop at the same time. */
export const CHONG_NONSI: Spot = [16.18, -7.9];
/** How far each track is from the middle. On the bridge there is room for one. */
export const trackOff = (z: number) =>
  0.155 * (1 - smooth((z + 3.6) / 1.8) * smooth((7.4 - z) / 1.8));

/** Charoen Krung, behind the temples and into Silom */
export const TUKTUK_ROAD: Spot[] = [
  [-38, -7.4],
  [-31, -7.2],
  [-25, -7.3],
  [-17, -7.6],
  [-12, -7.6],
  [-6, -6.1],
  [-1, -4.7],
  [4, -3.1],
  [9, -3],
  [14.2, -3.6],
];
export const BRIDGE_ROAD: Spot[] = [
  [RAMA[0], RAMA[1] - 1.7],
  [-20.5, -9],
  [-19.8, -14],
  [-19, -21.5],
];
/** And from its foot out of the city */
export const SOUTH_RAMP: Spot[] = [
  [RAMA[0], RAMA[1] + 7.3],
  [RAMA[0], 9],
  [RAMA[0], 17.5],
];
export const SOUTH_ROAD: Spot[] = [
  [-38, 7.4],
  [-31, 6.6],
  [-25, 6.2],
  [-16, 6],
  [-9, 6.9],
  [-2, 8.4],
  [5, 9],
  [12, 9.4],
  [20, 9.4],
  [30, 9],
];
/** Under the railway, where it is not on the bridge */
export const SATHORN: Spot[][] = [
  SKYTRAIN.filter(([, z]) => z < -3).concat([[15, -3.9]]),
  [
    [15, 8.3],
    [15.1, 13],
    [15.4, 17],
  ],
];
/** Once around the night market */
export const LOOP: Spot[] = (
  [
    [-2.2, -1.4],
    [0.05, -1.6],
    [2.05, -1.2],
    [2.35, 0.1],
    [1.95, 1.35],
    [-0.05, 1.48],
    [-2.15, 1.25],
    [-2.55, 0],
  ] as Spot[]
).map(([x, z]) => [MARKET[0] + x, MARKET[1] + z]);
/** The Giant Swing, east of the palace */
export const SWING: Spot = [-5.1, -8.1];
