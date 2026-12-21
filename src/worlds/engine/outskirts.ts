import { Color, type Matrix4 } from "three";
import { gabled, matrix } from "./clay";
import { outwards, thinning } from "./edge";
import { treeShapes } from "./trees";
import type { World } from "./world";

interface Outskirts {
  name: string;
  /** How many houses and trees, before phones halve them */
  houses: number;
  trees: number;
  tree: "round" | "palm";
  /** Streets, water and landmarks stay clear */
  isFree: (x: number, z: number) => boolean;
  /** Width, height and depth of a house */
  house: [width: number, height: number, depth: number];
}

/**
 * Where a city on open land ends: small houses with gardens, further and further
 * apart, then only groves. The mist takes the rest.
 */
export function outskirts(world: World, options: Outskirts) {
  const { scene, random, scatter, kit, ground, some, shore } = world;
  const { name, isFree, house, tree } = options;
  const out = outwards(scene);
  const empty = thinning(scene);
  const spot = (): [number, number] => [
    -38 + random() * 68,
    -21 + random() * 38,
  ];

  const homes: Matrix4[] = [];
  const at: [number, number][] = [];
  const roofs: Color[] = [];
  const { roofs: tiles } = scene.palette;
  for (let i = 0; i < 9000 && homes.length < some(options.houses); i += 1) {
    const [x, z] = spot();
    const far = out(x, z);
    // Most of them close to the city, a few on their own
    if (empty(x, z) < 0.2 || far > 0.98 || random() < (far - 0.5) * 1.9)
      continue;
    if (shore(x, z) > -0.9 || ground(x, z) > 0.5 || !isFree(x, z)) continue;
    if (at.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 0.95)) continue;
    at.push([x, z]);
    const size = 0.85 + random() * 0.35;
    homes.push(
      matrix(
        [x, ground(x, z) - 0.03, z],
        [house[0] * size, house[1] * (0.8 + random() * 0.4), house[2] * size],
        random() * 7
      )
    );
    roofs.push(new Color(tiles[Math.floor(random() * tiles.length)]));
  }
  const shape = gabled(0.55, 0.07);
  const { along } = shape.attributes;
  for (let i = 0; i < along.count; i += 1) along.setX(i, along.getX(i) * 0.5);
  scatter(`${name}-suburbs`, shape, kit.materials.block, homes, roofs);

  const groves: Matrix4[] = [];
  const greens: Color[] = [];
  for (let i = 0; i < 9000 && groves.length < some(options.trees); i += 1) {
    const [x, z] = spot();
    const thick = Math.sin(x * 0.8 + z * 0.5) + Math.sin(z * 1.1 - x * 0.45);
    if (empty(x, z) < 0.25 || out(x, z) > 1 || thick < random() - 0.3) continue;
    if (shore(x, z) > -0.5 || !isFree(x, z)) continue;
    if (at.some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 0.5)) continue;
    groves.push(
      matrix([x, ground(x, z) - 0.02, z], 0.8 + random() * 0.6, random() * 7)
    );
    greens.push(new Color().setScalar(0.84 + random() * 0.28));
  }
  scatter(
    `${name}-groves`,
    treeShapes(scene.palette.tree)[tree],
    kit.materials.tree,
    groves,
    greens
  );
}
