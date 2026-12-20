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
export function shoreOf({ coast, basin, river }: CityPack) {
  const bed =
    river &&
    new CatmullRomCurve3(
      river.spots.map(([x, z]) => new Vector3(x, 0, z))
    ).getSpacedPoints(260);
  /** How far into the river a point is, from its banks */
  const inRiver = (x: number, z: number) => {
    if (!bed) return -Infinity;
    let nearest = Infinity;
    for (const { x: bx, z: bz } of bed) {
      const away = (x - bx) ** 2 + (z - bz) ** 2;
      if (away < nearest) nearest = away;
    }
    return river.width / 2 - Math.sqrt(nearest);
  };
  return (x: number, z: number) => {
    let out = Math.max(z - coast(x), inRiver(x, z));
    if (basin) {
      const { x: across, z: head } = basin;
      out = Math.max(out, Math.min(x - across[0], across[1] - x, z - head));
    }
    return out;
  };
}

/** Where launch pad LC-01 stands */
export const padSpot = ({ pad, coast }: CityPack, x: number): Spot => [
  x,
  pad.z ?? coast(x) - 1.5,
];

/** True when the city has sand along the sea */
export const hasBeach = ({ beach: [from, to], sea }: CityPack) =>
  sea !== false && to > from;

/** 1 where there is a beach, 0 where a quay holds the land */
const sandy = ([from, to]: CityPack["beach"], x: number) =>
  MathUtils.smoothstep(x, from, from + 0.8) *
  (1 - MathUtils.smoothstep(x, to - 0.8, to));

/** Height of the land. Hills flow into each other, beaches run into the sea. */
export function landOf(pack: CityPack) {
  const { hills, beach, terraces } = pack;
  const shore = shoreOf(pack);
  return (x: number, z: number) => {
    let sum = 0;
    let cone = 0;
    for (const { at, size, cone: isCone } of hills) {
      const away = ((x - at[0]) / size[0]) ** 2 + ((z - at[1]) / size[2]) ** 2;
      if (away >= 1) continue;
      if (isCone) {
        const r = Math.sqrt(away);
        const crater = Math.max(0, 1 - r / 0.1) ** 2 * 0.18;
        cone = Math.max(cone, size[1] * ((1 - r) ** 1.25 - crater));
      } else sum += (size[1] * (1 - away) ** 2 * (1 + away)) ** 2.4;
    }
    let hill = sum ** (1 / 2.4);
    if (terraces) {
      // Flat steps with a soft edge, so the light catches every terrace
      const step = hill / terraces;
      const edge = MathUtils.smoothstep(step % 1, 0.72, 1);
      hill = terraces * (Math.floor(step) + edge) * Math.min(1, hill * 4);
    }
    const rolling =
      hill *
      (terraces ? 0.012 : 0.07) *
      (Math.sin(x * 1.7 + z * 0.9) + Math.sin(z * 2.3 - x * 0.8));
    hill = Math.max(hill + rolling, cone);
    const out = shore(x, z);
    const slope =
      out < -1.3 ? 0 : -0.5 * (1 - Math.max(0, 1 - out) / 2.3) ** 1.6;
    const quay = out < -0.05 ? 0 : -0.5;
    return (
      hill * (out > 0 ? 0 : 1) + MathUtils.lerp(quay, slope, sandy(beach, x))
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

/**
 * A band that follows a line over the land: a street, a river or a viaduct.
 * `height` sets its height instead of the land, and `shore` paints water.
 */
export function street(
  spots: Spot[],
  land: Land,
  width: number,
  {
    height,
    shore,
  }: {
    height?: (x: number, z: number) => number;
    shore?: (x: number, z: number) => number;
  } = {}
) {
  const points = curveOf(spots, land).getSpacedPoints(70);
  const position: number[] = [];
  const shores: number[] = [];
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
      position.push(x, height ? height(x, z) : land(x, z) + 0.012, z);
      shores.push(shore ? shore(x, z) : 0);
    }
    if (!i) return;
    const a = i * 2;
    index.push(a - 2, a - 1, a, a, a - 1, a + 1);
  });
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("shore", new Float32BufferAttribute(shores, 1))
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
export const promenade = (pack: CityPack) =>
  pack.walk ?? (hasBeach(pack) ? alongBeach(pack, 1.5) : null);
export const sands = (pack: CityPack) => alongBeach(pack, 0.72);

/** Land, streets and sea. */
export function buildGround(
  pack: CityPack,
  { materials, add }: Kit,
  land: Land,
  phone: boolean
) {
  const { coast, streets, basin, beach, river } = pack;
  const shore = shoreOf(pack);
  const ground = new Group();
  const place = (geometry: BufferGeometry, material: keyof Kit["materials"]) =>
    add(ground, geometry, materials[material]);

  const terrain = place(
    grid(
      // Terraces need more detail to keep their steps
      Math.round((phone ? 130 : 220) * (pack.terraces ? 1.7 : 1)),
      Math.round((phone ? 60 : 100) * (pack.terraces ? 2.2 : 1)),
      () => BACK,
      (x) => coast(x) + 1.1,
      land,
      shore
    ),
    "land"
  );
  terrain.renderOrder = -3; // below everything else that fades
  if (river) {
    const water = place(
      street(river.spots, land, river.width + 0.6, {
        height: () => -0.12,
        // Out in the current, past where the sea would draw its foam
        shore: (x, z) => Math.max(0, shore(x, z)) * 1.6 + 0.3,
      }),
      "sea"
    );
    water.castShadow = false;
    water.renderOrder = -2;
  }
  const walk = promenade(pack);
  for (const { spots, width } of [
    ...streets,
    ...(walk ? [{ spots: walk, width: 0.42 }] : []),
  ]) {
    const road = place(street(spots, land, width), "street");
    road.castShadow = false;
    road.renderOrder = -1;
  }
  if (pack.sea === false) return ground;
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
