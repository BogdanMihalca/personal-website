import {
  BoxGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  LatheGeometry,
  MathUtils,
  Mesh,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { paint, type Part, type Triple } from "@/worlds/engine/clay";

const { smoothstep, clamp } = MathUtils;

const WHITE = "#f3f1ea";
const CREAM = "#e8dfcc";
const ROOF = "#d2613c";
const GOLD = "#e0a63c";
const SEA = "#3f8fa8";
const HILL = "#7f9b6a";
const SLATE = "#5d6f7d";
const INK = "#26354a";

interface Model {
  group: Group;
  /**
   * Strikes the pose for a moment. `time` runs in seconds; `since` is how long
   * ago somebody clicked, and Infinity before that.
   */
  pose: (time: number, since: number) => void;
}

type Clay = (parts: Part[], into?: Group) => Mesh;

/** 0 to 1 and back within `length` seconds after a click */
const swell = (since: number, length: number, edge = 0.25) =>
  since < length
    ? smoothstep(since, 0, length * edge) *
      (1 - smoothstep(since, length * (1 - edge), length))
    : 0;

/** A box with round edges that stands on its foot */
const box = (w: number, h: number, d: number, bevel = 0.04) =>
  new RoundedBoxGeometry(w, h, d, 4, bevel).translate(0, h / 2, 0);

/** Balls that rise from a point, or fall to the ground, and vanish */
function puffs(
  clay: Clay,
  group: Group,
  colors: string[],
  count: number,
  place: (item: Mesh, i: number, age: number) => void
) {
  const items = Array.from({ length: count }, (_, i) =>
    clay(
      [
        {
          geometry: new IcosahedronGeometry(1, 2),
          color: colors[i % colors.length],
        },
      ],
      group
    )
  );
  return (since: number, length: number) =>
    items.forEach((item, i) => {
      const age = (since - (i / count) * length * 0.4) / (length * 0.6);
      item.visible = age > 0 && age < 1;
      if (item.visible) place(item, i, age);
    });
}

/** Work: something that ships. launch.ts flies it. */
function rocket(clay: Clay) {
  const group = new Group();
  const tower = new Group();
  const pad = clay([{ geometry: box(1.7, 0.16, 1.3), color: SLATE }], group);
  const mast: Part[] = [
    { geometry: box(1.2, 0.08, 0.9), color: CREAM, at: [0, 0.16, 0] },
  ];
  for (const side of [-1, 1]) {
    for (const front of [-1, 1]) {
      mast.push({
        geometry: new CylinderGeometry(0.03, 0.035, 1.75, 8),
        color: ROOF,
        at: [-0.68 + side * 0.1, 1.03, front * 0.1],
      });
    }
  }
  for (let i = 0; i < 5; i += 1) {
    mast.push({
      geometry: new BoxGeometry(0.26, 0.035, 0.26),
      color: i % 2 ? WHITE : ROOF,
      at: [-0.68, 0.45 + i * 0.34, 0],
    });
  }
  mast.push({
    geometry: new SphereGeometry(0.06, 12, 8),
    color: GOLD,
    at: [-0.68, 1.96, 0],
  });
  clay(mast, tower);
  // Where it comes down again: a plate with a ring to aim at
  const target = clay(
    [
      { geometry: box(1.2, 0.08, 1.05), color: CREAM, at: [0, 0.16, 0] },
      {
        geometry: new TorusGeometry(0.4, 0.028, 8, 40)
          .rotateX(Math.PI / 2)
          .scale(1, 0.4, 1),
        color: ROOF,
        at: [0, 0.243, 0],
      },
      ...[-1, 1].flatMap((x) =>
        [-1, 1].map((z) => ({
          geometry: new SphereGeometry(0.045, 12, 8),
          color: GOLD,
          at: [x * 0.76, 0.19, z * 0.56] as Triple,
          lamp: 1,
        }))
      ),
    ],
    group
  );

  const arm = new Group();
  arm.position.set(-0.6, 1.3, 0);
  clay(
    [{ geometry: box(0.36, 0.07, 0.1, 0.02), color: SLATE, at: [0.18, 0, 0] }],
    arm
  );
  tower.add(arm);
  const ship = new Group();
  const hull = [
    [0, 0.0],
    [0.17, 0.0],
    [0.24, 0.16],
    [0.28, 0.45],
    [0.27, 0.8],
    [0.2, 1.12],
    [0.1, 1.33],
    [0, 1.42],
  ].map(([x, y]) => new Vector2(x, y));
  const body: Part[] = [
    { geometry: new LatheGeometry(hull, 32), color: WHITE },
    {
      geometry: new LatheGeometry(
        [
          [0.215, 1.1],
          [0.108, 1.335],
          [0.02, 1.47],
          [0, 1.48],
        ].map(([x, y]) => new Vector2(x, y)),
        32
      ),
      color: ROOF,
    },
    {
      geometry: new TorusGeometry(0.275, 0.022, 8, 32).rotateX(Math.PI / 2),
      color: GOLD,
      at: [0, 0.38, 0],
    },
    {
      geometry: new TorusGeometry(0.095, 0.03, 10, 24),
      color: SLATE,
      at: [0, 0.8, 0.255],
    },
    {
      geometry: new SphereGeometry(0.09, 16, 10).scale(1, 1, 0.35),
      color: SEA,
      at: [0, 0.8, 0.262],
      lamp: 1,
    },
    {
      geometry: new CylinderGeometry(0.13, 0.19, 0.12, 20),
      color: INK,
      at: [0, -0.05, 0],
    },
  ];
  const fin = new Shape([
    new Vector2(0.18, 0.42),
    new Vector2(0.44, 0.12),
    new Vector2(0.46, -0.14),
    new Vector2(0.2, 0.05),
  ]);
  for (let i = 0; i < 3; i += 1) {
    body.push({
      geometry: new ExtrudeGeometry(fin, {
        depth: 0.05,
        bevelSize: 0.015,
        bevelThickness: 0.015,
      }).translate(0, 0, -0.025),
      color: ROOF,
      turn: [0, (i / 3) * Math.PI * 2 + 0.5, 0],
    });
  }
  clay(body, ship);
  // Its cones hang from the nozzle, so a longer flame grows downwards
  const flame = clay(
    [
      {
        geometry: new ConeGeometry(0.15, 1, 18)
          .rotateX(Math.PI)
          .translate(0, -0.5, 0),
        color: "#ee7a35",
        lamp: 1,
      },
      {
        geometry: new ConeGeometry(0.115, 0.72, 16)
          .rotateX(Math.PI)
          .translate(0, -0.36, 0.05),
        color: GOLD,
        lamp: 1,
      },
      {
        geometry: new ConeGeometry(0.07, 0.42, 14)
          .rotateX(Math.PI)
          .translate(0, -0.21, 0.12),
        color: WHITE,
        lamp: 1,
      },
    ],
    ship
  );
  flame.position.y = -0.09;
  flame.castShadow = flame.receiveShadow = false;
  // Hot gas that breaks off the end of the flame
  const gas = puffs(clay, ship, [WHITE, CREAM], 7, (item, i, age) => {
    item.position.set(
      Math.sin(i * 2.4) * 0.12 * age,
      -0.5 - age * 1.1,
      Math.cos(i * 2.4) * 0.12 * age
    );
    item.scale.setScalar(0.09 * Math.sin(Math.PI * age ** 0.7));
  });
  group.add(tower, ship);
  // The blast hits the plate, rolls outwards and thins out
  const smoke = puffs(clay, group, [WHITE, CREAM], 26, (item, i, age) => {
    const angle = i * 2.4;
    const out = 0.2 + (1 - (1 - age) ** 2) * (0.75 + (i % 3) * 0.22);
    item.position.set(
      Math.cos(angle) * out,
      0.27 + age * age * (0.2 + (i % 4) * 0.12),
      Math.sin(angle) * out * 0.75
    );
    item.scale.setScalar(
      (0.17 + (i % 3) * 0.05) * Math.sin(Math.PI * age ** 0.6)
    );
  });
  return { group, pad, tower, arm, target, ship, flame, gas, smoke };
}

/** Notes: a mast that sends them, and a paper plane that carries one */
function mast(clay: Clay): Model {
  const group = new Group();
  const parts: Part[] = [
    {
      geometry: new SphereGeometry(0.95, 28, 12, 0, Math.PI * 2, 0, 1.2).scale(
        1,
        0.42,
        0.85
      ),
      color: HILL,
      at: [0, -0.14, 0],
    },
    {
      geometry: box(0.5, 0.34, 0.42),
      color: CREAM,
      at: [0.42, 0.14, 0.18],
      turn: [0, -0.25, 0],
    },
    {
      geometry: box(0.58, 0.09, 0.5, 0.03),
      color: ROOF,
      at: [0.42, 0.47, 0.18],
      turn: [0, -0.25, 0],
    },
    {
      geometry: new BoxGeometry(0.1, 0.12, 0.02),
      color: GOLD,
      at: [0.39, 0.32, 0.4],
      turn: [0, -0.25, 0],
      lamp: 1,
    },
  ];
  const foot = 0.26;
  const top = 1.85;
  const width = (y: number) => foot * (1 - ((y - 0.2) / (top - 0.2)) * 0.82);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lean = (foot * 0.82) / (top - 0.2);
    parts.push({
      geometry: new CylinderGeometry(0.02, 0.028, top - 0.2, 8),
      color: ROOF,
      at: [
        -0.2 + Math.cos(angle) * width((top + 0.2) / 2),
        (top + 0.2) / 2,
        Math.sin(angle) * width((top + 0.2) / 2),
      ],
      turn: [-Math.sin(angle) * lean, 0, Math.cos(angle) * lean],
    });
  }
  for (let i = 0; i < 6; i += 1) {
    const y = 0.42 + i * 0.26;
    parts.push({
      geometry: new TorusGeometry(width(y), 0.018, 6, 4).rotateX(Math.PI / 2),
      color: i % 2 ? ROOF : WHITE,
      at: [-0.2, y, 0],
    });
  }
  parts.push(
    {
      geometry: new CylinderGeometry(0.014, 0.018, 0.4, 8),
      color: WHITE,
      at: [-0.2, 2, 0],
    },
    {
      geometry: new SphereGeometry(0.055, 14, 10),
      color: ROOF,
      at: [-0.2, 2.22, 0],
      lamp: 1,
    }
  );
  clay(parts, group);

  const dish = new Group();
  dish.position.set(-0.2, 1.35, 0.1);
  const bowl = [0, 0.1, 0.19, 0.27, 0.32].map(
    (x) => new Vector2(x, x * x * 1.5)
  );
  clay(
    [
      {
        geometry: new LatheGeometry(
          [
            ...bowl,
            ...bowl.map(({ x, y }) => new Vector2(x, y - 0.03)).reverse(),
          ],
          28
        ).rotateX(Math.PI / 2),
        color: WHITE,
        at: [0, 0, 0.08],
      },
      {
        geometry: new CylinderGeometry(0.012, 0.012, 0.24, 6).rotateX(
          Math.PI / 2
        ),
        color: SLATE,
        at: [0, 0, 0.2],
      },
      {
        geometry: new SphereGeometry(0.035, 10, 8),
        color: GOLD,
        at: [0, 0, 0.33],
        lamp: 1,
      },
    ],
    dish
  );
  group.add(dish);

  const rings = [0, 1, 2].map(() =>
    clay(
      [
        {
          geometry: new TorusGeometry(0.3, 0.014, 8, 40).rotateX(Math.PI / 2),
          color: SEA,
          lamp: 0.8,
        },
      ],
      group
    )
  );
  const plane = clay(
    [-1, 1].flatMap((side) => [
      {
        geometry: new ConeGeometry(0.2, 0.42, 3)
          .rotateX(Math.PI / 2)
          .scale(0.75, 0.06, 1),
        color: side > 0 ? WHITE : CREAM,
        at: [side * 0.08, 0.02, 0] as Triple,
        turn: [0, 0, side * 0.28] as Triple,
      },
      {
        geometry: new ConeGeometry(0.1, 0.4, 3)
          .rotateX(Math.PI / 2)
          .scale(0.08, 0.7, 1),
        color: CREAM,
        at: [side * 0.004, -0.04, 0] as Triple,
      },
    ]),
    group
  );
  return {
    group,
    pose(time, since) {
      const loud = swell(since, 3.2, 0.1);
      dish.rotation.set(-0.35, Math.sin(time * 0.6) * 0.7 + loud * 1.2, 0);
      rings.forEach((ring, i) => {
        const age = (time * (0.35 + loud * 0.5) + i / 3) % 1;
        ring.position.set(-0.2, 2.22 + age * 0.12, 0);
        ring.scale.setScalar(0.3 + age * (1.5 + loud));
        ring.visible = age < 0.96;
        ring.scale.y = 1 - age;
      });
      const angle = time * 0.75;
      const loop = since < 1.6 ? smoothstep(since, 0, 1.6) * Math.PI * 2 : 0;
      plane.position.set(
        Math.cos(angle) * 1.05 - 0.1,
        1.3 + Math.sin(angle * 2) * 0.16 + (1 - Math.cos(loop)) * 0.25,
        Math.sin(angle) * 0.75
      );
      plane.rotation.set(-loop, -angle, -0.35, "YXZ");
    },
  };
}

