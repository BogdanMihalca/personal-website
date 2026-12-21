import {
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  SphereGeometry,
  TorusGeometry,
} from "three";
import {
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod, turned } from "../../../engine/landmarks";

/**
 * Gehry's fish at the Port Olímpic: a body bent like one that jumps, from a
 * blunt head to a forked tail. It faces the sea (+z) with its side.
 */
export function goldenFish() {
  const RINGS = 34;
  const SIDES = 22;
  const position: number[] = [];
  const index: number[] = [];
  const height = (t: number) =>
    0.54 * Math.sin(Math.PI * Math.min(1, t ** 0.72 * 0.96 + 0.04)) ** 0.8 +
    0.04;
  for (let i = 0; i <= RINGS; i += 1) {
    const t = i / RINGS;
    const tall = i === 0 ? 0.1 : height(t);
    const wide = tall * 0.5;
    const x = -1.25 + t * 2.5;
    // A round back, the head low and the tail thrown up
    const y =
      1.32 - 0.62 * (t - 0.45) ** 2 * 2.4 + 0.95 * Math.max(0, t - 0.62) ** 1.4;
    for (let k = 0; k <= SIDES; k += 1) {
      const angle = (k / SIDES) * Math.PI * 2;
      position.push(x, y + Math.cos(angle) * tall, Math.sin(angle) * wide);
      if (!i || !k) continue;
      const here = i * (SIDES + 1) + k;
      const before = here - SIDES - 1;
      index.push(before - 1, here - 1, before, before, here - 1, here);
    }
  }
  const body = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setIndex(index);
  body.computeVertexNormals();
  const GOLD = "#dc9c36";
  const fin = (at: Triple, turn: Triple, size: Triple): Part => ({
    geometry: new ConeGeometry(0.5, 1, 4, 1).scale(1, 1, 0.12),
    color: "#b87b28",
    at,
    turn,
    size,
    lamp: 0.35,
  });
  return paint([
    { geometry: body, color: GOLD, lamp: 0.35 },
    fin([1.42, 1.62, 0], [0, 0, 2.75], [0.62, 0.85, 1]),
    fin([1.62, 1.16, 0], [0, 0, 1.05], [0.42, 0.62, 1]),
    fin([-0.1, 1.85, 0], [0, 0, 0.75], [0.6, 0.4, 1]),
    fin([-0.35, 0.78, 0.2], [0.5, 0, 2.6], [0.35, 0.4, 1]),
    // The steel it rests on
    ...[-0.7, -0.1, 0.55].flatMap((x): Part[] =>
      [-0.24, 0.24].map((z) => ({
        geometry: rod(0.018, 0.82),
        color: "#d8d2c4",
        at: [x, 0.41, z],
        turn: [z * 0.5, 0, 0],
      }))
    ),
    { geometry: box(2.3, 0.1, 0.9, 0.03), color: "#e4dccb" },
  ]);
}

/** The solar pergola of the Fòrum: one big tilted plane on crooked legs */
export function pergola() {
  const parts: Part[] = [
    { geometry: box(2.5, 0.06, 1.5, 0.02), color: "#d9d0bf" },
  ];
  const TILT = 0.6;
  parts.push({
    geometry: box(2.3, 0.06, 1.35, 0.015),
    color: "#e8e6de",
    at: [0, 1.32, 0],
    turn: [TILT, 0, 0],
  });
  for (let column = 0; column < 7; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      const out = -0.48 + row * 0.32;
      parts.push({
        geometry: box(0.29, 0.02, 0.28, 0.005),
        color: (column + row) % 3 ? "#24508a" : "#2d63a8",
        at: [
          -0.96 + column * 0.32,
          1.385 - Math.sin(TILT) * out,
          Math.cos(TILT) * out + 0.035,
        ],
        turn: [TILT, 0, 0],
        lamp: 0.25,
      });
    }
  }
  for (const x of [-0.85, 0, 0.85]) {
    for (const [z, height, lean] of [
      [-0.36, 1.5, 0.16],
      [0.3, 1.08, -0.2],
    ]) {
      parts.push({
        geometry: box(0.09, height, 0.12, 0.02),
        color: "#cfc8b9",
        at: [x, 0.03, z],
        turn: [lean, 0, x * 0.14],
      });
    }
  }
  return paint(parts);
}

