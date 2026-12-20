import {
  BoxGeometry,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Line,
  LineBasicMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import type { Kit } from "./materials";

// Models of real aircraft, simplified. All of them point along +z, so their
// left wing is on +x.

type Point = [number, number];

/** A round body along z, from pairs of position and radius, tail first. */
const hull = (profile: Point[]) =>
  new LatheGeometry(
    profile.map(([z, radius]) => new Vector2(radius, z)),
    12
  ).rotateX(Math.PI / 2);

const outline = (points: Point[]) =>
  new Shape(points.map(([x, y]) => new Vector2(x, y)));

/** A flat part seen from above: wings and tailplanes. Points are [x, z]. */
const plate = (points: Point[], thickness = 0.04) =>
  new ExtrudeGeometry(outline(points), {
    depth: thickness,
    bevelEnabled: false,
  }).rotateX(Math.PI / 2);

/** An upright part seen from the side: fins. Points are [z, y]. */
const fin = (points: Point[], thickness = 0.04) =>
  new ExtrudeGeometry(outline(points), {
    depth: thickness,
    bevelEnabled: false,
  })
    .translate(0, 0, -thickness / 2)
    .rotateY(-Math.PI / 2);

const mirrored = (half: Point[]): Point[] => [
  ...half,
  ...half.map(([x, z]): Point => [-x, z]).reverse(),
];

const along = (radius: number, length: number) =>
  new CylinderGeometry(radius, radius, length, 8).rotateX(Math.PI / 2);

interface Model {
  group: Group;
  /** Parts that turn: propellers and rotors */
  spin?: (time: number) => void;
  /** Wing tips, for the navigation lights */
  tips: [left: Vector3, right: Vector3, tail: Vector3];
}

function airliner({ add, materials }: Kit): Model {
  const group = new Group();
  const { white, trim, dark } = materials;
  add(
    group,
    hull([
      [-1.5, 0.01],
      [-1.3, 0.06],
      [-0.8, 0.16],
      [-0.4, 0.19],
      [0.95, 0.19],
      [1.2, 0.16],
      [1.38, 0.09],
      [1.45, 0.01],
    ]),
    white
  );
  add(group, new BoxGeometry(0.386, 0.035, 1.5), dark, [0, 0.05, 0.2]);
  add(group, new BoxGeometry(0.2, 0.06, 0.12), dark, [0, 0.1, 1.17]);
  add(
    group,
    plate(
      mirrored([
        [0, 0.5],
        [0.2, 0.42],
        [1.5, -0.42],
        [1.5, -0.58],
        [0.2, -0.16],
        [0, -0.16],
      ])
    ),
    white,
    [0, -0.06, 0]
  );
  add(
    group,
    plate(
      mirrored([
        [0, -0.98],
        [0.56, -1.34],
        [0.56, -1.45],
        [0, -1.28],
      ])
    ),
    white,
    [0, 0.06, 0]
  );
  add(
    group,
    fin([
      [-0.85, 0.12],
      [-1.32, 0.66],
      [-1.5, 0.66],
      [-1.38, 0.06],
    ]),
    trim
  );
  for (const x of [-0.56, 0.56]) {
    add(group, along(0.1, 0.42), trim, [x, -0.17, 0.26]);
    add(group, along(0.075, 0.44), dark, [x, -0.17, 0.26]);
  }
  return {
    group,
    tips: [
      new Vector3(1.5, -0.06, -0.5),
      new Vector3(-1.5, -0.06, -0.5),
      new Vector3(0, 0.08, -1.5),
    ],
  };
}

/** A small plane with a high wing and one propeller. */
function lightPlane({ add, materials }: Kit): Model {
  const group = new Group();
  const { white, trim, dark, blur } = materials;
  add(
    group,
    hull([
      [-1.05, 0.02],
      [-0.9, 0.05],
      [-0.2, 0.15],
      [0.1, 0.2],
      [0.5, 0.19],
      [0.74, 0.13],
      [0.78, 0.01],
    ]),
    white
  );
  add(group, new BoxGeometry(0.37, 0.05, 1.1), trim, [0, -0.04, 0]);
  add(group, new BoxGeometry(0.3, 0.16, 0.5), dark, [0, 0.17, 0.2]);
  add(
    group,
    plate(
      mirrored([
        [0, 0.42],
        [0.7, 0.42],
        [1.32, 0.34],
        [1.32, 0.1],
        [0.7, 0.04],
        [0, 0.04],
      ]),
      0.05
    ),
    white,
    [0, 0.31, 0]
  );
  for (const side of [-1, 1]) {
    add(group, new BoxGeometry(0.24, 0.055, 0.31), trim, [
      side * 1.2,
      0.285,
      0.22,
    ]);
    const strut = add(group, new BoxGeometry(0.025, 0.62, 0.05), white, [
      side * 0.4,
      0.07,
      0.22,
    ]);
    strut.rotation.z = -side * 0.85;
    add(group, new BoxGeometry(0.03, 0.2, 0.03), dark, [
      side * 0.2,
      -0.24,
      0.12,
    ]).rotation.z = side * 0.6;
    add(
      group,
      new CylinderGeometry(0.075, 0.075, 0.05, 10).rotateZ(Math.PI / 2),
      dark,
      [side * 0.27, -0.33, 0.12]
    );
  }
  add(
    group,
    new CylinderGeometry(0.06, 0.06, 0.04, 10).rotateZ(Math.PI / 2),
    dark,
    [0, -0.29, 0.62]
  );
  add(group, new BoxGeometry(0.03, 0.16, 0.03), dark, [0, -0.2, 0.62]);
  add(
    group,
    plate(
      mirrored([
        [0, -0.72],
        [0.44, -0.84],
        [0.44, -1],
        [0, -1.02],
      ])
    ),
    white,
    [0, 0.05, 0]
  );
  add(
    group,
    fin([
      [-0.6, 0.08],
      [-0.88, 0.48],
      [-1.06, 0.48],
      [-1.02, 0.02],
    ]),
    trim
  );
  const propeller = new Group();
  propeller.position.z = 0.82;
  add(propeller, new SphereGeometry(0.06, 8, 6), trim);
  add(propeller, new BoxGeometry(0.05, 0.84, 0.02), dark);
  add(propeller, new CircleGeometry(0.42, 20), blur, [0, 0, 0.01], false);
  group.add(propeller);
  return {
    group,
    spin: (time) => {
      propeller.rotation.z = time * 31;
    },
    tips: [
      new Vector3(1.33, 0.29, 0.22),
      new Vector3(-1.33, 0.29, 0.22),
      new Vector3(0, 0.5, -0.98),
    ],
  };
}

function helicopter({ add, materials }: Kit): Model {
  const group = new Group();
  const { white, trim, dark, navy, blur } = materials;
  const cabin = add(group, new SphereGeometry(0.36, 14, 10), trim);
  cabin.scale.set(0.86, 0.95, 1.35);
  const glass = add(
    group,
    new SphereGeometry(0.34, 14, 10),
    navy,
    [0, 0.05, 0.14]
  );
  glass.scale.set(0.84, 0.86, 1.18);
  add(group, new BoxGeometry(0.34, 0.16, 0.62), trim, [0, 0.35, -0.12]);
  add(
    group,
    hull([
      [-1.55, 0.035],
      [-0.3, 0.13],
    ]),
    trim,
    [0, 0.1, 0]
  );
  add(
    group,
    fin([
      [-1.32, 0.1],
      [-1.56, 0.5],
      [-1.7, 0.5],
      [-1.58, 0],
    ]),
    white
  );
  add(
    group,
    plate(
      mirrored([
        [0, -1.1],
        [0.26, -1.16],
        [0.26, -1.28],
        [0, -1.28],
      ])
    ),
    white,
    [0, 0.14, 0]
  );
  for (const x of [-0.27, 0.27]) {
    add(group, along(0.026, 1.15), dark, [x, -0.5, 0.06]);
    for (const z of [-0.2, 0.3]) {
      add(group, new BoxGeometry(0.03, 0.26, 0.03), dark, [x * 0.9, -0.38, z]);
    }
  }
  add(group, new CylinderGeometry(0.03, 0.04, 0.2, 8), dark, [0, 0.5, -0.05]);

  const rotor = new Group();
  rotor.position.set(0, 0.61, -0.05);
  for (let i = 0; i < 4; i += 1) {
    const blade = add(
      rotor,
      new BoxGeometry(1.2, 0.015, 0.085).translate(0.6, 0, 0),
      dark
    );
    blade.rotation.y = (i * Math.PI) / 2;
  }
  add(
    rotor,
    new CircleGeometry(1.2, 28).rotateX(-Math.PI / 2),
    blur,
    [0, 0.01, 0],
    false
  );
  const tailRotor = new Group();
  tailRotor.position.set(0.07, 0.32, -1.56);
  add(tailRotor, new BoxGeometry(0.015, 0.5, 0.04), dark);
  add(
    tailRotor,
    new CircleGeometry(0.25, 16).rotateY(Math.PI / 2),
    blur,
    [0.01, 0, 0],
    false
  );
  group.add(rotor, tailRotor);
  return {
    group,
    spin: (time) => {
      rotor.rotation.y = time * 17;
      tailRotor.rotation.x = time * 37;
    },
    tips: [
      new Vector3(0.32, 0, 0),
      new Vector3(-0.32, 0, 0),
      new Vector3(0, 0.52, -1.64),
    ],
  };
}

interface Route {
  build: (kit: Kit) => Model;
  scale: number;
  /** Centre and size of the loop */
  at: [x: number, height: number, z: number];
  size: [x: number, z: number];
  /** Radians a second. Negative loops run clockwise, seen from above. */
  speed: number;
  start: number;
  /** How far it leans into a turn */
  bank: number;
  contrail?: boolean;
}

const routes: Route[] = [
  {
    build: lightPlane,
    scale: 1.15,
    at: [-4, 5.8, -3],
    size: [11, 5.5],
    speed: 0.15,
    start: 0.4,
    bank: 1.9,
  },
  {
    build: helicopter,
    scale: 1.05,
    at: [5, 4.3, -1],
    size: [6.5, 3.6],
    speed: -0.15,
    start: 1.2,
    bank: 0.9,
  },
  {
    build: airliner,
    scale: 1.45,
    at: [0, 9.6, -8],
    size: [21, 5],
    speed: 0.075,
    start: 2.9,
    bank: 3,
    contrail: true,
  },
  {
    build: lightPlane,
    scale: 0.95,
    at: [8, 7.4, -7],
    size: [9, 4],
    speed: -0.13,
    start: 4.6,
    bank: 1.9,
  },
];

const TRAIL_POINTS = 60;
const TRICK = 1.5; // seconds
const AHEAD = 0.1;

/** Where an aircraft is on its loop. The loop always runs forwards in time. */
function locate(
  { at, size, speed, start }: Route,
  time: number,
  into: Vector3
) {
  const angle = start + time * speed;
  return into.set(
    at[0] + Math.cos(angle) * size[0],
    at[1] + Math.sin(angle * 2) * 0.45,
    at[2] + Math.sin(angle) * size[1]
  );
}

/** Planes and a helicopter on slow loops over the city. */
export function createAircraft(
  scene: Object3D,
  kit: Kit,
  count: number,
  shadows: boolean
) {
  const lamp = new SphereGeometry(0.045, 8, 6);
  const lights = [0xff3b30, 0x2fd36b, 0xffffff].map(
    (color) => new MeshBasicMaterial({ color, transparent: true })
  );
  const vapour = new LineBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
  });

  const fleet = routes.slice(0, count).map((route) => {
    const model = route.build(kit);
    model.group.scale.setScalar(route.scale);
    model.group.traverse((part) => {
      part.castShadow &&= shadows;
      part.receiveShadow = false;
    });
    model.tips.forEach((tip, i) => {
      const light = new Mesh(lamp, lights[i]);
      light.position.copy(tip);
      model.group.add(light);
    });
    scene.add(model.group);

    let trail: Line | undefined;
    if (route.contrail) {
      const fading = Array.from({ length: TRAIL_POINTS }, (_, i) => {
        const strength = (1 - i / TRAIL_POINTS) ** 1.5;
        return [1, 1, 1, strength];
      }).flat();
      trail = new Line(
        new BufferGeometry()
          .setAttribute(
            "position",
            new Float32BufferAttribute(TRAIL_POINTS * 3, 3)
          )
          .setAttribute("color", new Float32BufferAttribute(fading, 4)),
        vapour
      );
      trail.frustumCulled = false; // its points move every frame
      scene.add(trail);
    }
    return { route, model, trail, trickAt: -Infinity };
  });

  const ahead = new Vector3();
  const further = new Vector3();
  const point = new Vector3();

  return {
    update(time: number, night: number) {
      for (const { route, model, trail, trickAt } of fleet) {
        const { group, spin } = model;
        locate(route, time, group.position);
        locate(route, time + AHEAD, ahead);
        locate(route, time + AHEAD * 2, further);

        // Nose along the path, then lean into the turn
        const heading = Math.atan2(
          ahead.x - group.position.x,
          ahead.z - group.position.z
        );
        const later = Math.atan2(further.x - ahead.x, further.z - ahead.z);
        const turn =
          MathUtils.euclideanModulo(later - heading + Math.PI, Math.PI * 2) -
          Math.PI;
        group.lookAt(ahead);
        group.rotateZ(-MathUtils.clamp((turn / AHEAD) * route.bank, -0.6, 0.6));

        const trick = (time - trickAt) / TRICK;
        if (trick >= 0 && trick < 1) {
          const around = MathUtils.smootherstep(trick, 0, 1) * Math.PI * 2;
          // A helicopter turns on the spot; planes roll
          if (route.build === helicopter) group.rotateY(around);
          else group.rotateZ(around);
        }
        spin?.(time);

        if (trail) {
          const { position } = trail.geometry.attributes;
          for (let i = 0; i < TRAIL_POINTS; i += 1) {
            const { x, y, z } = locate(route, time - 0.6 - i * 0.12, point);
            position.setXYZ(i, x, y, z);
          }
          position.needsUpdate = true;
        }
      }
      const flash = time % 1.4 < 0.12 ? 1 : 0.15;
      lights[0].opacity = lights[1].opacity = 0.35 + night * 0.65;
      lights[2].opacity = flash * (0.4 + night * 0.6);
    },
    /** A barrel roll, or a full turn for the helicopter. */
    trick(index: number, time: number) {
      const craft = fleet[index];
      if (craft && time - craft.trickAt > TRICK) craft.trickAt = time;
    },
    positions: () => fleet.map(({ model }) => model.group.position),
    dispose() {
      lamp.dispose();
      lights.forEach((material) => material.dispose());
      vapour.dispose();
    },
  };
}