/** About: a globe with the way from the first city to the home city */
function globe(clay: Clay): Model {
  const group = new Group();
  const R = 0.72;
  const on = (lat: number, lon: number, r = R) =>
    new Vector3().setFromSphericalCoords(
      r,
      MathUtils.degToRad(90 - lat),
      MathUtils.degToRad(lon + 90)
    );
  clay(
    [
      {
        geometry: new CylinderGeometry(0.42, 0.5, 0.12, 32),
        color: "#9a6a45",
        at: [0, 0.06, 0],
      },
      {
        geometry: new CylinderGeometry(0.05, 0.08, 0.22, 12),
        color: GOLD,
        at: [0, 0.2, 0],
      },
      {
        geometry: new TorusGeometry(
          R + 0.1,
          0.032,
          10,
          48,
          Math.PI * 1.12
        ).rotateZ(-Math.PI / 2 - 0.24),
        color: GOLD,
        at: [0, 1.12, 0],
      },
    ],
    group
  );
  const ball = new Group();
  ball.position.y = 1.12;
  const parts: Part[] = [
    { geometry: new SphereGeometry(R, 48, 32), color: SEA },
  ];
  // Land in lumps of clay: latitude, longitude, size and stretch
  for (const [lat, lon, size, wide] of [
    [48, 12, 0.2, 1.7],
    [41, -3, 0.12, 1.2],
    [47, 25, 0.17, 1.4],
    [63, 16, 0.14, 0.9],
    [57, 42, 0.26, 1.5],
    [53, -2, 0.07, 0.8],
    [42, 13, 0.06, 0.7],
    [22, 8, 0.29, 1.5],
    [4, 20, 0.25, 1],
    [-18, 24, 0.2, 0.9],
    [24, 45, 0.16, 1.1],
    [58, 90, 0.34, 1.7],
    [36, 100, 0.3, 1.4],
    [20, 78, 0.15, 0.9],
    [14, 102, 0.1, 0.8],
    [-2, 113, 0.11, 1.6],
    [-25, 134, 0.22, 1.4],
    [50, -105, 0.34, 1.6],
    [36, -98, 0.22, 1.4],
    [18, -98, 0.1, 1],
    [-8, -60, 0.27, 1],
    [-32, -66, 0.15, 0.8],
    [72, -40, 0.18, 1.2],
  ]) {
    // Bent around the ball, so that no edge stands off
    const land = new SphereGeometry(size, 28, 16);
    const { position } = land.attributes;
    const point = new Vector3();
    for (let i = 0; i < position.count; i += 1) {
      const up = R - 0.03 + (position.getZ(i) / size) * 0.055;
      point.set(position.getX(i) * wide, position.getY(i), R).setLength(up);
      position.setXYZ(i, point.x, point.y, point.z);
    }
    land.computeVertexNormals();
    land.lookAt(on(lat, lon));
    parts.push({ geometry: land, color: lat > 65 ? WHITE : HILL });
  }
  const home = on(47.05, 21.92, R + 0.03);
  const here = on(41.39, 2.17, R + 0.03);
  for (const [at, color] of [
    [home, GOLD],
    [here, ROOF],
  ] as const) {
    parts.push({
      geometry: new SphereGeometry(0.042, 14, 10),
      color,
      at: at.clone().multiplyScalar(1.06).toArray(),
      lamp: 1,
    });
  }
  const way = new CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) =>
      home
        .clone()
        .lerp(here, i / 12)
        .setLength(R + 0.05 + Math.sin((i / 12) * Math.PI) * 0.16)
    )
  );
  parts.push({
    geometry: new TubeGeometry(way, 40, 0.009, 6),
    color: WHITE,
    lamp: 0.6,
  });
  clay(parts, ball);
  const plane = clay(
    [
      {
        geometry: new CapsuleGeometry(0.018, 0.09, 4, 8).rotateX(Math.PI / 2),
        color: WHITE,
      },
      { geometry: new BoxGeometry(0.15, 0.008, 0.035), color: ROOF },
      {
        geometry: new BoxGeometry(0.05, 0.008, 0.02),
        color: ROOF,
        at: [0, 0.01, -0.05],
      },
    ],
    ball
  );
  group.add(ball);
  const ahead = new Vector3();
  const spin = new Group();
  return {
    group,
    pose(time, since) {
      const share = (time * 0.16) % 2;
      const at = share < 1 ? share : 2 - share;
      const eased = smoothstep(at, 0.06, 0.94);
      way.getPoint(eased, plane.position);
      way.getPoint(clamp(eased + (share < 1 ? 0.02 : -0.02), 0, 1), ahead);
      spin.position.copy(plane.position);
      spin.up.copy(plane.position).normalize();
      if (ahead.distanceToSquared(spin.position) > 1e-6) {
        spin.lookAt(ahead);
        plane.quaternion.copy(spin.quaternion);
      }
      // Europe stays in view; a push sends it around twice
      ball.rotation.set(
        0.5,
        -1.78 +
          Math.sin(time * 0.35) * 0.35 +
          (since < 3 ? (1 - (1 - since / 3) ** 3) * Math.PI * 4 : 0),
        -0.24,
        "XZY"
      );
    },
  };
}

