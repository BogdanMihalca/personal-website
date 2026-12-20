import {
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  LatheGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
} from "three";
import type { LandmarkKind } from "@/scenes/types";
import {
  createRandom,
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "./clay";
import { hull, jetParts, yachtParts } from "./shapes";

export const box = (
  width: number,
  height: number,
  depth: number,
  bevel = Math.min(width, height, depth) * 0.3
) => slab(rectangle(width, depth), height, { bevel });

export const turned = (profile: [radius: number, y: number][], sides = 20) =>
  new LatheGeometry(
    profile.map(([radius, y]) => new Vector2(radius, y)),
    sides
  );

export const rod = (radius: number, length: number) =>
  new CylinderGeometry(radius, radius, length, 8);

/** Every landmark is one geometry, standing on y = 0. */
export const landmarkShapes: Record<LandmarkKind, () => BufferGeometry> = {
  // A nave with bell towers on both fronts around the tall central tower
  spires() {
    const STONE = ["#d9bd93", "#cfae80", "#e2c9a2"];
    const parts: Part[] = [
      { geometry: box(2.2, 1, 1.15, 0.16), color: STONE[1] },
      {
        geometry: slab(rectangle(1.9, 0.8), 0.6, { bevel: 0.2, taper: 0.5 }),
        color: "#b98a62",
        at: [0, 0.95, 0],
      },
      { geometry: box(0.8, 1.25, 1.7, 0.18), color: STONE[0], at: [0.1, 0, 0] },
    ];
    const tower = (
      x: number,
      z: number,
      height: number,
      radius: number,
      tip: string
    ) => {
      const shade = STONE[parts.length % 3];
      parts.push(
        {
          geometry: turned(
            [
              [1, 0],
              [0.98, 0.3],
              [0.86, 0.55],
              [0.64, 0.76],
              [0.36, 0.91],
              [0.14, 0.985],
              [0.001, 1],
            ].map(([r, y]) => [r * radius, y * height]),
            14
          ),
          color: shade,
          at: [x, 0, z],
          lamp: 0.16,
        },
        // The openings of the belfry, lit from inside at night
        ...[0.5, 0.6, 0.7].map((y): Part => ({
          geometry: new TorusGeometry(
            radius * (0.93 - (y - 0.5) * 0.95),
            radius * 0.075,
            5,
            14
          ).rotateX(Math.PI / 2),
          color: "#a97f55",
          at: [x, y * height, z],
          lamp: 0.9,
        })),
        {
          geometry: new SphereGeometry(radius * 0.36, 10, 8),
          color: tip,
          at: [x, height + radius * 0.14, z],
          lamp: 0.5,
        }
      );
    };
    [-0.82, -0.29, 0.29, 0.82].forEach((x, i) => {
      const inner = i === 1 || i === 2;
      tower(x, 0.72, inner ? 3.2 : 2.7, 0.2, "#c65d3b");
      tower(x, -0.72, inner ? 2.95 : 2.5, 0.19, "#d9a441");
    });
    for (const [x, z] of [
      [0.52, 0.32],
      [0.52, -0.32],
      [-0.26, 0.32],
      [-0.26, -0.32],
    ]) {
      tower(x, z, 3.75, 0.19, "#f3ead6");
    }
    tower(-0.66, 0, 3.9, 0.27, "#9cc4d6");
    tower(0.13, 0, 4.9, 0.42, "#f3ead6");
    // The cross that finished the tallest tower
    for (const size of [
      [0.1, 0.56, 0.1],
      [0.38, 0.1, 0.1],
      [0.1, 0.1, 0.38],
    ] as Triple[]) {
      parts.push({
        geometry: box(...size, 0.03),
        color: "#fbf6ea",
        at: [0.13, 5.2 + (0.56 - size[1]) / 2, 0],
        lamp: 1.4,
      });
    }
    return paint(parts);
  },

  // Red at the foot, blue at the top, in uneven panes that light up in rings
  bullet() {
    const RINGS = 30;
    const body = turned(
      Array.from({ length: RINGS + 1 }, (_, i) => {
        const t = i / RINGS;
        return [0.72 * Math.sqrt(Math.max(0, 1 - t ** 3.1)) + 0.001, t * 4.3];
      }),
      28
    ).toNonIndexed();
    const random = createRandom(3);
    const { position } = body.attributes;
    const red = new Color("#c9474b");
    const blue = new Color("#4f8fce");
    const pane = new Color();
    const colors: number[] = [];
    const lamps: number[] = [];
    for (let i = 0; i < position.count; i += 6) {
      let low = Infinity;
      for (let k = 0; k < 6; k += 1) low = Math.min(low, position.getY(i + k));
      const share = (low / 4.3) * 1.3 - 0.1 + (random() - 0.5) * 0.42;
      pane
        .lerpColors(red, blue, Math.min(1, Math.max(0, share)))
        .offsetHSL(0, 0, (random() - 0.5) * 0.08);
      const ring = Math.round(low / (4.3 / RINGS));
      for (let k = 0; k < 6; k += 1) {
        colors.push(pane.r, pane.g, pane.b);
        lamps.push(ring % 3 ? 0.75 : 1.9);
      }
    }
    body
      .setAttribute("color", new Float32BufferAttribute(colors, 3))
      .setAttribute("lamp", new Float32BufferAttribute(lamps, 1));
    return paint([
      { geometry: body },
      {
        geometry: turned(
          [
            [1.05, 0],
            [1.05, 0.05],
            [0.95, 0.1],
            [0.001, 0.1],
          ],
          24
        ),
        color: "#d8d2c4",
      },
    ]);
  },

  // A straight back edge and a curved front, on its breakwater
  sail() {
    const HEIGHT = 4.3;
    const TURN = -0.5;
    /** Width of the sail at a height */
    const width = (t: number) => 1.7 * Math.sqrt(1 - (t * 0.97) ** 2.1);
    const outline = new Shape();
    outline.moveTo(0, 0);
    for (let i = 0; i <= 22; i += 1) {
      const t = i / 22;
      outline.lineTo(width(t), t * HEIGHT);
    }
    outline.lineTo(0, HEIGHT);
    const parts: Part[] = [
      {
        geometry: slab(rectangle(3.6, 2.2, 0.8, 5), 0.42, { bevel: 0.12 }),
        color: "#d9cdb8",
        at: [0, -0.28, 0],
      },
      {
        geometry: box(2.3, 0.34, 1.15, 0.1),
        color: "#eef1f0",
        at: [0.15, 0.12, 0],
        lamp: 0.25,
      },
      {
        geometry: new ExtrudeGeometry(outline, {
          depth: 0.4,
          bevelSize: 0.05,
          bevelThickness: 0.05,
          bevelSegments: 3,
          curveSegments: 4,
        }).translate(-0.8, 0, -0.2),
        color: "#b9d0db",
        at: [0, 0.4, 0],
        turn: [0, TURN, 0],
        lamp: 0.22,
      },
    ];
    const FLOORS = 13;
    for (let floor = 1; floor < FLOORS; floor += 1) {
      const t = floor / FLOORS;
      const reach = width(t) + 0.03;
      parts.push({
        geometry: box(reach, 0.06, 0.53, 0.015).translate(
          reach / 2 - 0.8,
          0,
          0
        ),
        color: floor % 2 ? "#6f93a6" : "#7fa2b3",
        at: [0, 0.4 + t * HEIGHT, 0],
        turn: [0, TURN, 0],
        lamp: floor % 3 ? 0.7 : 1.6,
      });
    }
    return paint(parts);
  },

  // Low walls with four corner bastions and a watchtower
  fortress() {
    const parts: Part[] = [
      { geometry: box(2, 0.36, 1.3, 0.08), color: "#d3b78e", lamp: 0.2 },
      {
        geometry: box(1.2, 0.26, 0.7, 0.07),
        color: "#e0c8a2",
        at: [0, 0.34, 0],
        lamp: 0.3,
      },
      {
        geometry: box(0.3, 0.75, 0.3, 0.06),
        color: "#d9bd93",
        at: [0.3, 0.5, 0],
        lamp: 0.5,
      },
    ];
    for (const x of [-1, 1]) {
      for (const z of [-0.65, 0.65]) {
        parts.push({
          geometry: turned([
            [0.34, 0],
            [0.28, 0.4],
            [0.24, 0.46],
            [0.001, 0.46],
          ]),
          color: "#c9ac82",
          at: [x, 0, z],
        });
      }
    }
    return paint(parts);
  },

  // Columbus on his iron column, pointing out to sea
  column() {
    const IRON = "#8d8371";
    const parts: Part[] = [
      {
        geometry: turned(
          [
            [0.62, 0],
            [0.62, 0.07],
            [0.52, 0.1],
            [0.5, 0.17],
            [0.36, 0.22],
            [0.32, 0.46],
            [0.36, 0.52],
            [0.2, 0.58],
            [0.1, 0.72],
            [0.085, 2.3],
            [0.17, 2.42],
            [0.19, 2.5],
            [0.1, 2.56],
            [0.11, 2.68],
            [0.001, 2.74],
          ],
          18
        ),
        color: "#cdbb9c",
        lamp: 0.35,
      },
      // Coat, head and the arm
      {
        geometry: turned([
          [0.1, 0],
          [0.075, 0.2],
          [0.085, 0.36],
          [0.03, 0.43],
          [0.001, 0.43],
        ]),
        color: IRON,
        at: [0, 2.72, 0],
        lamp: 0.6,
      },
      {
        geometry: new SphereGeometry(0.055, 10, 8),
        color: IRON,
        at: [0, 3.2, 0],
        lamp: 0.6,
      },
      {
        geometry: new CapsuleGeometry(0.026, 0.28, 4, 8),
        color: IRON,
        at: [0.12, 3.1, 0.12],
        turn: [Math.PI / 2 - 0.25, 0, -0.75],
        lamp: 0.6,
      },
    ];
    // The lions at his feet
    for (let i = 0; i < 4; i += 1) {
      const angle = (i * Math.PI) / 2 + 0.78;
      parts.push({
        geometry: new CapsuleGeometry(0.06, 0.14, 3, 8).rotateX(Math.PI / 2),
        color: "#5d574c",
        at: [Math.sin(angle) * 0.56, 0.16, Math.cos(angle) * 0.56],
        turn: [0, angle, 0],
      });
    }
    return paint(parts);
  },

  // The church on the summit, with the big wheel of the funfair next to it
  temple() {
    const WHITE = "#f1ebdf";
    const parts: Part[] = [
      { geometry: box(1.15, 0.5, 0.85, 0.1), color: "#d0ae84", lamp: 0.3 },
      {
        geometry: box(0.7, 0.55, 0.6, 0.1),
        color: WHITE,
        at: [0, 0.46, 0],
        lamp: 0.5,
      },
      {
        geometry: turned([
          [0.22, 0],
          [0.2, 0.4],
          [0.08, 0.85],
          [0.001, 0.95],
        ]),
        color: WHITE,
        at: [0, 0.95, 0],
        lamp: 0.6,
      },
      {
        geometry: new CapsuleGeometry(0.05, 0.16, 4, 8),
        color: "#d9a441",
        at: [0, 2, 0],
        lamp: 1.2,
      },
      {
        geometry: new TorusGeometry(0.52, 0.045, 8, 28),
        color: "#c65d3b",
        at: [1.3, 0.62, 0.1],
        lamp: 1.4,
      },
    ];
    for (const x of [-0.28, 0.28]) {
      for (const z of [-0.2, 0.2]) {
        parts.push({
          geometry: new ConeGeometry(0.1, 0.5, 12),
          color: WHITE,
          at: [x, 1.2, z],
          lamp: 0.5,
        });
      }
    }
    for (let i = 0; i < 4; i += 1) {
      const angle = (i * Math.PI) / 4;
      parts.push({
        geometry: rod(0.015, 1.02),
        color: "#f3ead6",
        at: [1.3, 0.62, 0.1],
        turn: [0, 0, angle],
        lamp: 0.8,
      });
      for (const end of [0, Math.PI]) {
        parts.push({
          geometry: new SphereGeometry(0.075, 8, 6),
          color: i % 2 ? "#d9a441" : "#1f7a8c",
          at: [
            1.3 + Math.sin(angle + end) * 0.52,
            0.62 + Math.cos(angle + end) * 0.52,
            0.1,
          ],
          lamp: 1.2,
        });
      }
    }
    return paint(parts);
  },

  mast: () =>
    paint([
      {
        geometry: turned([
          [0.1, 0],
          [0.055, 1.9],
          [0.05, 3.2],
          [0.012, 4.2],
          [0.001, 4.2],
        ]),
        color: "#eef0ee",
      },
      {
        geometry: turned([
          [0.05, 0],
          [0.3, 0.12],
          [0.36, 0.3],
          [0.33, 0.62],
          [0.06, 0.74],
        ]),
        color: "#cfd9dd",
        at: [0, 2.1, 0],
        lamp: 0.8,
      },
      {
        geometry: new SphereGeometry(0.07, 10, 8),
        color: "#ff3b30",
        at: [0, 4.24, 0],
        lamp: 2,
      },
    ]),

  // A steel tower of the cable car, with the station on top
  pylon() {
    const STEEL = "#9aa7ae";
    const HEIGHT = 3.1;
    const parts: Part[] = [];
    const lean = 0.075;
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) {
        parts.push({
          geometry: rod(0.03, HEIGHT),
          color: STEEL,
          at: [x * 0.2, HEIGHT / 2, z * 0.2],
          turn: [-z * lean, 0, x * lean],
        });
      }
    }
    for (let level = 0; level < 6; level += 1) {
      const y = 0.25 + level * 0.48;
      const half = 0.31 - (y / HEIGHT) * 0.23;
      for (let side = 0; side < 4; side += 1) {
        parts.push({
          geometry: rod(0.016, half * 2.5)
            .rotateZ(Math.PI / 2 - (level % 2 ? 0.62 : -0.62))
            .translate(0, 0, half),
          color: STEEL,
          at: [0, y, 0],
          turn: [0, (side * Math.PI) / 2, 0],
        });
      }
    }
    parts.push(
      {
        geometry: slab(rectangle(0.66, 0.5), 0.24, { bevel: 0.08 }),
        color: "#e9e4d8",
        at: [0, HEIGHT - 0.14, 0],
        lamp: 1.2,
      },
      {
        geometry: slab(rectangle(0.74, 0.58), 0.08, { bevel: 0.03 }),
        color: "#d62b20",
        at: [0, HEIGHT + 0.1, 0],
        lamp: 0.6,
      }
    );
    return paint(parts);
  },

  // Two towers by the beach: one of glass, one in a white steel frame
  twins() {
    const parts: Part[] = [
      {
        geometry: box(0.78, 3.5, 0.78, 0.06),
        color: "#86a9b8",
        lamp: 0.2,
      },
      {
        geometry: box(0.66, 3.5, 0.66, 0.05),
        color: "#5f7f8d",
        at: [1.55, 0, -0.25],
        lamp: 0.2,
      },
    ];
    for (let floor = 1; floor < 14; floor += 1) {
      const y = floor * 0.245;
      const lamp = floor % 3 ? 0.5 : 1.5;
      parts.push(
        {
          geometry: box(0.8, 0.05, 0.8, 0.01),
          color: "#dbe6ea",
          at: [0, y, 0],
          lamp,
        },
        {
          geometry: box(0.74, 0.035, 0.74, 0.008),
          color: "#f2efe7",
          at: [1.55, y, -0.25],
          lamp,
        }
      );
    }
    for (const x of [-0.36, 0.36]) {
      for (const z of [-0.36, 0.36]) {
        parts.push({
          geometry: rod(0.026, 3.6),
          color: "#f2efe7",
          at: [1.55 + x, 1.8, z - 0.25],
        });
      }
    }
    return paint(parts);
  },

  // A kiosk by the promenade with two tables
  cafe() {
    const parts: Part[] = [
      { geometry: box(0.62, 0.42, 0.4, 0.05), color: "#f3ead9" },
      {
        geometry: box(0.44, 0.2, 0.06, 0.02),
        color: "#5a3422",
        at: [0, 0.14, 0.19],
        lamp: 2.4,
      },
      {
        geometry: box(0.7, 0.06, 0.48, 0.02),
        color: "#c65d3b",
        at: [0, 0.42, 0],
        lamp: 0.5,
      },
    ];
    for (let i = 0; i < 5; i += 1) {
      parts.push({
        geometry: box(0.13, 0.025, 0.24, 0.01),
        color: i % 2 ? "#f6f3ec" : "#c65d3b",
        at: [(i - 2) * 0.14, 0.36, 0.3],
        turn: [0.4, 0, 0],
        lamp: 0.5,
      });
    }
    for (const x of [-0.42, 0.42]) {
      parts.push(
        { geometry: rod(0.012, 0.14), color: "#2a3340", at: [x, 0.07, 0.42] },
        {
          geometry: new CylinderGeometry(0.09, 0.09, 0.02, 14),
          color: "#f6f3ec",
          at: [x, 0.15, 0.42],
        }
      );
    }
    return paint(parts);
  },

  // Pontoons with yachts
  marina() {
    const parts: Part[] = [];
    [-0.95, 0.95].forEach((x, pier) => {
      parts.push({
        geometry: box(0.2, 0.1, 3, 0.03),
        color: "#c7ad86",
        at: [x, 0.02, 0],
      });
      for (let i = 0; i < 10; i += 1) {
        const side = i % 2 ? 1 : -1;
        const at: Triple = [
          x + side * 0.46,
          0.02,
          -1.2 + Math.floor(i / 2) * 0.58,
        ];
        const size = 0.78 + ((i * 7 + pier * 3) % 5) * 0.06;
        if ((i + pier) % 3) {
          parts.push(
            ...yachtParts().map((part) => moored(part, at, side, size))
          );
        } else {
          parts.push(
            moored(
              { geometry: hull(0.2, 0.62, 0.13), color: "#f6f3ec" },
              at,
              side,
              size
            ),
            moored(
              {
                geometry: rod(0.011, 0.95),
                color: "#b7bec2",
                at: [0, 0.5, 0.05],
              },
              at,
              side,
              size
            )
          );
        }
      }
    });
    return paint(parts);
  },

  // The cargo quay: cranes, containers and a ship that is being loaded
  cargo() {
    const COLORS = [
      "#c65d3b",
      "#1f7a8c",
      "#d9a441",
      "#5c7a52",
      "#e9e2d3",
      "#2456e6",
    ];
    const random = createRandom(11);
    const parts: Part[] = [
      {
        geometry: box(7.6, 0.5, 1.7, 0.08),
        color: "#cfc6b6",
        at: [0, -0.36, 0],
      },
      {
        geometry: hull(0.95, 5.2, 0.62),
        color: "#24415c",
        at: [0.2, -0.16, 1.55],
        turn: [0, Math.PI / 2, 0],
      },
      {
        geometry: box(0.5, 0.75, 0.66, 0.08),
        color: "#f3f0e8",
        at: [-1.9, 0.4, 1.55],
        lamp: 0.9,
      },
      {
        geometry: box(0.18, 0.32, 0.2, 0.05),
        color: "#c65d3b",
        at: [-2.05, 1.1, 1.55],
      },
    ];
    const stack = (x: number, y: number, z: number, levels: number) => {
      for (let level = 0; level < levels; level += 1) {
        parts.push({
          geometry: box(0.5, 0.17, 0.2, 0.02),
          color: COLORS[Math.floor(random() * COLORS.length)],
          at: [x, y + level * 0.175, z],
        });
      }
    };
    for (let x = -1.2; x < 2.1; x += 0.54) {
      for (const z of [1.34, 1.56, 1.78]) {
        stack(x, 0.42, z, 1 + Math.floor(random() * 3));
      }
    }
    for (let x = -3.3; x < 3.5; x += 0.56) {
      for (const z of [-0.6, -0.36]) {
        if (random() > 0.2) stack(x, 0.12, z, 1 + Math.floor(random() * 3));
      }
    }
    const RED = "#d4532f";
    for (const x of [-2.4, 0.3, 2.5]) {
      for (const dx of [-0.24, 0.24]) {
        for (const z of [0.1, 0.66]) {
          parts.push({
            geometry: box(0.07, 1.5, 0.07, 0.015),
            color: RED,
            at: [x + dx, 0.12, z],
          });
        }
      }
      parts.push(
        {
          geometry: box(0.6, 0.1, 0.66, 0.03),
          color: RED,
          at: [x, 1.2, 0.38],
        },
        // The arm over the ship, its mast and the stays
        {
          geometry: box(0.12, 0.09, 2.7, 0.03),
          color: RED,
          at: [x, 1.58, 0.95],
        },
        {
          geometry: box(0.1, 0.72, 0.1, 0.02),
          color: RED,
          at: [x, 1.6, 0.45],
        },
        {
          geometry: rod(0.014, 1.88).rotateX(1.95),
          color: "#8c4a33",
          at: [x, 1.97, 1.33],
        },
        {
          geometry: box(0.16, 0.16, 0.2, 0.04),
          color: "#f3f0e8",
          at: [x, 1.42, 1.1],
          lamp: 1.5,
        },
        {
          geometry: new SphereGeometry(0.04, 8, 6),
          color: "#ff3b30",
          at: [x, 2.36, 0.45],
          lamp: 2,
        }
      );
    }
    return paint(parts);
  },

  // A cruise ship, bow towards +z
  cruise() {
    const WHITE = "#fbfaf6";
    const parts: Part[] = [
      { geometry: hull(0.86, 4.2, 0.6), color: WHITE },
      { geometry: hull(0.875, 4.22, 0.2), color: "#1c3d63" },
    ];
    for (let deck = 0; deck < 5; deck += 1) {
      const length = 3 - deck * 0.3;
      parts.push(
        {
          geometry: box(0.72 - deck * 0.03, 0.15, length, 0.04),
          color: WHITE,
          at: [0, 0.55 + deck * 0.16, -0.3],
          lamp: 0.25,
        },
        {
          geometry: box(0.735 - deck * 0.03, 0.05, length - 0.12, 0.01),
          color: "#6a8496",
          at: [0, 0.6 + deck * 0.16, -0.3],
          lamp: 2.4,
        }
      );
    }
    parts.push({
      geometry: slab(rectangle(0.24, 0.5, 0.1), 0.42, {
        bevel: 0.06,
        taper: 0.8,
      }),
      color: "#1c3d63",
      at: [0, 1.32, -0.9],
      lamp: 0.4,
    });
    return paint(parts);
  },

  // Runway, terminal, tower and planes at the gates
  airport() {
    const parts: Part[] = [
      {
        geometry: box(9.4, 0.06, 0.95, 0.02),
        color: "#5b6672",
        at: [0, 0.01, 1.5],
      },
      {
        geometry: box(8, 0.05, 2, 0.02),
        color: "#b9bab4",
        at: [0.4, 0, -0.35],
      },
      // The terminal, with a light roof like a wing
      {
        geometry: slab(rectangle(5.4, 0.8, 0.2), 0.46, { bevel: 0.1 }),
        color: "#7f9dac",
        at: [0.4, 0.03, -1.55],
        lamp: 1.1,
      },
      {
        geometry: new CylinderGeometry(1.3, 1.3, 5.9, 24, 1, false, -0.42, 0.84)
          .rotateX(-Math.PI / 2)
          .rotateY(Math.PI / 2)
          .translate(0, -0.68, 0),
        color: "#f6f5f0",
        at: [0.4, 0, -1.55],
        lamp: 0.25,
      },
      {
        geometry: turned([
          [0.2, 0],
          [0.11, 0.3],
          [0.09, 1.7],
          [0.28, 1.86],
          [0.3, 2.06],
          [0.2, 2.14],
          [0.001, 2.16],
        ]),
        color: "#f1efe8",
        at: [-3.2, 0, -1],
        lamp: 0.3,
      },
      {
        geometry: new TorusGeometry(0.285, 0.05, 8, 20).rotateX(Math.PI / 2),
        color: "#3d5a6c",
        at: [-3.2, 1.96, -1],
        lamp: 2.4,
      },
    ];
    for (let x = -4.2; x < 4.4; x += 0.7) {
      parts.push({
        geometry: box(0.34, 0.012, 0.05, 0.004),
        color: "#f6f5f0",
        at: [x, 0.066, 1.5],
        lamp: 1.4,
      });
      for (const z of [1.08, 1.92]) {
        parts.push({
          geometry: new SphereGeometry(0.03, 6, 5),
          color: "#ffd795",
          at: [x, 0.08, z],
          lamp: 3,
        });
      }
    }
    ["#d62b20", "#d9a441", "#1f7a8c", "#c65d3b"].forEach((stripe, i) => {
      parts.push(
        ...jetParts(stripe).map((part) =>
          moored(part, [-1.6 + i * 1.36, 0.02, -0.45], 0, 1, Math.PI)
        )
      );
    });
    return paint(parts);
  },
};

/** Moves a part of something small to its place among others. */
function moored(
  { geometry, at = [0, 0, 0], ...part }: Part,
  [x, y, z]: Triple,
  side: number,
  size: number,
  turn = (side * Math.PI) / 2
): Part {
  return {
    ...part,
    geometry: geometry
      .translate(...at)
      .scale(size, size, size)
      .rotateY(turn),
    at: [x, y, z],
  };
}
