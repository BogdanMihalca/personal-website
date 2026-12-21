import { BoxGeometry, Color, CylinderGeometry, type Matrix4 } from "three";
import type { Spot } from "../../../core/types";
import { gabled, matrix, paint, rectangle, slab } from "../../../engine/clay";
import { street } from "../../../engine/ground";
import { thinning } from "../../../engine/edge";
import { outskirts } from "../../../engine/outskirts";
import { houseRows, pointsOn } from "../../../engine/rows";
import { treeShapes } from "../../../engine/trees";
import type { World } from "../../../engine/world";
import {
  BRIDGE_ROAD,
  ICONSIAM,
  LOOP,
  MAHANAKHON,
  MARKET,
  PALACE,
  PARK,
  RAIL_HEIGHT,
  RAMA,
  river,
  RIVER_WIDTH,
  SKYTRAIN,
  SOUTH_RAMP,
  SOUTH_ROAD,
  STATE_TOWER,
  SWING,
  TAKSIN,
  trackOff,
  TUKTUK_ROAD,
  WAT_ARUN,
  WAT_PHO,
} from "../plan";
import { stall, tent } from "./landmarks";

const ROADS = [
  { points: pointsOn(SKYTRAIN, 190), room: 1.4 },
  { points: pointsOn(TUKTUK_ROAD), room: 0.62 },
  { points: pointsOn(BRIDGE_ROAD), room: 0.72 },
  { points: pointsOn(SOUTH_RAMP), room: 0.72 },
  { points: pointsOn(SOUTH_ROAD, 190), room: 0.64 },
  { points: pointsOn([...LOOP, LOOP[0]]), room: 0.42 },
];
const PLACES: [Spot, across: number, deep: number][] = [
  [WAT_ARUN, 2.4, 2],
  [PALACE, 2.95, 1.9],
  [MARKET, 2.3, 1.5],
  [WAT_PHO, 2, 1.6],
  [ICONSIAM, 2.4, 1.35],
  // Under the ramps of the Rama VIII bridge, and the park at its foot
  [[RAMA[0], RAMA[1] + 5.4], 1.5, 2.2],
  [[RAMA[0], RAMA[1]], 0.8, 2.4],
  [PARK, 3.1, 1.7],
  [[SWING[0], SWING[1] + 0.5], 1.9, 1.7],
];
const isOpen = (x: number, z: number) =>
  PLACES.every(
    ([[px, pz], across, deep]) =>
      Math.abs(x - px) > across || Math.abs(z - pz) > deep
  ) &&
  ROADS.every(({ points, room }) =>
    points.every((point) => Math.hypot(point.x - x, point.z - z) > room)
  );
/** Fewer and fewer towards the edge of the city */
const free = ({ shore, scene, random }: World, bank: number) => {
  const empty = thinning(scene);
  return (x: number, z: number) =>
    shore(x, z) < bank && random() > empty(x, z) * 1.15 && isOpen(x, z);
};

/** Low houses and palms, out to where the haze begins */
export const suburbs = (world: World) =>
  outskirts(world, {
    name: "bkk",
    houses: 170,
    trees: 760,
    tree: "palm",
    isFree: isOpen,
    house: [0.42, 0.4, 0.5],
  });

/** Where the glass towers take over from the shophouses */
const isDowntown = (x: number, z: number) => x > 6.4 && z < river(x);