/** Signing in, and what stays private: a padlock with its key */
function lock(clay: Clay): Model {
  const group = new Group();
  clay(
    [
      { geometry: box(1.15, 0.95, 0.48, 0.1), color: GOLD },
      {
        geometry: box(1.17, 0.12, 0.5, 0.03),
        color: "#c98a2b",
        at: [0, 0.42, 0],
      },
      {
        geometry: new CylinderGeometry(0.13, 0.13, 0.05, 24).rotateX(
          Math.PI / 2
        ),
        color: INK,
        at: [0, 0.56, 0.24],
      },
      {
        geometry: new BoxGeometry(0.09, 0.26, 0.05),
        color: INK,
        at: [0, 0.4, 0.24],
      },
    ],
    group
  );
  const shackle = new Group();
  shackle.position.set(-0.32, 0.9, 0);
  clay(
    [
      {
        geometry: new TorusGeometry(0.32, 0.085, 14, 32, Math.PI),
        color: "#b9c4cb",
        at: [0.32, 0.38, 0],
      },
      {
        geometry: new CylinderGeometry(0.085, 0.085, 0.5, 16),
        color: "#b9c4cb",
        at: [0, 0.14, 0],
      },
      {
        geometry: new CylinderGeometry(0.085, 0.085, 0.4, 16),
        color: "#b9c4cb",
        at: [0.64, 0.19, 0],
      },
    ],
    shackle
  );
  const key = new Group();
  clay(
    [
      {
        geometry: new TorusGeometry(0.15, 0.05, 12, 24),
        color: ROOF,
        at: [0, 0, 0.62],
        turn: [0, Math.PI / 2, 0],
      },
      {
        geometry: new CylinderGeometry(0.035, 0.035, 0.5, 12).rotateX(
          Math.PI / 2
        ),
        color: ROOF,
        at: [0, 0, 0.24],
      },
      {
        geometry: new BoxGeometry(0.035, 0.11, 0.05),
        color: ROOF,
        at: [0, -0.07, 0.06],
      },
      {
        geometry: new BoxGeometry(0.035, 0.08, 0.05),
        color: ROOF,
        at: [0, -0.06, 0.15],
      },
    ],
    key
  );
  group.add(shackle, key);
  // Leaves room for the key on the right
  for (const { position } of group.children) position.x -= 0.2;
  return {
    group,
    pose(time, since) {
      const LENGTH = 4;
      const inside = swell(since, LENGTH, 0.16);
      const turned = swell(since - 0.55, LENGTH - 1.1, 0.16);
      const open = swell(since - 0.95, LENGTH - 1.9, 0.18);
      key.position.set(
        (1 - inside) * 0.92 - 0.2,
        0.56 + (1 - inside) * (0.42 + Math.sin(time * 1.6) * 0.06),
        0.3 + (1 - inside) * 0.3
      );
      key.rotation.set(
        (1 - inside) * 0.5,
        (1 - inside) * (0.7 + Math.sin(time) * 0.2),
        turned * 1.5,
        "YXZ"
      );
      shackle.position.y = 0.9 + open * 0.24;
      shackle.rotation.y = -open * 0.9;
    },
  };
}

