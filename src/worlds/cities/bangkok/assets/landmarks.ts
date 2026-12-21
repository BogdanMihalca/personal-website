import {
  BoxGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  Matrix4,
  Quaternion,
  Euler,
} from "three";
import {
  createRandom,
  gabled,
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod, turned } from "../../../engine/landmarks";
import { hull } from "../../../engine/shapes";
import { BRIDGE_TOP, deck, RAIL_HEIGHT } from "../plan";

const IVORY = "#f3ecdc";
const GOLD = "#e0a92e";
const WHITE = "#f7f3ea";

/** A square whose corners step in twice, as Thai towers are built */
const notched = (half: number) => {
  const a = half;
  const b = half * 0.82;
  const c = half * 0.62;
  const quarter: [number, number][] = [
    [a, c],
    [b, c],
    [b, b],
    [c, b],
    [c, a],
  ];
  return [0, 1, 2, 3].flatMap((turn) =>
    quarter.map(([x, z]) => {
      const angle = (turn * Math.PI) / 2;
      return new Vector2(
        x * Math.cos(angle) - z * Math.sin(angle),
        x * Math.sin(angle) + z * Math.cos(angle)
      );
    })
  );
};

/** A tower of terraces that get smaller and end in a rounded spire */
const prang = (height: number, radius: number, at: Triple): Part[] => {
  const parts: Part[] = [];
  const BANDS = ["#6fa59b", "#cf8a6b", "#e6c46a", "#8fb3c4"];
  const steps = 9;
  let y = 0;
  for (let i = 0; i < steps; i += 1) {
    const share = i / steps;
    const half = radius * (1 - share * 0.72) ** 1.25;
    const tall = height * 0.066;
    parts.push(
      {
        geometry: slab(notched(half), tall, { bevel: 0.012 }),
        color: i % 2 ? IVORY : "#e9dfc9",
        at: [at[0], at[1] + y, at[2]],
        lamp: 0.5,
      },
      {
        geometry: slab(notched(half * 1.05), tall * 0.24, { bevel: 0.006 }),
        color: BANDS[i % BANDS.length],
        at: [at[0], at[1] + y + tall * 0.86, at[2]],
        lamp: 0.55,
      }
    );
    y += tall;
  }
  parts.push(
    {
      geometry: turned(
        [
          [0.36, 0],
          [0.34, 0.1],
          [0.31, 0.45],
          [0.24, 0.72],
          [0.12, 0.9],
          [0.03, 0.96],
          [0.001, 1],
        ].map(([r, h]) => [r * radius * 0.92, h * (height - y) * 0.86]),
        12
      ),
      color: IVORY,
      at: [at[0], at[1] + y, at[2]],
      lamp: 0.6,
    },
    {
      geometry: new ConeGeometry(radius * 0.05, height * 0.09, 6),
      color: GOLD,
      at: [at[0], at[1] + height * 0.96, at[2]],
      lamp: 1.4,
    }
  );
  return parts;
};

/** Wat Arun, the Temple of Dawn */
export function watArun() {
  const parts: Part[] = [
    { geometry: box(3.5, 0.1, 3.1, 0.03), color: "#ded4bd" },
    { geometry: box(2.7, 0.16, 2.7, 0.03), color: IVORY, at: [0, 0.08, 0] },
    { geometry: box(2.2, 0.16, 2.2, 0.03), color: "#e9dfc9", at: [0, 0.22, 0] },
    ...prang(3.5, 0.82, [0, 0.36, 0]),
  ];
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      parts.push(...prang(1.5, 0.34, [x * 1.02, 0.22, z * 1.02]));
    }
  }
  // Steep stairs on every side, and pavilions between the small towers
  for (let i = 0; i < 4; i += 1) {
    const angle = (i * Math.PI) / 2;
    const x = Math.sin(angle);
    const z = Math.cos(angle);
    for (let step = 0; step < 8; step += 1) {
      const out = 1.16 - step * 0.085;
      parts.push({
        geometry: box(0.24, 0.08 + step * 0.115, 0.1, 0.008),
        color: step % 2 ? "#f8f2e4" : "#e4d9c1",
        at: [x * out, 0.3, z * out],
        turn: [0, angle, 0],
        lamp: 0.4,
      });
    }
    parts.push(
      {
        geometry: box(0.34, 0.3, 0.26, 0.02),
        color: WHITE,
        at: [x * 1.48, 0.08, z * 1.4],
        turn: [0, angle, 0],
        lamp: 0.4,
      },
      {
        geometry: gabled(1.1, 0.1),
        color: "#d7763a",
        at: [x * 1.48, 0.37, z * 1.4],
        size: [0.36, 0.1, 0.32],
        turn: [0, angle + Math.PI / 2, 0],
        lamp: 0.3,
      }
    );
  }
  return paint(parts);
}

