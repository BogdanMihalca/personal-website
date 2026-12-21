import {
  BoxGeometry,
  CylinderGeometry,
  LatheGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import {
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "../../../engine/clay";
import { box, rod } from "../../../engine/landmarks";

const BLUE = "#1c4f9c";
const GARNET = "#a3264a";
/** It is longer than it is wide */
const LONG: Triple = [1.16, 1, 0.94];

const bowl = (
  profile: [radius: number, y: number][],
  color: string,
  lamp = 0
) =>
  ({
    geometry: new LatheGeometry(
      profile.map(([radius, y]) => new Vector2(radius, y)),
      56
    ),
    color,
    size: LONG,
    lamp,
  }) satisfies Part;

/** The pitch, the two tiers that are finished and the ring for the roof */
export function stadium() {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(3.5, 3, 0.5), 0.03, { bevel: 0.01 }),
      color: "#ded5c4",
    },
    // The outside: concrete with an open gallery
    bowl(
      [
        [1.14, 0],
        [1.24, 0.3],
        [1.24, 0.34],
      ],
      "#cfc6b6",
      0.2
    ),
    bowl(
      [
        [1.24, 0.3],
        [1.3, 0.56],
        [1.3, 0.6],
        [1.18, 0.6],
      ],
      "#e2dbcd",
      0.4
    ),
    // The two lower tiers, blue and garnet
    bowl(
      [
        [0.92, 0.27],
        [0.56, 0.06],
      ],
      BLUE,
      0.25
    ),
    bowl(
      [
        [1.18, 0.6],
        [0.94, 0.34],
        [0.92, 0.27],
      ],
      GARNET,
      0.25
    ),
    // Two rings of boxes between them
    bowl(
      [
        [0.945, 0.36],
        [0.935, 0.3],
      ],
      "#fff0cf",
      1.8
    ),
    {
      geometry: box(1.05, 0.02, 0.68, 0.004),
      color: "#4d9a45",
      at: [0, 0.045, 0],
      lamp: 0.35,
    },
  ];
  for (let i = 0; i < 6; i += 1)
    parts.push({
      geometry: new BoxGeometry(0.086, 0.004, 0.64),
      color: "#5cab52",
      at: [-0.43 + i * 0.172, 0.067, 0],
      lamp: 0.35,
    });
  // The lines and the goals
  const chalk = (size: Triple, at: Triple): Part => ({
    geometry: new BoxGeometry(...size),
    color: "#ffffff",
    at,
    lamp: 0.6,
  });
  parts.push(
    chalk([0.012, 0.004, 0.62], [0, 0.071, 0]),
    ...[-0.31, 0.31].map((z) => chalk([0.98, 0.004, 0.012], [0, 0.071, z])),
    ...[-0.49, 0.49].flatMap((x) => [
      chalk([0.012, 0.004, 0.62], [x, 0.071, 0]),
      chalk([0.012, 0.004, 0.32], [x * 0.7, 0.071, 0]),
      chalk([0.02, 0.05, 0.12], [x * 1.03, 0.09, 0]),
    ]),
    {
      geometry: new TorusGeometry(0.09, 0.006, 4, 24).rotateX(Math.PI / 2),
      color: "#ffffff",
      at: [0, 0.071, 0],
      lamp: 0.6,
    }
  );
  // The third tier stands as a frame, and on it lies the closed steel ring
  for (let i = 0; i < 46; i += 1) {
    const angle = (i / 46) * Math.PI * 2;
    const [x, z] = [Math.cos(angle) * LONG[0], Math.sin(angle) * LONG[2]];
    parts.push(
      {
        geometry: rod(0.012, 0.4),
        color: "#bfc4c4",
        at: [x * 1.36, 0.78, z * 1.36],
        turn: [Math.sin(angle) * 0.2, 0, -Math.cos(angle) * 0.2],
      },
      {
        geometry: box(0.24, 0.02, 0.05, 0.004),
        color: "#c9c2b4",
        at: [x * 1.26, 0.7, z * 1.26],
        turn: [0, -angle, 0.55],
      }
    );
  }
  parts.push(
    {
      geometry: new TorusGeometry(1.4, 0.034, 8, 72).rotateX(Math.PI / 2),
      color: "#eef0ee",
      at: [0, 1, 0],
      size: LONG,
      lamp: 0.5,
    },
    {
      geometry: new TorusGeometry(1.33, 0.012, 6, 72).rotateX(Math.PI / 2),
      color: "#9aa4a8",
      at: [0, 0.86, 0],
      size: LONG,
    }
  );
  // The 92 places on the ring where the cables of the roof will hold
  for (let i = 0; i < 92; i += 1) {
    const angle = (i / 92) * Math.PI * 2;
    parts.push({
      geometry: new BoxGeometry(0.07, 0.014, 0.014),
      color: "#7b868b",
      at: [
        Math.cos(angle) * 1.36 * LONG[0],
        1.02,
        Math.sin(angle) * 1.36 * LONG[2],
      ],
      turn: [0, -angle, 0],
    });
  }
  return paint(parts);
}

