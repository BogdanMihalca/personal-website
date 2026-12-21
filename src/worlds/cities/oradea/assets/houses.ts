import {
  CatmullRomCurve3,
  Color,
  SphereGeometry,
  Vector3,
  type Matrix4,
} from "three";
import type { Spot } from "../../../core/types";
import { gabled, matrix, paint, rectangle, slab } from "../../../engine/clay";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";
import {
  BRIDGE,
  CAMPUS,
  CITADEL,
  CITY_HALL,
  EAGLE,
  MOON_CHURCH,
  NORTH_ROAD,
  PLINTH,
  REPUBLICII,
  river,
  RIVER_WIDTH,
  THEATRE,
  TRAM,
  UNIRII,
  WEST_ROAD,
} from "../plan";
import { umbrella } from "./landmarks";

const line = (spots: Spot[]) =>
  new CatmullRomCurve3(
    spots.map(([x, z]) => new Vector3(x, 0, z))
  ).getSpacedPoints(120);

/** Terraces of townhouses around their yards, wherever there is room */
export function townhouses(world: World) {
  const { land, shore, scatter, random, kit, scene } = world;
  const roads = [
    { points: line(TRAM), room: 0.72 },
    { points: line(REPUBLICII), room: 0.78 },
    { points: line(NORTH_ROAD), room: 0.68 },
    { points: line(WEST_ROAD), room: 0.68 },
  ];
  const places: [Spot, across: number, deep: number][] = [
    [UNIRII, 3.1, 2.1],
    [EAGLE, 2.45, 1.35],
    [CITY_HALL, 1.85, 1.1],
    [MOON_CHURCH, 2.2, 1.15],
    [THEATRE, 1.5, 1.75],
    [[THEATRE[0] - 0.6, -2.4], 3.2, 0.9],
    [CITADEL, 3.2, 3.1],
    [CAMPUS, 2.1, 1.75],
  ];
  const isFree = (x: number, z: number) =>
    x > PLINTH.x[0] + 0.5 &&
    x < PLINTH.x[1] - 0.5 &&
    z > PLINTH.z[0] + 0.5 &&
    z < PLINTH.z[1] - 0.5 &&
    shore(x, z) < -0.95 &&
    land(x, z) < 0.3 &&
    places.every(
      ([[px, pz], across, deep]) =>
        Math.abs(x - px) > across || Math.abs(z - pz) > deep
    ) &&
    roads.every(({ points, room }) =>
      points.every((point) => Math.hypot(point.x - x, point.z - z) > room)
    );

  const WIDE = 2.55;
  const DEEP = 2.2;
  const LANE = 0.42;
  const houses: Matrix4[] = [];
  const roofs: Color[] = [];
  const yards: Matrix4[] = [];
  const house = (x: number, z: number, width: number, turn: number) => {
    if (!isFree(x, z)) return;
    houses.push(
      matrix(
        [x, Math.max(0, land(x, z)), z],
        [width, 0.42 + random() * 0.32, 0.56 + random() * 0.06],
        turn
      )
    );
    const { roofs: tiles } = scene.palette;
    roofs.push(
      new Color(tiles[Math.floor(random() * tiles.length)]).offsetHSL(
        0,
        0,
        (random() - 0.5) * 0.06
      )
    );
  };
  for (let x = PLINTH.x[0] + 0.9; x < PLINTH.x[1]; x += WIDE + LANE) {
    for (const bank of [-1, 1]) {
      // The rows follow the river
      for (let row = 0; row < 5; row += 1) {
        const middle = x + WIDE / 2;
        const from = river(middle) * 0.8 + bank * 1.62;
        const z = from + bank * (row * (DEEP + LANE) + DEEP / 2);
        for (const side of [-1, 1]) {
          let at = x;
          while (at < x + WIDE - 0.3) {
            const width = Math.min(0.46 + random() * 0.26, x + WIDE - at);
            house(at + width / 2, z + (side * (DEEP - 0.58)) / 2, width, 0);
            at += width;
          }
        }
        for (const side of [-1, 1]) {
          for (const off of [-0.27, 0.27]) {
            house(
              x + WIDE / 2 + (side * (WIDE - 0.56)) / 2,
              z + off,
              0.54,
              Math.PI / 2
            );
          }
        }
        if (isFree(middle, z)) {
          yards.push(
            matrix([middle, 0, z], 0.8 + random() * 0.3, random() * 7)
          );
        }
      }
    }
  }
  const shape = gabled(0.62, 0.05);
  // Windows as wide apart as on every other house
  const { along } = shape.attributes;
  for (let i = 0; i < along.count; i += 1) along.setX(i, along.getX(i) * 0.62);
  scatter("townhouses", shape, kit.materials.block, houses, roofs);
  scatter(
    "yard-trees",
    treeShapes(scene.palette.tree).round,
    kit.materials.tree,
    yards
  );
}

