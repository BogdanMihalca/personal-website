import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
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

const WINDOW = "#4a5b6b";
const CREAM = "#f4e8d2";
const SLATE = "#6d7c80";

/** Rows of windows on the side that faces +z of a box at `at` */
const windows = (
  [x, y, z]: Triple,
  columns: number,
  rows: number,
  [width, height]: [number, number],
  size: [number, number] = [0.1, 0.16]
): Part[] =>
  Array.from({ length: columns * rows }, (_, i) => ({
    geometry: new BoxGeometry(size[0], size[1], 0.02),
    color: WINDOW,
    at: [
      x + ((i % columns) / Math.max(1, columns - 1) - 0.5) * width,
      y + Math.floor(i / columns) * height,
      z,
    ],
    lamp: i % 3 ? 2.1 : 0.5,
  }));

/** A roof over a box: the slate or tiles of gabled(), without its walls */
const roof = (
  width: number,
  depth: number,
  rise: number,
  color: string,
  at: Triple,
  turn = 0
): Part => ({
  geometry: gabled(rise / 0.02, 0.04),
  color,
  at,
  size: [width, 0.02, depth],
  turn: [0, turn, 0],
});

/**
 * The Black Eagle Palace. Wings with curved gables, and between them the
 * passage under a roof of stained glass. The glass has a lamp above 5.
 */
export function blackEagle() {
  const PINK = "#e9b9a4";
  const parts: Part[] = [];
  const wing = (x: number, width: number, color: string, to = parts) => {
    to.push(
      { geometry: box(width, 1.05, 1.5, 0.06), color, at: [x, 0, 0] },
      {
        geometry: box(width + 0.06, 0.05, 1.56, 0.015),
        color: CREAM,
        at: [x, 0.98, 0],
        lamp: 0.5,
      },
      roof(width, 1.44, 0.42, "#8c4a36", [x, 1.03, 0]),
      ...windows(
        [x, 0.44, 0.75],
        Math.round(width / 0.2),
        3,
        [width - 0.26, 0.23],
        [0.09, 0.14]
      ),
      // Shops
      {
        geometry: new BoxGeometry(width - 0.14, 0.17, 0.02),
        color: "#5a3f2e",
        at: [x, 0.17, 0.75],
        lamp: 1.6,
      }
    );
    // Curved gables with a round window
    const gables = Math.max(1, Math.round(width / 0.7));
    for (let i = 0; i < gables; i += 1) {
      const gx = x + ((i + 0.5) / gables - 0.5) * width;
      to.push(
        {
          geometry: new CylinderGeometry(0.27, 0.27, 0.12, 20).rotateX(
            Math.PI / 2
          ),
          color,
          at: [gx, 1.06, 0.685],
          size: [1, 1.35, 1],
        },
        {
          geometry: new TorusGeometry(0.265, 0.025, 6, 20, Math.PI),
          color: CREAM,
          at: [gx, 1.08, 0.75],
          size: [1, 1.35, 1],
          lamp: 0.6,
        },
        {
          geometry: new CylinderGeometry(0.075, 0.075, 0.02, 14).rotateX(
            Math.PI / 2
          ),
          color: WINDOW,
          at: [gx, 1.18, 0.745],
          lamp: 2.2,
        }
      );
    }
  };
  wing(-1.12, 1.5, PINK);
  wing(1.02, 1.3, "#efd3a8");
  // The third wing stands along the square, and looks west over it
  const west: Part[] = [];
  wing(0, 1.9, PINK, west);
  parts.push({
    geometry: paint(west),
    at: [-1.12, 0, -1.7],
    turn: [0, -Math.PI / 2, 0],
  });
  // The passage: an arch, and over it the glass
  parts.push(
    { geometry: box(0.76, 0.95, 1.3, 0.04), color: CREAM, at: [0, 0, 0] },
    {
      geometry: new BoxGeometry(0.36, 0.5, 0.03),
      color: "#7a4f2c",
      at: [0, 0.25, 0.65],
      lamp: 6,
    },
    {
      geometry: new CylinderGeometry(0.18, 0.18, 0.03, 20).rotateX(Math.PI / 2),
      color: "#7a4f2c",
      at: [0, 0.5, 0.65],
      lamp: 6,
    },
    {
      geometry: new CylinderGeometry(0.37, 0.37, 1.5, 24, 1, false, 0, Math.PI)
        .rotateZ(Math.PI / 2)
        .rotateY(Math.PI / 2),
      color: "#7fb0a4",
      at: [0, 0.95, 0],
      lamp: 6,
    },
    {
      geometry: new SphereGeometry(
        0.46,
        24,
        12,
        0,
        Math.PI * 2,
        0,
        Math.PI / 2
      ),
      color: "#7fb0a4",
      at: [0, 1.06, 0.1],
      lamp: 6,
    },
    {
      geometry: new TorusGeometry(0.46, 0.035, 6, 26).rotateX(Math.PI / 2),
      color: CREAM,
      at: [0, 1.07, 0.1],
    },
    // The eagle that gave the house its name
    {
      geometry: new SphereGeometry(0.075, 10, 8).scale(0.8, 1.2, 0.8),
      color: "#1c2430",
      at: [0, 1.64, 0.1],
    },
    ...[-1, 1].map((side): Part => ({
      geometry: new ConeGeometry(0.075, 0.28, 4).scale(1, 1, 0.3),
      color: "#1c2430",
      at: [side * 0.13, 1.7, 0.1],
      turn: [0, 0, side * -1.05],
    }))
  );
  // Round corner towers
  for (const [x, z] of [
    [-1.84, 0.62],
    [1.64, 0.62],
    [-1.74, -2.52],
  ]) {
    parts.push(
      {
        geometry: new CylinderGeometry(0.21, 0.21, 1.3, 16),
        color: x < 0 ? PINK : "#efd3a8",
        at: [x, 0.65, z],
        lamp: 0.25,
      },
      {
        geometry: turned([
          [0.25, 0],
          [0.24, 0.1],
          [0.12, 0.3],
          [0.05, 0.36],
          [0.001, 0.56],
        ]),
        color: SLATE,
        at: [x, 1.3, z],
      }
    );
  }
  return paint(parts);
}

