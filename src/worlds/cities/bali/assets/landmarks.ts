import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import {
  createRandom,
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod } from "../../../engine/landmarks";
import { hull, scooter } from "../../../engine/shapes";
import { CLIFF, cliffEdge } from "../plan";

const BRICK = "#b9684a";
const STONE = "#8d897b";
const THATCH = "#8a6d45";
const DARK_THATCH = "#54422f";
const BAMBOO = "#c9a262";

/** A steep roof of grass, wide over the walls */
const thatch = (
  [x, y, z]: Triple,
  width: number,
  depth: number,
  height: number,
  color = THATCH
): Part[] => [
  {
    geometry: slab(rectangle(width, depth, 0.06), 0.07, {
      bevel: 0.03,
      peak: height,
    }),
    color,
    at: [x, y, z],
  },
  {
    geometry: box(width * 0.3, 0.05, 0.05, 0.015),
    color: DARK_THATCH,
    at: [x, y + height * 0.97, z],
  },
];

const posts = (
  [x, y, z]: Triple,
  width: number,
  depth: number,
  height: number,
  color = BAMBOO
): Part[] =>
  [-1, 1].flatMap((a) =>
    [-1, 1].map((b): Part => ({
      geometry: rod(0.022, height),
      color,
      at: [x + (a * width) / 2, y + height / 2, z + (b * depth) / 2],
    }))
  );

/**
 * A family compound: a low wall with a gate, pavilions around a yard, a small
 * pool. Three kinds, so no two neighbours look the same.
 */
export function villa(kind: number) {
  const random = createRandom(kind * 31 + 5);
  const parts: Part[] = [
    {
      geometry: slab(rectangle(1.75, 1.5, 0.16), 0.035, { bevel: 0.015 }),
      color: kind === 1 ? "#a9b87a" : "#c9bb95",
    },
  ];
  const wall = (x: number, z: number, w: number, d: number) =>
    parts.push({
      geometry: box(w, 0.13, d, 0.02),
      color: kind === 2 ? "#cbb48c" : BRICK,
      at: [x, 0.02, z],
    });
  wall(0, -0.72, 1.7, 0.05);
  wall(-0.84, 0, 0.05, 1.46);
  wall(0.84, 0, 0.05, 1.46);
  wall(-0.52, 0.72, 0.68, 0.05);
  wall(0.52, 0.72, 0.68, 0.05);
  // Its own small split gate
  for (const x of [-0.13, 0.13]) {
    parts.push({
      geometry: box(0.09, 0.28, 0.09, 0.02),
      color: STONE,
      at: [x, 0.02, 0.72],
    });
  }
  const house = (
    x: number,
    z: number,
    w: number,
    d: number,
    open: boolean,
    tiled: boolean
  ) => {
    parts.push({
      geometry: box(w + 0.08, 0.08, d + 0.08, 0.02),
      color: "#d8c8a6",
      at: [x, 0.02, z],
    });
    if (open) parts.push(...posts([x, 0.1, z], w * 0.86, d * 0.86, 0.26));
    else
      parts.push(
        {
          geometry: box(w * 0.86, 0.26, d * 0.86, 0.02),
          color: "#ecdfc4",
          at: [x, 0.09, z],
          lamp: 0.25,
        },
        {
          geometry: new BoxGeometry(w * 0.42, 0.15, 0.015),
          color: "#6b4a30",
          at: [x, 0.19, z + d * 0.43 + 0.005],
          lamp: 2,
        }
      );
    parts.push(
      ...thatch(
        [x, 0.34, z],
        w + 0.2,
        d + 0.2,
        0.3 + random() * 0.08,
        tiled ? "#bb5f3e" : THATCH
      )
    );
  };
  if (kind === 0) {
    house(-0.42, -0.36, 0.56, 0.42, false, false);
    house(0.46, -0.34, 0.42, 0.42, true, true);
    house(-0.52, 0.34, 0.36, 0.34, true, false);
  } else if (kind === 1) {
    house(0.3, -0.38, 0.78, 0.4, false, false);
    house(-0.54, 0.02, 0.36, 0.5, false, true);
  } else {
    house(-0.46, -0.32, 0.48, 0.48, false, true);
    house(0.4, -0.4, 0.5, 0.34, false, false);
    house(0.56, 0.32, 0.32, 0.36, true, false);
  }
  // The pool
  const pool: [number, number] =
    kind === 0 ? [0.3, 0.3] : kind === 1 ? [0.32, 0.28] : [-0.1, 0.32];
  parts.push(
    {
      geometry: slab(rectangle(0.56, 0.32, 0.06), 0.045, { bevel: 0.01 }),
      color: "#efe6d0",
      at: [pool[0], 0.02, pool[1]],
    },
    {
      geometry: slab(rectangle(0.47, 0.23, 0.05), 0.05, { bevel: 0.004 }),
      color: "#35c4c8",
      at: [pool[0], 0.02, pool[1]],
      lamp: 1.1,
    }
  );
  // Lanterns by the gate and in the yard
  for (const [x, z] of [
    [-0.13, 0.72],
    [0.13, 0.72],
    [0.02, -0.08],
    [pool[0] + 0.34, pool[1]],
  ]) {
    parts.push({
      geometry: new SphereGeometry(0.036, 8, 6),
      color: "#ffc470",
      at: [x, z > 0.7 ? 0.33 : 0.09, z],
      lamp: 3.2,
    });
  }
  // Frangipani
  for (const [x, z] of [
    [-0.05, -0.62],
    [0.72, 0.6],
  ]) {
    parts.push(
      { geometry: rod(0.014, 0.18), color: "#8a6a4a", at: [x, 0.12, z] },
      {
        geometry: new SphereGeometry(0.1, 8, 6),
        color: "#5d9a45",
        at: [x, 0.26, z],
      },
      {
        geometry: new SphereGeometry(0.03, 6, 5),
        color: "#fff2c9",
        at: [x + 0.06, 0.32, z + 0.05],
      }
    );
  }
  return paint(parts);
}