/** Three roofs, one over the other, in green with an orange middle */
const thaiHall = (
  width: number,
  depth: number,
  height: number,
  at: Triple,
  turn = 0,
  colors: [string, string] = ["#2f7a52", "#e0762c"]
): Part[] => {
  const place = (x: number, y: number, z: number): Triple => [
    at[0] + x * Math.cos(turn) + z * Math.sin(turn),
    at[1] + y,
    at[2] - x * Math.sin(turn) + z * Math.cos(turn),
  ];
  const parts: Part[] = [
    {
      geometry: box(width, height, depth, 0.03),
      color: WHITE,
      at: place(0, 0, 0),
      turn: [0, turn, 0],
      lamp: 0.35,
    },
  ];
  const columns = Math.round(width / 0.18);
  for (let i = 0; i <= columns; i += 1) {
    for (const side of [-1, 1]) {
      parts.push({
        geometry: new BoxGeometry(0.045, height, 0.045),
        color: i % 2 ? "#e8c667" : WHITE,
        at: place(
          (i / columns - 0.5) * width,
          height / 2,
          side * (depth / 2 + 0.03)
        ),
        turn: [0, turn, 0],
        lamp: 0.7,
      });
    }
  }
  [1, 0.8, 0.58].forEach((share, tier) => {
    const w = width * share + 0.1;
    const y = height + tier * 0.13;
    parts.push(
      {
        geometry: gabled(depth * 25 * (1 - tier * 0.12), 0.05),
        color: colors[0],
        at: place(0, y - 0.02, 0),
        size: [w, 0.02, depth * (1 - tier * 0.12)],
        turn: [0, turn, 0],
        lamp: 0.22,
      },
      {
        geometry: gabled(depth * 25 * (1 - tier * 0.12), 0),
        color: colors[1],
        at: place(0, y + 0.012, 0),
        size: [w * 0.84, 0.02, depth * (1 - tier * 0.12) * 0.86],
        turn: [0, turn, 0],
        lamp: 0.3,
      }
    );
    // Golden horns at both ends of the ridge
    for (const end of [-1, 1]) {
      const ridge = y + 0.02 * depth * 25 * (1 - tier * 0.12);
      parts.push({
        geometry: new ConeGeometry(0.022, 0.2, 5),
        color: GOLD,
        at: place((end * w) / 2, ridge + 0.07, 0),
        turn: [0, turn, end * -0.35],
        lamp: 1.3,
      });
    }
  });
  return parts;
};

/** A golden bell with a long, ringed point */
const chedi = (height: number, at: Triple): Part => ({
  geometry: turned(
    [
      [0.34, 0],
      [0.34, 0.05],
      [0.29, 0.06],
      [0.29, 0.11],
      [0.24, 0.12],
      [0.235, 0.22],
      [0.2, 0.36],
      [0.12, 0.44],
      [0.12, 0.48],
      [0.075, 0.49],
      [0.055, 0.62],
      [0.03, 0.8],
      [0.001, 1],
    ].map(([r, y]) => [r * height, y * height]),
    20
  ),
  color: GOLD,
  at,
  lamp: 0.95,
});