/** City Hall: a long front with a colonnade, and the clock tower behind it */
export function cityHall() {
  const WALL = "#f0e3c4";
  const parts: Part[] = [
    { geometry: box(2.7, 0.92, 0.85, 0.05), color: WALL, lamp: 0.25 },
    {
      geometry: box(0.95, 1.05, 0.98, 0.05),
      color: "#f7eed8",
      at: [0, 0, 0],
      lamp: 0.35,
    },
    {
      geometry: box(2.78, 0.05, 0.93, 0.015),
      color: "#fbf4e4",
      at: [0, 0.88, 0],
      lamp: 0.6,
    },
    roof(2.66, 0.82, 0.3, "#9b4f38", [0, 0.92, 0]),
    ...windows([-0.92, 0.27, 0.43], 5, 2, [0.72, 0.35]),
    ...windows([0.92, 0.27, 0.43], 5, 2, [0.72, 0.35]),
    ...windows([0, 0.72, 0.5], 4, 1, [0.62, 0.3]),
    // The pediment over the entrance
    {
      geometry: gabled(0.9, 0.02),
      color: "#f7eed8",
      at: [0, 1.02, 0.3],
      size: [0.44, 0.24, 0.98],
      turn: [0, Math.PI / 2, 0],
      lamp: 0.4,
    },
  ];
  for (let i = 0; i < 5; i += 1) {
    parts.push({
      geometry: rod(0.032, 0.52),
      color: "#fffaf0",
      at: [-0.36 + i * 0.18, 0.28, 0.55],
      lamp: 0.8,
    });
  }
  // West of the middle, on the river side
  const at = -0.55;
  const back = -0.42;
  parts.push(
    {
      geometry: box(0.5, 2.7, 0.5, 0.05),
      color: WALL,
      at: [at, 0, back],
      lamp: 0.4,
    },
    ...[1.25, 1.75].map((y): Part => ({
      geometry: new BoxGeometry(0.1, 0.24, 0.02),
      color: WINDOW,
      at: [at, y, back + 0.25],
      lamp: 1.8,
    })),
    {
      geometry: box(0.6, 0.07, 0.6, 0.02),
      color: "#fbf4e4",
      at: [at, 2.66, back],
      lamp: 0.8,
    },
    // The lookout around the lantern
    {
      geometry: turned(
        [
          [0.24, 0],
          [0.24, 0.34],
          [0.32, 0.36],
          [0.27, 0.5],
          [0.12, 0.72],
          [0.09, 0.86],
          [0.03, 0.94],
          [0.001, 1.3],
        ],
        8
      ),
      color: "#5f8478",
      at: [at, 2.73, back],
      lamp: 0.25,
    },
    ...[0, 1, 2, 3].map((i): Part => ({
      geometry: new CylinderGeometry(0.19, 0.19, 0.02, 24).rotateX(Math.PI / 2),
      color: "#fbf7ea",
      at: [
        at + Math.sin((i * Math.PI) / 2) * 0.255,
        2.33,
        back + Math.cos((i * Math.PI) / 2) * 0.255,
      ],
      turn: [0, (i * Math.PI) / 2, 0],
      lamp: 2.2,
    }))
  );
  return paint(parts);
}
/** The middle of the clock, seen from the foot of City Hall */
export const CLOCK: Triple = [-0.55, 2.33, -0.15];

/** One hand of the clock, pointing up */
export const clockHand = (length: number, width: number) =>
  paint([
    {
      geometry: new BoxGeometry(width, length, 0.012).translate(
        0,
        length / 2 - 0.02,
        0
      ),
      color: "#c08a1e",
      lamp: 1.4,
    },
  ]);

/**
 * The Moon Church, with its tower at the west end. From the ground up its front
 * has the door, the niche of the moon, the clock, the windows of the bells and a
 * green onion dome. The moon itself is moonBall, at MOON.
 */