/** Candi bentar: one tower cut in two, with the way through the middle */
export function splitGate() {
  const parts: Part[] = [
    { geometry: box(2.6, 0.08, 1.3, 0.02), color: "#c9bb9c" },
  ];
  for (let step = 0; step < 3; step += 1) {
    parts.push({
      geometry: box(0.62, 0.18 - step * 0.05, 0.14, 0.01),
      color: "#b3a88e",
      at: [0, 0, 0.42 + step * 0.13],
    });
  }
  for (const side of [-1, 1]) {
    const TIERS = 7;
    for (let tier = 0; tier < TIERS; tier += 1) {
      const width = 0.72 - tier * 0.085;
      const depth = 0.66 - tier * 0.062;
      const y = 0.06 + tier * 0.27;
      parts.push(
        {
          geometry: box(width, 0.22, depth, 0.02),
          color: BRICK,
          at: [side * (0.24 + width / 2), y, 0],
          lamp: 0.3,
        },
        {
          geometry: box(width + 0.07, 0.065, depth + 0.09, 0.015),
          color: STONE,
          at: [side * (0.24 + width / 2 + 0.03), y + 0.21, 0],
          lamp: 0.2,
        },
        // The carved wings at the outer corners
        {
          geometry: new ConeGeometry(0.05, 0.17, 4),
          color: "#a39d8b",
          at: [side * (0.27 + width), y + 0.34, depth * 0.36],
          turn: [0, 0, side * -0.35],
        }
      );
    }
    parts.push({
      geometry: new ConeGeometry(0.08, 0.32, 4),
      color: STONE,
      at: [side * 0.33, 0.06 + TIERS * 0.27 + 0.14, 0],
    });
    // A guardian under a chequered cloth
    parts.push(
      {
        geometry: box(0.2, 0.34, 0.2, 0.03),
        color: STONE,
        at: [side * 0.72, 0.06, 0.55],
      },
      {
        geometry: box(0.22, 0.12, 0.22, 0.02),
        color: "#23262b",
        at: [side * 0.72, 0.14, 0.55],
      },
      {
        geometry: new SphereGeometry(0.1, 10, 8),
        color: "#9c9786",
        at: [side * 0.72, 0.46, 0.55],
      },
      // Parasols of the temple
      {
        geometry: rod(0.012, 0.9),
        color: "#e6c46a",
        at: [side * 1.12, 0.5, 0.4],
      },
      {
        geometry: new ConeGeometry(0.2, 0.12, 12),
        color: side < 0 ? "#f2c230" : "#ffffff",
        at: [side * 1.12, 0.96, 0.4],
        lamp: 0.4,
      }
    );
  }
  return paint(parts);
}