/** Shophouses under tin roofs, with their signs and air conditioners */
export function shophouses(world: World) {
  const { scatter, random, kit, scene } = world;
  const isFree = free(world, -0.75);
  const houses: Matrix4[] = [];
  const roofs: Color[] = [];
  const signs: Matrix4[] = [];
  const signColors: string[] = [];
  const boxes: Matrix4[] = [];
  const palms: Matrix4[] = [];
  const NEON = [
    "#ff3d7f",
    "#22d3ee",
    "#ffd23f",
    "#7cff6b",
    "#b14bff",
    "#ff7a2f",
  ];
  const DEPTH = 0.62;
  houseRows(
    {
      x: [-33, 25],
      river,
      bank: RIVER_WIDTH / 2 + 0.6,
      count: 7,
      wide: 2.5,
      deep: 1.8,
      lane: 0.34,
      house: [0.27, 0.4],
      depth: DEPTH,
      isFree: (x, z) => isFree(x, z) && !isDowntown(x, z),
      random,
    },
    (x, z, width, turn) => {
      const height =
        0.42 + Math.floor(random() * 4) * 0.165 + (random() > 0.94 ? 0.5 : 0);
      houses.push(matrix([x, 0, z], [width, height, DEPTH], turn));
      const { roofs: tins } = scene.palette;
      roofs.push(
        new Color(tins[Math.floor(random() * tins.length)]).offsetHSL(
          0,
          0,
          (random() - 0.5) * 0.08
        )
      );
      if (turn) return;
      if (random() > 0.66) {
        signs.push(
          matrix(
            [
              x + width * 0.38,
              height * (0.45 + random() * 0.3),
              z + DEPTH / 2 + 0.05,
            ],
            [1, 0.7 + random() * 0.8, 1]
          )
        );
        signColors.push(NEON[Math.floor(random() * NEON.length)]);
      }
      if (random() > 0.45) {
        boxes.push(
          matrix([
            x - width * 0.25,
            0.2 + Math.floor(random() * 2) * 0.165,
            z + DEPTH / 2 + 0.02,
          ])
        );
      }
    },
    (x, z) => palms.push(matrix([x, 0, z], 1 + random() * 0.4, random() * 7))
  );
  const shape = gabled(0.22, 0.05, 0);
  const { along } = shape.attributes;
  for (let i = 0; i < along.count; i += 1) along.setX(i, along.getX(i) * 0.4);
  scatter("shophouses", shape, kit.materials.block, houses, roofs);
  scatter(
    "neon-signs",
    paint([
      {
        geometry: new BoxGeometry(0.045, 0.2, 0.09),
        color: "#ffffff",
        lamp: 1.7,
      },
    ]),
    kit.materials.neon,
    signs,
    signColors,
    false
  );
  scatter(
    "air-conditioners",
    paint([{ geometry: new BoxGeometry(0.075, 0.05, 0.05), color: "#e3e6e6" }]),
    kit.materials.life,
    boxes,
    undefined,
    false
  );
  const { palm } = treeShapes(scene.palette.tree);
  scatter("yard-palms", palm, kit.materials.tree, palms);
}

