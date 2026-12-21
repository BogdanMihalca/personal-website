import type { Matrix4 } from "three";
import type { Spot } from "../../../core/types";
import { matrix } from "../../../engine/clay";
import { pointsOn } from "../../../engine/rows";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";
import {
  AGUNG,
  BAR,
  CLIFF,
  coast,
  FIRE,
  GATE,
  HILL_LANE,
  JATILUWIH,
  LANE,
  OGOH,
  SHACK,
  TERRACES,
  WARUNG,
} from "../plan";
import { beanbag, hut, villa } from "./landmarks";

/** Compounds with room around them, never in rows */
export function villas(world: World) {
  const { land, shore, scatter, random, kit, scene } = world;
  const lanes = [...pointsOn(LANE, 160), ...pointsOn(HILL_LANE, 60)];
  const busy: [Spot, number][] = [
    [GATE, 2.1],
    [WARUNG, 1.5],
    [SHACK, 1.5],
    [BAR, 1.4],
    [CLIFF.at, 5],
    [OGOH, 1.7],
  ];
  const homes: { at: Spot; turn: number }[] = [];
  for (let tries = 0; tries < 2600 && homes.length < 34; tries += 1) {
    const x = -25 + random() * 33;
    const z = -6.2 + random() * 6.4;
    if (shore(x, z) > -2.5) continue;
    if (
      [-0.8, 0, 0.8].some((a) =>
        [-0.7, 0.7].some((b) => land(x + a, z + b) > 0.12)
      )
    )
      continue;
    if (busy.some(([[bx, bz], room]) => Math.hypot(bx - x, bz - z) < room))
      continue;
    if (lanes.some((point) => Math.hypot(point.x - x, point.z - z) < 1.12))
      continue;
    if (homes.some(({ at }) => Math.hypot(at[0] - x, at[1] - z) < 2.05))
      continue;
    homes.push({ at: [x, z], turn: (random() - 0.5) * 0.7 });
  }
  for (const kind of [0, 1, 2]) {
    const own = homes.filter((_, i) => i % 3 === kind);
    scatter(
      `dps-villas-${kind}`,
      villa(kind),
      kit.materials.life,
      own.map(({ at, turn }) =>
        matrix([at[0], Math.max(0, land(...at)), at[1]], 0.98, turn)
      )
    );
  }

  // Palm groves fill the space between them
  const { coconut, round } = treeShapes(scene.palette.tree);
  const palms: Matrix4[] = [];
  const bushes: Matrix4[] = [];
  const isFree = (x: number, z: number) =>
    shore(x, z) < -1.75 &&
    homes.every(({ at }) => Math.hypot(at[0] - x, at[1] - z) > 1.08) &&
    busy.every(([[bx, bz], room]) => Math.hypot(bx - x, bz - z) > room * 0.7) &&
    lanes.every((point) => Math.hypot(point.x - x, point.z - z) > 0.36);
  for (
    let tries = 0;
    tries < 3000 && palms.length < world.some(290);
    tries += 1
  ) {
    const x = -29 + random() * 48;
    const z = -7 + random() * 8.6;
    const thick = Math.sin(x * 0.9 + z * 0.7) + Math.sin(z * 1.6 - x * 0.4);
    if (thick < -0.5 || !isFree(x, z) || land(x, z) > 0.3) continue;
    // Right at the lane only palms: a bush would hide the road from the scooter
    const byTheLane = lanes.some(
      (point) => Math.hypot(point.x - x, point.z - z) < 0.85
    );
    const into = random() > 0.36 || byTheLane ? palms : bushes;
    into.push(
      matrix(
        [x, Math.max(0, land(x, z)), z],
        0.85 + random() * 0.5,
        random() * 7
      )
    );
  }
  scatter("dps-palm-groves", coconut, kit.materials.tree, palms);
  scatter("dps-bushes", round, kit.materials.tree, bushes);
}