/** A meru: roofs of black palm fibre, always an odd number of them */
const meru = ([x, y, z]: Triple, tiers: number, size: number): Part[] => {
  const parts: Part[] = [
    {
      geometry: box(size * 1.1, size * 0.4, size * 1.1, 0.02),
      color: STONE,
      at: [x, y, z],
    },
    {
      geometry: box(size * 0.7, size * 0.65, size * 0.7, 0.02),
      color: BRICK,
      at: [x, y + size * 0.36, z],
      lamp: 0.5,
    },
  ];
  for (let tier = 0; tier < tiers; tier += 1) {
    const wide = size * (1.5 - (tier / tiers) * 0.95);
    parts.push({
      geometry: slab(rectangle(wide, wide, 0.03), 0.04, {
        bevel: 0.015,
        peak: size * 0.3,
      }),
      color: DARK_THATCH,
      at: [x, y + size * (0.95 + tier * 0.4), z],
    });
  }
  parts.push({
    geometry: new ConeGeometry(0.018, 0.16, 5),
    color: "#e0a92e",
    at: [x, y + size * (1.3 + tiers * 0.4), z],
    lamp: 1.4,
  });
  return parts;
};

/** Sheer limestone in layers, with grass on top. The sea has undercut it. */
export function seaCliff() {
  const parts: Part[] = [];
  const random = createRandom(21);
  const PALE = ["#e9dcc0", "#d9c8a5", "#f0e5cd", "#cdbb97", "#e3d3b3"];
  const LAYERS = 9;
  const tall = (CLIFF.height + 0.5) / LAYERS;
  for (let layer = 0; layer < LAYERS; layer += 1) {
    const share = layer / (LAYERS - 1);
    // Worn back at the waterline, then almost straight up
    const out =
      (layer === 1 ? 0.95 : 1 - share * 0.035) + (random() - 0.5) * 0.022;
    const shift = random() * 0.05;
    const points = Array.from({ length: 96 }, (_, i) => {
      const angle = (i / 96) * Math.PI * 2;
      const [x, z] = cliffEdge(angle + shift);
      const crack = 1 - 0.022 * Math.max(0, Math.sin(angle * 37 + layer * 0.4));
      return new Vector2(x * out * crack, z * out * crack);
    });
    parts.push({
      geometry: slab(points, tall * 1.02, { bevel: 0.035 }),
      color: PALE[layer % PALE.length],
      at: [0, -0.5 + layer * tall, 0],
    });
  }
  parts.push({
    geometry: slab(
      Array.from({ length: 96 }, (_, i) => {
        const [x, z] = cliffEdge((i / 96) * Math.PI * 2);
        return new Vector2(x * 0.95, z * 0.95);
      }),
      0.06,
      { bevel: 0.03 }
    ),
    color: "#7fae52",
    at: [0, CLIFF.height - 0.02, 0],
  });
  // Blocks that have come down
  for (let i = 0; i < 16; i += 1) {
    const angle = 0.2 + (i / 16) * 2.8;
    const [x, z] = cliffEdge(angle);
    const size = 0.16 + random() * 0.2;
    parts.push({
      geometry: box(size * 1.3, size, size, size * 0.2),
      color: PALE[i % 4],
      at: [
        x * (1.02 + random() * 0.07),
        -0.2 + random() * 0.08,
        z * (1.02 + random() * 0.07),
      ],
      turn: [random() * 0.6, random() * 7, random() * 0.5],
    });
  }
  return paint(parts);
}

