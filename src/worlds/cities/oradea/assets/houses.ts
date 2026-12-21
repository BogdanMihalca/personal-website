import { Color, SphereGeometry, Vector3, type Matrix4 } from "three";
import type { Spot } from "../../../core/types";
import { gabled, matrix, paint, rectangle, slab } from "../../../engine/clay";
import { thinning } from "../../../engine/edge";
import { outskirts } from "../../../engine/outskirts";
import { houseRows, pointsOn } from "../../../engine/rows";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";
import {
  BISHOP,
  BRIDGE,
  CITADEL,
  CITY_HALL,
  COLLEGE,
  EAGLE,
  EAST,
  LADISLAUS,
  LADISLAU_ROAD,
  MOON_CHURCH,
  NICHOLAS,
  NORTH_ROAD,
  RAILWAY,
  REPUBLICII,
  river,
  RIVER_WIDTH,
  SOUTH_ROAD,
  SPRINGS,
  SQUARE_SIZE,
  STATION,
  SYNAGOGUE,
  THEATRE,
  TRAM,
  UNIRII,
  WEST,
  ZIGZAG,
} from "../plan";
import { umbrella } from "./landmarks";

const ROADS = [
  { points: pointsOn([...TRAM, TRAM[0]], 260), room: 0.72 },
  { points: pointsOn(REPUBLICII), room: 0.78 },
  { points: pointsOn(NORTH_ROAD, 190), room: 0.66 },
  { points: pointsOn(SOUTH_ROAD, 190), room: 0.66 },
  { points: pointsOn(LADISLAU_ROAD), room: 0.75 },
  { points: pointsOn(RAILWAY, 190), room: 0.6 },
  { points: pointsOn(ZIGZAG), room: 0.3 },
];
const PLACES: [Spot, across: number, deep: number][] = [
  [UNIRII, 2.45, 2.85],
  [[EAGLE[0], EAGLE[1] - 0.45], 2.6, 2.6],
  [CITY_HALL, 1.85, 1.1],
  [LADISLAUS, 1.35, 0.85],
  [BISHOP, 1.35, 1.2],
  [NICHOLAS, 1.6, 0.9],
  [[MOON_CHURCH[0] + 0.4, MOON_CHURCH[1]], 1.9, 0.95],
  [SYNAGOGUE, 1.3, 1.3],
  [THEATRE, 1.5, 1.8],
  [COLLEGE, 2.1, 1.75],
  [STATION, 2, 0.9],
  [CITADEL, 3.2, 3.1],
  [[SPRINGS[0], SPRINGS[1] + 0.5], 2.5, 1.8],
];
const isOpen = (x: number, z: number) =>
  PLACES.every(
    ([[px, pz], across, deep]) =>
      Math.abs(x - px) > across || Math.abs(z - pz) > deep
  ) &&
  ROADS.every(({ points, room }) =>
    points.every((point) => Math.hypot(point.x - x, point.z - z) > room)
  );

/** Villages in the valley, between the last streets and the hills */
export const suburbs = (world: World) =>
  outskirts(world, {
    name: "omr",
    houses: 150,
    trees: 620,
    tree: "round",
    isFree: isOpen,
    house: [0.6, 0.36, 0.52],
  });

/** Terraces of townhouses around their yards, wherever there is room */
export function townhouses(world: World) {
  const { land, shore, scatter, random, kit, scene } = world;
  const empty = thinning(scene);
  const isFree = (x: number, z: number) =>
    shore(x, z) < -0.95 &&
    land(x, z) < 0.3 &&
    random() > empty(x, z) * 1.15 &&
    isOpen(x, z);

  const houses: Matrix4[] = [];
  const roofs: Color[] = [];
  const yards: Matrix4[] = [];
  const house = (x: number, z: number, width: number, turn: number) => {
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
  houseRows(
    {
      x: [-33.1, 25],
      river,
      bank: 1.62,
      count: 6,
      wide: 2.55,
      deep: 2.2,
      lane: 0.42,
      house: [0.46, 0.72],
      depth: 0.58,
      isFree,
      random,
    },
    house,
    (x, z) => yards.push(matrix([x, 0, z], 0.8 + random() * 0.3, random() * 7))
  );
  const shape = gabled(0.62, 0.05, 0);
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
  for (let i = 0; i < some(90); i += 1) {
    const side = i % 2 ? 1 : -1;
    const x = WEST + 3 + (i / some(90)) * (EAST - WEST - 6);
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
        geometry: slab(rectangle(...SQUARE_SIZE, 0.2), 0.03, { bevel: 0.01 }),
        color: "#e9dfcb",
      },
      ...[-1.5, -0.5, 0.5, 1.5].map((at) => ({
        geometry: slab(rectangle(0.1, 4.6, 0.03), 0.035, { bevel: 0.005 }),
        color: "#cdbfa5",
        at: [at, 0, 0] as [number, number, number],
      })),
      ...[-1.8, -0.6, 0.6, 1.8].map((at) => ({
        geometry: slab(rectangle(3.9, 0.1, 0.03), 0.034, { bevel: 0.005 }),
        color: "#d5c8af",
        at: [0, 0, at] as [number, number, number],
      })),
    ]),
    kit.materials.landmark,
    [x, -0.012, z]
  );
  const trees: Matrix4[] = [];
  for (const side of [-1.85, 1.85]) {
    for (const at of [-1.9, -1.2, -0.5, 1.2, 1.9]) {
      trees.push(matrix([x + side, 0.02, z + at], 0.8, at * 9));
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
  const points = pointsOn(REPUBLICII);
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