/** Something broke: a plug that has come out of its socket */
function plug(clay: Clay): Model {
  const group = new Group();
  clay(
    [
      {
        geometry: box(0.42, 1.25, 0.95, 0.07),
        color: CREAM,
        at: [-0.78, 0, 0],
      },
      {
        geometry: new CylinderGeometry(0.33, 0.33, 0.06, 32).rotateZ(
          Math.PI / 2
        ),
        color: WHITE,
        at: [-0.56, 0.68, 0],
      },
      {
        geometry: new CylinderGeometry(0.27, 0.27, 0.05, 32).rotateZ(
          Math.PI / 2
        ),
        color: SLATE,
        at: [-0.545, 0.68, 0],
      },
      ...[-1, 1].map((side) => ({
        geometry: new CylinderGeometry(0.045, 0.045, 0.06, 12).rotateZ(
          Math.PI / 2
        ),
        color: INK,
        at: [-0.53, 0.68, side * 0.11] as Triple,
      })),
    ],
    group
  );
  const head = new Group();
  clay(
    [
      {
        geometry: new CylinderGeometry(0.25, 0.2, 0.34, 28).rotateZ(
          Math.PI / 2
        ),
        color: ROOF,
      },
      {
        geometry: new CylinderGeometry(0.1, 0.14, 0.2, 20).rotateZ(Math.PI / 2),
        color: "#a94a2d",
        at: [0.25, 0, 0],
      },
      ...[-1, 1].map((side) => ({
        geometry: new CapsuleGeometry(0.035, 0.2, 4, 10).rotateZ(Math.PI / 2),
        color: "#b9c4cb",
        at: [-0.27, 0, side * 0.11] as Triple,
      })),
      {
        geometry: new TubeGeometry(
          new CatmullRomCurve3(
            [
              [0.3, 0, 0],
              [0.6, -0.06, 0],
              [0.82, -0.36, 0.1],
              [0.66, -0.56, 0.36],
              [0.3, -0.6, 0.42],
              [0.18, -0.6, 0.62],
            ].map((point) => new Vector3(...(point as Triple)))
          ),
          48,
          0.05,
          10
        ),
        color: INK,
      },
      {
        geometry: new SphereGeometry(0.05, 10, 8),
        color: INK,
        at: [0.18, -0.6, 0.62],
      },
    ],
    head
  );
  group.add(head);
  const bolt = new Shape(
    [
      [0.02, 0.2],
      [-0.1, -0.02],
      [-0.01, -0.02],
      [-0.05, -0.2],
      [0.1, 0.05],
      [0.01, 0.05],
    ].map(([x, y]) => new Vector2(x, y))
  );
  const bolts = [0, 1, 2].map((i) => {
    const mesh = clay(
      [
        {
          geometry: new ExtrudeGeometry(bolt, {
            depth: 0.04,
            bevelSize: 0.01,
            bevelThickness: 0.01,
          }),
          color: GOLD,
          lamp: 1,
        },
      ],
      group
    );
    mesh.position.set(-0.26 + i * 0.04, 0.68 + (i - 1) * 0.34, (i - 1) * 0.16);
    mesh.rotation.z = (i - 1) * 0.9;
    return mesh;
  });
  return {
    group,
    pose(time, since) {
      // It tries. It almost fits. It jumps back out.
      const push =
        since < 2.4
          ? smoothstep(since, 0, 0.5) * (1 - smoothstep(since, 0.95, 1.15))
          : 0;
      const kick =
        since > 1 && since < 2.6
          ? Math.exp(-(since - 1) * 3) * Math.sin((since - 1) * 15)
          : 0;
      head.position.set(0.26 - push * 0.42 + kick * 0.2, 0.68, 0);
      head.rotation.z = Math.sin(time * 1.3) * 0.03 + kick * 0.25;
      const busy = since > 0.5 && since < 1.7;
      bolts.forEach((item, i) => {
        const beat = Math.sin(time * (busy ? 40 : 2.1) + i * 2.1);
        item.visible = busy ? beat > -0.2 : beat > 0.86;
        item.scale.setScalar(busy ? 1.25 : 0.85);
      });
    },
  };
}