/** The temple of Uluwatu, on the edge of its cliff */
export const uluwatu = () =>
  paint([
    {
      geometry: slab(rectangle(1.9, 1.1, 0.2), 0.1, { bevel: 0.03 }),
      color: "#c6baa0",
    },
    ...meru([0.5, 0.08, 0.05], 5, 0.4),
    ...meru([-0.42, 0.08, 0.16], 3, 0.32),
    ...meru([-0.78, 0.08, -0.1], 1, 0.26),
    ...thatch([-0.1, 0.42, -0.3], 0.5, 0.36, 0.22, DARK_THATCH),
    ...posts([-0.1, 0.08, -0.3], 0.38, 0.26, 0.34),
    // A wall along the edge
    ...Array.from({ length: 9 }, (_, i): Part => ({
      geometry: box(0.2, 0.15, 0.06, 0.01),
      color: "#d9cdb2",
      at: [-0.85 + i * 0.21, 0.08, 0.5],
    })),
  ]);

/** Tanah Lot: a temple on its rock in the surf */
export function tanahLot() {
  const parts: Part[] = [];
  const random = createRandom(12);
  const layer = (
    y: number,
    width: number,
    depth: number,
    height: number,
    color: string,
    x = 0,
    z = 0
  ) => {
    const shape = slab(rectangle(width, depth, depth * 0.42, 5), height, {
      bevel: 0.07,
      taper: 0.93,
    });
    const { position } = shape.attributes;
    for (let i = 0; i < position.count; i += 1) {
      const px = position.getX(i);
      const pz = position.getZ(i);
      const rough =
        1 + 0.07 * Math.sin(px * 7 + y * 9) + 0.05 * Math.sin(pz * 11);
      position.setX(i, px * rough);
      position.setZ(i, pz * rough);
    }
    shape.computeVertexNormals();
    parts.push({ geometry: shape, color, at: [x, y, z] });
  };
  layer(-0.15, 2.7, 1.9, 0.32, "#5e564c");
  layer(0.12, 2.25, 1.5, 0.34, "#7a6f60", 0.06);
  layer(0.42, 2.05, 1.32, 0.3, "#6b6154", 0.1, -0.04);
  layer(0.68, 1.8, 1.1, 0.16, "#7d9152", 0.12, -0.04);
  parts.push(
    ...meru([0.42, 0.82, -0.05], 5, 0.36),
    ...meru([-0.2, 0.82, 0.02], 3, 0.32),
    ...thatch([0.86, 1.05, 0.05], 0.34, 0.34, 0.2, DARK_THATCH),
    ...posts([0.86, 0.82, 0.05], 0.24, 0.24, 0.25)
  );
  for (let i = 0; i < 9; i += 1) {
    parts.push({
      geometry: new SphereGeometry(0.1 + random() * 0.08, 7, 5),
      color: i % 2 ? "#4c8138" : "#5f9444",
      at: [
        -0.62 + random() * 1.6,
        0.88,
        (random() > 0.5 ? 1 : -1) * (0.3 + random() * 0.12) - 0.04,
      ],
    });
  }
  // Stairs cut into the rock
  for (let i = 0; i < 7; i += 1) {
    parts.push({
      geometry: box(0.26, 0.09, 0.13, 0.01),
      color: "#a3977f",
      at: [-1.18 + i * 0.09, 0.05 + i * 0.115, 0.42 - i * 0.03],
      turn: [0, 0.9, 0],
    });
  }
  // Rocks awash around it
  for (let i = 0; i < 7; i += 1) {
    const angle = i * 1.1 + 0.4;
    parts.push({
      geometry: new SphereGeometry(0.16 + random() * 0.16, 7, 5).scale(
        1,
        0.6,
        1
      ),
      color: "#564e45",
      at: [Math.cos(angle) * 1.75, 0, Math.sin(angle) * 1.25],
    });
  }
  return paint(parts);
}