/** The Grand Palace and Wat Phra Kaew behind their white wall */
export function grandPalace() {
  const parts: Part[] = [
    { geometry: box(5, 0.05, 3.1, 0.02), color: "#e4dac4" },
    {
      geometry: box(2, 0.06, 1, 0.02),
      color: "#7da35f",
      at: [-1.2, 0.015, 0.85],
    },
  ];
  // The wall, with its battlements
  for (const [x, z, w, d] of [
    [0, 1.5, 5, 0.07],
    [0, -1.5, 5, 0.07],
    [-2.5, 0, 0.07, 3],
    [2.5, 0, 0.07, 3],
  ]) {
    parts.push({
      geometry: new BoxGeometry(w, 0.26, d),
      color: WHITE,
      at: [x, 0.13, z],
      lamp: 0.45,
    });
    const long = Math.max(w, d);
    const teeth = Math.round(long / 0.16);
    for (let i = 0; i < teeth; i += 1) {
      const off = ((i + 0.5) / teeth - 0.5) * long;
      parts.push({
        geometry: new BoxGeometry(0.075, 0.06, 0.075),
        color: WHITE,
        at: [w > d ? off : x, 0.29, w > d ? z : off],
        lamp: 0.45,
      });
    }
  }
  parts.push(
    // The temple of the Emerald Buddha
    ...thaiHall(1.7, 0.78, 0.55, [1.2, 0.05, 0.62], 0, ["#2f7a52", "#e0762c"]),
    // The throne hall, a cross with a spire
    ...thaiHall(1.7, 0.62, 0.55, [-1.15, 0.05, -0.35], 0, [
      "#c65a2a",
      "#2f7a52",
    ]),
    ...thaiHall(1.25, 0.55, 0.55, [-1.15, 0.05, -0.35], Math.PI / 2, [
      "#c65a2a",
      "#2f7a52",
    ]),
    {
      geometry: turned(
        [
          [0.24, 0],
          [0.2, 0.18],
          [0.16, 0.2],
          [0.13, 0.36],
          [0.09, 0.38],
          [0.06, 0.6],
          [0.02, 0.9],
          [0.001, 1.15],
        ],
        8
      ),
      color: GOLD,
      at: [-1.15, 0.98, -0.35],
      lamp: 1.1,
    },
    chedi(1.75, [0.35, 0.05, -0.75]),
    // The library with its green spire
    {
      geometry: box(0.52, 0.5, 0.52, 0.03),
      color: "#e8c667",
      at: [1.2, 0.05, -0.75],
      lamp: 0.6,
    },
    {
      geometry: turned(
        [
          [0.36, 0],
          [0.27, 0.14],
          [0.25, 0.16],
          [0.17, 0.32],
          [0.15, 0.34],
          [0.08, 0.6],
          [0.02, 1],
          [0.001, 1.3],
        ],
        8
      ),
      color: "#3a8f68",
      at: [1.2, 0.55, -0.75],
      lamp: 0.55,
    },
    // The royal pantheon
    {
      geometry: box(0.5, 0.45, 0.5, 0.03),
      color: "#4a86b0",
      at: [2, 0.05, -0.75],
      lamp: 0.4,
    },
    ...prang(1.3, 0.26, [2, 0.48, -0.75])
  );
  return paint(parts);
}

