import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  LatheGeometry,
  Line,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
  Vector4,
} from "three";
import type { AirspaceConfig, Vec3 } from "../core/types";
import type { Kit } from "./materials";
import type { World } from "./world";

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
  name: string;
  build: (kit: Kit) => Model;
  scale: number;
  /** Centre and size of the loop */
  at: Vec3;
  size: [x: number, z: number];
  /** Radians a second. Negative loops run clockwise, seen from above. */
  speed: number;
  start: number;
  /** How far it leans into a turn */
  bank: number;
  contrail?: boolean;
}

const airliners: Route[] = [
  {
    name: "air-commercial-0",
    build: airliner,
    scale: 0.85,
    at: [-2, 10.8, -13],
    size: [27, 4],
    speed: 0.06,
    start: 2.5,
    bank: 3,
    contrail: true,
  },
  {
    name: "air-commercial-1",
    build: airliner,
    scale: 0.7,
    at: [3, 12.2, -15],
    size: [24, 4],
    speed: -0.05,
    start: 0.4,
    bank: 3,
    contrail: true,
  },
];
const lightPlanes: Route[] = [
  {
    name: "air-light-0",
    build: lightPlane,
    scale: 0.62,
    at: [2, 6.9, -11],
    size: [15, 3.5],
    speed: 0.09,
    start: 0.4,
    bank: 1.9,
  },
  {
    name: "air-light-1",
    build: lightPlane,
    scale: 0.6,
    at: [-6, 7.6, -9],
    size: [12, 4],
    speed: -0.1,
    start: 4.6,
    bank: 1.9,
  },
];
const helicopters: Route[] = [
  {
    name: "air-helicopter-0",
    build: helicopter,
    scale: 0.7,
    at: [5, 4.8, -1],
    size: [6.5, 3.6],
    speed: -0.15,
    start: 1.2,
    bank: 0.9,
  },
];

const TRAIL_POINTS = 60;
const TRICK = 1.9; // seconds
const AHEAD = 0.1;
/** From the runway until it is gone, with a pause before the next one */
const DEPARTURE = 17;
const PAUSE = 5;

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

/** What flies over a city, as its AirspaceConfig says. */
export function createAirspace(world: World, config: AirspaceConfig) {
  const { kit, root, phone, scene } = world;
  const lamp = new SphereGeometry(0.045, 8, 6);
  const lights = [0xff3b30, 0x2fd36b, 0xffffff].map(
    (color) => new MeshBasicMaterial({ color, transparent: true })
  );
  const vapour = new LineBasicMaterial({
    color: 0xffffff,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
  });

  function launch(name: string, build: Route["build"], scale: number) {
    const model = build(kit);
    model.group.name = name;
    model.group.scale.setScalar(scale);
    model.group.traverse((part) => {
      part.castShadow &&= !phone;
      part.receiveShadow = false;
    });
    model.tips.forEach((tip, i) => {
      const light = new Mesh(lamp, lights[i]);
      light.name = `${name}-lamp`;
      light.position.copy(tip);
      model.group.add(light);
    });
    root.add(model.group);
    return model;
  }

  // ---- the ones that circle
  const departs = scene.departures;
  const routes = [
    ...airliners.slice(0, departs ? 0 : config.commercialPlanes),
    ...lightPlanes.slice(0, config.lightAircraft),
    ...helicopters.slice(0, config.helicopters),
  ];
  const fleet = routes.map((route) => {
    const model = launch(route.name, route.build, route.scale);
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
      trail.name = `${route.name}-contrail`;
      trail.frustumCulled = false; // its points move every frame
      root.add(trail);
    }
    return { route, model, trail };
  });

  const ahead = new Vector3();
  const further = new Vector3();
  const point = new Vector3();
  world.each((time) => {
    for (const { route, model, trail } of fleet) {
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
      spin?.(time);
      if (!trail) continue;
      const { position } = trail.geometry.attributes;
      for (let i = 0; i < TRAIL_POINTS; i += 1) {
        const { x, y, z } = locate(route, time - 0.6 - i * 0.12, point);
        position.setXYZ(i, x, y, z);
      }
      position.needsUpdate = true;
    }
    const night = kit.night.value;
    const flash = time % 1.4 < 0.12 ? 1 : 0.15;
    lights[0].opacity = lights[1].opacity = 0.35 + night * 0.65;
    lights[2].opacity = flash * (0.4 + night * 0.6);
  });

  // ---- the one that takes off from the airport and leaves over the sea
  if (departs && config.commercialPlanes) {
    const { group } = launch("air-departure", airliner, 0.62);
    const path = new CatmullRomCurve3(
      departs.map((spot) => new Vector3(...spot))
    );
    let rolledAt = -Infinity;
    /** One frame of the way. True while it is in the air. */
    const shareAt = (time: number) => {
      const t = (((time + 9) % (DEPARTURE + PAUSE)) + 0) / DEPARTURE;
      return Math.min(1, Math.max(0, t)) ** 1.9;
    };
    world.each((time, real) => {
      const share = shareAt(time);
      path.getPointAt(share, group.position);
      path.getPointAt(Math.min(1, share + 0.004), ahead);
      if (share < 0.995) group.lookAt(ahead);
      group.visible = share < 0.995;
      const trick = (real - rolledAt) / TRICK;
      if (trick >= 0 && trick < 1) {
        group.rotateZ(MathUtils.smootherstep(trick, 0, 1) * Math.PI * 2);
      }
    });
    world.target({
      name: "Departure from El Prat",
      quip: "Cleared for one small detour.",
      mesh: group.name,
      reach: 1.4,
      label: (into) => into.copy(group.position).setY(group.position.y + 0.9),
      hover: (into) => into.copy(group.position),
    });
    world.vehicle(group.name, {
      name: "Departure from El Prat",
      locate: (into) => into.copy(group.position),
      course: (into) => group.getWorldDirection(into),
      behind: 3.4,
      up: 1,
      ahead: 1,
      side: 1,
      isGone: () => !group.visible || group.position.y > 12,
    });
    world.egg("barrel-roll", ({ time, at }) => {
      rolledAt = time;
      world.fx.burst({
        at,
        count: 22,
        colors: ["#ffffff", "#f4f1ea"],
        up: 0.1,
        out: 0.5,
        size: 0.13,
        life: 1.8,
        over: 1.4,
      });
    });
  }

  for (const kind of config.customSkyEntities ?? []) {
    if (kind === "birds") addBirds(world);
    if (kind === "lanterns") addLanterns(world);
    if (kind === "kites") addKites(world);
  }

  return {
    dispose() {
      lamp.dispose();
      lights.forEach((material) => material.dispose());
      vapour.dispose();
    },
  };
}