/** A beach warung: a kitchen, a counter, a roof of grass */
export function warung() {
  const parts: Part[] = [
    { geometry: box(1.5, 0.07, 0.9, 0.02), color: "#c69f68" },
    {
      geometry: box(0.72, 0.4, 0.4, 0.02),
      color: "#d8bd88",
      at: [-0.24, 0.06, -0.2],
      lamp: 0.4,
    },
    {
      geometry: box(1, 0.22, 0.12, 0.02),
      color: "#2f9a94",
      at: [-0.14, 0.06, 0.2],
      lamp: 0.6,
    },
    {
      geometry: box(1.06, 0.03, 0.18, 0.01),
      color: "#efe0bd",
      at: [-0.14, 0.28, 0.2],
      lamp: 0.8,
    },
    ...posts([0, 0.05, 0], 1.36, 0.76, 0.56),
    ...thatch([0, 0.58, 0], 1.75, 1.15, 0.44),
    {
      geometry: box(0.5, 0.13, 0.03, 0.01),
      color: "#f2a13a",
      at: [0, 0.6, 0.6],
      lamp: 1.6,
    },
  ];
  ["#ffd98a", "#ff9d5c", "#ffd98a", "#ff9d5c"].forEach((color, i) =>
    parts.push({
      geometry: new SphereGeometry(0.035, 8, 6),
      color,
      at: [-0.54 + i * 0.36, 0.5, 0.42],
      lamp: 3.4,
    })
  );
  for (const x of [-0.5, -0.2, 0.1]) {
    parts.push({
      geometry: new CylinderGeometry(0.045, 0.035, 0.15, 8),
      color: "#8a5a34",
      at: [x, 0.14, 0.38],
    });
  }
  return paint(parts);
}

const BOARDS = [
  "#ff6b57",
  "#ffd23f",
  "#2fb3a6",
  "#f6f3ec",
  "#5b8def",
  "#ff9fc0",
];
const board = (color: string, at: Triple, turn: Triple, size = 1): Part[] => [
  {
    geometry: new SphereGeometry(0.5, 12, 8).scale(0.19, 1, 0.045),
    color,
    at,
    turn,
    size,
  },
  {
    geometry: new SphereGeometry(0.5, 10, 6).scale(0.03, 0.97, 0.052),
    color: "#fffaf0",
    at,
    turn,
    size,
  },
];

/** The surf shack: boards for rent, boards to dream about */
export function surfShack() {
  const parts: Part[] = [
    { geometry: box(1.5, 0.09, 1, 0.02), color: "#b98d58" },
    {
      geometry: box(0.95, 0.52, 0.62, 0.02),
      color: "#7cc4bd",
      at: [-0.2, 0.07, -0.12],
      lamp: 0.35,
    },
    {
      geometry: new BoxGeometry(0.42, 0.24, 0.02),
      color: "#40332a",
      at: [-0.32, 0.37, 0.2],
      lamp: 2,
    },
    {
      geometry: box(1.35, 0.045, 0.95, 0.015),
      color: "#f3ead6",
      at: [-0.18, 0.66, -0.06],
      turn: [0.13, 0, 0],
    },
    ...board("#ffd23f", [-0.2, 0.83, 0.1], [0.1, 0, Math.PI / 2], 1.05),
  ];
  // The rack
  parts.push({
    geometry: rod(0.018, 1.15),
    color: BAMBOO,
    at: [0.78, 0.34, 0.28],
    turn: [0, 0, Math.PI / 2],
  });
  BOARDS.forEach((color, i) =>
    parts.push(
      ...board(color, [0.38 + i * 0.17, 0.42, 0.22], [-0.2, 0, 0.03 * i], 0.74)
    )
  );
  return paint(parts);
}

