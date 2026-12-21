import {
  BoxGeometry,
  CapsuleGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type CatmullRomCurve3,
} from "three";
import {
  gabled,
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod, turned } from "../../../engine/landmarks";

const STONE = "#e9e1d1";
const CRYPT = "#c3a27c";
const BRONZE = "#b98a3c";
const RED = "#d8402f";
const CREAM = "#f6efdf";
const STEEL = "#8d979f";
const FUN = ["#e8483b", "#f2b134", "#2fa58d", "#3c7dc4", "#8a5bb5", "#ef7f3a"];
const GLOW = "#ffd98a";

/** Sagrat Cor: a dark crypt, a pale church on it, and a figure with open arms */
export function sagratCor() {
  const parts: Part[] = [
    { geometry: box(1.62, 0.44, 1.12, 0.05), color: CRYPT, lamp: 0.15 },
    // Its terrace, with a parapet
    {
      geometry: box(1.7, 0.05, 1.2, 0.02),
      color: STONE,
      at: [0, 0.43, 0],
    },
    // The mosaic over the door of the crypt
    {
      geometry: box(0.5, 0.62, 0.12, 0.03),
      color: STONE,
      at: [0, 0, 0.56],
    },
    {
      geometry: new CircleGeometry(0.17, 20, 0, Math.PI),
      color: "#d9a441",
      at: [0, 0.32, 0.625],
      lamp: 1,
    },
    {
      geometry: new BoxGeometry(0.2, 0.3, 0.02),
      color: "#5d4632",
      at: [0, 0.15, 0.622],
      lamp: 0.6,
    },
    // The church
    { geometry: box(0.72, 0.62, 0.86, 0.03), color: STONE, at: [0, 0.47, 0] },
    { geometry: box(1.06, 0.4, 0.56, 0.03), color: STONE, at: [0, 0.47, 0] },
    {
      geometry: gabled(0.32, 0.02).rotateY(Math.PI / 2),
      color: STONE,
      at: [0, 0.98, 0],
      size: [0.5, 0.42, 0.9],
    },
    {
      geometry: new TorusGeometry(0.105, 0.022, 8, 22),
      color: CREAM,
      at: [0, 0.98, 0.455],
    },
    {
      geometry: new CircleGeometry(0.1, 20),
      color: "#7fb0cf",
      at: [0, 0.98, 0.452],
      lamp: 1.8,
    },
    // The tower in the middle
    {
      geometry: turned(
        [
          [0.24, 0],
          [0.24, 0.34],
          [0.2, 0.36],
          [0.185, 0.66],
          [0.21, 0.68],
          [0.06, 1.02],
          [0.045, 1.12],
          [0.001, 1.12],
        ],
        8
      ),
      color: STONE,
      at: [0, 1.12, 0],
      lamp: 0.25,
    },
    // The figure on top, with open arms
    {
      geometry: turned([
        [0.055, 0],
        [0.04, 0.16],
        [0.045, 0.23],
        [0.001, 0.26],
      ]),
      color: BRONZE,
      at: [0, 2.24, 0],
      lamp: 1.1,
    },
    {
      geometry: new CapsuleGeometry(0.022, 0.3, 4, 8).rotateZ(Math.PI / 2),
      color: BRONZE,
      at: [0, 2.44, 0.01],
      lamp: 1.1,
    },
    {
      geometry: new SphereGeometry(0.036, 10, 8),
      color: BRONZE,
      at: [0, 2.53, 0],
      lamp: 1.1,
    },
  ];
  for (const side of [-1, 1]) {
    for (const front of [-1, 1]) {
      const at = (up: number): Triple => [side * 0.4, up, front * 0.38];
      parts.push(
        {
          geometry: turned(
            [
              [0.1, 0],
              [0.09, 0.8],
              [0.11, 0.83],
              [0.001, 1.24],
            ],
            8
          ),
          color: STONE,
          at: at(0.47),
          lamp: 0.2,
        },
        {
          geometry: new SphereGeometry(0.024, 8, 6),
          color: BRONZE,
          at: at(1.72),
          lamp: 1,
        }
      );
    }
    // Stairs up to the terrace, left and right of the door
    for (let i = 0; i < 6; i += 1)
      parts.push({
        geometry: new BoxGeometry(0.09, 0.075 * (i + 1), 0.24),
        color: i % 2 ? CREAM : STONE,
        at: [side * (0.82 - i * 0.09), 0.0375 * (i + 1), 0.68],
      });
    // Arches of the crypt, and tall windows above
    parts.push({
      geometry: new BoxGeometry(0.12, 0.22, 0.02),
      color: "#7a5f45",
      at: [side * 0.56, 0.23, 0.562],
      lamp: 1,
    });
    for (const x of [0.18, 0.46])
      parts.push({
        geometry: new BoxGeometry(0.05, 0.22, 0.02),
        color: "#6d8ea6",
        at: [side * x, 0.7, x > 0.3 ? 0.285 : 0.435],
        lamp: 1.7,
      });
  }
  // The windows of the tower
  for (let i = 0; i < 8; i += 1) {
    const angle = ((i + 0.5) / 8) * Math.PI * 2;
    parts.push({
      geometry: new BoxGeometry(0.05, 0.19, 0.02),
      color: "#6d8ea6",
      at: [Math.sin(angle) * 0.19, 1.62, Math.cos(angle) * 0.19],
      turn: [0, angle, 0],
      lamp: 1.7,
    });
  }
  return paint(parts);
}