export function moonChurch() {
  const WALL = "#f3dfae";
  const TRIM = "#fff8ea";
  const TOWER = -0.72;
  /** The front of the tower looks along -x */
  const FACE = TOWER - 0.32;
  const onFront = (y: number, out = 0): Pick<Part, "at" | "turn"> => ({
    at: [FACE - out, y, 0],
    turn: [0, -Math.PI / 2, 0],
  });
  const parts: Part[] = [
    {
      geometry: gabled(0.55, 0.04),
      color: WALL,
      size: [2, 1, 1.02],
      at: [0.5, 0, 0],
      lamp: 0.2,
    },
    roof(2.02, 1.04, 0.6, "#8c4a36", [0.5, 0.99, 0]),
    {
      geometry: new CylinderGeometry(0.5, 0.5, 0.92, 20),
      color: WALL,
      at: [1.5, 0.46, 0],
      lamp: 0.2,
    },
    {
      geometry: new ConeGeometry(0.55, 0.4, 20),
      color: "#8c4a36",
      at: [1.5, 1.1, 0],
    },
  ];
  // Tall windows between white pilasters
  for (let i = 0; i < 6; i += 1) {
    const x = -0.22 + i * 0.3;
    parts.push(
      {
        geometry: new BoxGeometry(0.1, 0.42, 0.02),
        color: WINDOW,
        at: [x, 0.52, 0.51],
        lamp: 1.8,
      },
      {
        geometry: new BoxGeometry(0.035, 0.92, 0.03),
        color: TRIM,
        at: [x - 0.15, 0.46, 0.51],
        lamp: 0.4,
      }
    );
  }
  parts.push(
    {
      geometry: box(0.64, 1.72, 0.64, 0.04),
      color: WALL,
      at: [TOWER, 0, 0],
      lamp: 0.4,
    },
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((z): Part => ({
        geometry: box(0.07, 2.3, 0.07, 0.015),
        color: TRIM,
        at: [TOWER + x * 0.3, 0, z * 0.3],
        lamp: 0.4,
      }))
    ),
    // The door, under an arch
    {
      geometry: new BoxGeometry(0.2, 0.34, 0.03),
      color: "#6b4a30",
      ...onFront(0.19, 0.01),
      lamp: 1.4,
    },
    {
      geometry: new CylinderGeometry(0.1, 0.1, 0.03, 18).rotateX(Math.PI / 2),
      color: "#6b4a30",
      ...onFront(0.36, 0.01),
      lamp: 1.4,
    },
    {
      geometry: new TorusGeometry(0.13, 0.022, 6, 18, Math.PI),
      color: TRIM,
      ...onFront(0.36, 0.02),
    },
    {
      geometry: box(0.7, 0.045, 0.7, 0.015),
      color: TRIM,
      at: [TOWER, 0.62, 0],
      lamp: 0.5,
    },
    // The niche: a dark disc deep in a round frame, and in it hangs the moon
    {
      geometry: new CylinderGeometry(0.21, 0.21, 0.02, 30).rotateX(Math.PI / 2),
      color: "#18223a",
      ...onFront(MOON[1], 0.005),
    },
    {
      geometry: new CylinderGeometry(0.215, 0.215, 0.11, 30, 1, true).rotateX(
        Math.PI / 2
      ),
      color: TRIM,
      ...onFront(MOON[1], 0.055),
      lamp: 0.4,
    },
    {
      geometry: new TorusGeometry(0.222, 0.024, 8, 30),
      color: TRIM,
      ...onFront(MOON[1], 0.11),
      lamp: 0.5,
    },
    // Right above it the clock
    {
      geometry: new CylinderGeometry(0.16, 0.16, 0.03, 28).rotateX(Math.PI / 2),
      color: "#fbf7ea",
      ...onFront(DIAL[1], 0.02),
      lamp: 1.9,
    },
    {
      geometry: new TorusGeometry(0.165, 0.016, 6, 28),
      color: "#b98a2e",
      ...onFront(DIAL[1], 0.035),
    },
    {
      geometry: box(0.76, 0.06, 0.76, 0.02),
      color: TRIM,
      at: [TOWER, 1.7, 0],
      lamp: 0.6,
    },
    // The bells, behind tall arched windows on all four sides
    {
      geometry: box(0.58, 0.58, 0.58, 0.04),
      color: WALL,
      at: [TOWER, 1.75, 0],
      lamp: 0.4,
    },
    ...[0, 1, 2, 3].flatMap((i): Part[] => {
      const turn: Triple = [0, (i * Math.PI) / 2, 0];
      const x = Math.sin(turn[1]) * 0.29;
      const z = Math.cos(turn[1]) * 0.29;
      return [
        {
          geometry: new BoxGeometry(0.17, 0.32, 0.02),
          color: WINDOW,
          at: [TOWER + x, 1.97, z],
          turn,
          lamp: 1.6,
        },
        {
          geometry: new CylinderGeometry(0.085, 0.085, 0.02, 16).rotateX(
            Math.PI / 2
          ),
          color: WINDOW,
          at: [TOWER + x, 2.13, z],
          turn,
          lamp: 1.6,
        },
      ];
    }),
    {
      geometry: box(0.72, 0.06, 0.72, 0.02),
      color: TRIM,
      at: [TOWER, 2.31, 0],
      lamp: 0.6,
    },
    {
      geometry: turned(
        [
          [0.3, 0],
          [0.36, 0.08],
          [0.35, 0.2],
          [0.2, 0.36],
          [0.12, 0.42],
          [0.13, 0.54],
          [0.05, 0.66],
          [0.001, 0.86],
        ],
        8
      ),
      color: "#5f8478",
      at: [TOWER, 2.36, 0],
      lamp: 0.2,
    },
    { geometry: rod(0.012, 0.24), color: "#c79a35", at: [TOWER, 3.28, 0] },
    {
      geometry: new BoxGeometry(0.024, 0.024, 0.13),
      color: "#c79a35",
      at: [TOWER, 3.31, 0],
    }
  );
  return paint(parts);
}
/** Seen from the foot of the church: half in its niche, half out */
export const MOON: Triple = [-1.1, 0.95, 0];
/** The middle of its clock */
export const DIAL: Triple = [-1.08, 1.39, 0];

/** Half black, half gold: the lit half faces +z */
export function moonBall() {
  const ball = new SphereGeometry(0.17, 32, 20).toNonIndexed();
  const { position } = ball.attributes;
  const color: number[] = [];
  const lamp: number[] = [];
  for (let i = 0; i < position.count; i += 3) {
    const z = position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2);
    for (let k = 0; k < 3; k += 1) {
      color.push(...(z > 0 ? [0.86, 0.56, 0.1] : [0.012, 0.014, 0.022]));
      lamp.push(z > 0 ? 0.9 : 0);
    }
  }
  ball.setAttribute("color", new Float32BufferAttribute(color, 3));
  ball.setAttribute("lamp", new Float32BufferAttribute(lamp, 1));
  return paint([{ geometry: ball }]);
}

/**
 * A baroque church along x with one tower at its west end, whose helmet of
 * copper stands in tiers.
 */
function baroque({
  wall,
  roof: tiles,
  helmet,
  long,
  tall,
}: {
  wall: string;
  roof: string;
  helmet: string;
  long: number;
  tall: number;
}) {
  const TRIM = "#fffaf0";
  const WIDE = 0.68;
  const west = -long / 2;
  const tower = west + 0.24;
  const parts: Part[] = [
    {
      geometry: box(long - 0.3, 0.74, WIDE, 0.03),
      color: wall,
      at: [0.1, 0, 0],
      lamp: 0.22,
    },
    {
      geometry: box(long - 0.26, 0.05, WIDE + 0.06, 0.015),
      color: TRIM,
      at: [0.1, 0.71, 0],
      lamp: 0.35,
    },
    roof(long - 0.32, WIDE + 0.02, 0.36, tiles, [0.1, 0.75, 0]),
    // The apse, towards the east
    {
      geometry: new CylinderGeometry(0.29, 0.29, 0.66, 16),
      color: wall,
      at: [long / 2 - 0.08, 0.33, 0],
      lamp: 0.22,
    },
    {
      geometry: new ConeGeometry(0.33, 0.28, 16),
      color: tiles,
      at: [long / 2 - 0.08, 0.8, 0],
    },
    // The tower
    {
      geometry: box(0.46, tall, 0.46, 0.03),
      color: wall,
      at: [tower, 0, 0],
      lamp: 0.35,
    },
    ...[0.76, tall - 0.04].map((y): Part => ({
      geometry: box(0.52, 0.05, 0.52, 0.015),
      color: TRIM,
      at: [tower, y, 0],
      lamp: 0.5,
    })),
    {
      geometry: turned(
        [
          [0.27, 0],
          [0.26, 0.05],
          [0.17, 0.16],
          [0.13, 0.2],
          [0.13, 0.36],
          [0.19, 0.39],
          [0.17, 0.46],
          [0.08, 0.54],
          [0.075, 0.66],
          [0.11, 0.69],
          [0.04, 0.8],
          [0.02, 0.9],
          [0.001, 1.08],
        ],
        12
      ),
      color: helmet,
      at: [tower, tall, 0],
      lamp: 0.12,
    },
  ];
  // Arched windows on both long sides, and those of the bells
  const count = Math.round((long - 0.75) / 0.27);
  for (const side of [-1, 1]) {
    for (let i = 0; i < count; i += 1) {
      const x = tower + 0.42 + i * 0.27;
      parts.push(
        {
          geometry: new BoxGeometry(0.1, 0.24, 0.02),
          color: WINDOW,
          at: [x, 0.38, (side * WIDE) / 2],
          lamp: 1.7,
        },
        {
          geometry: new CylinderGeometry(0.05, 0.05, 0.02, 12).rotateX(
            Math.PI / 2
          ),
          color: WINDOW,
          at: [x, 0.5, (side * WIDE) / 2],
          lamp: 1.7,
        }
      );
    }
  }
  for (const i of [0, 1, 2, 3]) {
    const angle = (i * Math.PI) / 2;
    parts.push({
      geometry: new BoxGeometry(0.13, 0.3, 0.02),
      color: WINDOW,
      at: [
        tower + Math.sin(angle) * 0.235,
        tall - 0.3,
        Math.cos(angle) * 0.235,
      ],
      turn: [0, angle, 0],
      lamp: 1.6,
    });
  }
  return paint(parts);
}