/** Two loose flocks that circle over the city. They sleep at night. */
function addBirds(world: World) {
  const { kit, root, phone } = world;
  const wing = new BufferGeometry().setAttribute(
    "position",
    new Float32BufferAttribute(
      [
        [0, 0, 0.1, 0.34, 0, -0.05, 0, 0, -0.06],
        [0, 0, 0.1, 0, 0, -0.06, -0.34, 0, -0.05],
      ].flat(),
      3
    )
  );
  wing.computeVertexNormals();
  const material = kit.dress(
    new MeshStandardMaterial({
      color: 0x59636e,
      side: DoubleSide,
      roughness: 0.9,
    }),
    {
      vertex: `transformed.y += abs(position.x)
        * sin(uTime * 9.0 + origin.x * 3.0) * 0.8;`,
    }
  );
  kit.own.push(material);
  const COUNT = phone ? 8 : 18;
  const birds = new InstancedMesh(wing, material, COUNT);
  birds.name = "sky-birds";
  birds.frustumCulled = false;
  root.add(birds);
  const members = Array.from({ length: COUNT }, (_, i) => ({
    second: i % 2,
    away: world.random() * 0.5,
    aside: (world.random() - 0.5) * 1.8,
    lift: world.random() * 0.7,
  }));
  const bird = new Object3D();
  world.each((time) => {
    members.forEach(({ second, away, aside, lift }, i) => {
      const angle = time * (second ? -0.11 : 0.14) + away + second * 2;
      const wide = (second ? 8 : 12) + aside;
      bird.position.set(
        (second ? 6 : -9) + Math.cos(angle) * wide,
        (second ? 5.4 : 4.6) + lift + Math.sin(angle * 3) * 0.3,
        -5 + Math.sin(angle) * wide * 0.5
      );
      const forward = second ? 1 : -1;
      bird.rotation.y = Math.atan2(
        Math.sin(angle) * wide * forward,
        -Math.cos(angle) * wide * 0.5 * forward
      );
      bird.scale.setScalar(Math.max(0.0001, 1 - kit.night.value * 1.2));
      bird.updateMatrix();
      birds.setMatrixAt(i, bird.matrix);
    });
    birds.instanceMatrix.needsUpdate = true;
  });
}