/** The Rama VIII bridge: one golden pylon that holds the road on a fan of cables */
export function ramaBridge() {
  const parts: Part[] = [];
  const GILT = "#e3a92f";
  // The road, in short pieces that follow its height
  for (let i = 0; i < 40; i += 1) {
    const from = 7.7 - i * 0.24;
    const to = from - 0.24;
    const y = (deck(from) + deck(to)) / 2;
    const tilt = Math.atan2(deck(to) - deck(from), 0.24);
    parts.push({
      geometry: new BoxGeometry(0.72, 0.07, 0.255),
      color: "#cfc9bd",
      at: [0, y - 0.01, (from + to) / 2],
      turn: [tilt, 0, 0],
    });
    for (const x of [-0.37, 0.37]) {
      parts.push({
        geometry: new BoxGeometry(0.035, 0.05, 0.255),
        color: GILT,
        at: [x, y + 0.035, (from + to) / 2],
        turn: [tilt, 0, 0],
        lamp: 1.1,
      });
    }
  }
  const top = new Vector3(0, 4.05, 5.05);
  const beam = (
    from: Vector3,
    to: Vector3,
    radius: number,
    lamp: number,
    sides = 8
  ) => {
    const way = to.clone().sub(from);
    const turn = new Euler().setFromQuaternion(
      new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        way.clone().normalize()
      )
    );
    parts.push({
      geometry: new CylinderGeometry(
        radius,
        radius,
        way.length(),
        sides
      ).applyMatrix4(new Matrix4()),
      color: GILT,
      at: from.clone().lerp(to, 0.5).toArray() as Triple,
      turn: [turn.x, turn.y, turn.z],
      lamp,
    });
  };
  const fork = new Vector3(0, 2.4, 5.05);
  for (const x of [-0.56, 0.56]) {
    beam(new Vector3(x, -0.4, 5.05), new Vector3(x, 0.7, 5.05), 0.1, 0.8);
    beam(new Vector3(x, 0.66, 5.05), fork, 0.09, 0.8);
  }
  beam(fork.clone().setY(2.3), top, 0.11, 0.9);
  parts.push({
    geometry: new ConeGeometry(0.13, 0.42, 8),
    color: "#f0c24d",
    at: [0, 4.24, 5.05],
    lamp: 2,
  });
  for (let i = 0; i < 11; i += 1) {
    const from = new Vector3(0, 2.6 + i * 0.13, 5.05);
    const z = 4.25 - i * 0.37;
    for (const x of [-0.36, 0.36]) {
      beam(from, new Vector3(x, deck(z) + 0.05, z), 0.011, 1.3, 4);
    }
    if (i % 2) continue;
    beam(from, new Vector3(0, 0.12, 6.1 + i * 0.16), 0.014, 1.3, 4);
  }
  // A pier on the far bank
  parts.push({
    geometry: box(0.6, BRIDGE_TOP + 0.4, 0.16, 0.03),
    color: "#cfc9bd",
    at: [0, -0.45, 0.9],
  });
  return paint(parts);
}

/** Lamps above 2 are the rooms one sees through the missing pixels */
export function mahanakhon() {
  const parts: Part[] = [];
  const random = createRandom(9);
  const SIZE = 7;
  const FLOORS = 42;
  const cell = 0.17;
  const tall = 0.165;
  const missing = (i: number, k: number, floor: number) => {
    if (floor < 5 || floor > FLOORS - 3) return false;
    const angle = Math.atan2(k - (SIZE - 1) / 2, i - (SIZE - 1) / 2);
    const ribbon = (floor / FLOORS) * Math.PI * 2.4 - 1.9;
    const away = Math.abs(
      Math.atan2(Math.sin(angle - ribbon), Math.cos(angle - ribbon))
    );
    const seed = Math.sin(i * 12.9 + k * 78.2 + Math.floor(floor / 2) * 37.7);
    const wobble = (seed * 43758.5) % 1;
    return away < 0.42 + Math.abs(wobble) * 0.5;
  };
  const edge = (i: number, k: number, ring: number) =>
    Math.min(i, k, SIZE - 1 - i, SIZE - 1 - k) === ring;
  for (let floor = 0; floor < FLOORS; floor += 1) {
    for (let i = 0; i < SIZE; i += 1) {
      for (let k = 0; k < SIZE; k += 1) {
        const open = missing(i, k, floor);
        const at: Triple = [
          (i - (SIZE - 1) / 2) * cell,
          (floor + 0.5) * tall,
          (k - (SIZE - 1) / 2) * cell,
        ];
        if (edge(i, k, 0) && !open) {
          parts.push({
            geometry: new BoxGeometry(cell * 0.97, tall * 0.94, cell * 0.97),
            color: random() > 0.5 ? "#7fa3bb" : "#8fb2c8",
            at,
            lamp: random() > 0.62 ? 0.9 : 0.12,
          });
        } else if (edge(i, k, 1)) {
          parts.push({
            geometry: new BoxGeometry(cell, tall * 0.8, cell),
            color: random() > 0.3 ? "#f0b45e" : "#d98d3d",
            at,
            lamp: 2.4,
          });
        }
      }
    }
  }
  const height = FLOORS * tall;
  parts.push(
    // The SkyWalk: a terrace of glass
    {
      geometry: box(1.24, 0.04, 1.24, 0.01),
      color: "#dff1f6",
      at: [0, height, 0],
      lamp: 1.4,
    },
    {
      geometry: box(0.6, 0.26, 0.6, 0.03),
      color: "#a9c3d2",
      at: [-0.1, height + 0.03, -0.1],
      lamp: 1,
    },
    // The low cube beside it
    {
      geometry: box(0.8, 0.8, 0.8, 0.03),
      color: "#94b4c6",
      at: [-1.15, 0, 0.35],
      lamp: 0.7,
    }
  );
  return paint(parts);
}