/** Pale yellow under green copper, between the tram and the river */
export const saintLadislaus = () =>
  baroque({
    wall: "#f1e6ae",
    roof: "#7fa980",
    helmet: "#4f8a68",
    long: 1.95,
    tall: 1.5,
  });

export const saintNicholas = () =>
  baroque({
    wall: "#f2e2bd",
    roof: "#9a5540",
    helmet: "#3f5f57",
    long: 2.3,
    tall: 1.42,
  });

/**
 * The palace of the Greek Catholic bishop: brick with pale trim, stepped gables
 * over the square, and a round corner tower under a spire.
 */
export function bishopsPalace() {
  const BRICK = "#c0714f";
  const TRIM = "#f3ddb6";
  const TILES = "#7d4a3a";
  const parts: Part[] = [
    { geometry: box(1.9, 0.86, 1.5, 0.04), color: BRICK, lamp: 0.22 },
    ...[0.42, 0.82].map((y): Part => ({
      geometry: box(1.94, 0.05, 1.54, 0.015),
      color: TRIM,
      at: [0, y, 0],
      lamp: 0.4,
    })),
    roof(1.86, 1.46, 0.42, TILES, [0, 0.86, 0]),
    {
      geometry: new CylinderGeometry(0.2, 0.2, 1.2, 14),
      color: BRICK,
      at: [0.92, 0.6, 0.72],
      lamp: 0.3,
    },
    {
      geometry: new CylinderGeometry(0.23, 0.23, 0.06, 14),
      color: TRIM,
      at: [0.92, 1.2, 0.72],
      lamp: 0.5,
    },
    {
      geometry: new ConeGeometry(0.24, 0.8, 14),
      color: TILES,
      at: [0.92, 1.62, 0.72],
    },
  ];
  /** One front with its windows and a stepped gable, turned by `angle` */
  const front = (angle: number, width: number, out: number) => {
    const face: Part[] = [
      ...windows(
        [0, 0.24, out],
        Math.round(width / 0.24),
        2,
        [width - 0.6, 0.38],
        [0.1, 0.2]
      ),
      ...[0.62, 0.42, 0.22].map((step, i): Part => ({
        geometry: new BoxGeometry(step, 0.16, 0.08),
        color: i % 2 ? TRIM : BRICK,
        at: [0, 0.93 + i * 0.15, out - 0.03],
        lamp: 0.3,
      })),
      {
        geometry: new CylinderGeometry(0.06, 0.06, 0.02, 12).rotateX(
          Math.PI / 2
        ),
        color: WINDOW,
        at: [0, 1.06, out + 0.012],
        lamp: 2,
      },
    ];
    parts.push({ geometry: paint(face), turn: [0, angle, 0] });
  };
  front(0, 1.9, 0.76);
  front(Math.PI / 2, 1.5, 0.96);
  return paint(parts);
}

/** The State Theatre, with its columns, pediment and stage tower */
export function theatre() {
  const WALL = "#f3e4c6";
  const parts: Part[] = [
    { geometry: box(1.9, 0.95, 1.7, 0.06), color: WALL, lamp: 0.25 },
    {
      geometry: box(1.96, 0.06, 1.76, 0.02),
      color: "#fff8ea",
      at: [0, 0.9, 0],
      lamp: 0.12,
    },
    {
      geometry: box(1.2, 0.5, 0.8, 0.05),
      color: WALL,
      at: [0, 0.92, -0.35],
      lamp: 0.2,
    },
    roof(1.26, 0.86, 0.3, SLATE, [0, 1.41, -0.35]),
    // The portico
    {
      geometry: gabled(1.7, 0.03),
      color: "#fff8ea",
      at: [0, 0.86, 0.72],
      size: [0.62, 0.15, 1.3],
      turn: [0, Math.PI / 2, 0],
      lamp: 0.3,
    },
    {
      geometry: new BoxGeometry(1.1, 0.56, 0.02),
      color: "#7a4f2c",
      at: [0, 0.42, 0.86],
      lamp: 1.7,
    },
    ...windows([-0.78, 0.35, 0.86], 2, 2, [0.16, 0.32]),
    ...windows([0.78, 0.35, 0.86], 2, 2, [0.16, 0.32]),
  ];
  for (let step = 0; step < 3; step += 1) {
    parts.push({
      geometry: box(1.4 + step * 0.1, 0.13 - step * 0.04, 0.14, 0.01),
      color: "#ddd3c0",
      at: [0, 0, 1.06 + step * 0.13],
    });
  }
  for (let i = 0; i < 6; i += 1) {
    const x = -0.55 + i * 0.22;
    parts.push(
      {
        geometry: new CylinderGeometry(0.042, 0.052, 0.72, 12),
        color: "#fffaf0",
        at: [x, 0.49, 0.98],
        lamp: 0.4,
      },
      {
        geometry: box(0.13, 0.04, 0.13, 0.01),
        color: "#fffaf0",
        at: [x, 0.83, 0.98],
        lamp: 0.6,
      }
    );
  }
  return paint(parts);
}

const star = (tip: number, waist: number, turn = 0) =>
  Array.from({ length: 10 }, (_, i) => {
    const angle = (i / 10) * Math.PI * 2 + turn;
    const radius = i % 2 ? waist : tip;
    return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });

/** The citadel: a green moat, five pointed bastions, a palace with five wings */
export function citadel() {
  const parts: Part[] = [
    {
      geometry: slab(star(2.75, 1.95), 0.05, { bevel: 0.03 }),
      color: "#7d9c5c",
    },
    {
      geometry: slab(star(2.45, 1.6), 0.07, { bevel: 0.02 }),
      color: "#5f8047",
    },
    // The walls: brick with a grassy top. Above 1, the lamp is a floodlight.
    {
      geometry: slab(star(2.12, 1.22), 0.42, { bevel: 0.04, taper: 0.95 }),
      color: "#b9764f",
      lamp: 1,
    },
    {
      geometry: slab(star(1.9, 1.06), 0.06, { bevel: 0.02 }),
      color: "#86a868",
      at: [0, 0.39, 0],
    },
    {
      geometry: new CylinderGeometry(0.82, 0.86, 0.05, 30),
      color: "#dccfb4",
      at: [0, 0.44, 0],
    },
  ];
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2 + Math.PI / 5;
    const at: Triple = [Math.cos(angle) * 0.62, 0.44, Math.sin(angle) * 0.62];
    parts.push(
      {
        geometry: gabled(0.55, 0.06),
        color: "#f3e6cd",
        at,
        size: [0.86, 0.34, 0.27],
        turn: [0, Math.PI / 2 - angle, 0],
        lamp: 0.25,
      },
      roof(
        0.88,
        0.29,
        0.18,
        "#a8553b",
        [at[0], 0.78, at[2]],
        Math.PI / 2 - angle
      )
    );
    // Round towers at the corners of the palace, trees on the bastions
    const corner = (i / 5) * Math.PI * 2;
    const cx = Math.cos(corner);
    const cz = Math.sin(corner);
    parts.push(
      {
        geometry: new CylinderGeometry(0.13, 0.14, 0.46, 12),
        color: "#efdfc0",
        at: [cx * 0.76, 0.66, cz * 0.76],
        lamp: 0.4,
      },
      {
        geometry: new ConeGeometry(0.18, 0.24, 12),
        color: "#8c4a36",
        at: [cx * 0.76, 1.0, cz * 0.76],
      },
      {
        geometry: new SphereGeometry(0.13, 8, 6),
        color: "#5e7f45",
        at: [cx * 1.45, 0.55, cz * 1.45],
      }
    );
  }
  // The gate, with a bridge over the moat
  const gate = Math.PI / 5 + (Math.PI * 2) / 5;
  parts.push({
    geometry: box(0.36, 0.5, 0.3, 0.03),
    color: "#f3e6cd",
    at: [Math.cos(gate) * 1.2, 0, Math.sin(gate) * 1.2],
    turn: [0, Math.PI / 2 - gate, 0],
    lamp: 1,
  });
  parts.push({
    geometry: box(0.24, 0.1, 1, 0.02),
    color: "#cfc0a2",
    at: [Math.cos(gate) * 1.75, 0, Math.sin(gate) * 1.75],
    turn: [0, Math.PI / 2 - gate, 0],
  });
  return paint(parts);
}

/** Podul Sfântul Ladislau: stone, with a road and wide pavements */
export function stoneBridge() {
  const parts: Part[] = [
    {
      geometry: box(1.5, 0.1, 2.9, 0.02),
      color: "#d9cfbd",
      at: [0, -0.09, 0],
    },
  ];
  for (const x of [-0.72, 0.72]) {
    parts.push({
      geometry: box(0.06, 0.13, 2.9, 0.02),
      color: "#c9bda8",
      at: [x, 0, 0],
      lamp: 0.2,
    });
    for (const z of [-1.2, -0.4, 0.4, 1.2]) {
      parts.push(
        {
          geometry: rod(0.012, 0.42),
          color: "#2a3340",
          at: [x, 0.3, z],
        },
        {
          geometry: new SphereGeometry(0.04, 8, 6),
          color: "#ffe9bd",
          at: [x, 0.53, z],
          lamp: 3,
        }
      );
    }
    for (const z of [-0.66, 0, 0.66]) {
      parts.push({
        geometry: new TorusGeometry(0.29, 0.05, 6, 14, Math.PI),
        color: "#b9ab94",
        at: [x, -0.4, z],
        turn: [0, Math.PI / 2, 0],
      });
    }
  }
  return paint(parts);
}

/** Podul Intelectualilor: a slim arch of green iron, for people on foot */
export function footBridge() {
  const parts: Part[] = [];
  const rise = (z: number) => 0.24 * (1 - (z / 1.5) ** 2);
  for (let i = 0; i < 15; i += 1) {
    const z = -1.4 + i * 0.2;
    const tilt = Math.atan2(rise(z - 0.1) - rise(z + 0.1), 0.2);
    parts.push({
      geometry: box(0.42, 0.05, 0.22, 0.01),
      color: "#c9a374",
      at: [0, rise(z) - 0.02, z],
      turn: [tilt, 0, 0],
    });
    for (const x of [-0.2, 0.2]) {
      const arch = 0.24 + 0.62 * (1 - (z / 1.45) ** 2);
      parts.push(
        {
          geometry: rod(0.008, Math.max(0.05, arch - rise(z))),
          color: "#4f8a6b",
          at: [x, (arch + rise(z)) / 2, z],
        },
        {
          geometry: new SphereGeometry(0.022, 6, 5),
          color: "#fff1cf",
          at: [x * 0.92, rise(z) + 0.05, z],
          lamp: 2.6,
        }
      );
      if (i === 14) continue;
      const next = 0.24 + 0.62 * (1 - ((z + 0.2) / 1.45) ** 2);
      parts.push({
        geometry: rod(0.028, Math.hypot(0.2, next - arch) + 0.02),
        color: "#4f8a6b",
        at: [x, (arch + next) / 2, z + 0.1],
        turn: [Math.PI / 2 - Math.atan2(next - arch, 0.2), 0, 0],
        lamp: 0.25,
      });
    }
  }
  return paint(parts);
}