/** The roof to come: white and light, with a hole over the pitch */
export const stadiumRoof = () =>
  paint([
    bowl(
      [
        [1.52, 0.16],
        [1.42, 0.24],
        [0.9, 0.1],
        [0.52, 0.02],
      ],
      "#ffffff",
      0.3
    ),
    bowl(
      [
        [0.52, 0],
        [0.9, 0.08],
        [1.42, 0.22],
        [1.52, 0.15],
      ],
      "#eef3f5",
      0.4
    ),
  ]);
export const roofCables = () =>
  paint(
    Array.from({ length: 92 }, (_, i): Part => {
      const angle = (i / 92) * Math.PI * 2;
      const middle = 0.97;
      return {
        geometry: new BoxGeometry(0.92, 0.008, 0.008),
        color: "#6d7b82",
        at: [
          Math.cos(angle) * middle * LONG[0],
          0.15,
          Math.sin(angle) * middle * LONG[2],
        ],
        turn: [0, -angle, 0.24],
      };
    })
  );
/** The light around the roof on a night with a match */
export const matchRibbon = () =>
  paint([
    {
      geometry: new TorusGeometry(1.53, 0.03, 6, 80).rotateX(Math.PI / 2),
      color: "#ffffff",
      size: LONG,
      lamp: 1,
    },
    {
      geometry: new TorusGeometry(1.3, 0.022, 6, 80).rotateX(Math.PI / 2),
      color: "#ffffff",
      at: [0, -0.56, 0],
      size: LONG,
      lamp: 1,
    },
  ]);

/** Palau Blaugrana: a white hall under a shell, next to the stadium */
export const palau = () =>
  paint([
    {
      geometry: slab(rectangle(1.7, 1.4, 0.2), 0.03, { bevel: 0.01 }),
      color: "#ded5c4",
    },
    {
      geometry: new CylinderGeometry(0.5, 0.52, 0.2, 32),
      color: "#f6f4ee",
      at: [-0.2, 0.12, 0],
      size: [1.15, 1, 0.85],
      lamp: 0.3,
    },
    {
      geometry: new SphereGeometry(0.5, 30, 8, 0, 6.3, 0, 1.57).scale(
        1.15,
        0.34,
        0.85
      ),
      color: "#ffffff",
      at: [-0.2, 0.22, 0],
      lamp: 0.2,
    },
    {
      geometry: new CylinderGeometry(0.505, 0.51, 0.04, 32),
      color: "#54707a",
      at: [-0.2, 0.14, 0],
      size: [1.15, 1, 0.85],
      lamp: 1.6,
    },
    // The shop and the museum
    {
      geometry: box(0.36, 0.2, 0.56, 0.02),
      color: BLUE,
      at: [0.58, 0.02, 0],
      lamp: 0.7,
    },
    {
      geometry: box(0.37, 0.06, 0.57, 0.01),
      color: GARNET,
      at: [0.58, 0.1, 0],
      lamp: 0.7,
    },
    // And the flags of the club
    ...[-0.45, -0.15, 0.15, 0.45].flatMap((z): Part[] => [
      { geometry: rod(0.009, 0.52), color: "#cfd3d3", at: [0.84, 0.26, z] },
      ...[BLUE, GARNET, BLUE].map((color, i): Part => ({
        geometry: new BoxGeometry(0.2, 0.045, 0.01),
        color,
        at: [0.94, 0.49 - i * 0.045, z],
        lamp: 0.7,
      })),
    ]),
  ]);