/** Willows whose branches touch the water */
export function willows({ scatter, random, kit, scene, some }: World) {
  const trees: Matrix4[] = [];
  const bridges = Object.values(BRIDGE);
  for (let i = 0; i < some(64); i += 1) {
    const side = i % 2 ? 1 : -1;
    const x =
      PLINTH.x[0] + 1 + (i / some(64)) * (PLINTH.x[1] - PLINTH.x[0] - 2);
    if (bridges.some((at) => Math.abs(at - x) < 1.15)) continue;
    trees.push(
      matrix(
        [x, 0, river(x) + side * (RIVER_WIDTH / 2 + 0.34 + random() * 0.08)],
        0.95 + random() * 0.5,
        random() * 7
      )
    );
  }
  scatter(
    "willows",
    treeShapes(scene.palette.tree).willow,
    kit.materials.tree,
    trees
  );
}

/** The open square, paved in two tones, with benches and lime trees */
export function unirii({ add, kit, scatter, scene }: World) {
  const [x, z] = UNIRII;
  add(
    "omr-piata-unirii",
    paint([
      {
        geometry: slab(rectangle(5.4, 3.7, 0.3), 0.03, { bevel: 0.01 }),
        color: "#e9dfcb",
      },
      ...[-2.1, -1.2, 1.5, 2.3].map((at) => ({
        geometry: slab(rectangle(0.12, 3.3, 0.03), 0.035, { bevel: 0.005 }),
        color: "#cdbfa5",
        at: [at, 0, 0] as [number, number, number],
      })),
      ...[-1.2, 0, 1.2].map((at) => ({
        geometry: slab(rectangle(5, 0.12, 0.03), 0.035, { bevel: 0.005 }),
        color: "#d5c8af",
        at: [0, 0, at] as [number, number, number],
      })),
    ]),
    kit.materials.landmark,
    [x, -0.012, z]
  );
  const trees: Matrix4[] = [];
  for (const row of [-1.35, 1.35]) {
    for (const at of [-2.2, -1.6, 1.7, 2.3]) {
      trees.push(matrix([x + at, 0.02, z + row], 0.85, at * 9));
    }
  }
  scatter(
    "square-trees",
    treeShapes(scene.palette.tree).round,
    kit.materials.tree,
    trees
  );
}

/** Calea Republicii: umbrellas along both sides, lights across it at night */
export function republicii({ scatter, random, kit }: World) {
  const points = line(REPUBLICII);
  const tables: Matrix4[] = [];
  const bulbs: Matrix4[] = [];
  points.forEach((point, i) => {
    const next = points[Math.min(points.length - 1, i + 1)];
    const last = points[Math.max(0, i - 1)];
    const across = new Vector3()
      .subVectors(next, last)
      .normalize()
      .applyAxisAngle(new Vector3(0, 1, 0), Math.PI / 2);
    if (i % 8 === 4) {
      for (const side of [-0.27, 0.27]) {
        const at = point.clone().addScaledVector(across, side);
        tables.push(matrix([at.x, 0.012, at.z], 0.85, random() * 7));
      }
    }
    if (i % 7) return;
    for (let k = 0; k <= 8; k += 1) {
      const share = k / 8 - 0.5;
      const at = point.clone().addScaledVector(across, share * 1.05);
      bulbs.push(matrix([at.x, 0.52 + share * share * 0.55, at.z], 1));
    }
  });
  scatter("cafe-umbrellas", umbrella(), kit.materials.life, tables, [
    "#c65d3b",
    "#f6f3ec",
    "#d9a441",
    "#7fa694",
  ]);
  scatter(
    "string-lights",
    paint([
      {
        geometry: new SphereGeometry(0.02, 6, 5),
        color: "#ffd58a",
        lamp: 4,
      },
    ]),
    kit.materials.neon,
    bulbs,
    undefined,
    false
  );
}
