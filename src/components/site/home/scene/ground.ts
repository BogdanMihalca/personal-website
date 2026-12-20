import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Vector3,
} from "three";
import type { CityPack, Spot } from "@/scenes/types";
import { rectangle, slab } from "./clay";
import type { Kit } from "./materials";

// The model has melted into the page before it ends
export const WEST = -38;
export const EAST = 30;
const BACK = -19;
const FRONT = 13;

/** How far out to sea a point is. Negative on land, and 0 at the waterline. */
export function shoreOf({ coast, basin }: CityPack) {
  return (x: number, z: number) => {
    const open = z - coast(x);
    if (!basin) return open;
    const { x: across, z: head } = basin;
    const inside = Math.min(x - across[0], across[1] - x, z - head);
    return Math.max(open, inside);
  };
}

/** 1 where there is a beach, 0 where a quay holds the land */
const sandy = ([from, to]: CityPack["beach"], x: number) =>
  MathUtils.smoothstep(x, from, from + 0.8) *
  (1 - MathUtils.smoothstep(x, to - 0.8, to));

/** Height of the land. Hills flow into each other, beaches run into the sea. */
export function landOf(pack: CityPack) {
  const { hills, beach } = pack;
  const shore = shoreOf(pack);
  return (x: number, z: number) => {
    let sum = 0;
    for (const { at, size } of hills) {
      const away = ((x - at[0]) / size[0]) ** 2 + ((z - at[1]) / size[2]) ** 2;
      if (away < 1) sum += (size[1] * (1 - away) ** 2 * (1 + away)) ** 2.4;
    }
    const hill = sum ** (1 / 2.4);
    const rolling =
      hill * 0.07 * (Math.sin(x * 1.7 + z * 0.9) + Math.sin(z * 2.3 - x * 0.8));
    const out = shore(x, z);
    const slope =
      out < -1.3 ? 0 : -0.5 * (1 - Math.max(0, 1 - out) / 2.3) ** 1.6;
    const quay = out < -0.05 ? 0 : -0.5;
    return (
      (hill + rolling) * (out > 0 ? 0 : 1) +
      MathUtils.lerp(quay, slope, sandy(beach, x))
    );
  };
}

export type Land = ReturnType<typeof landOf>;

/** A grid from the back to a little past the coast, or from there to the front. */
function grid(
  columns: number,
  rows: number,
  from: (x: number) => number,
  to: (x: number) => number,
  height: (x: number, z: number) => number,
  shoreAt: (x: number, z: number) => number
) {
  const position: number[] = [];
  const shore: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= columns; i += 1) {
    const x = WEST + (i / columns) * (EAST - WEST);
    for (let j = 0; j <= rows; j += 1) {
      const z = from(x) + (to(x) - from(x)) * (j / rows);
      position.push(x, height(x, z), z);
      shore.push(shoreAt(x, z));
      if (i === columns || j === rows) continue;
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("shore", new Float32BufferAttribute(shore, 1))
    .setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

export const curveOf = (spots: Spot[], land: Land, lift = 0) =>
  new CatmullRomCurve3(
    spots.map(([x, z]) => new Vector3(x, land(x, z) + lift, z))
  );

/** A street that follows a line over the land. */
function street(spots: Spot[], land: Land, width: number) {
  const points = curveOf(spots, land).getSpacedPoints(70);
  const position: number[] = [];
  const index: number[] = [];
  const side = new Vector3();
  points.forEach((point, i) => {
    side
      .subVectors(
        points[Math.min(i + 1, points.length - 1)],
        points[Math.max(i - 1, 0)]
      )
      .setY(0)
      .normalize();
    for (const s of [-0.5, 0.5]) {
      const x = point.x - side.z * s * width;
      const z = point.z + side.x * s * width;
      position.push(x, land(x, z) + 0.012, z);
    }
    if (!i) return;
    const a = i * 2;
    index.push(a - 2, a - 1, a, a, a - 1, a + 1);
  });
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A line along the beach, some way in from the water */
const alongBeach = ({ coast, beach: [from, to] }: CityPack, inland: number) =>
  Array.from({ length: 31 }, (_, i): Spot => {
    const x = from + 0.5 + (i / 30) * (to - from - 0.5);
    return [x, coast(x) - inland];
  });

/** The promenade, between the last houses and the sand */
export const promenade = (pack: CityPack) => alongBeach(pack, 1.5);
export const sands = (pack: CityPack) => alongBeach(pack, 0.72);

/** Land, streets and sea. */
export function buildGround(
  pack: CityPack,
  { materials, add }: Kit,
  land: Land,
  phone: boolean
) {
  const { coast, streets, basin, beach } = pack;
  const shore = shoreOf(pack);
  const ground = new Group();
  const place = (geometry: BufferGeometry, material: keyof Kit["materials"]) =>
    add(ground, geometry, materials[material]);

  const terrain = place(
    grid(
      phone ? 130 : 220,
      phone ? 60 : 100,
      () => BACK,
      (x) => coast(x) + 1.1,
      land,
      shore
    ),
    "land"
  );
  terrain.renderOrder = -3; // below everything else that fades
  const sea = place(
    grid(
      90,
      24,
      (x) => Math.min(coast(x) - 0.75, basin ? basin.z - 0.4 : Infinity),
      () => FRONT,
      () => -0.12,
      shore
    ),
    "sea"
  );
  sea.castShadow = false;
  sea.renderOrder = -2;
  for (const { spots, width } of [
    ...streets,
    { spots: promenade(pack), width: 0.42 },
  ]) {
    const road = place(street(spots, land, width), "street");
    road.castShadow = false;
    road.renderOrder = -1;
  }

  // Stone along the water wherever there is no beach
  const wall = (from: Spot, to: Spot) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const stone = place(
      slab(rectangle(0.5, length + 0.4, 0.1), 0.46, { bevel: 0.07 }),
      "quay"
    );
    stone.position.set((from[0] + to[0]) / 2, -0.4, (from[1] + to[1]) / 2);
    stone.rotation.y = Math.atan2(to[0] - from[0], to[1] - from[1]);
  };
  for (let x = WEST; x < beach[0]; x += 1.5) {
    const next = Math.min(x + 1.5, beach[0] + 0.4);
    const middle = (x + next) / 2;
    if (basin && middle > basin.x[0] - 0.2 && middle < basin.x[1] + 0.2)
      continue;
    wall([x, coast(x)], [next, coast(next)]);
  }
  if (basin) {
    const { x, z } = basin;
    wall([x[0], z], [x[1], z]);
    for (const side of x) wall([side, z], [side, coast(side)]);
  }
  return ground;
}
