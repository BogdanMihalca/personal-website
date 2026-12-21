import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  DodecahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import {
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod, turned } from "../../../engine/landmarks";
import { hull } from "../../../engine/shapes";

const GLASS = "#8fb3c2";
const TIMBER = "#b98e5e";

/** Moll d'Espanya and the pier of the World Trade Center: paved, with kerbs */
export const pier = (width: number, depth: number) =>
  paint([
    {
      geometry: slab(rectangle(width, depth, 0.14), 0.48, { bevel: 0.05 }),
      color: "#d8cdb9",
      at: [0, -0.4, 0],
    },
    {
      geometry: slab(rectangle(width - 0.22, depth - 0.22, 0.1), 0.02, {
        bevel: 0.006,
      }),
      color: "#e6dcc8",
      at: [0, 0.08, 0],
    },
  ]);

/**
 * Rambla de Mar between two shares of its line: timber boards, and on both
 * sides the wavy iron rail. Its first point is the origin, so a part can swing.
 */
export function ramblaDeMar(line: CatmullRomCurve3, from: number, to: number) {
  const parts: Part[] = [];
  const origin = line.getPointAt(from);
  const count = Math.round((to - from) * line.getLength() * 13);
  for (let i = 0; i <= count; i += 1) {
    const share = from + ((to - from) * i) / count;
    const at = line.getPointAt(share).sub(origin);
    const ahead = line.getTangentAt(share);
    const turn = Math.atan2(ahead.x, ahead.z);
    const across = new Vector3(ahead.z, 0, -ahead.x);
    parts.push({
      geometry: new BoxGeometry(0.42, 0.035, 0.058),
      color: i % 3 ? TIMBER : "#a97f52",
      at: [at.x, 0.03, at.z],
      turn: [0, turn, 0],
    });
    for (const side of [-1, 1]) {
      const wave = 0.11 + 0.06 * Math.sin(share * 15 + side * 1.4);
      const x = at.x + across.x * side * 0.215;
      const z = at.z + across.z * side * 0.215;
      parts.push({
        geometry: new BoxGeometry(0.02, 0.024, 0.1),
        color: "#e8ecec",
        at: [x, 0.05 + wave, z],
        turn: [0, turn, 0],
        lamp: 0.35,
      });
      if (i % 3 === 0)
        parts.push({
          geometry: rod(0.007, wave),
          color: "#c4ccce",
          at: [x, 0.05 + wave / 2, z],
        });
      if (i % 9 === 4)
        parts.push(
          { geometry: rod(0.009, 0.34), color: "#46545f", at: [x, 0.2, z] },
          {
            geometry: new SphereGeometry(0.028, 8, 6),
            color: "#ffe6b3",
            at: [x, 0.38, z],
            lamp: 2.4,
          }
        );
    }
    if (i % 7 === 3)
      parts.push({
        geometry: rod(0.03, 0.42),
        color: "#6f7a80",
        at: [at.x, -0.18, at.z],
      });
  }
  return paint(parts);
}

/** Maremagnum: low, cut at odd angles, all mirrors, with a terrace on top */
export function maremagnum() {
  const parts: Part[] = [
    {
      geometry: box(1.1, 0.42, 0.62, 0.03),
      color: "#a9c3cd",
      at: [0, 0, 0],
      turn: [0, 0.1, 0],
      lamp: 0.3,
    },
    {
      geometry: box(0.72, 0.6, 0.5, 0.02),
      color: "#7fa3b1",
      at: [-0.16, 0, 0.02],
      turn: [0.1, -0.22, 0],
      lamp: 0.35,
    },
    {
      geometry: box(0.5, 0.035, 0.52, 0.01),
      color: TIMBER,
      at: [0.3, 0.42, 0],
      turn: [0, 0.1, 0],
    },
    // The mirror over the entrance
    {
      geometry: box(0.5, 0.03, 0.4, 0.008),
      color: "#dcecf1",
      at: [0.02, 0.66, 0.28],
      turn: [-0.42, 0.1, 0],
      lamp: 0.25,
    },
  ];
  for (let i = 0; i < 6; i += 1)
    parts.push({
      geometry: new BoxGeometry(0.12, 0.2, 0.02),
      color: "#4c6b79",
      at: [-0.42 + i * 0.17, 0.17, 0.335 - (i - 2.5) * 0.017],
      turn: [0, 0.1, 0],
      lamp: 1.7,
    });
  for (let i = 0; i < 5; i += 1)
    parts.push(
      {
        geometry: new SphereGeometry(0.022, 8, 6),
        color: "#ffcf8a",
        at: [0.1 + i * 0.1, 0.5, i % 2 ? 0.2 : -0.2],
        lamp: 2.4,
      },
      {
        geometry: new CylinderGeometry(0.001, 0.05, 0.03, 8),
        color: "#f6f3ec",
        at: [0.12 + i * 0.09, 0.55, i % 2 ? -0.05 : 0.08],
      }
    );
  return paint(parts);
}

