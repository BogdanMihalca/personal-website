import { CatmullRomCurve3, Vector3 } from "three";
import type { Spot } from "../core/types";

/** Even points along a line on the ground */
export const pointsOn = (spots: Spot[], count = 120) =>
  new CatmullRomCurve3(
    spots.map(([x, z]) => new Vector3(x, 0, z))
  ).getSpacedPoints(count);

interface Rows {
  /** From west to east */
  x: [from: number, to: number];
  /** The river, which the rows follow, and how far from it they start */
  river: (x: number) => number;
  bank: number;
  /** How many blocks deep, on either side */
  count: number;
  /** Size of a block, and of the lanes between them */
  wide: number;
  deep: number;
  lane: number;
  /** Width of a house, and how deep it is */
  house: [min: number, max: number];
  depth: number;
  isFree: (x: number, z: number) => boolean;
  random: () => number;
}

/** Houses wall to wall around their yards, in rows along a river. */
export function houseRows(
  {
    x: [west, east],
    river,
    bank,
    count,
    wide,
    deep,
    lane,
    house: [min, max],
    depth,
    isFree,
    random,
  }: Rows,
  place: (x: number, z: number, width: number, turn: number) => void,
  yard?: (x: number, z: number) => void
) {
  const house = (x: number, z: number, width: number, turn: number) => {
    if (isFree(x, z)) place(x, z, width, turn);
  };
  for (let x = west; x < east; x += wide + lane) {
    const middle = x + wide / 2;
    for (const side of [-1, 1]) {
      for (let row = 0; row < count; row += 1) {
        const z =
          river(middle) * 0.8 + side * (bank + row * (deep + lane) + deep / 2);
        for (const front of [-1, 1]) {
          let at = x;
          while (at < x + wide - min * 0.65) {
            const width = Math.min(min + random() * (max - min), x + wide - at);
            house(at + width / 2, z + (front * (deep - depth)) / 2, width, 0);
            at += width;
          }
        }
        for (const end of [-1, 1]) {
          // Between the two rows, and a hair behind their gables
          const gap = deep - depth * 2;
          const many = Math.max(1, Math.round(gap / 0.54));
          for (let i = 0; i < many; i += 1) {
            house(
              middle + end * ((wide - depth) / 2 - 0.03),
              z + ((i + 0.5) / many - 0.5) * gap,
              gap / many,
              Math.PI / 2
            );
          }
        }
        if (isFree(middle, z)) yard?.(middle, z);
      }
    }
  }
}
