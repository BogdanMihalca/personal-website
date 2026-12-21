import {
  BufferGeometry,
  CatmullRomCurve3,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Vector3,
} from "three";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import type { CityScene, Spot } from "../core/types";
import { createRandom, rectangle, slab, sweep } from "./clay";
import type { Kit } from "./materials";

// The model has melted into the page before it ends
export const WEST = -38;
export const EAST = 30;
const BACK = -19;
const FRONT = 13;

/** How far out to sea a point is. Negative on land, and 0 at the waterline. */
export function shoreOf({ coast, basin, river }: CityScene) {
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

/** True when the city has sand along the sea */
export const hasBeach = ({ beach: [from, to], sea }: CityScene) =>
  sea !== false && to > from;

/** 1 where there is a beach, 0 where a quay holds the land */
const sandy = ([from, to]: CityScene["beach"], x: number) =>
  MathUtils.smoothstep(x, from, from + 0.8) *
  (1 - MathUtils.smoothstep(x, to - 0.8, to));

const simplex = new SimplexNoise({ random: createRandom(9) });

/** The round hills before anything is cut into them */
const roundHill = (
  { hills, terraces, ridge }: CityScene,
  atX: number,
  atZ: number
) => {
  // Rice fields follow the land, which never makes a circle
  const x =
    atX +
    (terraces
      ? 2.1 * simplex.noise(atX * 0.13, atZ * 0.2) +
        0.45 * simplex.noise(atX * 0.42 + 7, atZ * 0.5)
      : 0);
  const z =
    atZ +
    (terraces
      ? 0.9 * simplex.noise(atX * 0.16 + 31, atZ * 0.2) +
        0.32 * simplex.noise(atX * 0.5, atZ * 0.55 + 11)
      : 0);
  let sum = 0;
  for (const { at, size, cone, mesa } of hills) {
    if (cone || mesa) continue;
    const away = ((x - at[0]) / size[0]) ** 2 + ((z - at[1]) / size[2]) ** 2;
    if (away < 1) sum += (size[1] * (1 - away) ** 2 * (1 + away)) ** 2.4;
  }
  if (ridge) sum += ridge(x, z) ** 2.4;
  return sum ** (1 / 2.4);
};

/**
 * On which terrace this height is, with fractions. The steps are not all as
 * high as each other, so some fields are broad and some are only a ledge.
 */
const rungOf = (hill: number, terraces: number) => {
  const step = hill / terraces;
  return step + 0.3 * Math.sin(step * 1.9);
};

/** The larger of two heights, with a soft valley where they meet */
const softMax = (a: number, b: number, soft: number) => {
  const share = Math.max(0, 1 - Math.abs(a - b) / soft);
  return Math.max(a, b) + share * share * soft * 0.25;
};

/** Height of the land. Hills flow into each other, beaches run into the sea. */
export function landOf(pack: CityScene) {
  const { hills, beach, terraces } = pack;
  const shore = shoreOf(pack);
  return (x: number, z: number) => {
    let cone = 0;
    let table = 0;
    for (const { at, size, cone: isCone, mesa } of hills) {
      const away = ((x - at[0]) / size[0]) ** 2 + ((z - at[1]) / size[2]) ** 2;
      if (away >= 1 || !(isCone || mesa)) continue;
      if (mesa) {
        table = Math.max(
          table,
          size[1] * (1 - MathUtils.smoothstep(Math.sqrt(away), 0.62, 1))
        );
      } else {
        const r = Math.sqrt(away);
        const crater = Math.max(0, 1 - r / 0.1) ** 2 * 0.18;
        cone = Math.max(cone, size[1] * ((1 - r) ** 1.25 - crater));
      }
    }
    let hill = roundHill(pack, x, z);
    if (terraces) {
      // Flat steps with a soft edge, so the light catches every terrace
      const step = rungOf(hill, terraces);
      const edge = MathUtils.smoothstep(step % 1, 0.66, 1);
      const steps =
        terraces * (Math.floor(step) + edge) * Math.min(1, hill * 4);
      hill = cone > 0 ? softMax(steps, cone, 0.9 * Math.min(1, cone)) : steps;
    }
    const rolling =
      hill *
      (terraces ? 0.012 : 0.07) *
      (Math.sin(x * 1.7 + z * 0.9) + Math.sin(z * 2.3 - x * 0.8));
    hill = Math.max(hill + rolling, cone, table);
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
  shoreAt: (x: number, z: number) => number,
  /** Puts more of the rows where the detail is: maps 0..1 to 0..1 */
  spacing: (share: number) => number = (share) => share
) {
  const position: number[] = [];
  const shore: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= columns; i += 1) {
    const x = WEST + (i / columns) * (EAST - WEST);
    for (let j = 0; j <= rows; j += 1) {
      const z = from(x) + (to(x) - from(x)) * spacing(j / rows);
      position.push(x, height(x, z), z);
      shore.push(shoreAt(x, z));
    }
  }
  const at = (point: number) => position[point * 3 + 1];
  for (let i = 0; i < columns; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      // Each cell folds along the slope, or the rims of terraces get teeth
      if (Math.abs(at(a) - at(b + 1)) < Math.abs(at(a + 1) - at(b)))
        index.push(a, a + 1, b + 1, a, b + 1, b);
      else index.push(a, a + 1, b, b, a + 1, b + 1);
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
  const points = curveOf(spots, land).getSpacedPoints(110);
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
const alongBeach = ({ coast, beach: [from, to] }: CityScene, inland: number) =>
  Array.from({ length: 31 }, (_, i): Spot => {
    const x = from + 0.5 + (i / 30) * (to - from - 0.5);
    return [x, coast(x) - inland];
  });

/** The promenade, between the last houses and the sand */
export const promenade = (pack: CityScene) =>
  pack.walk ?? (hasBeach(pack) ? alongBeach(pack, 1.5) : null);
export const sands = (pack: CityScene) => alongBeach(pack, 0.72);

/** Land, streets and sea. */
export function buildGround(
  pack: CityScene,
  kitOf: Kit,
  land: Land,
  phone: boolean
) {
  const { materials, add } = kitOf;
  const { coast, streets, basin, beach, river, edge, palette } = pack;
  const inland = pack.sea === false;
  const shore = shoreOf(pack);
  const ground = new Group();
  const place = (geometry: BufferGeometry, material: keyof Kit["materials"]) =>
    add(ground, geometry, materials[material]);

  const terrain = place(
    grid(
      // Terraces need more detail to keep their steps, and so does a wide valley
      Math.round(
        (phone ? 130 : 220) * (pack.terraces ? 2.6 : inland ? 1.4 : 1)
      ),
      Math.round((phone ? 60 : 100) * (pack.terraces ? 2.2 : inland ? 1.6 : 1)),
      () => (edge ? edge.at[1] - edge.size[1] * 1.07 : BACK),
      (x) =>
        edge && inland ? edge.at[1] + edge.size[1] * 1.07 : coast(x) + 1.1,
      land,
      shore,
      // Four of five rows for the hills with the fields, behind the villas
      pack.terraces
        ? (t) => (t < 0.8 ? (t / 0.8) * 0.6 : 0.6 + (t - 0.8) * 2)
        : undefined
    ),
    "land"
  );
  terrain.name = "terrain";
  if (pack.terraces) {
    // On which terrace a point is, and how much of a field it is: the jungle of
    // the volcano grows into them. Both are smooth, so their edges are too.
    const { position } = terrain.geometry.attributes;
    const rungs = new Float32Array(position.count * 2);
    for (let i = 0; i < position.count; i += 1) {
      const hill = roundHill(pack, position.getX(i), position.getZ(i));
      rungs[i * 2] = rungOf(hill, pack.terraces);
      rungs[i * 2 + 1] =
        1 - MathUtils.smoothstep(position.getY(i) - hill, 0.25, 0.7);
    }
    terrain.geometry.setAttribute("rung", new Float32BufferAttribute(rungs, 2));
  }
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
    water.name = "river";
    water.castShadow = false;
    water.renderOrder = -2;
    // Stone along both banks
    const banks = curveOf(river.spots, land).getSpacedPoints(phone ? 90 : 170);
    for (const side of [1, -1]) {
      const line = banks.map((point, i) => {
        const a = banks[Math.max(0, i - 1)];
        const b = banks[Math.min(banks.length - 1, i + 1)];
        const length = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const off = side * (river.width / 2 + 0.02);
        return new Vector3(
          point.x - ((b.z - a.z) / length) * off,
          0,
          point.z + ((b.x - a.x) / length) * off
        );
      });
      const out = 0.16 * side;
      const profile: [number, number][] = [
        [0, -0.5],
        [0, 0.05],
        [out, 0.05],
        [out, -0.02],
      ];
      const wall = place(sweep(line, profile), "quay");
      if (side > 0) wall.geometry.index!.array.reverse();
      wall.geometry.computeVertexNormals();
      wall.name = "embankment";
    }
  }
  const walk = promenade(pack);
  for (const { spots, width } of [
    ...streets,
    ...(walk ? [{ spots: walk, width: 0.42 }] : []),
  ]) {
    const road = place(street(spots, land, width), "street");
    road.name = "street";
    road.castShadow = false;
    road.renderOrder = -1;
  }
  if (inland) return ground;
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
  sea.name = "sea";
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
  // Cliffs need no quay
  const quays: Spot[] = palette.cliff
    ? []
    : [
        [WEST, basin ? basin.x[0] : beach[0] + 0.4],
        ...(basin ? [[basin.x[1], beach[0] + 0.4] as Spot] : []),
        [beach[1] - 0.4, EAST],
      ];
  for (const [from, to] of quays) {
    const count = Math.ceil((to - from) / 1.5);
    for (let i = 0; i < count; i += 1) {
      const x = from + ((to - from) * i) / count;
      const next = from + ((to - from) * (i + 1)) / count;
      wall([x, coast(x)], [next, coast(next)]);
    }
  }
  if (basin) {
    const { x, z } = basin;
    wall([x[0], z], [x[1], z]);
    for (const side of x) wall([side, z], [side, coast(side)]);
  }
  return ground;
}