/** Silom and Sukhumvit: glass, taller the closer it is to the middle */
export function downtown(world: World) {
  const { scatter, random, kit } = world;
  const empty = thinning(world.scene);
  // Glass gives way later than the shophouses do
  const isFree = (x: number, z: number) =>
    world.shore(x, z) < -1 &&
    empty(x, z) < 0.5 &&
    random() > empty(x, z) &&
    isOpen(x, z);
  const towers: Matrix4[] = [];
  const glass: string[] = [];
  const STEP = 1.32;
  const own = [
    [MAHANAKHON, 1.75],
    [STATE_TOWER, 1.35],
  ] as const;
  for (let x = 6.9; x < 27; x += STEP) {
    for (let z = -17; z < 4; z += STEP) {
      const px = x + (random() - 0.5) * 0.25;
      const pz = z + (random() - 0.5) * 0.25;
      if (!isDowntown(px, pz) || !isFree(px, pz)) continue;
      if (own.some(([[ox, oz], room]) => Math.hypot(ox - px, oz - pz) < room))
        continue;
      const middle = Math.hypot((px - 13.5) / 7, (pz + 9.5) / 6);
      // Low in front, so nothing hides the towers with a name
      const height =
        (0.9 + 3.6 * Math.max(0, 1 - middle) + random() * 1.3) *
        (pz > -5 ? 0.42 : 1) *
        (pz > PARK[1] && Math.abs(px - PARK[0] + 0.6) < 3 ? 0.4 : 1) *
        (1 - 0.6 * empty(px, pz));
      towers.push(
        matrix(
          [px, 0, pz],
          [0.62 + random() * 0.36, height, 0.62 + random() * 0.36]
        )
      );
      glass.push(
        ["#8fb0c8", "#a9c3d6", "#7d9db3", "#c3cfd2", "#9fb8b4", "#d3c8b4"][
          Math.floor(random() * 6)
        ]
      );
    }
  }
  const material = kit.showpiece(
    `if (vLamp > 0.5) {
       vec2 cell = vec2((vPlace.x + vPlace.z) / 0.13, vPlace.y / 0.145);
       vec2 blur = fwidth(cell) + 0.03;
       vec2 from = abs(fract(cell) - 0.5);
       float frame = max(smoothstep(0.42 - blur.x, 0.46, from.x),
         smoothstep(0.36 - blur.y, 0.42, from.y));
       frame = mix(frame, 0.3, smoothstep(0.5, 1.2, max(blur.x, blur.y)));
       float sky = 0.5 + 0.5 * sin(vPlace.y * 0.9 + (vPlace.x - vPlace.z) * 1.4);
       diffuseColor.rgb = mix(diffuseColor.rgb * (0.62 + 0.42 * sky), vec3(0.93, 0.95, 0.95), frame * 0.4);
       float lit = step(0.5, hash(floor(cell) + floor(vPlace.xz * 0.6)));
       totalEmissiveRadiance = mix(vec3(1.0, 0.74, 0.42), vec3(0.7, 0.86, 1.0), step(0.8, hash(floor(cell.yy))))
         * lit * (1.0 - frame) * uNight * 0.85;
     }`,
    {},
    { roughness: 0.35, metalness: 0.15 }
  );
  scatter(
    "bkk-skyscrapers",
    paint([
      {
        geometry: new BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
        color: "#ffffff",
        lamp: 1,
      },
      {
        geometry: new BoxGeometry(0.94, 0.012, 0.94),
        color: "#ffffff",
        at: [0, 1.002, 0],
      },
    ]),
    material,
    towers,
    glass
  );
  // Red lamps on the tallest ones
  const tips = towers.filter((item) => item.elements[5] > 3.2);
  scatter(
    "tower-lamps",
    new CylinderGeometry(0.02, 0.02, 0.05, 6),
    kit.materials.beacon,
    tips.map((item) =>
      matrix([item.elements[12], item.elements[5] + 0.04, item.elements[14]])
    ),
    undefined,
    false
  );
}

/** Tents, tent to tent, lit from below */
export function nightMarket({ scatter, random, kit }: World) {
  const cloth = ["#f7efe0", "#ff7f6b", "#2fb3a6", "#ffc93f", "#f7efe0"];
  const tents: Matrix4[] = [];
  const colors: string[] = [];
  const [x, z] = MARKET;
  for (let row = 0; row < 6; row += 1) {
    for (let i = 0; i < 10; i += 1) {
      // Two lanes to walk through
      const px = x - 1.78 + i * 0.37 + (i > 4 ? 0.2 : 0);
      const pz = z - 0.95 + row * 0.37 + (row > 2 ? 0.17 : 0);
      tents.push(matrix([px, 0.01, pz], 0.96 + random() * 0.1));
      colors.push(cloth[Math.floor(random() * cloth.length)]);
    }
  }
  const mesh = scatter(
    "bkk-night-market",
    tent(),
    kit.materials.landmark,
    tents,
    colors
  );
  scatter("market-stalls", stall(), kit.materials.landmark, tents);
  return mesh;
}