/** Cookies: one with a bite taken, and crumbs */
function cookie(clay: Clay): Model {
  const group = new Group();
  const turning = new Group();
  const R = 0.82;
  // Round, but for three bites at the upper right
  const outline: Vector2[] = [];
  for (let i = 0; i < 96; i += 1) {
    const angle = (i / 96) * Math.PI * 2;
    let r = R + Math.sin(angle * 7) * 0.012 + Math.sin(angle * 4 + 1) * 0.012;
    for (const [at, size] of [
      [0.55, 0.24],
      [0.9, 0.27],
      [1.25, 0.22],
    ]) {
      const x = Math.cos(at) * R * 1.02;
      const y = Math.sin(at) * R * 1.02;
      // Walk in from the rim until out of the bite
      while (
        r > 0.4 &&
        Math.hypot(Math.cos(angle) * r - x, Math.sin(angle) * r - y) < size
      )
        r -= 0.005;
    }
    outline.push(new Vector2(Math.cos(angle) * r, Math.sin(angle) * r));
  }
  const parts: Part[] = [
    {
      geometry: new ExtrudeGeometry(new Shape(outline), {
        depth: 0.12,
        bevelSize: 0.05,
        bevelThickness: 0.06,
        bevelSegments: 5,
      }).translate(0, 0, -0.06),
      color: "#cf9350",
    },
  ];
  for (const [x, y, size, tone] of [
    [-0.4, 0.34, 0.1, 0],
    [-0.1, 0.05, 0.12, 0],
    [-0.5, -0.12, 0.085, 1],
    [0.3, -0.2, 0.11, 0],
    [-0.15, -0.48, 0.1, 1],
    [0.05, 0.42, 0.075, 1],
    [0.56, -0.05, 0.07, 0],
    [-0.32, 0.62, 0.06, 0],
    [0.28, -0.56, 0.07, 0],
  ]) {
    for (const side of [-1, 1]) {
      parts.push({
        geometry: new SphereGeometry(size, 14, 10).scale(1, 0.9, 0.5),
        color: tone ? "#6b412a" : "#4b2c1d",
        at: [x * side, y, side * 0.12],
      });
    }
  }
  clay(parts, turning);
  turning.children[0].position.y = 0.92;
  group.add(turning);
  clay(
    [
      [0.72, 0.05, 0.3, 0.05],
      [0.9, 0.035, 0.12, 0.035],
      [0.58, 0.03, 0.46, 0.03],
      [-0.7, 0.035, 0.36, 0.035],
    ].map(([x, y, z, size]) => ({
      geometry: new IcosahedronGeometry(size, 1),
      color: "#cf9350",
      at: [x, y, z] as Triple,
    })),
    group
  );
  const crumbs = puffs(
    clay,
    group,
    ["#cf9350", "#4b2c1d", "#e0ab6a"],
    14,
    (item, i, age) => {
      const angle = i * 2.4;
      item.position.set(
        0.4 + Math.cos(angle) * age * 0.7,
        Math.max(0.04, 1.45 + age * 0.9 - age * age * 3.2),
        0.1 + Math.sin(angle) * age * 0.6
      );
      item.scale.setScalar(0.03 + (i % 3) * 0.012);
    }
  );
  return {
    group,
    pose(time, since) {
      const hop = since < 0.9 ? Math.sin((since / 0.9) * Math.PI) : 0;
      turning.position.y = hop * 0.3;
      turning.rotation.y =
        Math.sin(time * 0.7) * 0.45 +
        (since < 1.2 ? smoothstep(since, 0, 1.2) * Math.PI * 2 : 0);
      turning.rotation.z = Math.sin(time * 0.9) * 0.05;
      crumbs(since, 1.8);
    },
  };
}