/** The wheel itself, around its own axle. It faces the sea. */
export const WHEEL = 0.78;
export function wheelRim() {
  const parts: Part[] = [
    {
      geometry: new CylinderGeometry(0.075, 0.075, 0.24, 14).rotateX(
        Math.PI / 2
      ),
      color: CREAM,
      lamp: 1,
    },
  ];
  for (const z of [-0.07, 0.07])
    parts.push({
      geometry: new TorusGeometry(WHEEL, 0.02, 8, 48),
      color: CREAM,
      at: [0, 0, z],
      lamp: 1.4,
    });
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    const [x, y] = [Math.sin(angle), Math.cos(angle)];
    parts.push(
      {
        geometry: rod(0.009, WHEEL),
        color: FUN[i % 6],
        at: [(x * WHEEL) / 2, (y * WHEEL) / 2, 0],
        turn: [0, 0, -angle],
        lamp: 1,
      },
      {
        geometry: new SphereGeometry(0.03, 8, 6),
        color: GLOW,
        at: [x * WHEEL, y * WHEEL, 0.09],
        lamp: 2.4,
      }
    );
  }
  return paint(parts);
}
/** One of its cabins, which hangs from the rim. White takes any colour. */
export const wheelCabin = () =>
  paint([
    {
      geometry: turned([
        [0.03, 0],
        [0.075, 0.03],
        [0.075, 0.07],
        [0.06, 0.07],
        [0.001, 0.07],
      ]),
      color: "#ffffff",
      at: [0, -0.17, 0],
      lamp: 0.5,
    },
    { geometry: rod(0.008, 0.08), color: "#ffffff", at: [0, -0.06, 0] },
    {
      geometry: new ConeGeometry(0.085, 0.05, 12),
      color: "#ffffff",
      at: [0, -0.01, 0],
      lamp: 0.5,
    },
  ]);
export const cabinColours = FUN;
/** What it stands on, with the axle at the height of the origin */
export const wheelStand = () =>
  paint(
    [-1, 1].flatMap((side): Part[] => [
      ...[-1, 1].map((face): Part => ({
        geometry: new CylinderGeometry(0.022, 0.035, 1.05, 8),
        color: "#e8e4da",
        at: [side * 0.2, -0.49, face * 0.15],
        turn: [0, 0, side * 0.4],
      })),
      {
        geometry: box(0.16, 0.05, 0.42, 0.02),
        color: STEEL,
        at: [side * 0.4, -1.0, 0],
      },
    ])
  );

