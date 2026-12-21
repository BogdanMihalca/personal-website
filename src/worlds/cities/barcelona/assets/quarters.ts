import { Color, MathUtils, type Matrix4 } from "three";
import type { Spot } from "../../../core/types";
import {
  chamfered,
  matrix,
  paint,
  rectangle,
  slab,
} from "../../../engine/clay";
import { street } from "../../../engine/ground";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";

/** Avinguda Diagonal, which cuts across the whole grid */
export const DIAGONAL = 0.32;
export const diagonal = (x: number) => -2.6 + (x - 2) * DIAGONAL;

/** La Rambla, from Plaça Catalunya down to Columbus */
const RAMBLA: Spot[] = [
  [-8.7, -4.5],
  [-9.6, -3.3],
  [-10.6, -2.1],
];
/** Via Laietana, which cuts the old town in two */
const LAIETANA: Spot[] = [
  [-6.6, -4.4],
  [-6.9, -2.6],
  [-7.7, -0.6],
];
export const PARK = { at: [-3.2, -2.4] as Spot, size: [1.55, 1.25] as Spot };

const offLine = (line: Spot[], x: number, z: number) =>
  Math.min(
    ...line.slice(1).map(([bx, bz], i) => {
      const [ax, az] = line[i];
      const dx = bx - ax;
      const dz = bz - az;
      const t = MathUtils.clamp(
        ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz),
        0,
        1
      );
      return Math.hypot(x - ax - dx * t, z - az - dz * t);
    })
  );

const inPark = (x: number, z: number, room = 0) =>
  Math.abs(x - PARK.at[0]) < PARK.size[0] + room &&
  Math.abs(z - PARK.at[1]) < PARK.size[1] + room;

/** Whole blocks along both sides of the avenue, turned to face it */
export function alongDiagonal(world: World) {
  const { land, shore, scatter, random, kit, scene } = world;
  const turn = -Math.atan(DIAGONAL);
  const width = 1.06;
  const blocks: Matrix4[] = [];
  for (const side of [-1, 1]) {
    for (let x = -13.2; x < 23; x += 1.2) {
      const out = side * 0.98;
      const at: Spot = [
        x + Math.sin(-turn) * -out,
        diagonal(x) + Math.cos(turn) * out,
      ];
      const [px, pz] = at;
      if (shore(px, pz) > -2.3 || land(px, pz) > 0.2) continue;
      const busy = scene.landmarks.some(
        ({ at: [lx, lz] }) => Math.hypot(lx - px, lz - pz) < 1.35
      );
      if (busy || (px < -2.2 && pz > -4.3)) continue;
      blocks.push(matrix([px, 0, pz], [1, 0.56 + random() * 0.28, 1], turn));
    }
  }
  scatter(
    "diagonal-blocks",
    slab(chamfered(width, width * 0.2), 1, { bevel: 0.05, courtyard: 0.42 }),
    kit.materials.block,
    blocks,
    blocks.map(() => tone(world))
  );
}

const tone = ({ random, scene }: World) => {
  const { roofs } = scene.palette;
  return new Color(roofs[Math.floor(random() * roofs.length)]).offsetHSL(
    0,
    0,
    (random() - 0.5) * 0.06
  );
};