/** State Tower: balconies all the way up to a golden dome */
export function stateTower() {
  const STONE = "#eee3cf";
  const parts: Part[] = [
    { geometry: box(1.5, 0.7, 1.3, 0.04), color: "#e2d5bd", lamp: 0.4 },
  ];
  const wings: [number, number, number, number, number][] = [
    [0, 0, 0.85, 0.85, 4],
    [-0.42, 0.12, 0.45, 0.7, 3.4],
    [0.42, 0.12, 0.45, 0.7, 3.4],
  ];
  for (const [x, z, w, d, height] of wings) {
    parts.push({
      geometry: box(w, height, d, 0.03),
      color: STONE,
      at: [x, 0, z],
      lamp: 0.12,
    });
    for (let y = 0.85; y < height - 0.05; y += 0.17) {
      parts.push(
        {
          geometry: new BoxGeometry(w + 0.05, 0.035, d + 0.05),
          color: "#fbf4e6",
          at: [x, y, z],
          lamp: 0.15,
        },
        {
          geometry: new BoxGeometry(w * 0.78, 0.075, d + 0.02),
          color: "#53677a",
          at: [x, y + 0.075, z],
          lamp: Math.sin(y * 91 + x * 17) > -0.2 ? 2.2 : 0.3,
        }
      );
    }
  }
  // The rotunda with its columns, and the bar around it
  parts.push(
    {
      geometry: new CylinderGeometry(0.5, 0.5, 0.05, 28),
      color: "#fbf4e6",
      at: [0, 4.03, 0],
      lamp: 1.4,
    },
    {
      geometry: new CylinderGeometry(0.24, 0.24, 0.42, 20),
      color: "#f2d9a2",
      at: [0, 4.24, 0],
      lamp: 1.8,
    },
    {
      geometry: turned(
        [
          [0.42, 0],
          [0.42, 0.04],
          [0.36, 0.06],
          [0.35, 0.16],
          [0.28, 0.32],
          [0.14, 0.43],
          [0.05, 0.47],
          [0.045, 0.56],
          [0.001, 0.72],
        ],
        28
      ),
      color: GOLD,
      at: [0, 4.44, 0],
      lamp: 1.3,
    }
  );
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    parts.push({
      geometry: rod(0.024, 0.42),
      color: "#fffaf0",
      at: [Math.cos(angle) * 0.36, 4.24, Math.sin(angle) * 0.36],
      lamp: 1.1,
    });
  }
  return paint(parts);
}

/** One tent of the market with its table. The instance colours the cloth. */
export const tent = () =>
  paint([
    {
      geometry: new ConeGeometry(0.235, 0.17, 4).rotateY(Math.PI / 4),
      color: "#ffffff",
      at: [0, 0.385, 0],
      lamp: 0.6,
    },
    {
      geometry: new BoxGeometry(0.33, 0.05, 0.33),
      color: "#f4f4f4",
      at: [0, 0.285, 0],
      lamp: 0.75,
    },
    ...[-0.15, 0.15].flatMap((x) =>
      [-0.15, 0.15].map((z): Part => ({
        geometry: new BoxGeometry(0.012, 0.27, 0.012),
        color: "#c9c9c9",
        at: [x, 0.135, z],
      }))
    ),
  ]);