/** The red plane of 1928, on its arm. It turns around the origin. */
export function redPlane() {
  const out = 0.92;
  return paint([
    {
      geometry: rod(0.022, out),
      color: CREAM,
      at: [out / 2, 0.02, 0],
      turn: [0, 0, Math.PI / 2],
    },
    {
      geometry: rod(0.013, 1),
      color: STEEL,
      at: [out / 2, 0.17, 0],
      turn: [0, 0, 1.25],
    },
    {
      geometry: new CapsuleGeometry(0.075, 0.4, 6, 14).rotateX(Math.PI / 2),
      color: RED,
      at: [out, -0.06, 0],
      size: [0.9, 1.15, 1],
      lamp: 0.35,
    },
    {
      geometry: new ConeGeometry(0.075, 0.26, 12).rotateX(Math.PI / 2),
      color: RED,
      at: [out, -0.05, 0.32],
      size: [0.8, 1, 1],
      lamp: 0.3,
    },
    // A high wing, the tail, and the propeller
    {
      geometry: box(0.82, 0.025, 0.17, 0.01),
      color: RED,
      at: [out, 0.03, -0.07],
      lamp: 0.3,
    },
    {
      geometry: box(0.3, 0.018, 0.09, 0.006),
      color: RED,
      at: [out, -0.03, 0.4],
    },
    {
      geometry: box(0.018, 0.13, 0.1, 0.006),
      color: CREAM,
      at: [out, -0.03, 0.4],
    },
    {
      geometry: box(0.28, 0.03, 0.012, 0.004),
      color: "#4a3a2c",
      at: [out, -0.08, -0.31],
    },
    {
      geometry: new CylinderGeometry(0.066, 0.076, 0.05, 14).rotateX(
        Math.PI / 2
      ),
      color: STEEL,
      at: [out, -0.06, -0.27],
    },
    ...[-0.13, -0.03, 0.07].flatMap((z) =>
      [-1, 1].map((side): Part => ({
        geometry: new BoxGeometry(0.012, 0.05, 0.05),
        color: GLOW,
        at: [out + side * 0.066, -0.035, z],
        lamp: 2.2,
      }))
    ),
  ]);
}
export const planeMast = () =>
  paint([
    {
      geometry: turned([
        [0.2, 0],
        [0.17, 0.12],
        [0.05, 0.2],
        [0.035, 0.98],
        [0.001, 1.02],
      ]),
      color: CREAM,
    },
    {
      geometry: new SphereGeometry(0.045, 10, 8),
      color: RED,
      at: [0, 1.04, 0],
      lamp: 1.6,
    },
  ]);

/** The merry-go-round: what turns, and what stands */
export function carousel() {
  const parts: Part[] = [
    {
      geometry: new CylinderGeometry(0.44, 0.44, 0.04, 28),
      color: "#c99a5b",
      at: [0, 0.09, 0],
    },
    {
      geometry: new CylinderGeometry(0.11, 0.11, 0.42, 12),
      color: "#f3d27a",
      at: [0, 0.31, 0],
      lamp: 1.4,
    },
    {
      geometry: new SphereGeometry(0.035, 10, 8),
      color: "#d9a441",
      at: [0, 0.84, 0],
      lamp: 1.4,
    },
  ];
  const SLICES = 12;
  for (let i = 0; i < SLICES; i += 1) {
    const angle = (i / SLICES) * Math.PI * 2;
    parts.push(
      {
        geometry: new ConeGeometry(
          0.52,
          0.28,
          3,
          1,
          true,
          angle,
          (Math.PI * 2) / SLICES
        ),
        color: i % 2 ? CREAM : RED,
        at: [0, 0.66, 0],
        lamp: 0.4,
      },
      {
        geometry: new SphereGeometry(0.02, 8, 6),
        color: GLOW,
        at: [Math.sin(angle) * 0.51, 0.52, Math.cos(angle) * 0.51],
        lamp: 2.6,
      }
    );
    if (i % 2) continue;
    const at = (up: number): Triple => [
      Math.sin(angle) * 0.34,
      up,
      Math.cos(angle) * 0.34,
    ];
    parts.push(
      { geometry: rod(0.008, 0.44), color: "#d9a441", at: at(0.32) },
      {
        geometry: new CapsuleGeometry(0.036, 0.1, 4, 8).rotateZ(Math.PI / 2),
        color: i % 4 ? "#ffffff" : "#6b4a35",
        at: at(0.27 + (i % 4) * 0.02),
        turn: [0, angle, 0],
      },
      {
        geometry: new CapsuleGeometry(0.022, 0.05, 4, 8),
        color: FUN[(i / 2) % 6],
        at: [
          Math.sin(angle) * 0.34 + Math.cos(angle) * 0.07,
          0.33 + (i % 4) * 0.02,
          Math.cos(angle) * 0.34 - Math.sin(angle) * 0.07,
        ],
      }
    );
  }
  return paint(parts);
}