/** Raval, Gothic quarter and Born: small crooked houses, no two alike */
export function oldTown(world: World) {
  const { land, shore, scatter, random, kit, scene, root } = world;
  const houses: Matrix4[] = [];
  for (let x = -13.9; x < -4.2; x += 0.43) {
    for (let z = -4.1; z < 0.7; z += 0.43) {
      const px = x + (random() - 0.5) * 0.17;
      const pz = z + (random() - 0.5) * 0.17;
      if (shore(px, pz) > -0.62 || land(px, pz) > 0.18) continue;
      if (offLine(RAMBLA, px, pz) < 0.42 || offLine(LAIETANA, px, pz) < 0.32)
        continue;
      if (inPark(px, pz, 0.3) || Math.hypot(px + 13.5, pz + 3.9) < 1) continue;
      // Lanes that wander, and a few small squares
      if (Math.abs(Math.sin(px * 1.9 + Math.sin(pz * 1.3) * 1.4)) < 0.1)
        continue;
      if (
        scene.landmarks.some(
          ({ at, kind }) =>
            Math.hypot(at[0] - px, at[1] - pz) < (kind === "cafe" ? 0.75 : 0.95)
        )
      )
        continue;
      const flow = Math.sin(px * 0.7) * 0.4 + Math.cos(pz * 0.9 + px) * 0.35;
      houses.push(
        matrix(
          [px, Math.max(0, land(px, pz)), pz],
          [0.8 + random() * 0.5, 0.36 + random() * 0.36, 0.8 + random() * 0.45],
          flow
        )
      );
    }
  }
  scatter(
    "old-town",
    slab(rectangle(0.36, 0.36, 0.03), 1, { bevel: 0.035, peak: 0.24 }),
    kit.materials.block,
    houses,
    houses.map(() => tone(world))
  );

  for (const [name, line, width] of [
    ["la-rambla", RAMBLA, 0.5],
    ["via-laietana", LAIETANA, 0.3],
  ] as const) {
    const road = kit.add(
      root,
      street([...line], land, width),
      kit.materials.street
    );
    road.name = name;
    road.castShadow = false;
    road.renderOrder = -1;
  }

  // Two rows of plane trees down La Rambla
  const { round } = treeShapes(scene.palette.tree);
  const planes: Matrix4[] = [];
  for (let i = 0; i < 26; i += 1) {
    const t = (i / 26) * (RAMBLA.length - 1);
    const [ax, az] = RAMBLA[Math.floor(t)];
    const [bx, bz] = RAMBLA[Math.min(RAMBLA.length - 1, Math.floor(t) + 1)];
    const side = i % 2 ? 0.2 : -0.2;
    planes.push(
      matrix(
        [
          ax + (bx - ax) * (t % 1) + side,
          0,
          az + (bz - az) * (t % 1) + side / 2,
        ],
        0.7 + random() * 0.2,
        random() * 7
      )
    );
  }
  scatter("rambla-trees", round, kit.materials.tree, planes);
}

/** The green rectangle at the eastern edge of the old town */
export function ciutadella(world: World) {
  const { scatter, random, kit, scene, add, some } = world;
  const [x, z] = PARK.at;
  const [halfX, halfZ] = PARK.size;
  add(
    "bcn-ciutadella",
    paint([
      {
        geometry: slab(rectangle(halfX * 2, halfZ * 2, 0.35, 6), 0.05, {
          bevel: 0.02,
        }),
        color: "#86a868",
      },
      ...[-0.35, 0.45].map((off) => ({
        geometry: slab(rectangle(halfX * 1.86, 0.11, 0.04), 0.06, {
          bevel: 0.01,
        }),
        color: "#e3d6bb",
        at: [0, 0, off] as [number, number, number],
        turn: [0, off * 0.6, 0] as [number, number, number],
      })),
    ]),
    kit.materials.life,
    [x, 0, z]
  );
  const { round, pine } = treeShapes(scene.palette.tree);
  for (const [name, shape, count] of [
    ["park-trees", round, 34],
    ["park-pines", pine, 16],
  ] as const) {
    const trees: Matrix4[] = [];
    while (trees.length < some(count)) {
      const px = (random() - 0.5) * 2 * (halfX - 0.15);
      const pz = (random() - 0.5) * 2 * (halfZ - 0.15);
      // The middle stays free for the lake and the glasshouse
      if (Math.hypot(px / 0.8, pz / 0.75) < 1) continue;
      trees.push(
        matrix([x + px, 0.04, z + pz], 0.75 + random() * 0.45, random() * 7)
      );
    }
    scatter(name, shape, kit.materials.tree, trees);
  }
}