/** Decebal and Dacia: wide, flat and with room for the tram in the middle */
export function roadBridge() {
  const parts: Part[] = [
    {
      geometry: box(1.9, 0.1, 2.9, 0.02),
      color: "#b9b7b0",
      at: [0, -0.09, 0],
    },
    ...[-0.5, 0.5].map((z): Part => ({
      geometry: box(1.7, 0.4, 0.16, 0.03),
      color: "#a29f97",
      at: [0, -0.5, z],
    })),
  ];
  for (const x of [-0.93, 0.93]) {
    parts.push({
      geometry: box(0.03, 0.03, 2.9, 0.008),
      color: "#5f7f8c",
      at: [x, 0.12, 0],
    });
    for (let i = 0; i < 9; i += 1)
      parts.push({
        geometry: rod(0.01, 0.13),
        color: "#5f7f8c",
        at: [x, 0.07, -1.4 + i * 0.35],
      });
    for (const z of [-1.1, 0, 1.1])
      parts.push(
        { geometry: rod(0.012, 0.5), color: "#2a3340", at: [x, 0.25, z] },
        {
          geometry: new SphereGeometry(0.035, 8, 6),
          color: "#ffe9bd",
          at: [x * 0.96, 0.51, z],
          lamp: 3,
        }
      );
  }
  return paint(parts);
}

/** The Sion synagogue: a cube of brick bands under a great dome */
export function synagogue() {
  const WALL = "#e2b98e";
  const BAND = "#b4644a";
  const parts: Part[] = [
    { geometry: box(1.35, 1.1, 1.35, 0.05), color: WALL, lamp: 0.25 },
    ...[0.24, 0.52, 0.8].map((y): Part => ({
      geometry: box(1.37, 0.045, 1.37, 0.01),
      color: BAND,
      at: [0, y, 0],
    })),
    {
      geometry: box(1.45, 0.07, 1.45, 0.02),
      color: CREAM,
      at: [0, 1.08, 0],
      lamp: 0.4,
    },
    // The drum with its ring of windows, and the dome
    {
      geometry: new CylinderGeometry(0.44, 0.46, 0.42, 24),
      color: WALL,
      at: [0, 1.34, 0],
      lamp: 0.3,
    },
    {
      geometry: turned(
        [
          [0.5, 0],
          [0.51, 0.06],
          [0.47, 0.24],
          [0.34, 0.44],
          [0.14, 0.58],
          [0.06, 0.62],
          [0.05, 0.74],
          [0.001, 0.86],
        ],
        24
      ),
      color: SLATE,
      at: [0, 1.54, 0],
    },
  ];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    parts.push({
      geometry: new BoxGeometry(0.1, 0.24, 0.02),
      color: WINDOW,
      at: [Math.sin(angle) * 0.455, 1.36, Math.cos(angle) * 0.455],
      turn: [0, angle, 0],
      lamp: 1.9,
    });
  }
  for (const side of [0, 1, 2, 3]) {
    const angle = (side * Math.PI) / 2;
    const put = (x: number, y: number, out: number): Triple => [
      Math.cos(angle) * x + Math.sin(angle) * out,
      y,
      -Math.sin(angle) * x + Math.cos(angle) * out,
    ];
    const turn: Triple = [0, angle, 0];
    for (const x of [-0.36, 0, 0.36]) {
      const tall = x ? 0.4 : 0.52;
      parts.push(
        {
          geometry: new BoxGeometry(0.15, tall, 0.02),
          color: WINDOW,
          at: put(x, 0.18 + tall / 2, 0.69),
          turn,
          lamp: 1.7,
        },
        {
          geometry: new CylinderGeometry(0.075, 0.075, 0.02, 16).rotateX(
            Math.PI / 2
          ),
          color: WINDOW,
          at: put(x, 0.18 + tall, 0.69),
          turn,
          lamp: 1.7,
        }
      );
    }
    // Little domes on the corners
    parts.push(
      {
        geometry: new CylinderGeometry(0.11, 0.11, 0.24, 12),
        color: WALL,
        at: put(0.6, 1.26, 0.6),
      },
      {
        geometry: turned([
          [0.13, 0],
          [0.12, 0.1],
          [0.03, 0.2],
          [0.001, 0.3],
        ]),
        color: SLATE,
        at: put(0.6, 1.37, 0.6),
      }
    );
  }
  return paint(parts);
}

/** Gara Centrală: a long, low front with a taller hall in the middle */
export const railwayStation = () =>
  paint([
    { geometry: box(3, 0.44, 0.6, 0.04), color: "#efe0bf", lamp: 0.3 },
    roof(3, 0.6, 0.18, "#a8553b", [0, 0.43, 0]),
    { geometry: box(0.9, 0.72, 0.72, 0.04), color: "#f7eed8", lamp: 0.35 },
    roof(0.92, 0.74, 0.24, "#a8553b", [0, 0.71, 0]),
    ...windows([-0.98, 0.24, 0.31], 6, 1, [0.9, 0], [0.09, 0.18]),
    ...windows([0.98, 0.24, 0.31], 6, 1, [0.9, 0], [0.09, 0.18]),
    ...windows([0, 0.26, 0.37], 3, 1, [0.5, 0], [0.13, 0.3]),
    {
      geometry: new CylinderGeometry(0.1, 0.1, 0.02, 18).rotateX(Math.PI / 2),
      color: "#fbf7ea",
      at: [0, 0.6, 0.37],
      lamp: 2,
    },
  ]);

/** A curved band with a flat top, open towards the back: `span` in radians */
const arc = (inner: number, outer: number, height: number, span: number) =>
  new LatheGeometry(
    [
      [inner, 0],
      [outer, 0],
      [outer, 0],
      [outer, height],
      [outer, height],
      [inner, height],
      [inner, height],
      [inner, 0],
    ].map(([radius, y]) => new Vector2(radius, y)),
    36,
    -span / 2,
    span
  );

/**
 * The lookout on Ciuperca Hill: a white crescent of concrete that reaches out
 * over the slope, a glass rail around it and a glazed room under a thin roof.
 */