/** L'Aquàrium: rounded, blue and white */
export const aquarium = () =>
  paint([
    {
      geometry: new CylinderGeometry(0.4, 0.42, 0.34, 28),
      color: "#f2f5f4",
      at: [0, 0.17, 0],
      lamp: 0.3,
    },
    ...[0.12, 0.24].map((y): Part => ({
      geometry: new CylinderGeometry(0.425, 0.425, 0.05, 28),
      color: "#3f8fb8",
      at: [0, y, 0],
      lamp: 1.1,
    })),
    {
      geometry: new SphereGeometry(0.38, 24, 10, 0, 6.3, 0, 1.57).scale(
        1,
        0.42,
        1
      ),
      color: "#6fb6d2",
      at: [0, 0.34, 0],
      lamp: 0.8,
    },
    {
      geometry: box(0.5, 0.26, 0.36, 0.05),
      color: "#e8efef",
      at: [0.34, 0, 0.12],
      lamp: 0.2,
    },
  ]);

/** The World Trade Center, round like a ship's bridge at the end of its pier */
export function tradeCenter() {
  const parts: Part[] = [];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    parts.push({
      geometry: box(0.34, 0.5, 0.42, 0.06),
      color: "#eee7da",
      at: [Math.cos(angle) * 0.3, 0, Math.sin(angle) * 0.3],
      turn: [0, -angle, 0],
      lamp: 0.3,
    });
  }
  for (const y of [0.14, 0.27, 0.4])
    parts.push({
      geometry: new TorusGeometry(0.44, 0.022, 5, 28).rotateX(Math.PI / 2),
      color: "#6b8b9a",
      at: [0, y, 0],
      lamp: 1.4,
    });
  return paint(parts);
}

/** One mast, one hull: what lies in Port Vell by the dozen */
export const yacht = () =>
  paint([
    { geometry: hull(0.13, 0.44, 0.09), color: "#ffffff" },
    {
      geometry: box(0.07, 0.04, 0.17, 0.015),
      color: "#e2ddd0",
      at: [0, 0.08, 0],
    },
    { geometry: rod(0.007, 0.62), color: "#c9ced0", at: [0, 0.38, 0.04] },
    {
      geometry: new CylinderGeometry(0.013, 0.013, 0.24, 6).rotateX(
        Math.PI / 2
      ),
      color: "#4a7f97",
      at: [0, 0.15, -0.08],
    },
  ]);
export const catamaran = () =>
  paint([
    ...[-0.075, 0.075].map((x): Part => ({
      geometry: hull(0.06, 0.42, 0.08),
      color: "#f8f8f5",
      at: [x, 0, 0],
    })),
    {
      geometry: box(0.18, 0.05, 0.2, 0.02),
      color: "#e8ecec",
      at: [0, 0.07, 0],
    },
    { geometry: rod(0.007, 0.56), color: "#c9ced0", at: [0, 0.36, 0.04] },
  ]);
export const motorYacht = () =>
  paint([
    { geometry: hull(0.17, 0.56, 0.12), color: "#ffffff" },
    {
      geometry: box(0.12, 0.06, 0.28, 0.02),
      color: "#f3f4f2",
      at: [0, 0.1, -0.02],
    },
    {
      geometry: box(0.121, 0.026, 0.2, 0.008),
      color: "#2f4654",
      at: [0, 0.12, 0.01],
      lamp: 1,
    },
    {
      geometry: box(0.09, 0.04, 0.14, 0.015),
      color: "#ffffff",
      at: [0, 0.16, -0.04],
    },
  ]);