/** Lone palms and huts of bamboo on the ledges of the rice fields */
export function terraces({ land, scatter, random, kit, scene, some }: World) {
  const palms: Matrix4[] = [];
  const huts: Matrix4[] = [];
  const bamboo: Matrix4[] = [];
  for (let tries = 0; tries < 9000; tries += 1) {
    const x = -31 + random() * 56;
    const z = -14.5 + random() * 9;
    const y = land(x, z);
    if (y < 0.3 || y > 3.6) continue;
    if (
      [TERRACES, JATILUWIH].some(([vx, vz]) => Math.hypot(x - vx, z - vz) < 1.3)
    )
      continue;
    // Groves that run across the rims, in irregular tongues
    const thick =
      Math.sin(x * 0.7 + z * 1.3) + Math.sin(x * 0.31 - z * 0.9 + 2);
    if (thick > 1.05 && palms.length + bamboo.length < some(420)) {
      (random() > 0.42 ? palms : bamboo).push(
        matrix([x, y - 0.03, z], 0.7 + random() * 0.5, random() * 7)
      );
      continue;
    }
    // Only where a ledge is flat
    if (
      Math.abs(land(x + 0.16, z) - y) > 0.025 ||
      Math.abs(land(x, z + 0.16) - y) > 0.025
    )
      continue;
    if (huts.length < 24 && random() > 0.8)
      huts.push(matrix([x, y, z], 0.95, random() * 7));
    else if (random() > 0.93 && palms.length < some(420))
      palms.push(matrix([x, y, z], 0.8 + random() * 0.35, random() * 7));
  }
  // The jungle of the volcano comes down between the fields
  const jungle: Matrix4[] = [];
  const [ax, az] = AGUNG;
  for (let tries = 0; tries < 6000 && jungle.length < some(300); tries += 1) {
    const angle = random() * Math.PI;
    const out = 0.3 + random() * 0.62;
    const x = ax + Math.cos(angle) * 11 * out;
    const z = az + Math.sin(angle) * 4.6 * out;
    const y = land(x, z);
    const thick = Math.sin(x * 1.1 + z) + Math.sin(z * 1.9 - x * 0.6);
    if (y < 1.7 || y > 4.1 || thick < random() * 1.6 - 1.1) continue;
    jungle.push(matrix([x, y - 0.06, z], 0.75 + random() * 0.55, random() * 7));
  }
  scatter(
    "dps-agung-jungle",
    treeShapes(scene.palette.tree).round,
    kit.materials.tree,
    jungle
  );
  scatter("dps-field-huts", hut(), kit.materials.life, huts);
  scatter(
    "dps-field-palms",
    treeShapes(scene.palette.tree).coconut,
    kit.materials.tree,
    palms
  );
  scatter(
    "dps-field-bushes",
    treeShapes(scene.palette.tree).round,
    kit.materials.tree,
    bamboo
  );
}

/** Beanbags in the sand in front of the bars, and around the fire */
export function beach({ land, scatter, random, kit }: World) {
  const bags: Matrix4[] = [];
  const colors: string[] = [];
  const COLORS = [
    "#ff6b57",
    "#ffd23f",
    "#2fb3a6",
    "#5b8def",
    "#ff9fc0",
    "#f6f3ec",
  ];
  const put = (x: number, z: number, turn: number) => {
    bags.push(matrix([x, land(x, z) + 0.005, z], 1.1, turn));
    colors.push(COLORS[Math.floor(random() * COLORS.length)]);
  };
  for (const [x] of [WARUNG, SHACK, BAR]) {
    for (let row = 0; row < 2; row += 1) {
      for (let i = 0; i < 6; i += 1) {
        const px = x - 1.1 + i * 0.44 + row * 0.2;
        put(px, coast(px) - 1.12 + row * 0.3, (random() - 0.5) * 0.8);
      }
    }
  }
  for (let i = 0; i < 9; i += 1) {
    const angle = (i / 9) * Math.PI * 2;
    put(
      FIRE[0] + Math.cos(angle) * 0.62,
      FIRE[1] + Math.sin(angle) * 0.46,
      -angle - Math.PI / 2
    );
  }
  scatter("dps-beanbags", beanbag(), kit.materials.life, bags, colors);
}