/** Terms: a sheet with a seal, and the pen that signs it */
function terms(clay: Clay): Model {
  const group = new Group();
  const sheet = new Group();
  sheet.position.set(-0.1, 0.06, 0);
  sheet.rotation.x = -0.16;
  const parts: Part[] = [
    { geometry: box(1.2, 1.6, 0.09, 0.02), color: WHITE },
    ...[0, 1].map((end) => ({
      geometry: new CylinderGeometry(0.1, 0.1, 1.34, 20).rotateZ(Math.PI / 2),
      color: CREAM,
      at: [0, end * 1.62, 0.03] as Triple,
    })),
    ...[0, 1].flatMap((end) =>
      [-1, 1].map((side) => ({
        geometry: new SphereGeometry(0.075, 14, 10),
        color: ROOF,
        at: [side * 0.7, end * 1.62, 0.03] as Triple,
      }))
    ),
    {
      geometry: new BoxGeometry(0.62, 0.075, 0.02),
      color: INK,
      at: [-0.12, 1.34, 0.05],
    },
  ];
  for (let i = 0; i < 5; i += 1) {
    const wide = [0.86, 0.8, 0.88, 0.7, 0.42][i];
    parts.push({
      geometry: new BoxGeometry(wide, 0.04, 0.02),
      color: "#a9b4ba",
      at: [-0.43 + wide / 2, 1.14 - i * 0.14, 0.05],
    });
  }
  parts.push(
    {
      geometry: new CylinderGeometry(0.15, 0.16, 0.06, 24).rotateX(Math.PI / 2),
      color: ROOF,
      at: [0.36, 0.38, 0.07],
    },
    {
      geometry: new TorusGeometry(0.09, 0.016, 8, 24),
      color: "#a94a2d",
      at: [0.36, 0.38, 0.1],
    }
  );
  clay(parts, sheet);
  const LINE = 14;
  const ink = Array.from({ length: LINE }, (_, i) => {
    const dot = clay(
      [
        {
          geometry: new CapsuleGeometry(0.014, 0.03, 3, 6).rotateZ(
            Math.PI / 2 - 0.5 * Math.cos(i * 1.3)
          ),
          color: SEA,
        },
      ],
      sheet
    );
    dot.position.set(-0.44 + i * 0.042, 0.36 + Math.sin(i * 1.3) * 0.05, 0.055);
    return dot;
  });
  const pen = clay(
    [
      {
        geometry: new CylinderGeometry(0.045, 0.045, 0.62, 14),
        color: SEA,
        at: [0, 0.47, 0],
      },
      {
        geometry: new ConeGeometry(0.045, 0.16, 14).rotateX(Math.PI),
        color: GOLD,
        at: [0, 0.08, 0],
      },
      {
        geometry: new CylinderGeometry(0.048, 0.048, 0.05, 14),
        color: GOLD,
        at: [0, 0.62, 0],
      },
    ],
    sheet
  );
  group.add(sheet);
  return {
    group,
    pose(time, since) {
      const signing = since < 2 ? clamp(since / 1.7, 0, 1) : 1;
      ink.forEach((dot, i) => (dot.visible = i / LINE < signing));
      const i = signing * LINE;
      const away = since < 2 ? smoothstep(since, 1.7, 2) : 1;
      pen.position.set(
        -0.44 + i * 0.042 + away * 0.14,
        0.36 +
          Math.sin(i * 1.3) * 0.05 * (1 - away) +
          away * (0.12 + Math.sin(time * 1.5) * 0.04),
        0.07 + away * 0.22
      );
      pen.rotation.set(0.5, 0, -0.55 + away * 0.15);
      sheet.rotation.y = Math.sin(time * 0.6) * 0.14 - 0.1;
    },
  };
}