/** La Talaia of 1921: a mast, and a long arm with a basket at each end */
export function talaiaMast() {
  const parts: Part[] = [
    { geometry: box(0.42, 0.12, 0.42, 0.03), color: STONE },
  ];
  for (const x of [-1, 1])
    for (const z of [-1, 1])
      parts.push({
        geometry: new CylinderGeometry(0.014, 0.02, 1.3, 6),
        color: RED,
        at: [x * 0.09, 0.75, z * 0.09],
        turn: [z * -0.05, 0, x * 0.05],
      });
  for (let i = 0; i < 6; i += 1)
    for (const face of [-1, 1])
      parts.push({
        geometry: rod(0.009, 0.3),
        color: CREAM,
        at: [0, 0.26 + i * 0.2, face * 0.09],
        turn: [0, 0, i % 2 ? 0.8 : -0.8],
      });
  return paint(parts);
}
export const TALAIA = 0.95;
export function talaiaArm() {
  const parts: Part[] = [
    { geometry: new SphereGeometry(0.06, 10, 8), color: CREAM, lamp: 1 },
  ];
  for (const y of [-0.05, 0.05])
    parts.push({
      geometry: rod(0.013, TALAIA * 2),
      color: RED,
      at: [0, y, 0],
      turn: [0, 0, Math.PI / 2],
      lamp: 0.4,
    });
  for (let i = 0; i < 14; i += 1)
    parts.push({
      geometry: rod(0.007, 0.15),
      color: CREAM,
      at: [-0.88 + i * 0.135, 0, 0],
      turn: [0, 0, i % 2 ? 0.8 : -0.8],
    });
  return paint(parts);
}
export const talaiaBasket = () =>
  paint([
    { geometry: rod(0.01, 0.12), color: STEEL, at: [0, -0.06, 0] },
    {
      geometry: box(0.17, 0.1, 0.17, 0.02),
      color: "#f2b134",
      at: [0, -0.24, 0],
      lamp: 0.7,
    },
    {
      geometry: new ConeGeometry(0.13, 0.06, 4).rotateY(Math.PI / 4),
      color: RED,
      at: [0, -0.1, 0],
      lamp: 0.5,
    },
  ]);

export interface Terrace {
  /** Its middle, and its size */
  at: [x: number, z: number];
  size: [x: number, z: number];
  top: number;
  /** How far down its wall goes */
  deep: number;
}
/** Walls with arches, a paved top, and a row of lamps along the edge */
export function terrace({ at: [x, z], size: [w, d], top, deep }: Terrace) {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(w, d, 0.24), deep - 0.06, { bevel: 0.02 }),
      color: "#cbb592",
      at: [x, top - deep, z],
    },
    {
      geometry: slab(rectangle(w + 0.08, d + 0.08, 0.26), 0.07, {
        bevel: 0.02,
      }),
      color: "#ecdfc6",
      at: [x, top - 0.07, z],
    },
  ];
  const count = Math.floor((w - 0.5) / 0.42);
  for (let i = 0; i <= count; i += 1) {
    const across = x + (i / count - 0.5) * (w - 0.5);
    parts.push(
      {
        geometry: new CylinderGeometry(0.1, 0.1, 0.03, 16, 1, false, 0, Math.PI)
          .rotateZ(Math.PI / 2)
          .rotateY(-Math.PI / 2),
        color: "#9c8463",
        at: [across, top - 0.38, z + d / 2 - 0.005],
        lamp: 0.5,
      },
      {
        geometry: new BoxGeometry(0.2, 0.3, 0.03),
        color: "#9c8463",
        at: [across, top - 0.53, z + d / 2 - 0.005],
        lamp: 0.5,
      }
    );
    if (i === count) continue;
    const between = across + (w - 0.5) / count / 2;
    parts.push(
      {
        geometry: rod(0.009, 0.2),
        color: "#5b6670",
        at: [between, top + 0.1, z + d / 2 - 0.05],
      },
      {
        geometry: new SphereGeometry(0.026, 8, 6),
        color: GLOW,
        at: [between, top + 0.21, z + d / 2 - 0.05],
        lamp: 2.6,
      }
    );
  }
  return parts;
}

