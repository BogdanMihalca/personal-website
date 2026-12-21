import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Mesh,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  type BufferGeometry,
  type Material,
} from "three";
import { paint, type Part, type Triple } from "@/worlds/engine/clay";

const WHITE = "#f7f6f1";
const BELLY = "#cfd6da";
const TAIL = "#d2613c";
const STRIPE = "#2f5fe0";
const METAL = "#aeb9c0";
const DARK = "#26354a";
const GLASS = "#33506b";

/** Its size, as shares of the body: the proportions of a twin-jet of 180 seats */
const R = 0.2;
const NOSE = 1.88;
const END = -1.88;

type Point = [number, number];

/** A round body along z, from pairs of position and radius */
const body = (profile: Point[], sides = 28) =>
  new LatheGeometry(
    profile.map(([z, radius]) => new Vector2(radius, z)),
    sides
  ).rotateX(Math.PI / 2);

/**
 * A wing: a thick rounded front edge, a sharp back one, thinner and further
 * back towards the tip. Reaches along +x.
 */
function wing(
  span: number,
  root: number,
  tip: number,
  sweep: number,
  rise: number,
  thick: number
) {
  // One cut through the wing, from the front edge around to it again
  const cut: Point[] = [
    [0, 0],
    [0.03, 0.3],
    [0.14, 0.5],
    [0.4, 0.46],
    [1, 0.02],
    [0.4, -0.3],
    [0.12, -0.34],
    [0.02, -0.2],
  ];
  const section = new Shape(cut.map(([z, y]) => new Vector2(-z, y)));
  const STEPS = 8;
  const geometry: BufferGeometry = new ExtrudeGeometry(section, {
    depth: 1,
    steps: STEPS,
    bevelEnabled: false,
  });
  const { position } = geometry.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const share = position.getZ(i);
    const chord = root + (tip - root) * share;
    position.setXYZ(
      i,
      share * span,
      position.getY(i) * chord * thick + rise * share * share,
      position.getX(i) * chord - sweep * share
    );
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** The same part on the other side */
const mirror = (geometry: BufferGeometry) => {
  const other = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  other.scale(-1, 1, 1);
  // Mirrored faces look inwards, so every triangle turns around
  for (const { array, itemSize } of Object.values(other.attributes)) {
    for (let i = 0; i < array.length; i += itemSize * 3)
      for (let k = 0; k < itemSize; k += 1)
        [array[i + itemSize + k], array[i + 2 * itemSize + k]] = [
          array[i + 2 * itemSize + k],
          array[i + itemSize + k],
        ];
  }
  other.computeVertexNormals();
  return other;
};

/** An airliner that points along +z, with its wheels on y = 0 */
export function createAirliner(material: Material) {
  const group = new Group();
  const add = (parts: Part[], into = group) => {
    const mesh = new Mesh(paint(parts), material);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };
  const both = (geometry: BufferGeometry, color: string): Part[] => [
    { geometry, color },
    { geometry: mirror(geometry), color },
  ];

  const parts: Part[] = [
    {
      geometry: body([
        [END, 0.012],
        [END + 0.06, 0.03],
        [-1.45, 0.095],
        [-1.05, 0.17],
        [-0.75, R],
        [1.3, R],
        [1.52, 0.186],
        [1.68, 0.15],
        [1.8, 0.1],
        [1.86, 0.055],
        [NOSE, 0.001],
      ]),
      color: WHITE,
    },
    // The belly between the wings
    {
      geometry: new SphereGeometry(1, 20, 12).scale(0.19, 0.12, 0.62),
      color: BELLY,
      at: [0, -0.12, 0.05],
    },
    // Windows of the cockpit
    ...[-0.62, -0.2, 0.2, 0.62].map((angle) => ({
      geometry: new BoxGeometry(0.075, 0.05, 0.05),
      color: DARK,
      at: [
        Math.sin(angle) * 0.145,
        0.078,
        1.6 + Math.cos(angle) * 0.045,
      ] as Triple,
      turn: [-0.75, angle, 0] as Triple,
    })),
    // The fin with a stripe
    {
      geometry: wing(0.62, 0.62, 0.26, 0.42, 0, 0.12)
        .rotateZ(Math.PI / 2)
        .translate(0, 0.12, -1.16),
      color: TAIL,
    },
    {
      geometry: wing(0.16, 0.36, 0.33, 0.07, 0, 0.13)
        .rotateZ(Math.PI / 2)
        .translate(0, 0.5, -1.43),
      color: WHITE,
    },
    ...both(
      wing(0.68, 0.36, 0.17, 0.32, 0.05, 0.12).translate(0.05, 0.07, -1.4),
      BELLY
    ),
    // Wings, and the tips that point up
    ...both(
      wing(1.72, 0.74, 0.2, 0.86, 0.2, 0.13).translate(0.08, -0.1, 0.46),
      METAL
    ),
    ...both(
      wing(0.24, 0.2, 0.09, 0.14, 0, 0.1)
        .rotateZ(1.32)
        .translate(1.79, 0.095, -0.4),
      TAIL
    ),
  ];
  for (const side of [-1, 1]) {
    // The line under the windows, and the windows
    parts.push({
      geometry: new BoxGeometry(0.01, 0.028, 2.5),
      color: STRIPE,
      at: [side * 0.198, -0.012, 0.13],
    });
    for (let i = 0; i < 25; i += 1) {
      const z = -0.86 + i * 0.087;
      if (i === 11 || i === 12) continue; // the exits over the wing
      parts.push({
        geometry: new BoxGeometry(0.014, 0.042, 0.032),
        color: GLASS,
        at: [side * 0.192, 0.052, z],
        lamp: 2.6,
      });
    }
    for (const z of [-0.98, 1.36])
      parts.push({
        geometry: new BoxGeometry(0.012, 0.15, 0.075),
        color: METAL,
        at: [side * (z > 0 ? 0.194 : 0.172), 0.02, z],
      });
    // Engines: the case, its bright lip, the dark inside, the cone behind
    const x = side * 0.62;
    parts.push(
      {
        geometry: body(
          [
            [-0.26, 0.07],
            [-0.1, 0.108],
            [0.1, 0.12],
            [0.2, 0.11],
            [0.22, 0.095],
            [0.16, 0.088],
          ],
          22
        ),
        color: WHITE,
        at: [x, -0.21, 0.42],
      },
      {
        geometry: new TorusGeometry(0.101, 0.014, 8, 24),
        color: METAL,
        at: [x, -0.21, 0.63],
      },
      {
        geometry: new CylinderGeometry(0.09, 0.09, 0.02, 20).rotateX(
          Math.PI / 2
        ),
        color: DARK,
        at: [x, -0.21, 0.58],
      },
      {
        geometry: body([
          [-0.42, 0.001],
          [-0.24, 0.05],
          [-0.2, 0.05],
        ]),
        color: METAL,
        at: [x, -0.21, 0.42],
      },
      {
        geometry: new BoxGeometry(0.03, 0.1, 0.36),
        color: BELLY,
        at: [x, -0.11, 0.3],
      },
      // Red to the left, green to the right
      {
        geometry: new SphereGeometry(0.022, 8, 6),
        color: side > 0 ? "#ff4438" : "#35d07f",
        at: [side * 1.8, 0.1, -0.4],
        lamp: 3,
      }
    );
  }
  const plane = new Group();
  plane.position.y = 0.46;
  group.add(plane);
  add(parts, plane);

  // Fans that turn
  const fans = [-1, 1].map((side) => {
    const fan = add(
      [
        ...Array.from({ length: 9 }, (_, i) => ({
          geometry: new BoxGeometry(0.018, 0.076, 0.008).translate(0, 0.045, 0),
          color: METAL,
          turn: [0, 0, (i / 9) * Math.PI * 2] as Triple,
        })),
        {
          geometry: new SphereGeometry(0.024, 10, 8),
          color: WHITE,
        },
      ],
      plane
    );
    fan.position.set(side * 0.62, -0.21, 0.6);
    return fan;
  });

  // Wheels fold up into the body
  const gear = [
    [0, 1.32, 0.05],
    [-0.24, -0.1, 0.075],
    [0.24, -0.1, 0.075],
  ].map(([x, z, wheel]) => {
    const leg = new Group();
    leg.position.set(x, -0.14, z);
    const long = 0.32 - wheel;
    add(
      [
        {
          geometry: new CapsuleGeometry(0.014, long, 3, 8),
          color: METAL,
          at: [0, -long / 2, 0],
        },
        ...[-1, 1].map((side) => ({
          geometry: new CylinderGeometry(wheel, wheel, 0.035, 14).rotateZ(
            Math.PI / 2
          ),
          color: DARK,
          at: [side * 0.032, -long, 0] as Triple,
        })),
      ],
      leg
    );
    plane.add(leg);
    return leg;
  });

  return {
    group,
    /** `down` is 1 with the wheels out, `power` how fast the fans turn */
    pose(time: number, down: number, power: number) {
      gear.forEach((leg, i) => {
        leg.rotation.x = (1 - down) * (i ? 1.5 : -1.5);
        leg.visible = down > 0.03;
      });
      fans.forEach((fan) => (fan.rotation.z = time * (4 + power * 26)));
    },
  };
}