/** The old gun platforms above Carmel, where everybody watches the sunset */
export function bunkers() {
  const parts: Part[] = [
    {
      geometry: turned([
        [1.12, -0.7],
        [1.02, 0.14],
        [0.001, 0.14],
      ]),
      color: "#c9c1b0",
    },
  ];
  for (const [x, z] of [
    [-0.45, 0.1],
    [0.42, -0.12],
  ]) {
    parts.push(
      {
        geometry: new TorusGeometry(0.33, 0.055, 6, 26).rotateX(Math.PI / 2),
        color: "#ab9f8a",
        at: [x, 0.18, z],
        lamp: 0.2,
      },
      {
        geometry: new CylinderGeometry(0.13, 0.13, 0.05, 14),
        color: "#8f8674",
        at: [x, 0.16, z],
      }
    );
  }
  const shirts = ["#c65d3b", "#1f7a8c", "#f6f3ec", "#d9a441", "#5c7a52"];
  for (let i = 0; i < 9; i += 1) {
    const angle = 0.25 + (i / 8) * 2.6;
    const at = [Math.cos(angle) * 0.86, 0.2, Math.sin(angle) * 0.86];
    parts.push(
      {
        geometry: new CylinderGeometry(0.03, 0.045, 0.12, 6),
        color: shirts[i % shirts.length],
        at: at as Triple,
      },
      {
        geometry: new SphereGeometry(0.035, 6, 5),
        color: "#c99a78",
        at: [at[0], 0.3, at[2]],
      }
    );
  }
  // High enough for the slope behind it
  return paint(parts).translate(0, 0.3, 0);
}

/** The palace on Montjuïc, the stairs and the round basin of the fountain */
export function magicFountain() {
  const STONE = "#dcc6a0";
  const dome = (x: number, z: number, size: number): Part[] => [
    {
      geometry: turned([
        [0.2, 0],
        [0.2, 0.16],
        [0.17, 0.3],
        [0.09, 0.4],
        [0.02, 0.44],
        [0.001, 0.52],
      ]),
      color: "#9fae9a",
      at: [x, 0.68, z],
      size,
      lamp: 0.5,
    },
  ];
  const parts: Part[] = [
    { geometry: box(2.1, 0.5, 0.55, 0.05), color: STONE, lamp: 0.45 },
    {
      geometry: box(0.7, 0.68, 0.62, 0.05),
      color: "#e6d3b1",
      at: [0, 0, 0.02],
      lamp: 0.55,
    },
    ...dome(0, 0, 1.25),
    ...dome(-0.85, 0, 0.55),
    ...dome(0.85, 0, 0.55),
  ];
  for (let step = 0; step < 4; step += 1) {
    parts.push({
      geometry: box(1.3 + step * 0.1, 0.24 - step * 0.055, 0.22, 0.02),
      color: "#e2d6bf",
      at: [0, 0, 0.42 + step * 0.17],
    });
  }
  for (const [radius, y, color] of [
    [0.62, 0, "#d8ccb6"],
    [0.4, 0.09, "#e6dcc8"],
    [0.2, 0.17, "#efe6d4"],
  ] as const) {
    parts.push(
      {
        geometry: new TorusGeometry(radius, 0.035, 6, 30).rotateX(Math.PI / 2),
        color,
        at: [0, y + 0.06, 1.75],
        lamp: 0.4,
      },
      {
        geometry: new CylinderGeometry(radius, radius, 0.05, 30),
        color: "#6fc3cf",
        at: [0, y + 0.04, 1.75],
        lamp: 1.1,
      }
    );
  }
  return paint(parts);
}

/** The cathedral in the Gothic quarter */
export function cathedral() {
  const STONE = "#cdb791";
  const parts: Part[] = [
    {
      geometry: slab(rectangle(0.62, 1.15, 0.04), 0.62, {
        bevel: 0.05,
        peak: 0.2,
      }),
      color: STONE,
      lamp: 0.3,
    },
    {
      geometry: turned(
        [
          [0.15, 0],
          [0.15, 0.24],
          [0.03, 0.85],
          [0.001, 0.92],
        ],
        8
      ),
      color: "#e0cda9",
      at: [0, 0.68, 0.36],
      lamp: 0.7,
    },
  ];
  for (const x of [-0.27, 0.27]) {
    parts.push({
      geometry: turned(
        [
          [0.09, 0],
          [0.09, 0.8],
          [0.02, 1.12],
          [0.001, 1.14],
        ],
        8
      ),
      color: "#d9c39b",
      at: [x, 0, 0.55],
      lamp: 0.5,
    });
  }
  return paint(parts);
}