/** Stands, parasols, trees and people, so that somebody is there */
export function visitors(spots: [x: number, y: number, z: number][]) {
  return spots.flatMap((at, i): Part[] => [
    {
      geometry: new CylinderGeometry(0.022, 0.034, 0.1, 6),
      color: FUN[(i * 5) % 6],
      at: [at[0], at[1] + 0.05, at[2]],
    },
    {
      geometry: new SphereGeometry(0.026, 6, 5),
      color: i % 3 ? "#d9a987" : "#8f6146",
      at: [at[0], at[1] + 0.125, at[2]],
    },
  ]);
}
export const stand = ([x, y, z]: Triple, color: string): Part[] => [
  { geometry: box(0.3, 0.17, 0.2, 0.02), color: CREAM, at: [x, y, z] },
  {
    geometry: new BoxGeometry(0.22, 0.07, 0.01),
    color: GLOW,
    at: [x, y + 0.11, z + 0.102],
    lamp: 2.2,
  },
  ...[-1.5, -0.5, 0.5, 1.5].map((i): Part => ({
    geometry: new BoxGeometry(0.085, 0.015, 0.3),
    color: i % 2 === 0.5 || i === -1.5 ? color : "#ffffff",
    at: [x + i * 0.085, y + 0.21, z + 0.03],
    turn: [0.25, 0, 0],
    lamp: 0.4,
  })),
];
export const cypress = ([x, y, z]: Triple, high = 0.5): Part[] => [
  { geometry: rod(0.018, 0.1), color: "#7a5a40", at: [x, y + 0.05, z] },
  {
    geometry: new SphereGeometry(0.5, 10, 8),
    color: "#48693a",
    at: [x, y + 0.06 + high / 2, z],
    size: [high * 0.3, high, high * 0.3],
  },
];

export const bush = ([x, y, z]: Triple, size: number): Part => ({
  geometry: new SphereGeometry(size, 9, 7),
  color: size > 0.16 ? "#5d7f46" : "#6f9353",
  at: [x, y + size * 0.4, z],
});

/** Observatori Fabra: a long house, and the round dome with its slit */
export function observatory() {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(1.7, 0.86, 0.14), 1, { bevel: 0.03 }),
      color: "#cbb592",
      at: [0, -0.88, 0],
    },
    {
      geometry: box(0.95, 0.34, 0.4, 0.02),
      color: "#efe4cc",
      at: [-0.28, 0.12, 0],
    },
    {
      geometry: box(1.02, 0.05, 0.46, 0.015),
      color: "#c9825a",
      at: [-0.28, 0.46, 0],
    },
    {
      geometry: new CylinderGeometry(0.29, 0.31, 0.46, 20),
      color: "#efe4cc",
      at: [0.42, 0.35, 0],
    },
    {
      geometry: new CylinderGeometry(0.32, 0.32, 0.04, 20),
      color: "#d8c8a6",
      at: [0.42, 0.59, 0],
    },
    {
      geometry: new SphereGeometry(
        0.285,
        22,
        12,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2
      ),
      color: "#dfe6ea",
      at: [0.42, 0.6, 0],
    },
    // The slit is open after dark
    {
      geometry: new TorusGeometry(0.284, 0.02, 6, 16, Math.PI / 2).rotateY(
        -Math.PI / 2 - 0.35
      ),
      color: "#4e5a66",
      at: [0.42, 0.6, 0],
      lamp: 1.6,
    },
  ];
  for (let i = 0; i < 5; i += 1)
    parts.push({
      geometry: new BoxGeometry(0.075, 0.17, 0.02),
      color: "#7892a5",
      at: [-0.66 + i * 0.19, 0.3, 0.202],
      lamp: 1.7,
    });
  parts.push(
    ...cypress([-0.74, 0.12, 0.3], 0.34),
    ...cypress([0.1, 0.12, 0.33], 0.3)
  );
  return paint(parts);
}