/** A bar of bamboo with stools in the sand */
export function bambooBar() {
  const parts: Part[] = [
    { geometry: box(1.2, 0.06, 0.8, 0.02), color: "#c69f68" },
    ...posts([0, 0.04, 0], 1.02, 0.62, 0.6),
    ...thatch([0, 0.6, 0], 1.5, 1.05, 0.48),
  ];
  for (let i = 0; i < 13; i += 1) {
    parts.push({
      geometry: rod(0.034, 0.3),
      color: i % 2 ? "#d8b26e" : BAMBOO,
      at: [-0.45 + i * 0.075, 0.2, 0.24],
    });
  }
  parts.push({
    geometry: box(1.02, 0.035, 0.2, 0.01),
    color: "#8a5a34",
    at: [0, 0.35, 0.26],
    lamp: 0.4,
  });
  ["#ff6b57", "#7cff9b", "#ffd23f", "#5bd0ef"].forEach((color, i) =>
    parts.push(
      {
        geometry: new CylinderGeometry(0.022, 0.026, 0.12, 8),
        color,
        at: [-0.3 + i * 0.2, 0.44, 0.24],
        lamp: 1.8,
      },
      {
        geometry: new CylinderGeometry(0.05, 0.04, 0.18, 8),
        color: "#8a6a4a",
        at: [-0.36 + i * 0.24, 0.1, 0.52],
      }
    )
  );
  return paint(parts);
}

/** Huts of bamboo between the rice fields */
export const hut = () =>
  paint([
    { geometry: box(0.36, 0.04, 0.3, 0.01), color: BAMBOO, at: [0, 0.12, 0] },
    ...posts([0, 0, 0], 0.3, 0.24, 0.36),
    ...thatch([0, 0.34, 0], 0.5, 0.42, 0.2),
  ]);

/** The place above the terraces from which everybody takes the picture */
export const viewpoint = () =>
  paint([
    { geometry: box(0.9, 0.06, 0.6, 0.02), color: "#b98d58", at: [0, 0.16, 0] },
    ...posts([0, -0.3, 0], 0.76, 0.46, 1.02),
    ...thatch([0, 0.7, 0], 1.15, 0.85, 0.36),
    {
      geometry: rod(0.014, 0.8),
      color: BAMBOO,
      at: [0, 0.36, 0.26],
      turn: [0, 0, Math.PI / 2],
    },
  ]);

/** Smoke over the crater */
export const plume = () =>
  paint(
    [
      [0, -0.9, 0, 0.4],
      [0.35, -0.45, 0.1, 0.33],
      [0.2, -0.05, -0.1, 0.27],
      [0.5, 0.3, 0, 0.2],
    ].map(([x, y, z, size]) => ({
      geometry: new SphereGeometry(size, 10, 8),
      color: "#f4f1ea",
      at: [x, y, z] as Triple,
    }))
  );

/** A beanbag. The instance colours it. */
export const beanbag = () =>
  paint([
    {
      geometry: new SphereGeometry(0.11, 10, 8).scale(1, 0.62, 1.1),
      color: "#ffffff",
      at: [0, 0.06, 0],
    },
    {
      geometry: new SphereGeometry(0.08, 10, 8).scale(1.05, 1, 0.6),
      color: "#f2f2f2",
      at: [0, 0.13, -0.07],
    },
  ]);