/** The glasshouse, the waterfall and the lake of the Ciutadella */
export function parkHouse() {
  const parts: Part[] = [
    {
      geometry: box(0.85, 0.24, 0.4, 0.04),
      color: "#e9ded0",
      at: [0, 0, -0.3],
    },
    {
      geometry: new CylinderGeometry(0.2, 0.2, 0.85, 16, 1, false, 0, Math.PI)
        .rotateZ(Math.PI / 2)
        .rotateX(-Math.PI / 2),
      color: "#a9cdd0",
      at: [0, 0.24, -0.3],
      lamp: 0.9,
    },
    {
      geometry: new CylinderGeometry(0.42, 0.42, 0.03, 26).scale(1.4, 1, 0.8),
      color: "#58a7ad",
      at: [0.1, 0.02, 0.42],
    },
  ];
  // Rowing boats
  for (const [x, z] of [
    [-0.12, 0.36],
    [0.3, 0.52],
  ]) {
    parts.push({
      geometry: box(0.07, 0.035, 0.16, 0.012),
      color: "#c65d3b",
      at: [x, 0.03, z],
      turn: [0, x * 4, 0],
    });
  }
  return paint(parts);
}

/** The brick triumphal arch at the head of the promenade */
export function arch() {
  const BRICK = "#b8603f";
  const parts: Part[] = [
    { geometry: box(0.52, 0.16, 0.2, 0.03), color: BRICK, at: [0, 0.5, 0] },
    {
      geometry: box(0.56, 0.05, 0.24, 0.015),
      color: "#e2c9a2",
      at: [0, 0.65, 0],
      lamp: 0.5,
    },
  ];
  for (const x of [-0.19, 0.19]) {
    parts.push({
      geometry: box(0.15, 0.55, 0.2, 0.03),
      color: BRICK,
      at: [x, 0, 0],
      lamp: 0.3,
    });
  }
  return paint(parts);
}

const STEEL = "#e0a13a";
/** The mast of the crane over the Sagrada Família, 1 unit up to its cab */
export const craneMast = () =>
  paint([
    ...[-0.035, 0.035].flatMap((x): Part[] =>
      [-0.035, 0.035].map((z) => ({
        geometry: rod(0.009, 1.5),
        color: STEEL,
        at: [x, 0.75, z],
      }))
    ),
    ...Array.from({ length: 11 }, (_, i): Part => ({
      geometry: box(0.09, 0.012, 0.09, 0.003),
      color: "#c98a2e",
      at: [0, 0.06 + i * 0.135, 0],
    })),
  ]);

/** Turns on the mast. The arm points to +x. */
export const craneJib = () =>
  paint([
    { geometry: box(1.35, 0.045, 0.05, 0.01), color: STEEL, at: [0.45, 0, 0] },
    {
      geometry: box(0.1, 0.1, 0.1, 0.02),
      color: "#f3f0e8",
      at: [0, -0.06, 0.05],
    },
    {
      geometry: box(0.17, 0.12, 0.09, 0.02),
      color: "#8b8f93",
      at: [-0.2, -0.08, 0],
    },
    { geometry: rod(0.012, 0.3), color: STEEL, at: [0, 0.15, 0] },
    {
      geometry: rod(0.005, 0.86),
      color: "#5b5f63",
      at: [0.42, 0.18, 0],
      turn: [0, 0, 1.28],
    },
    {
      geometry: new SphereGeometry(0.022, 8, 6),
      color: "#ff3b30",
      at: [0, 0.31, 0],
      lamp: 2.4,
    },
  ]);

/** What hangs on it: a rope, 1 unit long, and the stone at its end */
export const craneLoad = () =>
  paint([
    { geometry: rod(0.005, 1), color: "#5b5f63", at: [0, -0.5, 0] },
    {
      geometry: box(0.13, 0.1, 0.1, 0.015),
      color: "#e6d2ad",
      at: [0, -1.1, 0],
    },
  ]);

/** The box a harbour crane is busy with, on its ropes */
export const hoistedBox = () =>
  paint([
    { geometry: box(0.5, 0.17, 0.2, 0.02), color: "#2456e6" },
    ...[-0.18, 0.18].map((x): Part => ({
      geometry: rod(0.006, 0.8),
      color: "#4a5866",
      at: [x, 0.56, 0],
    })),
  ]);

/** A pier of rocks around the Port Olímpic */
export const breakwater = () =>
  paint([
    { geometry: box(0.3, 0.24, 2.7, 0.08), color: "#c9bda6", at: [1.4, 0, 0] },
    {
      geometry: box(2.1, 0.24, 0.3, 0.08),
      color: "#c9bda6",
      at: [0.5, 0, 1.3],
    },
    {
      geometry: turned([
        [0.07, 0],
        [0.05, 0.4],
        [0.07, 0.42],
        [0.05, 0.55],
        [0.001, 0.6],
      ]),
      color: "#c65d3b",
      at: [-0.45, 0.22, 1.3],
      lamp: 1.8,
    },
  ]);