/** The viaduct of the skytrain: a deck on round piers */
export function viaduct({ add, scatter, kit, land }: World) {
  const top = () => RAIL_HEIGHT;
  add(
    "bkk-viaduct",
    street(SKYTRAIN, land, 0.66, { height: top }),
    kit.materials.quay
  );
  const below = street(SKYTRAIN, land, 0.66, {
    height: () => RAIL_HEIGHT - 0.1,
  });
  below.index!.array.reverse();
  add("bkk-viaduct-below", below, kit.materials.quay);
  // Two tracks, which become one on the bridge
  const middle = pointsOn(SKYTRAIN, 180);
  for (const side of [-1, 1])
    add(
      `bkk-track-${side < 0 ? "in" : "out"}`,
      street(
        middle.map(({ x, z }): Spot => [x + side * trackOff(z), z]),
        land,
        0.1,
        // One a hair above the other, where they share the bridge
        { height: () => RAIL_HEIGHT + 0.012 + side * 0.002 }
      ),
      kit.materials.iron
    );
  // Its sides, seen from the street
  const points = pointsOn(SKYTRAIN, 180);
  const sides: Matrix4[] = [];
  const piers: Matrix4[] = [];
  points.forEach((point, i) => {
    const next = points[i + 1];
    if (!next) return;
    const turn = Math.atan2(next.x - point.x, next.z - point.z);
    const long = point.distanceTo(next) + 0.02;
    for (const side of [-0.33, 0.33]) {
      sides.push(
        matrix(
          [
            (point.x + next.x) / 2 + Math.cos(turn) * side,
            RAIL_HEIGHT - 0.03,
            (point.z + next.z) / 2 - Math.sin(turn) * side,
          ],
          [1, 1, long],
          turn
        )
      );
    }
    if (i % 6 === 2) piers.push(matrix([point.x, 0, point.z]));
  });
  scatter(
    "viaduct-walls",
    new BoxGeometry(0.04, 0.16, 1),
    kit.materials.quay,
    sides
  );
  scatter(
    "viaduct-piers",
    new CylinderGeometry(0.16, 0.075, 0.96, 10).translate(0, 0.48, 0),
    kit.materials.quay,
    piers
  );
}

/** Lumphini: a lake between big trees */
export function park({ add, scatter, random, kit, scene, some }: World) {
  const [x, z] = PARK;
  add(
    "bkk-lumphini",
    paint([
      {
        geometry: slab(rectangle(5.6, 2.8, 0.4, 6), 0.04, { bevel: 0.02 }),
        color: "#7fa85e",
      },
      {
        geometry: new CylinderGeometry(0.8, 0.8, 0.03, 28).scale(1.7, 1, 0.75),
        color: "#5d9c94",
        at: [0.2, 0.035, 0.1],
      },
    ]),
    kit.materials.life,
    [x, 0, z]
  );
  const { round, palm } = treeShapes(scene.palette.tree);
  for (const [name, shape, count] of [
    ["park-trees", round, 40],
    ["park-palms", palm, 18],
  ] as const) {
    const trees: Matrix4[] = [];
    while (trees.length < some(count)) {
      const px = (random() - 0.5) * 5.2;
      const pz = (random() - 0.5) * 2.4;
      if (Math.hypot((px - 0.2) / 1.6, (pz - 0.1) / 0.8) < 1) continue;
      trees.push(
        matrix([x + px, 0.03, z + pz], 0.9 + random() * 0.5, random() * 7)
      );
    }
    scatter(name, shape, kit.materials.tree, trees);
  }
}

/** Palms along the water and around the temples */
export function palms({ scatter, random, kit, scene, some }: World) {
  const { palm } = treeShapes(scene.palette.tree);
  const trees: Matrix4[] = [];
  const [ax, az] = WAT_ARUN;
  for (let i = 0; i < some(16); i += 1) {
    const side = i % 2 ? 1 : -1;
    trees.push(
      matrix(
        [ax + side * (1.95 + random() * 0.2), 0, az - 1.2 + (i / 16) * 2.6],
        1 + random() * 0.4,
        random() * 7
      )
    );
  }
  for (let i = 0; i < some(54); i += 1) {
    const x = -35 + (i / some(54)) * 63;
    if (Math.abs(x - RAMA[0]) < 0.9 || Math.abs(x - TAKSIN[0]) < 1.6) continue;
    trees.push(
      matrix(
        [x, 0, river(x) + (i % 2 ? 1 : -1) * (RIVER_WIDTH / 2 + 0.36)],
        1 + random() * 0.45,
        random() * 7
      )
    );
  }
  scatter("river-palms", palm, kit.materials.tree, trees);
}