/** Logs in a ring of stones */
export const firewood = () =>
  paint([
    ...Array.from({ length: 6 }, (_, i): Part => ({
      geometry: rod(0.028, 0.36),
      color: i % 2 ? "#6b4a30" : "#7d5638",
      at: [
        Math.cos((i / 6) * 6.28) * 0.07,
        0.14,
        Math.sin((i / 6) * 6.28) * 0.07,
      ],
      turn: [
        Math.sin((i / 6) * 6.28) * -0.6,
        0,
        Math.cos((i / 6) * 6.28) * 0.6,
      ],
    })),
    ...Array.from({ length: 9 }, (_, i): Part => ({
      geometry: new SphereGeometry(0.05, 6, 5),
      color: i % 2 ? "#8d897b" : "#77736a",
      at: [
        Math.cos((i / 9) * 6.28) * 0.22,
        0.02,
        Math.sin((i / 9) * 6.28) * 0.22,
      ],
    })),
    {
      geometry: new SphereGeometry(0.09, 8, 6),
      color: "#ff7a2f",
      at: [0, 0.05, 0],
      lamp: 1.2,
    },
  ]);

/** A jukung: a narrow painted hull, two outriggers, a crab-claw sail */
export function jukung(hullColor: string, sail: [string, string]) {
  const claw = (from: number, to: number, side: number) => {
    // Two curved edges that meet at the foot
    const left: [number, number][] = [];
    const right: [number, number][] = [];
    for (let i = 0; i <= 8; i += 1) {
      const t = i / 8;
      left.push([-0.16 - 0.44 * t + 0.16 * t * t, t * 1.02]);
      right.push([-0.16 + 0.72 * t - 0.26 * t * t, t * 0.94]);
    }
    const points: number[] = [];
    const at = (i: number, share: number) => {
      const z = left[i][0] + (right[i][0] - left[i][0]) * share;
      const y = left[i][1] + (right[i][1] - left[i][1]) * share;
      const belly = Math.sin(share * Math.PI) * 0.1 * (i / 8);
      return [belly + side * 0.006, 0.2 + y, z];
    };
    for (let i = 0; i < 8; i += 1) {
      const quad = [at(i, from), at(i + 1, from), at(i + 1, to), at(i, to)];
      const order = side > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
      order.forEach((k) => points.push(...quad[k]));
    }
    const shape = new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute(points, 3)
    );
    shape.computeVertexNormals();
    return shape;
  };
  const parts: Part[] = [
    { geometry: hull(0.17, 1.15, 0.15), color: hullColor },
    {
      geometry: slab(rectangle(0.13, 0.7, 0.05), 0.03, { bevel: 0.01 }),
      color: "#fff6e2",
      at: [0, 0.13, -0.04],
    },
    {
      geometry: new ConeGeometry(0.035, 0.24, 5).rotateX(0.95),
      color: hullColor,
      at: [0, 0.17, 0.62],
    },
    {
      geometry: rod(0.012, 1.15),
      color: "#8a6a4a",
      at: [0, 0.62, 0.05],
      turn: [0.18, 0, 0],
    },
  ];
  for (const x of [-0.36, 0.36]) {
    parts.push({
      geometry: rod(0.022, 1),
      color: "#efe2b8",
      at: [x, 0.03, 0],
      turn: [Math.PI / 2, 0, 0],
    });
  }
  for (const z of [-0.26, 0.26]) {
    parts.push({
      geometry: new TorusGeometry(0.38, 0.014, 5, 14, Math.PI).scale(1, 0.4, 1),
      color: "#c9a262",
      at: [0, 0.05, z],
    });
  }
  for (let stripe = 0; stripe < 5; stripe += 1) {
    for (const side of [-1, 1]) {
      parts.push({
        geometry: claw(stripe / 5, (stripe + 1) / 5, side),
        color: sail[stripe % 2],
        lamp: 0.22,
      });
    }
  }
  return paint(parts);
}

/** A scooter that takes its board along */
export const surfScooter = () =>
  paint([
    { geometry: scooter() },
    {
      geometry: new SphereGeometry(0.5, 12, 8).scale(0.035, 0.12, 0.62),
      color: "#ffd23f",
      at: [0.085, 0.13, -0.02],
    },
  ]);
