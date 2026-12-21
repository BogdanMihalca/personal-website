import {
  CatmullRomCurve3,
  Color,
  ConeGeometry,
  CylinderGeometry,
  InstancedMesh,
  SphereGeometry,
  type BufferGeometry,
  type Material,
  type Matrix4,
  Vector3,
  type Mesh,
} from "three";
import {
  chamfered,
  createRandom,
  matrix,
  paint,
  rectangle,
  slab,
} from "./clay";
import { buildGround, hasBeach, street } from "./ground";
import { landmarkShapes } from "./landmarks";
import type { World } from "./world";

const TRUNK = "#8a6a4a";

export interface Monument {
  name?: string;
  mesh: Mesh;
  /** Where it stands and how large it is while nobody points at it */
  base: number;
  size: number;
}

/** Builds the parts that never move: land, blocks, trees, landmarks. */
export async function buildCity(world: World) {
  const { root: city, kit, land, shore, scene: pack, phone, breathe } = world;
  const { materials, palette, add } = kit;
  const { coast, grid, oldTown, plinth } = pack;
  const random = createRandom(7);
  const between = ([from, to]: [number, number]) =>
    from + random() * (to - from);
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
  const roof = () =>
    new Color(pick(palette.roofs)).offsetHSL(0, 0, (random() - 0.5) * 0.05);

  city.add(buildGround(pack, kit, land, phone));
  await breathe();

  /** Inside the model, with a little room to its edge */
  const inside = (x: number, z: number, room = 0.3) =>
    !plinth ||
    (x > plinth.x[0] + room &&
      x < plinth.x[1] - room &&
      z > plinth.z[0] + room &&
      z < plinth.z[1] - room);
  const onLandmark = (x: number, z: number) =>
    pack.landmarks.some(
      ({ at, scale = 1 }) => Math.hypot(at[0] - x, at[1] - z) < 1.7 * scale
    );

  // Street grid
  const { step } = grid;
  const spots: { x: number; z: number; height: number }[] = [];
  for (let x = grid.x[0]; x <= grid.x[1]; x += step) {
    for (let z = grid.z[0]; z <= grid.z[1]; z += step) {
      if (shore(x, z) > -2.3 || grid.isOpen(x, z)) continue;
      if (land(x, z) > 0.22 || !inside(x, z, 0.7)) continue;
      const height = 0.5 + random() * 0.3 + (random() > 0.95 ? 0.45 : 0);
      spots.push({ x, z, height });
    }
  }
  const side = step * 0.83;
  instances(
    "blocks",
    slab(
      grid.chamfered ? chamfered(side, side * 0.2) : rectangle(side, side),
      1,
      { bevel: 0.05, courtyard: grid.chamfered ? 0.45 : 0 }
    ),
    materials.block,
    spots.map(({ x, z, height }) =>
      matrix([x, Math.max(0, land(x, z)), z], [1, height, 1])
    ),
    spots.map(roof)
  );

  await breathe();

  // Stairwells, studios and water tanks on the roofs
  const sheds = spots.flatMap(({ x, z, height }) =>
    [0, 1, 2].flatMap((corner) => {
      if (random() > 0.5) return [];
      const turn = Math.floor(random() * 4) * (Math.PI / 2);
      const out = side * (grid.chamfered ? 0.355 : 0.2);
      const aside = (corner - 1) * side * 0.2;
      return matrix(
        [
          x + Math.sin(turn) * out + Math.cos(turn) * aside,
          height * 0.9,
          z + Math.cos(turn) * out - Math.sin(turn) * aside,
        ],
        [between([0.7, 1.3]), between([0.12, 0.24]), between([0.7, 1.1])],
        turn
      );
    })
  );
  instances(
    "roof-sheds",
    slab(rectangle(0.17, 0.13, 0.03), 1, { bevel: 0.08 }),
    materials.block,
    sheds,
    sheds.map(roof)
  );

  // Narrow houses with pitched roofs, closer together
  if (oldTown) {
    const houses: Matrix4[] = [];
    for (let x = oldTown.x[0]; x < oldTown.x[1]; x += 0.6) {
      for (let z = oldTown.z[0]; z < oldTown.z[1]; z += 0.6) {
        const at = [x + between([-0.1, 0.1]), z + between([-0.1, 0.1])];
        const out = shore(at[0], at[1]);
        if (out > (at[0] > pack.beach[0] ? -2.1 : -0.7)) continue;
        if (land(at[0], at[1]) > 0.2 || onLandmark(at[0], at[1])) continue;
        houses.push(
          matrix(
            [at[0], Math.max(0, land(at[0], at[1])), at[1]],
            [between([0.85, 1.2]), between([0.38, 0.7]), between([0.85, 1.2])],
            between([-0.25, 0.25])
          )
        );
      }
    }
    instances(
      "old-town",
      slab(rectangle(0.46, 0.46, 0.05), 1, { bevel: 0.04, peak: 0.34 }),
      materials.block,
      houses,
      houses.map(roof)
    );
  }

  await breathe();

  // ---- trees: round ones in the city, pines on the hills, palms by the sea
  const leaves = (shift = 0) =>
    `#${new Color(palette.tree).offsetHSL(0, 0, shift).getHexString()}`;
  const ball = (x: number, y: number, z: number, size: number, shift = 0) => ({
    geometry: new SphereGeometry(size, 10, 8),
    color: leaves(shift),
    at: [x, y, z] as [number, number, number],
  });
  const trunk = (height: number, radius = 0.025) => ({
    geometry: new CylinderGeometry(radius * 0.7, radius, height, 6),
    color: TRUNK,
    at: [0, height / 2, 0] as [number, number, number],
  });
  const round = paint([
    trunk(0.3),
    ball(0, 0.4, 0, 0.17),
    ball(0.09, 0.34, 0.05, 0.12, -0.02),
    ball(-0.08, 0.36, -0.05, 0.12, 0.02),
  ]);
  const pine = paint([
    trunk(0.3, 0.03),
    ball(0, 0.42, 0, 0.2),
    ball(0.16, 0.36, 0.04, 0.15, -0.03),
    ball(-0.14, 0.37, 0.07, 0.15, 0.02),
    ball(0.02, 0.37, -0.15, 0.14),
  ]);
  const palm = paint([
    trunk(0.62, 0.028),
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2;
      return {
        geometry: new ConeGeometry(0.045, 0.36, 5)
          .scale(1, 1, 0.35)
          .translate(0, 0.17, 0)
          .rotateX(1.95),
        color: leaves(i % 2 ? 0.03 : -0.01),
        at: [0, 0.63, 0] as [number, number, number],
        turn: [0, angle, 0] as [number, number, number],
      };
    }),
  ]);

  const share = phone ? 0.5 : 1;
  const grove = (
    shape: BufferGeometry,
    count: number,
    where: () => [number, number] | null,
    size: [number, number]
  ) => {
    const trees: Matrix4[] = [];
    for (let i = 0; i < count; i += 1) {
      const at = where();
      if (!at || shore(...at) > -0.7 || !inside(...at)) continue;
      trees.push(
        matrix(
          [at[0], Math.max(0, land(...at)) - 0.02, at[1]],
          between(size),
          random() * 7
        )
      );
    }
    instances(
      "trees",
      shape,
      materials.tree,
      trees,
      trees.map(() => new Color().setScalar(between([0.82, 1.12])))
    );
  };
  if (grid.chamfered) {
    let next = 0;
    grove(
      round,
      spots.length,
      () => {
        const { x, z } = spots[next++];
        return [x + between([-0.08, 0.08]), z + between([-0.08, 0.08])];
      },
      [0.75, 1]
    );
  }
  await breathe();

  // Along the streets, where no block stands
  const free = (x: number, z: number) =>
    spots.every(
      (spot) =>
        Math.max(Math.abs(spot.x - x), Math.abs(spot.z - z)) > side * 0.6
    );
  for (const { spots: line, width } of pack.streets) {
    let walked = 0;
    const count = Math.round(70 * share);
    grove(
      round,
      count,
      () => {
        const t = (walked++ / count) * (line.length - 1);
        const a = line[Math.floor(t)];
        const b = line[Math.min(line.length - 1, Math.floor(t) + 1)];
        const along = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const off = (walked % 2 ? 1 : -1) * (width / 2 + 0.16);
        const x =
          a[0] + (b[0] - a[0]) * (t % 1) - ((b[1] - a[1]) / along) * off;
        const z =
          a[1] + (b[1] - a[1]) * (t % 1) + ((b[0] - a[0]) / along) * off;
        return free(x, z) ? [x, z] : null;
      },
      [0.6, 0.85]
    );
  }
  grove(
    pine,
    Math.round(560 * share),
    () => {
      const { at, size } = pick(pack.hills);
      const angle = random() * Math.PI * 2;
      const away = Math.sqrt(random()) * 0.86;
      const x = at[0] + Math.cos(angle) * size[0] * away;
      const z = at[1] + Math.sin(angle) * size[2] * away;
      // In groves, with meadows between them
      const thick = Math.sin(x * 1.1 + z * 0.6) + Math.sin(z * 1.7 - x * 0.5);
      return thick > -0.15 && land(x, z) > 0.3 && !onLandmark(x, z)
        ? [x, z]
        : null;
    },
    [0.75, 1.35]
  );
  // Trees along both banks of a river
  if (pack.river) {
    const bank = new CatmullRomCurve3(
      pack.river.spots.map(([x, z]) => new Vector3(x, 0, z))
    );
    let walked = 0;
    const count = Math.round(260 * share);
    grove(
      round,
      count,
      () => {
        const t = walked++ / count;
        const at = bank.getPointAt(t);
        const ahead = bank.getTangentAt(t);
        const off = (walked % 2 ? 1 : -1) * (pack.river!.width / 2 + 1.05);
        const x = at.x - ahead.z * off;
        const z = at.z + ahead.x * off;
        return free(x, z) && !onLandmark(x, z) ? [x, z] : null;
      },
      [0.7, 0.95]
    );
  }
  await breathe();

  const [west, east] = hasBeach(pack) ? pack.beach : [0, 0];
  let planted = 0;
  grove(
    palm,
    hasBeach(pack) ? Math.round(56 * share) : 0,
    () => {
      const x = west + 1 + (planted++ / (56 * share)) * (east - west - 2);
      const z = coast(x) - 1.22;
      return onLandmark(x, z) ? null : [x, z];
    },
    [0.85, 1.1]
  );

  // Parasols on the sand
  const parasol = paint([
    { ...trunk(0.2, 0.012), color: "#f6f3ec" },
    {
      geometry: new ConeGeometry(0.13, 0.07, 12),
      color: "#ffffff",
      at: [0, 0.21, 0],
    },
  ]);
  const beach: Matrix4[] = [];
  for (let i = 0; i < (hasBeach(pack) ? 64 : 0) * share; i += 1) {
    const x = between([west + 1, east - 1]);
    const z = coast(x) - between([0.62, 0.9]);
    if (onLandmark(x, z) || land(x, z) > 0.3) continue;
    beach.push(matrix([x, land(x, z), z], 1.35));
  }
  instances(
    "parasols",
    parasol,
    materials.life,
    beach,
    beach.map(
      () => new Color(pick(["#c65d3b", "#f6f3ec", "#d9a441", "#1f7a8c"]))
    )
  );

  const monuments: Monument[] = [];
  for (const landmark of pack.landmarks) {
    await breathe();
    const { id, kind, at, scale: size = 1, turn = 0, name, afloat } = landmark;
    const base = afloat ? -0.2 : Math.max(0, land(...at)) - 0.03;
    const shape =
      pack.shapes?.[kind] ??
      landmarkShapes[kind as keyof typeof landmarkShapes];
    const mesh = add(city, shape(), materials.landmark, [at[0], base, at[1]]);
    // What stands at the far ends melts away with the land around it
    if (!plinth && Math.abs(at[0] + 4.5) > 17) mesh.material = materials.life;
    mesh.name = id;
    mesh.scale.setScalar(size);
    mesh.rotation.y = turn;
    monuments.push({ name, mesh, base, size });
    if (!name) continue;
    const { quip, label = 3, hover = 1, reach = 1.2 } = landmark;
    const ground = Math.max(0, land(...at));
    world.target({
      name,
      quip,
      mesh: id,
      reach,
      label: (into) => into.set(at[0], ground + label, at[1]),
      hover: (into) => into.set(at[0], ground + hover, at[1]),
    });
  }

  // Viaducts for trains above the streets: a deck on round piers
  for (const { spots, height } of pack.rails ?? []) {
    if (height <= 0) continue;
    const top = (x: number, z: number) => Math.max(0, land(x, z)) + height;
    const deck = add(
      city,
      street(spots, land, 0.42, { height: top }),
      materials.stone
    );
    deck.castShadow = true;
    const below = add(
      city,
      street(spots, land, 0.42, { height: (x, z) => top(x, z) - 0.09 }),
      materials.stone
    );
    below.geometry.index!.array.reverse(); // seen from below
    const pier = new CylinderGeometry(0.07, 0.09, 1, 8).translate(0, 0.5, 0);
    const piers: Matrix4[] = [];
    for (let i = 0; i < spots.length - 1; i += 1) {
      const [ax, az] = spots[i];
      const [bx, bz] = spots[i + 1];
      const steps = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.3);
      for (let k = 0; k < steps; k += 1) {
        const x = ax + ((bx - ax) * k) / steps;
        const z = az + ((bz - az) * k) / steps;
        const ground = Math.max(-0.4, land(x, z));
        piers.push(matrix([x, ground, z], [1, top(x, z) - ground, 1]));
      }
    }
    instances(
      "viaduct-piers",
      pier,
      materials.block,
      piers,
      piers.map(() => new Color(palette.stone))
    );
  }

  return monuments;

  function instances(
    name: string,
    geometry: BufferGeometry,
    material: Material,
    matrices: Matrix4[],
    colors: Color[]
  ) {
    if (!matrices.length) return;
    const mesh = new InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((item, i) => {
      mesh.setMatrixAt(i, item);
      mesh.setColorAt(i, colors[i]);
    });
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    city.add(mesh);
  }
}