/** Two rails on their sleepers along a way, and posts down to the ground */
export function rails(
  way: CatmullRomCurve3,
  {
    gauge,
    color,
    bed,
    ground,
    closed = false,
    every = 0.13,
    posts = 5,
  }: {
    gauge: number;
    color: string;
    /** The colour of a solid bed under the rails */
    bed?: string;
    ground: (x: number, z: number) => number;
    closed?: boolean;
    every?: number;
    /** One post for so many sleepers */
    posts?: number;
  }
) {
  const parts: Part[] = [];
  const length = way.getLength();
  const steps = Math.round(length / every);
  const aside = (share: number, off: number, up = 0) => {
    const at = way.getPointAt(share);
    const ahead = way.getTangentAt(share).setY(0).normalize();
    return new Vector3(at.x - ahead.z * off, at.y + up, at.z + ahead.x * off);
  };
  for (const side of [-1, 1]) {
    const line = way.clone();
    line.points = Array.from({ length: closed ? steps : steps + 1 }, (_, i) =>
      aside(i / steps, (side * gauge) / 2)
    );
    line.updateArcLengths();
    parts.push({
      geometry: new TubeGeometry(line, steps * 2, 0.013, 5, closed),
      color,
      lamp: 0.25,
    });
  }
  for (let i = 0; i < steps + (closed ? 0 : 1); i += 1) {
    const share = i / steps;
    const at = way.getPointAt(share);
    const ahead = way.getTangentAt(share);
    const course = Math.atan2(ahead.x, ahead.z);
    parts.push({
      geometry: new BoxGeometry(
        gauge * (bed ? 1.7 : 1.15),
        bed ? 0.05 : 0.014,
        bed ? every * 1.25 : 0.03
      )
        .rotateX(-Math.asin(ahead.y))
        .rotateY(course),
      color: bed ?? color,
      at: [at.x, at.y - (bed ? 0.045 : 0.012), at.z],
    });
    const low = ground(at.x, at.z);
    const high = at.y - low;
    if (i % posts || high < 0.12) continue;
    parts.push({
      geometry: bed
        ? new BoxGeometry(gauge * 1.1, high + 0.2, 0.07).rotateY(course)
        : new CylinderGeometry(0.014, 0.018, high + 0.2, 6),
      color: bed ? "#d8cbb2" : "#eef0ee",
      at: [at.x, low + high / 2 - 0.13, at.z],
    });
  }
  return parts;
}

/** The front one of a coaster train has a nose. All of them look along +z. */
export const coasterCar = () =>
  paint([
    {
      geometry: box(0.12, 0.075, 0.19, 0.03),
      color: "#f2b134",
      at: [0, 0.02, 0],
      lamp: 0.6,
    },
    ...[-0.045, 0.045].map((z): Part => ({
      geometry: new SphereGeometry(0.03, 7, 6),
      color: "#d9a987",
      at: [0, 0.125, z],
    })),
  ]);

/** A cabin of the Cuca de Llum: mostly glass, and it shines like its name */
export const cucaCabin = () =>
  paint([
    {
      geometry: box(0.25, 0.05, 0.27, 0.02),
      color: "#39424c",
      at: [0, 0.02, 0],
    },
    {
      geometry: box(0.27, 0.08, 0.29, 0.03),
      color: "#f4f6f2",
      at: [0, 0.06, 0],
      lamp: 0.4,
    },
    {
      geometry: box(0.25, 0.16, 0.27, 0.02),
      color: "#9fd3dd",
      at: [0, 0.14, 0],
      lamp: 2.4,
    },
    {
      geometry: box(0.28, 0.045, 0.3, 0.02),
      color: "#d7e64a",
      at: [0, 0.3, 0],
      lamp: 1.8,
    },
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z): Part => ({
        geometry: new BoxGeometry(0.018, 0.18, 0.018),
        color: "#f4f6f2",
        at: [x * 0.127, 0.22, z * 0.137],
      }))
    ),
  ]);

/** A station: a deck, glass, and a wide pale roof on slim posts */
export const cucaStation = () =>
  paint([
    { geometry: box(0.95, 0.07, 0.7, 0.03), color: "#ddd0b6", at: [0, 0, 0] },
    {
      geometry: box(0.24, 0.3, 0.56, 0.02),
      color: "#a9ccd4",
      at: [-0.33, 0.07, 0],
      lamp: 1.5,
    },
    {
      geometry: box(1.02, 0.05, 0.76, 0.02),
      color: "#f7f5ee",
      at: [0, 0.5, 0],
      lamp: 0.3,
    },
    {
      geometry: box(1.03, 0.022, 0.77, 0.008),
      color: "#d7e64a",
      at: [0, 0.49, 0],
      lamp: 2,
    },
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z): Part => ({
        geometry: rod(0.016, 0.46),
        color: "#eceae2",
        at: [x * 0.44, 0.28, z * 0.31],
      }))
    ),
  ]);

/** What the upper station stands on, from the hill up to this height */
export const cucaWall = (high: number) =>
  paint([
    {
      geometry: box(0.86, 1.6, 0.6, 0.03),
      color: "#cbb592",
      at: [0, high - 1.6, -0.04],
    },
    {
      geometry: new BoxGeometry(0.4, 0.62, 0.03),
      color: "#7d694e",
      at: [0, high - 0.42, 0.262],
      lamp: 0.6,
    },
  ]);