/** Paper lanterns that rise slowly over the river after dark */
function addLanterns(world: World) {
  const { kit, root, phone } = world;
  const COUNT = phone ? 12 : 26;
  const paper = new CylinderGeometry(0.11, 0.08, 0.2, 8);
  const material = new MeshBasicMaterial({ color: 0xffb45e, fog: false });
  kit.own.push(material);
  const lanterns = new InstancedMesh(paper, material, COUNT);
  lanterns.name = "sky-lanterns";
  lanterns.frustumCulled = false;
  root.add(lanterns);
  const members = Array.from({ length: COUNT }, () => ({
    x: -20 + world.random() * 32,
    z: -9 + world.random() * 14,
    phase: world.random(),
    pace: 0.7 + world.random() * 0.5,
  }));
  const item = new Object3D();
  world.each((time) => {
    const night = kit.night.value;
    lanterns.visible = night > 0.4;
    if (!lanterns.visible) return;
    const [windX, windZ] = world.sky.wind;
    members.forEach(({ x, z, phase, pace }, i) => {
      const share = (phase + time * 0.016 * pace) % 1;
      item.position.set(
        x + windX * share * 5 + Math.sin(time * 0.4 + phase * 9) * 0.3,
        2.4 + share * 10,
        z + windZ * share * 3
      );
      item.rotation.z = Math.sin(time * 0.7 + phase * 9) * 0.12;
      item.scale.setScalar(
        Math.max(0.0001, Math.sin(share * Math.PI) ** 0.5 * night)
      );
      item.updateMatrix();
      lanterns.setMatrixAt(i, item.matrix);
    });
    lanterns.instanceMatrix.needsUpdate = true;
  });
}

/** Balinese kites with very long tails. The wind of the hour holds them. */
function addKites(world: World) {
  const { kit, root, random, ground } = world;
  const tugs = { value: new Vector4() };
  const material = kit.dress(
    new MeshStandardMaterial({
      vertexColors: true,
      side: DoubleSide,
      roughness: 0.8,
    }),
    {
      // A tug runs down the ribbon as a wave of its own
      vertexHead: "attribute float which; uniform vec4 uTug;",
      vertex: `float down = max(0.0, -position.z - 0.3);
        float tug = which < 0.5 ? uTug.x : which < 1.5 ? uTug.y
          : which < 2.5 ? uTug.z : uTug.w;
        transformed.x += sin(uTime * 3.2 - down * 2.4) * 0.1 * down
          + sin(uTime * 13.0 - down * 4.2) * 0.13 * tug * min(1.4, down);
        transformed.y += sin(uTime * 2.3 - down * 1.7) * 0.07 * down
          + cos(uTime * 11.0 - down * 3.6) * 0.1 * tug * min(1.4, down);`,
      head: "",
      uniforms: { uTug: tugs },
      light: "totalEmissiveRadiance += diffuseColor.rgb * uNight * 0.35;",
    }
  );
  kit.own.push(material);
  const palettes = [
    ["#d43a2f", "#16181d", "#f6f3ec"],
    ["#f2c230", "#d43a2f", "#16181d"],
    ["#1f7a8c", "#f6f3ec", "#d43a2f"],
    ["#e4572e", "#f2c230", "#f6f3ec"],
  ];
  const spots: Vec3[] = [
    [-10.5, 6.6, -1.5],
    [1.5, 7.6, -3],
    [13, 6.2, -1],
    [-18, 7.8, -5],
  ];
  const kites = spots.map((spot, i) => {
    const shape = kiteShape(palettes[i]);
    shape.setAttribute(
      "which",
      new Float32BufferAttribute(
        new Float32Array(shape.attributes.position.count).fill(i),
        1
      )
    );
    const mesh = new Mesh(shape, material);
    mesh.name = `sky-kite-${i}`;
    mesh.scale.setScalar(i ? 0.85 : 1.15);
    mesh.castShadow = true;
    root.add(mesh);
    // Somebody down there holds the line
    const hand = new Vector3(spot[0] - 1.5, 0, Math.min(1.2, spot[2] + 3.6));
    hand.y = ground(hand.x, hand.z) + 0.14;
    return {
      mesh,
      spot,
      hand,
      phase: random() * 7,
      flownAt: -Infinity,
      pulledAt: -Infinity,
    };
  });

  const PIECES = 10;
  const thread = new LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.55,
  });
  kit.own.push(thread);
  const lines = new LineSegments(
    new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute(kites.length * PIECES * 6, 3)
    ),
    thread
  );
  lines.name = "dps-kite-lines";
  lines.frustumCulled = false;
  root.add(lines);
  const knot = new Vector3();

  let real = 0;
  const pull = (kite: (typeof kites)[number]) => {
    if (real - kite.pulledAt > 0.9) kite.pulledAt = real;
  };
  world.each((time, seconds) => {
    real = seconds;
    const [windX, windZ] = world.sky.wind;
    const strong = Math.hypot(windX, windZ);
    kites.forEach(({ mesh, spot, hand, phase, flownAt, pulledAt }, i) => {
      const t = (real - flownAt) / 6;
      const flying = t >= 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
      const loop = t >= 0 && t < 1 ? t * Math.PI * 4 : 0;
      // Down towards the hand, up again and over, then it settles
      const since = real - pulledAt;
      const tug = since < 2.8 ? Math.exp(-since * 1.5) : 0;
      const swoop = tug && tug * Math.sin(since * 4.6);
      tugs.value.setComponent(i, Math.max(tug, flying * 0.7));
      mesh.position.set(
        spot[0] +
          swoop * (0.9 + windX) +
          windX * 1.6 +
          Math.sin(time * 0.6 + phase) * (0.4 + strong) +
          Math.sin(loop) * 2.2 * flying,
        spot[1] +
          strong * 0.8 -
          swoop * 1.5 +
          Math.sin(time * 0.9 + phase) * 0.35 +
          (1 - Math.cos(loop)) * 1.3 * flying,
        spot[2] + windZ * 1.2 + swoop * 0.6
      );
      // The nose stands into the wind, the tail follows it
      const into = strong > 0.05 ? Math.atan2(-windX, -windZ) : 0.4;
      mesh.rotation.set(
        -0.55 - flying * 0.5 * Math.cos(loop) + swoop * 0.7,
        into + Math.sin(time * 0.8 + phase) * 0.18,
        Math.sin(time * 1.3 + phase) * 0.22 +
          flying * Math.sin(loop) * 0.9 +
          swoop * 0.8,
        "YXZ"
      );
      const { position } = lines.geometry.attributes;
      const slack = 0.9 * (1 - tug);
      const at = (t: number) =>
        knot
          .lerpVectors(hand, mesh.position, t)
          .setY(
            hand.y +
              (mesh.position.y - hand.y) * t -
              Math.sin(t * Math.PI) * slack
          );
      for (let k = 0; k < PIECES; k += 1) {
        const start = (i * PIECES + k) * 2;
        at(k / PIECES);
        position.setXYZ(start, knot.x, knot.y, knot.z);
        at((k + 1) / PIECES);
        position.setXYZ(start + 1, knot.x, knot.y, knot.z);
      }
      position.needsUpdate = true;
    });
  });
  const [first] = kites;
  world.target({
    name: "Balinese kite",
    quip: "Its tail is longer than a scooter queue.",
    mesh: first.mesh.name,
    reach: 1.5,
    label: (into) => into.copy(first.mesh.position).setY(into.y + 0.9),
    hover: (into) => into.copy(first.mesh.position),
  });
  kites.forEach((kite, i) =>
    world.handle({
      at: (into) => into.copy(kite.mesh.position),
      // The first one is a target of its own, and hides the egg
      reach: 1.1,
      drags: true,
      onlyDrags: i === 0,
      poke: () => pull(kite),
    })
  );
  world.egg("bali-kites", ({ time }) => {
    pull(first);
    kites.forEach((kite, i) => {
      if (i < 2) kite.flownAt = time + i * 0.4;
    });
  });
}