/** Les Golondrinas: they have shown people the harbour since 1888 */
export const golondrina = () =>
  paint([
    { geometry: hull(0.24, 0.74, 0.14), color: "#f4c531" },
    {
      geometry: box(0.19, 0.1, 0.46, 0.02),
      color: "#fbfaf5",
      at: [0, 0.11, -0.02],
      lamp: 0.4,
    },
    {
      geometry: box(0.2, 0.045, 0.4, 0.01),
      color: "#3a5566",
      at: [0, 0.14, -0.02],
      lamp: 1.6,
    },
    {
      geometry: box(0.2, 0.02, 0.5, 0.008),
      color: "#f4c531",
      at: [0, 0.23, -0.02],
    },
    { geometry: rod(0.01, 0.2), color: "#fbfaf5", at: [0, 0.32, 0.1] },
  ]);

/** Floating piers, one row behind the other. They reach from x = 0 to -`reach`. */
export const fingers = (rows: number[], reach: number) =>
  paint([
    {
      geometry: box(0.12, 0.05, rows.at(-1)! - rows[0] + 0.3, 0.015),
      color: "#cdb28a",
      at: [0, -0.06, (rows[0] + rows.at(-1)!) / 2],
    },
    ...rows.map((z): Part => ({
      geometry: box(reach, 0.05, 0.1, 0.015),
      color: "#c7ad86",
      at: [-reach / 2, -0.06, z],
    })),
  ]);

/** Mercat de la Barceloneta: an iron hall with a high and two low vaults */
export function marketHall() {
  const vault = (radius: number, length: number) =>
    new CylinderGeometry(radius, radius, length, 18, 1, false, 0, Math.PI)
      .rotateZ(Math.PI / 2)
      .rotateX(-Math.PI / 2)
      .rotateY(Math.PI / 2);
  const parts: Part[] = [
    { geometry: box(0.86, 0.2, 0.8, 0.02), color: "#e8dcc6", lamp: 0.3 },
    {
      geometry: vault(0.23, 0.86),
      color: "#7f9aa0",
      at: [0, 0.3, 0],
      lamp: 0.25,
    },
    { geometry: box(0.44, 0.32, 0.8, 0.02), color: "#efe6d4", lamp: 0.3 },
    ...[-0.32, 0.32].map((x): Part => ({
      geometry: vault(0.11, 0.84),
      color: "#8aa5aa",
      at: [x, 0.19, 0],
    })),
    {
      geometry: new CylinderGeometry(0.19, 0.19, 0.02, 20, 1, false, 0, Math.PI)
        .rotateX(Math.PI / 2)
        .rotateZ(Math.PI / 2),
      color: "#cfe6ea",
      at: [0, 0.31, 0.43],
      lamp: 1.8,
    },
  ];
  for (let i = 0; i < 5; i += 1)
    parts.push({
      geometry: new BoxGeometry(0.09, 0.14, 0.02),
      color: "#54707a",
      at: [-0.32 + i * 0.16, 0.1, 0.41],
      lamp: 1.6,
    });
  return paint(parts);
}

/** Torre Mare Nostrum: glass in slabs, and one of them hangs over the street */
export function gasTower() {
  const parts: Part[] = [
    { geometry: box(0.5, 3.1, 0.46, 0.05), color: GLASS, lamp: 0.25 },
    {
      geometry: box(0.34, 2.45, 0.56, 0.05),
      color: "#a9c8d3",
      at: [-0.24, 0, 0.05],
      turn: [0, 0.35, 0],
      lamp: 0.25,
    },
    // The arm, four floors that rest on nothing
    {
      geometry: box(1, 0.42, 0.42, 0.05),
      color: "#7d9fae",
      at: [0.52, 1.25, 0.05],
      turn: [0, -0.12, 0],
      lamp: 0.35,
    },
    {
      geometry: box(0.9, 0.3, 0.7, 0.05),
      color: "#b8ccd2",
      at: [0.15, 0, 0.1],
      lamp: 0.3,
    },
  ];
  for (let floor = 1; floor < 20; floor += 1)
    parts.push({
      geometry: box(0.515, 0.018, 0.475, 0.004),
      color: "#e4eef0",
      at: [0, floor * 0.153, 0],
      lamp: floor % 3 ? 0.5 : 1.4,
    });
  return paint(parts);
}