/** Deleting data: a bin that takes a sheet of paper */
function bin(clay: Clay): Model {
  const group = new Group();
  const parts: Part[] = [
    {
      geometry: new CylinderGeometry(0.56, 0.44, 1.1, 32),
      color: SEA,
      at: [0, 0.55, 0],
    },
    {
      geometry: new TorusGeometry(0.56, 0.05, 10, 36).rotateX(Math.PI / 2),
      color: "#2f7189",
      at: [0, 1.1, 0],
    },
    {
      geometry: new CylinderGeometry(0.51, 0.51, 0.02, 32),
      color: INK,
      at: [0, 1.11, 0],
    },
  ];
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2;
    parts.push({
      geometry: new CapsuleGeometry(0.026, 0.72, 4, 8),
      color: "#2f7189",
      at: [Math.cos(angle) * 0.505, 0.55, Math.sin(angle) * 0.505],
      turn: [Math.sin(angle) * 0.109, 0, -Math.cos(angle) * 0.109],
    });
  }
  clay(parts, group);
  const lid = new Group();
  lid.position.set(-0.56, 1.15, 0);
  clay(
    [
      {
        geometry: new CylinderGeometry(0.5, 0.6, 0.1, 32),
        color: SEA,
        at: [0.56, 0.05, 0],
      },
      {
        geometry: new TorusGeometry(0.12, 0.03, 10, 20, Math.PI),
        color: GOLD,
        at: [0.56, 0.1, 0],
      },
    ],
    lid
  );
  const paper = clay(
    [
      { geometry: box(0.5, 0.66, 0.04, 0.01), color: WHITE, at: [0, -0.33, 0] },
      ...[0, 1, 2].map((i) => ({
        geometry: new BoxGeometry(0.3, 0.035, 0.02),
        color: "#a9b4ba",
        at: [-0.02, 0.18 - i * 0.12, 0.025] as Triple,
      })),
    ],
    group
  );
  group.add(lid);
  return {
    group,
    pose(time, since) {
      const LENGTH = 2.6;
      const fall = since < LENGTH ? smoothstep(since, 0.45, 1.25) ** 1.6 : 0;
      lid.rotation.z =
        0.14 + Math.sin(time * 1.2) * 0.04 + swell(since, 1.9, 0.24) * 1.45;
      // A new sheet floats in afterwards
      const back = since < LENGTH ? 0 : smoothstep(since, LENGTH, LENGTH + 0.6);
      const waits = since < 1.3 || since === Infinity || back > 0;
      paper.visible = waits;
      paper.scale.setScalar(since < LENGTH ? 1 : back);
      const aside = since < LENGTH ? 1 - smoothstep(since, 0.1, 0.5) : 1;
      paper.position.set(
        aside * 0.86,
        1.72 - aside * 0.2 + Math.sin(time * 1.4) * 0.06 - fall * 1.3,
        aside * 0.3
      );
      paper.rotation.set(
        0.1,
        -0.35 * aside,
        Math.sin(time * 1.1) * 0.12 - 0.12 * aside
      );
    },
  };
}

const models = { mast, globe, lock, plug, cookie, terms, bin };

export type ModelName = keyof typeof models | "rocket";

const clayIn =
  (material: Material): Clay =>
  (parts, into) => {
    const mesh = new Mesh(paint(parts), material);
    mesh.castShadow = mesh.receiveShadow = true;
    into?.add(mesh);
    return mesh;
  };

export const createModel = (
  name: Exclude<ModelName, "rocket">,
  material: Material
) => models[name](clayIn(material));

export const createRocket = (material: Material) => rocket(clayIn(material));