/** Wings like a leaf, two horns and a ribbon that never seems to end */
function kiteShape([main, second, edge]: string[]) {
  const position: number[] = [];
  const color: number[] = [];
  const shade = new Color();
  const face = (points: [number, number][], hex: string, y = 0) => {
    shade.set(hex);
    for (const [x, z] of points) {
      position.push(x, y, z);
      color.push(shade.r, shade.g, shade.b);
    }
  };
  for (const s of [-1, 1]) {
    face(
      [
        [0, 0.55],
        [0.75 * s, 0.05],
        [0, -0.1],
      ],
      main
    );
    face(
      [
        [0.75 * s, 0.05],
        [0.42 * s, -0.42],
        [0, -0.1],
      ],
      second
    );
    face(
      [
        [0, 0.55],
        [0.22 * s, 0.5],
        [0.1 * s, 0.32],
      ],
      edge,
      0.01
    );
    face(
      [
        [0, -0.1],
        [0.2 * s, -0.3],
        [0, -0.34],
      ],
      edge
    );
  }
  const PIECES = 26;
  for (let i = 0; i < PIECES; i += 1) {
    const from = -0.3 - i * 0.16;
    const to = from - 0.16;
    const wide = 0.085 * (1 - i / PIECES) + 0.02;
    const next = 0.085 * (1 - (i + 1) / PIECES) + 0.02;
    const hex = [main, edge, second][i % 3];
    face(
      [
        [-wide, from],
        [wide, from],
        [next, to],
      ],
      hex
    );
    face(
      [
        [-wide, from],
        [next, to],
        [-next, to],
      ],
      hex
    );
  }
  const shape = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("color", new Float32BufferAttribute(color, 3));
  shape.computeVertexNormals();
  return shape;
}