/** L'Estel ferit by Rebecca Horn, 1992: four rooms of steel, none of them straight */
export function woundedStar() {
  const parts: Part[] = [];
  const rooms: [Triple, Triple][] = [
    [
      [0, 0, 0],
      [0, 0.1, 0.03],
    ],
    [
      [0.05, 0.3, 0.02],
      [0.02, -0.28, -0.07],
    ],
    [
      [-0.05, 0.6, -0.01],
      [-0.03, 0.3, 0.08],
    ],
    [
      [0.06, 0.9, 0.03],
      [0.05, -0.12, -0.1],
    ],
  ];
  for (const [at, turn] of rooms) {
    parts.push({
      geometry: box(0.32, 0.29, 0.32, 0.012),
      color: "#7b5a44",
      at,
      turn,
      lamp: 0.35,
    });
    for (const side of [0, 1, 2, 3]) {
      const angle = turn[1] + (side * Math.PI) / 2;
      parts.push({
        geometry: new BoxGeometry(0.22, 0.17, 0.01),
        color: "#ffca85",
        at: [
          at[0] + Math.sin(angle) * 0.163,
          at[1] + 0.145,
          at[2] + Math.cos(angle) * 0.163,
        ],
        turn: [0, angle, 0],
        lamp: 1.5,
      });
    }
  }
  return paint(parts);
}

/** Hotel Arts in its white steel frame, and Torre Mapfre next to it: both 154 m */
export function olympicTowers() {
  const TALL = 5;
  const parts: Part[] = [
    { geometry: box(0.6, TALL, 0.6, 0.05), color: "#6f909e", lamp: 0.2 },
    {
      geometry: box(0.66, TALL, 0.6, 0.05),
      color: "#8fb0bf",
      at: [1.35, 0, -0.1],
      lamp: 0.2,
    },
    {
      geometry: box(1.2, 0.3, 0.8, 0.05),
      color: "#e4ddcf",
      at: [0.45, 0, 0.1],
      lamp: 0.3,
    },
  ];
  for (let floor = 1; floor < 22; floor += 1) {
    const y = floor * (TALL / 22);
    const lamp = floor % 4 ? 0.5 : 1.5;
    parts.push(
      {
        geometry: box(0.7, 0.028, 0.7, 0.006),
        color: "#f2efe7",
        at: [0, y, 0],
        lamp,
      },
      {
        geometry: box(0.675, 0.05, 0.615, 0.006),
        color: "#dbe6ea",
        at: [1.35, y, -0.1],
        lamp,
      }
    );
  }
  for (const x of [-0.35, 0, 0.35])
    for (const z of [-0.35, 0.35])
      parts.push({
        geometry: rod(0.018, TALL + 0.2),
        color: "#f7f5ee",
        at: [x, TALL / 2 + 0.1, z],
      });
  return paint(parts);
}

/** The paved quay of the Port Olímpic and its floating piers */
export const olympicQuay = () =>
  paint([
    {
      geometry: slab(rectangle(2.75, 1.5, 0.12), 0.2, { bevel: 0.03 }),
      color: "#dccfb8",
      at: [0, -0.14, -0.7],
    },
    ...[-0.72, 0.06, 0.8].map((x): Part => ({
      geometry: box(0.09, 0.05, 1.05, 0.015),
      color: "#c7ad86",
      at: [x, -0.06, 0.52],
    })),
    // The terraces behind the boats
    ...[-0.95, -0.3, 0.35, 1].map((x): Part => ({
      geometry: box(0.52, 0.2, 0.3, 0.02),
      color: "#f3ede0",
      at: [x, 0.05, -0.75],
      lamp: 0.9,
    })),
  ]);