export function lookout() {
  const WHITE = "#f7f5ef";
  const GLASS = "#b9d8dd";
  const WARM = "#ffc27a";
  const parts: Part[] = [
    // The foot of it, dug into the hilltop
    {
      geometry: arc(0.02, 0.66, 0.6, 6.28),
      color: "#ddd6c8",
      at: [0, -0.3, 0],
    },
    // Main terrace and the broad step above it
    { geometry: arc(0.3, 1.22, 0.075, 2.7), color: WHITE, at: [0, 0.3, 0] },
    { geometry: arc(0.02, 0.72, 0.06, 6.28), color: WHITE, at: [0, 0.36, 0] },
    // Glass: the rail and the room
    {
      geometry: arc(1.185, 1.2, 0.12, 2.66),
      color: GLASS,
      at: [0, 0.375, 0],
      lamp: 0.35,
    },
    {
      geometry: arc(0.4, 0.44, 0.3, 4.2),
      color: "#f6dfb4",
      at: [0, 0.42, -0.06],
      lamp: 0.85,
    },
    // Handrail, and the light under the lip of the terrace
    {
      geometry: arc(1.18, 1.21, 0.014, 2.68),
      color: "#8b9296",
      at: [0, 0.495, 0],
    },
    {
      geometry: arc(1.16, 1.225, 0.022, 2.66),
      color: WARM,
      at: [0, 0.282, 0],
      lamp: 1.15,
    },
    // The roof reaches further out in front than behind
    { geometry: arc(0.02, 0.74, 0.04, 6.28), color: WHITE, at: [0, 0.72, 0.1] },
    {
      geometry: arc(0.1, 0.6, 0.02, 6.28),
      color: WARM,
      at: [0, 0.705, 0.06],
      lamp: 1,
    },
  ];
  for (let i = 0; i < 7; i += 1) {
    const angle = -1.14 + i * 0.38;
    const at = (radius: number, y: number): Triple => [
      Math.sin(angle) * radius,
      y,
      Math.cos(angle) * radius,
    ];
    // Slim legs down to the slope, posts in the glass, uplights at their feet
    parts.push(
      { geometry: rod(0.022, 0.95), color: "#e8e4da", at: at(1.02, -0.16) },
      { geometry: rod(0.008, 0.13), color: "#8b9296", at: at(1.193, 0.435) },
      {
        geometry: new SphereGeometry(0.022, 8, 6),
        color: WARM,
        at: at(1.12, 0.385),
        lamp: 1.3,
      }
    );
  }
  for (const side of [-1, 1]) {
    parts.push({
      geometry: rod(0.012, 0.32),
      color: "#8b9296",
      at: [side * 0.5, 0.57, 0.42],
    });
    // Steps up from the path on both ends
    for (let i = 0; i < 4; i += 1) {
      parts.push({
        geometry: box(0.3, 0.07 * (i + 1), 0.08, 0.008),
        color: "#ebe6da",
        at: [side * 0.86, 0.02, -0.02 - (3 - i) * 0.08],
      });
    }
  }
  return paint(parts);
}

/** What the hill is named after, as small as they grow */
export const toadstool = () =>
  paint([
    {
      geometry: turned([
        [0.2, 0],
        [0.13, 0.35],
        [0.16, 0.66],
        [0.001, 0.66],
      ]),
      color: "#f3ead6",
    },
    {
      geometry: turned(
        [
          [0.001, 0],
          [0.6, 0],
          [0.64, 0.06],
          [0.52, 0.24],
          [0.3, 0.38],
          [0.001, 0.44],
        ],
        22
      ),
      color: "#c23a26",
      at: [0, 0.6, 0],
      lamp: 0.25,
    },
    ...Array.from({ length: 7 }, (_, i): Part => {
      const angle = i * 1.05;
      const out = i < 6 ? 0.42 : 0;
      return {
        geometry: new SphereGeometry(0.09, 8, 6).scale(1, 0.5, 1),
        color: "#fffaf0",
        at: [Math.cos(angle) * out, i < 6 ? 0.9 : 1.04, Math.sin(angle) * out],
      };
    }),
  ]);

/**
 * The Mihai Eminescu college: an old school palace with two wings around its
 * court. On the lawn lies a block from Scratch, for the first programs.
 */
export function college() {
  const WALL = "#ecd3a0";
  const TRIM = "#fbf4e4";
  const parts: Part[] = [
    {
      geometry: slab(rectangle(3.3, 2.3, 0.2), 0.045, { bevel: 0.02 }),
      color: "#86a868",
      at: [0, 0, 0.35],
    },
    { geometry: box(2.7, 0.82, 0.62, 0.04), color: WALL, at: [0, 0, -0.4] },
    roof(2.72, 0.64, 0.34, "#a8553b", [0, 0.81, -0.4]),
    ...windows([0, 0.26, -0.08], 11, 2, [2.4, 0.3], [0.1, 0.17]),
    {
      geometry: box(0.52, 1.15, 0.74, 0.04),
      color: "#f6e8c8",
      at: [0, 0, -0.38],
      lamp: 0.3,
    },
    // A pediment over the middle, between white pilasters
    {
      geometry: gabled(0.95, 0.03),
      color: TRIM,
      at: [0, 1.12, -0.38],
      size: [0.76, 0.18, 0.56],
      turn: [0, Math.PI / 2, 0],
      lamp: 0.4,
    },
    ...[-0.24, -0.08, 0.08, 0.24].map((x): Part => ({
      geometry: box(0.035, 1.08, 0.03, 0.008),
      color: TRIM,
      at: [x, 0.03, 0],
      lamp: 0.4,
    })),
    {
      geometry: box(2.76, 0.05, 0.68, 0.012),
      color: TRIM,
      at: [0, 0.77, -0.4],
      lamp: 0.4,
    },
    ...windows([0, 0.72, 0], 2, 1, [0.2, 0], [0.09, 0.22]),
    {
      geometry: new BoxGeometry(0.17, 0.32, 0.03),
      color: "#6b4a30",
      at: [0, 0.18, 0],
      lamp: 1.6,
    },
  ];
  for (const x of [-1.25, 1.25]) {
    parts.push(
      { geometry: box(0.55, 0.82, 1.5, 0.04), color: WALL, at: [x, 0, 0.1] },
      roof(1.5, 0.57, 0.32, "#a8553b", [x, 0.81, 0.1], Math.PI / 2),
      ...windows([x, 0.26, 0.86], 2, 2, [0.24, 0.3], [0.1, 0.17])
    );
  }
  const notch: [number, number][] = [
    [-0.42, -0.15],
    [-0.27, -0.15],
    [-0.23, -0.09],
    [-0.1, -0.09],
    [-0.06, -0.15],
    [0.42, -0.15],
    [0.42, 0.13],
    [-0.42, 0.13],
  ];
  for (const [color, y, x] of [
    ["#ffab19", 0.55, 0],
    ["#4c97ff", 0.27, 0.06],
  ] as const) {
    parts.push({
      geometry: slab(
        notch.map(([a, b]) => new Vector2(a, b)),
        0.13,
        { bevel: 0.025 }
      ),
      color,
      at: [x, y - 0.03, 0.95],
      turn: [Math.PI / 2, 0, 0],
      lamp: 1.1,
    });
  }
  return paint(parts);
}

