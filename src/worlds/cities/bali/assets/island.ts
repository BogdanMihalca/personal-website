import type { Matrix4 } from "three";
import type { Spot } from "../../../core/types";
import { matrix } from "../../../engine/clay";
import { pointsOn } from "../../../engine/rows";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";
import {
  BAR,
  coast,
  FIRE,
  GATE,
  HILL_LANE,
  LANE,
  SHACK,
  TERRACES,
  ULUWATU,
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
    [ULUWATU, 2.6],
  ];
  const homes: { at: Spot; turn: number }[] = [];
  for (let tries = 0; tries < 2600 && homes.length < 34; tries += 1) {
    const x = -17 + random() * 33;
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
    const x = -26 + random() * 46;
    const z = -7 + random() * 8.6;
    const thick = Math.sin(x * 0.9 + z * 0.7) + Math.sin(z * 1.6 - x * 0.4);
    if (thick < -0.5 || !isFree(x, z) || land(x, z) > 0.3) continue;
    const into = random() > 0.36 ? palms : bushes;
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
  for (let tries = 0; tries < 2600; tries += 1) {
    const x = -27 + random() * 48;
    const z = -13 + random() * 7;
    const y = land(x, z);
    if (y < 0.4 || y > 3.1) continue;
    if (Math.hypot(x - TERRACES[0], z - TERRACES[1]) < 1.3) continue;
    // Only where a ledge is flat
    if (
      Math.abs(land(x + 0.16, z) - y) > 0.025 ||
      Math.abs(land(x, z + 0.16) - y) > 0.025
    )
      continue;
    if (huts.length < 16 && random() > 0.75)
      huts.push(matrix([x, y, z], 0.95, random() * 7));
    else if (palms.length < some(80))
      palms.push(matrix([x, y, z], 0.8 + random() * 0.35, random() * 7));
  }
  scatter("dps-field-huts", hut(), kit.materials.life, huts);
  scatter(
    "dps-field-palms",
    treeShapes(scene.palette.tree).coconut,
    kit.materials.tree,
    palms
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