/** A small light at the end of a breakwater */
export const beacon = (color: string) =>
  paint([
    {
      geometry: turned([
        [0.06, 0],
        [0.045, 0.34],
        [0.065, 0.36],
        [0.04, 0.48],
        [0.001, 0.52],
      ]),
      color,
      lamp: 1.4,
    },
    {
      geometry: new CylinderGeometry(0.054, 0.056, 0.09, 14),
      color: "#faf8f2",
      at: [0, 0.17, 0],
    },
  ]);

export const boulder = () =>
  paint([{ geometry: new DodecahedronGeometry(0.17, 0), color: "#ffffff" }]);

/** Concrete steps into the water, where the Fòrum has no sand */
export const seaSteps = () =>
  paint(
    [0, 1, 2, 3].map((step): Part => ({
      geometry: box(1.5, 0.12, 0.3, 0.015),
      color: step % 2 ? "#d3cdc0" : "#ded8cc",
      at: [0, -0.06 - step * 0.045, step * 0.27],
    }))
  );

/** A bar on the sand */
export const chiringuito = (color: string) =>
  paint([
    { geometry: box(0.42, 0.18, 0.24, 0.02), color: "#f7f1e3", lamp: 0.9 },
    { geometry: box(0.52, 0.03, 0.36, 0.01), color, at: [0, 0.2, 0.02] },
    ...[-0.12, 0.12].flatMap((x): Part[] => [
      { geometry: rod(0.007, 0.16), color: "#8a6a4a", at: [x, 0.08, 0.3] },
      {
        geometry: new CylinderGeometry(0.001, 0.09, 0.05, 10),
        color,
        at: [x, 0.18, 0.3],
      },
    ]),
  ]);

/** A net between two posts, and two who play */
export const volleyball = () =>
  paint([
    ...[-0.24, 0.24].map((x): Part => ({
      geometry: rod(0.008, 0.24),
      color: "#6a7780",
      at: [x, 0.12, 0],
    })),
    {
      geometry: new BoxGeometry(0.48, 0.08, 0.008),
      color: "#fbfaf4",
      at: [0, 0.19, 0],
    },
    ...[-0.17, 0.17].flatMap((z): Part[] => [
      {
        geometry: new CylinderGeometry(0.025, 0.035, 0.12, 6),
        color: z < 0 ? "#c65d3b" : "#1f7a8c",
        at: [z * 0.6, 0.07, z],
      },
      {
        geometry: new SphereGeometry(0.028, 6, 5),
        color: "#c99a78",
        at: [z * 0.6, 0.155, z],
      },
    ]),
    {
      geometry: new SphereGeometry(0.02, 8, 6),
      color: "#f7d64a",
      at: [0.05, 0.3, 0.02],
    },
  ]);

/** Dunes with grass, and the boards of the watersports base */
export const dunes = () =>
  paint([
    ...[
      [-0.45, 0, 0.3],
      [-0.05, -0.08, 0.36],
      [0.38, 0.02, 0.28],
    ].flatMap(([x, z, size]): Part[] => [
      {
        geometry: new SphereGeometry(size, 14, 7, 0, 6.3, 0, 1.57).scale(
          1,
          0.3,
          0.6
        ),
        color: "#ecd7a8",
        at: [x, -0.02, z],
      },
      ...[-0.1, 0, 0.1].map((off): Part => ({
        geometry: new CylinderGeometry(0.001, 0.03, 0.11, 5),
        color: "#8d9e57",
        at: [x + off, size * 0.3 + 0.02, z],
      })),
    ]),
    {
      geometry: box(0.34, 0.17, 0.22, 0.02),
      color: "#f4efe4",
      at: [0.8, 0, -0.05],
      lamp: 0.5,
    },
    ...["#e4572e", "#2f8fb8", "#f2c14e"].map((color, i): Part => ({
      geometry: box(0.055, 0.26, 0.02, 0.008),
      color,
      at: [0.7 + i * 0.09, 0, 0.09],
      turn: [-0.2, 0, 0],
    })),
  ]);

/** A split unit, under every other window */
export const coolingUnit = () =>
  paint([
    { geometry: new BoxGeometry(0.05, 0.035, 0.03), color: "#f4f4f0" },
    {
      geometry: new CylinderGeometry(0.011, 0.011, 0.004, 8).rotateX(
        Math.PI / 2
      ),
      color: "#8b9499",
      at: [0.008, 0, 0.016],
    },
  ]);