/** What stands under it: a table full of food and a warm bulb */
export const stall = () =>
  paint([
    {
      geometry: box(0.22, 0.1, 0.13, 0.01),
      color: "#a8744a",
      at: [0, 0, 0.03],
      lamp: 1.2,
    },
    ...["#e4572e", "#7ab648", "#f2c230"].map((color, i): Part => ({
      geometry: new SphereGeometry(0.028, 6, 5),
      color,
      at: [-0.07 + i * 0.07, 0.12, 0.03],
      lamp: 1.6,
    })),
    {
      geometry: new SphereGeometry(0.026, 6, 5),
      color: "#ffdf9e",
      at: [0, 0.24, 0],
      lamp: 4,
    },
  ]);

/** A station over the street: platforms under a long, curved roof. Along +z. */
export function station() {
  const parts: Part[] = [];
  for (const x of [-1, 1]) {
    parts.push(
      {
        geometry: box(0.26, 0.1, 2.9, 0.02),
        color: "#d9dde0",
        at: [x * 0.42, 0, 0],
      },
      {
        geometry: box(0.03, 0.12, 2.9, 0.01),
        color: "#2c9a4a",
        at: [x * 0.56, 0.08, 0],
        lamp: 1.2,
      },
      {
        geometry: box(0.5, 0.035, 3, 0.012),
        color: "#f4f6f7",
        at: [x * 0.43, 0.63, 0],
        turn: [0, 0, x * 0.24],
        lamp: 0.55,
      },
      // Stairs to the street
      {
        geometry: box(0.16, 0.05, 1.5, 0.01),
        color: "#c3c8cb",
        at: [x * 0.72, -0.52, 1.05],
        turn: [0.72, 0, 0],
      }
    );
    for (const z of [-1.2, -0.4, 0.4, 1.2]) {
      parts.push(
        {
          geometry: rod(0.018, 0.56),
          color: "#8d979e",
          at: [x * 0.5, 0.36, z],
        },
        {
          geometry: new BoxGeometry(0.1, 0.025, 0.34),
          color: "#fff4d8",
          at: [x * 0.42, 0.56, z],
          lamp: 2.6,
        }
      );
    }
  }
  return paint(parts).translate(0, RAIL_HEIGHT, 0);
}

/** One car of the skytrain, white over blue, with doors that glow */
export const skyCar = () =>
  paint([
    {
      geometry: slab(rectangle(0.27, 0.8, 0.06), 0.27, { bevel: 0.05 }),
      color: "#f7f8f8",
      at: [0, 0.03, 0],
    },
    {
      geometry: new BoxGeometry(0.276, 0.085, 0.74),
      color: "#33475c",
      at: [0, 0.2, 0],
      lamp: 2.4,
    },
    {
      geometry: new BoxGeometry(0.278, 0.045, 0.8),
      color: "#2058b8",
      at: [0, 0.095, 0],
      lamp: 0.7,
    },
    ...[-0.24, 0, 0.24].map((z): Part => ({
      geometry: new BoxGeometry(0.284, 0.17, 0.085),
      color: "#ffe7ae",
      at: [0, 0.17, z],
      lamp: 1.9,
    })),
    ...[-0.08, 0.08].map((x): Part => ({
      geometry: new SphereGeometry(0.02, 6, 5),
      color: "#fff7dd",
      at: [x, 0.09, 0.4],
      lamp: 4,
    })),
  ]);

/** A dinner cruise: two decks, all lit */
export const barge = () =>
  paint([
    { geometry: hull(0.52, 2.2, 0.2), color: "#7a3f2c" },
    {
      geometry: slab(rectangle(0.42, 1.5, 0.08), 0.16, { bevel: 0.02 }),
      color: "#ffd48a",
      at: [0, 0.18, -0.1],
      lamp: 1.7,
    },
    {
      geometry: slab(rectangle(0.46, 1.56, 0.08), 0.03, { bevel: 0.01 }),
      color: "#f6efe0",
      at: [0, 0.34, -0.1],
    },
    {
      geometry: slab(rectangle(0.36, 1.1, 0.08), 0.13, { bevel: 0.02 }),
      color: "#ffc46b",
      at: [0, 0.37, -0.2],
      lamp: 1.7,
    },
    {
      geometry: gabled(6, 0.06),
      color: "#b8452f",
      at: [0, 0.5, -0.2],
      size: [1.2, 0.02, 0.44],
      turn: [0, Math.PI / 2, 0],
      lamp: 0.3,
    },
    ...Array.from({ length: 12 }, (_, i): Part => ({
      geometry: new SphereGeometry(0.02, 6, 5),
      color: i % 2 ? "#ffd58a" : "#ff8f6b",
      at: [i % 2 ? 0.24 : -0.24, 0.42, -0.85 + i * 0.13],
      lamp: 3.5,
    })),
  ]);