/** The signs that fly out of the school: < / > and a pixel */
export function codeSigns(): BufferGeometry[] {
  const bar = (x: number, y: number, turn: number, color: string): Part => ({
    geometry: new BoxGeometry(0.22, 0.05, 0.05),
    color,
    at: [x, y, 0],
    turn: [0, 0, turn],
    lamp: 2,
  });
  return [
    paint([bar(0, 0.06, 0.6, "#4c97ff"), bar(0, -0.06, -0.6, "#4c97ff")]),
    paint([bar(0, 0, 1.2, "#ffab19")]),
    paint([bar(0, 0.06, -0.6, "#4c97ff"), bar(0, -0.06, 0.6, "#4c97ff")]),
    paint([
      {
        geometry: new BoxGeometry(0.1, 0.1, 0.1),
        color: "#40bf4a",
        lamp: 2,
      },
    ]),
  ];
}

/** A carriage of a train, seen from far away */
export const carriage = (color: string) =>
  paint([
    {
      geometry: slab(rectangle(0.24, 1.05, 0.05), 0.24, { bevel: 0.03 }),
      color,
      at: [0, 0.05, 0],
    },
    {
      geometry: slab(rectangle(0.245, 0.95, 0.04), 0.07, { bevel: 0.01 }),
      color: "#3c4d5c",
      at: [0, 0.16, 0],
      lamp: 1.8,
    },
  ]);

/** One car of the red and white tram. The first one has the pantograph. */
export const tramCar = () =>
  paint([
    {
      geometry: slab(rectangle(0.25, 0.78, 0.07), 0.14, { bevel: 0.03 }),
      color: "#c8312b",
      at: [0, 0.04, 0],
    },
    {
      geometry: slab(rectangle(0.25, 0.78, 0.07), 0.13, { bevel: 0.02 }),
      color: "#3c4d5c",
      at: [0, 0.17, 0],
      lamp: 2,
    },
    {
      geometry: slab(rectangle(0.26, 0.79, 0.07), 0.05, { bevel: 0.02 }),
      color: "#f8f5ee",
      at: [0, 0.29, 0],
    },
    ...[-0.24, 0, 0.24].flatMap((z) =>
      [-0.127, 0.127].map((x): Part => ({
        geometry: new BoxGeometry(0.012, 0.13, 0.05),
        color: "#f8f5ee",
        at: [x, 0.235, z],
      }))
    ),
    ...[-1, 1].map((side): Part => ({
      geometry: rod(0.007, 0.2),
      color: "#2a3340",
      at: [0, 0.43, side * 0.05],
      turn: [side * 0.8, 0, 0],
    })),
    {
      geometry: new SphereGeometry(0.022, 6, 5),
      color: "#fff2cf",
      at: [0, 0.1, 0.39],
      lamp: 3,
    },
  ]);

/** A duck, a little larger than life */
export const duck = () =>
  paint([
    {
      geometry: new SphereGeometry(0.06, 8, 6).scale(0.8, 0.6, 1.3),
      color: "#f3efe4",
      at: [0, 0.03, 0],
    },
    {
      geometry: new SphereGeometry(0.034, 8, 6),
      color: "#2f6b4a",
      at: [0, 0.09, 0.06],
    },
    {
      geometry: new ConeGeometry(0.014, 0.04, 5).rotateX(Math.PI / 2),
      color: "#e8a33a",
      at: [0, 0.085, 0.105],
    },
  ]);

/** Folded from one sheet: a hull with a peak in the middle */
export const paperBoat = () =>
  paint([
    {
      geometry: new CylinderGeometry(0.1, 0.05, 0.07, 4)
        .rotateY(Math.PI / 4)
        .scale(0.62, 1, 1.75),
      color: "#fdfcf7",
      at: [0, 0.035, 0],
      lamp: 0.35,
    },
    {
      geometry: new ConeGeometry(0.085, 0.13, 4)
        .rotateY(Math.PI / 4)
        .scale(0.35, 1, 1.15),
      color: "#f1f3f4",
      at: [0, 0.115, 0],
      lamp: 0.35,
    },
  ]);

/** The yellow one from the bathtub */
export const toyDuck = () =>
  paint([
    {
      geometry: new SphereGeometry(0.085, 10, 8).scale(0.85, 0.68, 1.15),
      color: "#ffd02e",
      at: [0, 0.045, 0],
      lamp: 0.3,
    },
    {
      geometry: new SphereGeometry(0.052, 10, 8),
      color: "#ffd02e",
      at: [0, 0.13, 0.05],
      lamp: 0.3,
    },
    {
      geometry: new ConeGeometry(0.024, 0.045, 6).rotateX(Math.PI / 2),
      color: "#f07d1a",
      at: [0, 0.125, 0.11],
    },
  ]);

export const kayak = () =>
  paint([
    {
      geometry: new SphereGeometry(0.1, 12, 8).scale(0.75, 0.45, 3.2),
      color: "#e4572e",
      at: [0, 0.02, 0],
    },
    {
      geometry: new CylinderGeometry(0.035, 0.05, 0.14, 8),
      color: "#f2c230",
      at: [0, 0.1, 0],
    },
    {
      geometry: new SphereGeometry(0.036, 8, 6),
      color: "#c99a78",
      at: [0, 0.2, 0],
    },
    {
      geometry: rod(0.008, 0.5),
      color: "#2a3340",
      at: [0, 0.13, 0.05],
      turn: new Euler(0, 0, 1.25).toArray().slice(0, 3) as Triple,
    },
  ]);

/** A table under an umbrella, with two chairs */
export const umbrella = () =>
  paint([
    { geometry: rod(0.009, 0.32), color: "#f6f3ec", at: [0, 0.16, 0] },
    {
      geometry: new ConeGeometry(0.17, 0.08, 8),
      color: "#ffffff",
      at: [0, 0.33, 0],
      lamp: 0.5,
    },
    {
      geometry: new CylinderGeometry(0.065, 0.065, 0.015, 10),
      color: "#e9dcc4",
      at: [0, 0.12, 0],
    },
    ...[-0.12, 0.12].map((x): Part => ({
      geometry: box(0.05, 0.08, 0.05, 0.01),
      color: "#7a5a3c",
      at: [x, 0, 0],
    })),
  ]);