/** Wooden boards on posts, out into the river along +z */
export const pier = () => {
  const parts: Part[] = [
    { geometry: box(0.36, 0.05, 1.15, 0.01), color: "#a57b4f" },
    {
      geometry: box(1, 0.05, 0.34, 0.01),
      color: "#b08658",
      at: [0, 0, 0.6],
    },
    {
      geometry: gabled(9, 0.08),
      color: "#c65d3b",
      at: [0, 0.4, 0.6],
      size: [0.8, 0.02, 0.36],
      lamp: 0.3,
    },
    {
      geometry: new SphereGeometry(0.03, 8, 6),
      color: "#ffdf9e",
      at: [0, 0.33, 0.6],
      lamp: 3.6,
    },
  ];
  for (const x of [-0.34, 0.34]) {
    for (const z of [0.46, 0.74]) {
      parts.push({
        geometry: rod(0.018, 0.75),
        color: "#7a5a3c",
        at: [x, 0.05, z],
      });
    }
  }
  return paint(parts);
};

/** A cart for iced coffee, under an umbrella */
export const cart = () =>
  paint([
    {
      geometry: box(0.52, 0.24, 0.28, 0.02),
      color: "#2f9a94",
      at: [0, 0.08, 0],
      lamp: 0.7,
    },
    {
      geometry: box(0.56, 0.03, 0.32, 0.01),
      color: "#f6efe0",
      at: [0, 0.32, 0],
      lamp: 0.8,
    },
    ...[-0.17, 0.17].map((x): Part => ({
      geometry: new TorusGeometry(0.075, 0.018, 6, 14),
      color: "#2a3340",
      at: [x, 0.08, 0.15],
    })),
    { geometry: rod(0.013, 0.66), color: "#f6f3ec", at: [0, 0.62, 0] },
    {
      geometry: new ConeGeometry(0.46, 0.18, 8),
      color: "#f2a13a",
      at: [0, 0.95, 0],
      lamp: 0.9,
    },
    ...[-0.16, -0.05, 0.06].map((x): Part => ({
      geometry: new CylinderGeometry(0.03, 0.022, 0.1, 8),
      color: "#d9873f",
      at: [x, 0.4, 0.05],
      lamp: 1.2,
    })),
    {
      geometry: new SphereGeometry(0.035, 8, 6),
      color: "#ffdf9e",
      at: [0.16, 0.76, 0.06],
      lamp: 4,
    },
  ]);

/** Banana leaves folded into a lotus, with flowers and a candle */
export const krathong = () =>
  paint([
    {
      geometry: new CylinderGeometry(0.1, 0.075, 0.04, 14),
      color: "#3f7d43",
      at: [0, 0.02, 0],
      lamp: 0.25,
    },
    ...Array.from({ length: 8 }, (_, i): Part => {
      const angle = (i / 8) * Math.PI * 2;
      return {
        geometry: new ConeGeometry(0.036, 0.09, 5).rotateX(0.55),
        color: i % 2 ? "#ff9fc4" : "#ffc4d9",
        at: [Math.sin(angle) * 0.075, 0.07, Math.cos(angle) * 0.075],
        turn: [0, angle, 0],
        lamp: 0.9,
      };
    }),
    {
      geometry: new CylinderGeometry(0.013, 0.013, 0.09, 6),
      color: "#fff3d0",
      at: [0, 0.085, 0],
      lamp: 1.2,
    },
    {
      geometry: new SphereGeometry(0.024, 8, 6).scale(1, 1.7, 1),
      color: "#ffb03a",
      at: [0, 0.16, 0],
      lamp: 3,
    },
  ]);
