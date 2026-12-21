import {
  CatmullRomCurve3,
  Float32BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  MeshBasicMaterial,
  Object3D,
  Vector3,
  type BufferGeometry as Shape,
} from "three";
import type { Spot } from "../../core/types";
import { matrix, paint, rectangle, slab, type Part } from "../../engine/clay";
import { box } from "../../engine/landmarks";
import type { World } from "../../engine/world";
import {
  beacon,
  boulder,
  catamaran,
  chiringuito,
  coolingUnit,
  dunes,
  fingers,
  golondrina,
  motorYacht,
  olympicQuay,
  pier,
  ramblaDeMar,
  seaSteps,
  tradeCenter,
  volleyball,
  yacht,
} from "./assets/seafront";
import {
  coast,
  ESPIGONS,
  GAS,
  JAUME,
  MARKET,
  MOLL,
  OLYMPIC_PORT,
  PORT,
  shoreline,
} from "./plan";

const smooth = (t: number) => MathUtils.smoothstep(t, 0, 1);

/** Port Vell, Barceloneta, nine beaches and the two harbours between them. */
export async function seafront(world: World) {
  portVell(world);
  ramblaSwing(world);
  barceloneta(world);
  await world.breathe();
  breakwaters(world);
  onTheSand(world);
  fleet(world);
}

function portVell({ add, kit }: World) {
  const { landmark } = kit.materials;
  add("bcn-moll-espanya", pier(1.35, 3.1), landmark, [MOLL[0], 0, MOLL[1]]);
  add("bcn-moll-barcelona", pier(0.95, 3.1), landmark, [JAUME[0], 0, 2.45]);
  add("bcn-trade-center", tradeCenter(), landmark, [JAUME[0], 0.06, 3.3], {
    scale: 0.82,
  });
}

/** The bridge for people on foot. Its middle swings aside when a boat calls. */
function ramblaSwing(world: World) {
  const { kit, root, add, fx, egg, target } = world;
  const { landmark } = kit.materials;
  const line = new CatmullRomCurve3(
    (
      [
        [-10.75, PORT.z - 0.15],
        [-10.7, -0.35],
        [-10.35, 0.3],
        [-9.85, 0.85],
        [-9.1, 1.15],
      ] as Spot[]
    ).map(([x, z]) => new Vector3(x, 0.06, z))
  );
  const OPEN = [0.38, 0.72];
  const piece = (name: string, from: number, to: number) =>
    add(
      name,
      ramblaDeMar(line, from, to),
      landmark,
      line.getPointAt(from).toArray()
    );
  piece("bcn-rambla-mar-quay", 0, OPEN[0]);
  piece("bcn-rambla-mar-moll", OPEN[1], 1);
  const span = piece("bcn-rambla-mar", OPEN[0], OPEN[1]);
  const middle = line.getPointAt(0.55);

  // A yacht from the basin behind it, which has waited for this all day
  const boat = new Group();
  boat.name = "bcn-leaving-yacht";
  boat.add(add("bcn-leaving-yacht-hull", yacht(), landmark));
  boat.scale.setScalar(1.5);
  root.add(boat);
  const way = new CatmullRomCurve3(
    (
      [
        [-9.6, -0.35],
        [-9.8, -0.05],
        [middle.x - 0.02, middle.z],
        [-10.7, 1.3],
        [-10.6, 3],
        [-9.8, 5.2],
        [-8.4, 8.4],
      ] as Spot[]
    ).map(([x, z]) => new Vector3(x, -0.1, z))
  );
  const place = (share: number) => {
    const ahead = way.getTangentAt(share);
    boat.position.copy(way.getPointAt(share));
    boat.rotation.y = Math.atan2(ahead.x, ahead.z);
  };
  place(0);
  world.each((time) => {
    boat.position.y = -0.1 + Math.sin(time * 1.7) * 0.012;
  });

  target({
    name: "Rambla de Mar",
    quip: "Click, and the bridge lets a boat out.",
    mesh: "bcn-rambla-mar",
    reach: 0.75,
    label: (into) => into.copy(middle).setY(0.9),
    hover: (into) => into.copy(middle).setY(0.1),
  });
  let busy = false;
  egg("bcn-rambla-mar", () => {
    if (!busy) {
      busy = true;
      fx.during(
        15,
        (share) => {
          span.rotation.y =
            -1.45 * (smooth(share / 0.18) - smooth((share - 0.6) / 0.2));
          const sail = MathUtils.clamp((share - 0.16) / 0.72, 0, 1);
          place(sail ** 1.25);
          // It fades out at sea, and the next one is already at its berth
          boat.scale.setScalar(
            1.5 * (1 - smooth((share - 0.82) / 0.06)) +
              1.5 * smooth((share - 0.92) / 0.08)
          );
          if (share > 0.9) place(0);
        },
        { end: () => (busy = false) }
      );
      fx.ring({ at: middle.clone().setY(-0.06), radius: 1.2, count: 2 });
    }
    return {
      text: "The middle of the footbridge swings aside for every mast that wants to go out. People on foot wait, and nobody minds.",
      sound: "bell",
    };
  });
}

/** Fifteen narrow streets from 1753, turned by 45 degrees against the sea */
function barceloneta({ scatter, random, kit, add, some }: World) {
  const TURN = Math.PI / 4;
  /** Two of the old plots, side by side */
  const LONG = 0.34;
  const WIDE = 0.2;
  const [middleX, middleZ] = [-2.9, 0];
  const inside = (x: number, z: number) =>
    x > PORT.x[1] + 0.42 &&
    x < 0.6 &&
    z > -1.3 &&
    // The square at the southern end stays open
    Math.hypot(x + 4.4, z - 1.15) > 0.72 &&
    z < shoreline(x) - 2.17 &&
    Math.hypot(x - MARKET[0], z - MARKET[1]) > 0.62 &&
    Math.hypot(x - GAS[0], z - GAS[1]) > 0.68;
  const rows: Matrix4[] = [];
  const bands: Matrix4[] = [];
  const units: Matrix4[] = [];
  const along: Spot = [Math.cos(TURN), -Math.sin(TURN)];
  const across: Spot = [Math.sin(TURN), Math.cos(TURN)];
  for (let v = -16; v <= 16; v += 1) {
    for (let u = -16; u <= 16; u += 1) {
      const at = (du: number, dv: number): Spot => [
        middleX + along[0] * du + across[0] * dv,
        middleZ + along[1] * du + across[1] * dv,
      ];
      const [du, dv] = [u * 0.35 + Math.floor(u / 3) * 0.1, v * 0.33];
      const half = LONG / 2;
      if (
        ![-half, half].every((off) =>
          [-WIDE / 2, WIDE / 2].every((side) =>
            inside(...at(du + off, dv + side))
          )
        )
      )
        continue;
      const [x, z] = at(du, dv);
      const height = 0.5 + random() * 0.2;
      rows.push(matrix([x, 0, z], [1, height, 1], TURN));
      for (let floor = 1; floor < 4; floor += 1)
        bands.push(matrix([x, floor * height * 0.235 + 0.04, z], 1, TURN));
      for (const side of [-1, 1]) {
        const [ax, az] = at(
          du + (random() - 0.5) * 0.24,
          dv + side * (WIDE / 2 + 0.025)
        );
        units.push(
          matrix(
            [ax, 0.12 + random() * height * 0.7, az],
            1,
            TURN + (side < 0 ? Math.PI : 0)
          )
        );
      }
    }
  }
  scatter(
    "bcn-barceloneta-grid",
    slab(rectangle(LONG, WIDE, 0.02), 1, { bevel: 0.03 }),
    kit.materials.block,
    rows,
    ["#ecd9b6", "#e5c08e", "#d99a70", "#efe3cb", "#dcae84", "#cf8a66"]
  );
  scatter(
    "bcn-barceloneta-balconies",
    paint([
      {
        geometry: box(LONG - 0.02, 0.012, WIDE + 0.05, 0.003),
        color: "#f7efe0",
      },
    ]),
    kit.materials.life,
    bands
  );
  scatter(
    "bcn-barceloneta-cooling",
    coolingUnit(),
    kit.materials.life,
    units.slice(0, some(units.length)),
    undefined,
    false
  );
  // Plaça del Mar
  add(
    "bcn-placa-del-mar",
    paint([
      {
        geometry: slab(rectangle(1.1, 0.9, 0.2), 0.03, { bevel: 0.01 }),
        color: "#e9dfcb",
      },
      ...[-0.3, 0, 0.3].map((x) => ({
        geometry: slab(rectangle(0.05, 0.8, 0.02), 0.035, { bevel: 0.005 }),
        color: "#d3c5ab",
        at: [x, 0, 0] as [number, number, number],
      })),
    ]),
    kit.materials.landmark,
    [-4.4, 0, 1.15],
    { turn: 0.2 }
  );
}

/** The two arms of the Port Olímpic, bent towards each other */
const ARMS: Spot[][] = (() => {
  const [west, east] = OLYMPIC_PORT;
  const z = shoreline(5);
  return [
    [
      [west, z - 0.1],
      [west - 0.05, z + 0.9],
      [west + 0.35, z + 1.6],
      [west + 1.2, z + 1.95],
      [west + 2.1, z + 1.9],
    ],
    [
      [east, z - 0.1],
      [east + 0.12, z + 0.55],
      [east + 0.02, z + 1.05],
      [east - 0.3, z + 1.4],
    ],
  ];
})();

/** Dark boulders between the beaches and around the Port Olímpic, and their foam */
function breakwaters({ scatter, random, kit, root, add }: World) {
  const lines = [
    ...ESPIGONS.map((x, i): Spot[] => {
      const z = shoreline(x);
      const lean = i % 2 ? 0.1 : -0.08;
      return [
        [x, z - 0.35],
        [x + lean * 0.4, z + 0.45],
        [x + lean, z + 1.2],
      ];
    }),
    ...ARMS,
  ].map(
    (spots) => new CatmullRomCurve3(spots.map(([x, z]) => new Vector3(x, 0, z)))
  );
  const rocks: Matrix4[] = [];
  const position: number[] = [];
  const strength: number[] = [];
  const index: number[] = [];
  for (const line of lines) {
    const count = Math.round(line.getLength() * 13);
    for (let i = 0; i <= count; i += 1) {
      const at = line.getPointAt(i / count);
      const ahead = line.getTangentAt(i / count);
      const off = (random() - 0.5) * 0.24;
      rocks.push(
        matrix(
          [at.x - ahead.z * off, -0.08 + random() * 0.07, at.z + ahead.x * off],
          [0.7 + random() * 0.6, 0.55 + random() * 0.45, 0.7 + random() * 0.6],
          random() * 7
        )
      );
    }
    // A ring of foam around each: it starts and ends on the sand
    const STEPS = 34;
    const points = line.getSpacedPoints(STEPS);
    const start = position.length / 3;
    let row = 0;
    const put = (x: number, z: number, ox: number, oz: number) => {
      for (const [reach, alpha] of [
        [0.1, 0.9],
        [0.21, 0.75],
        [0.34, 0],
      ]) {
        position.push(x + ox * reach, -0.085, z + oz * reach);
        strength.push(alpha);
      }
      if (row) {
        const b = start + row * 3;
        for (const k of [0, 1])
          index.push(b - 3 + k, b + k, b - 2 + k, b - 2 + k, b + k, b + 1 + k);
      }
      row += 1;
    };
    const tangent = new Vector3();
    points.forEach(({ x, z }, i) => {
      line.getTangentAt(i / STEPS, tangent);
      put(x, z, tangent.z, -tangent.x);
    });
    const tip = points[STEPS];
    for (let k = 1; k < 8; k += 1) {
      const angle = (k / 8) * Math.PI;
      put(
        tip.x,
        tip.z,
        tangent.z * Math.cos(angle) + tangent.x * Math.sin(angle),
        -tangent.x * Math.cos(angle) + tangent.z * Math.sin(angle)
      );
    }
    [...points].reverse().forEach(({ x, z }, i) => {
      line.getTangentAt(1 - i / STEPS, tangent);
      put(x, z, -tangent.z, tangent.x);
    });
  }
  scatter("bcn-espigons", boulder(), kit.materials.life, rocks, [
    "#6d7074",
    "#7b7d80",
    "#5e6266",
    "#87878a",
  ]);
  const ribbon: Shape = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("strength", new Float32BufferAttribute(strength, 1))
    .setIndex(index);
  const white = kit.dress(
    new MeshBasicMaterial({ color: 0xffffff, depthWrite: false, side: 2 }),
    {
      melts: true,
      vertexHead: "attribute float strength; varying float vStrength;",
      vertex: "vStrength = strength;",
      head: "varying float vStrength;",
      color: `float chop = 0.55 + min(0.6, length(uWind) * 0.8);
        float lap = noise(vPlace.xz * 5.0 + vec2(0.0, -uTime * 0.5))
          + 0.35 * sin(uTime * 0.9 + vPlace.x * 1.4);
        diffuseColor.a *= vStrength * chop * smoothstep(0.2, 0.75, lap)
          * (1.0 - uNight * 0.55);`,
    }
  );
  kit.own.push(white);
  const foam = kit.add(root, ribbon, white, [0, 0, 0], false);
  foam.name = "bcn-foam";
  foam.renderOrder = 1;
  const { landmark } = kit.materials;
  const [westEnd, eastEnd] = ARMS.map((arm) => arm.at(-1)!);
  add("bcn-beacon-red", beacon("#c8372d"), landmark, [
    westEnd[0],
    0.02,
    westEnd[1],
  ]);
  add("bcn-beacon-white", beacon("#f2efe6"), landmark, [
    eastEnd[0],
    0.02,
    eastEnd[1],
  ]);
}

/** Bars, nets, dunes, and at the Fòrum steps instead of sand */
function onTheSand({ add, kit, land }: World) {
  const things: Part[] = [];
  const put = (geometry: Shape, x: number, inland: number, turn = 0) => {
    const z = coast(x) - inland;
    things.push({
      geometry,
      at: [x, land(x, z) + 0.01, z],
      turn: [0, turn, 0],
    });
  };
  put(chiringuito("#c65d3b"), 0.7, 0.95);
  put(chiringuito("#1f7a8c"), -2.2, 0.95, 0.2);
  put(chiringuito("#d9a441"), 9.9, 0.95);
  put(volleyball(), 6.9, 0.72, 0.1);
  put(volleyball(), 7.45, 0.8, -0.1);
  put(volleyball(), 8.6, 0.8, 0.2);
  put(dunes(), 11.3, 1);
  const { life } = kit.materials;
  add("bcn-beach-life", paint(things), life);
  const x = 16;
  add("bcn-forum-steps", seaSteps(), life, [x, 0.02, shoreline(x) - 0.25]);
  const [west, east] = OLYMPIC_PORT;
  add("bcn-port-olimpic", olympicQuay(), life, [
    (west + east) / 2,
    0.06,
    shoreline(5) + 0.06,
  ]);
}

interface Berth {
  at: Spot;
  turn: number;
  size: number;
}

/** Everything that lies at a pier: it bobs, and all masts move out of step */
function fleet({ kit, root, random, each, add, some }: World) {
  const kinds: Berth[][] = [[], [], []];
  const moor = (x: number, z: number, turn: number, size = 1) => {
    const kind = random();
    kinds[kind < 0.62 ? 0 : kind < 0.8 ? 1 : 2].push({
      at: [x, z],
      turn: turn + (random() - 0.5) * 0.08,
      size: size * (0.88 + random() * 0.3),
    });
  };
  // Marina Port Vell, along the quay of Barceloneta
  const rows = [-0.45, 0.25, 0.95, 1.65];
  add("bcn-marina-port-vell", fingers(rows, 1.75), kit.materials.landmark, [
    PORT.x[1] - 0.12,
    0,
    0,
  ]);
  for (const row of rows)
    for (let i = 0; i < 5; i += 1)
      for (const side of [-1, 1])
        moor(
          PORT.x[1] - 0.45 - i * 0.33,
          row + side * 0.25,
          side < 0 ? Math.PI : 0,
          0.82
        );
  // Behind the Rambla de Mar
  for (let i = 0; i < 4; i += 1)
    moor(-9.35, -0.62 + i * 0.27, -Math.PI / 2, 0.85);
  // Port Olímpic
  const [west, east] = OLYMPIC_PORT;
  for (const x of [-0.72, 0.06, 0.8])
    for (let i = 0; i < 3; i += 1)
      for (const side of [-1, 1])
        moor(
          (west + east) / 2 + x + side * 0.24,
          shoreline(5) + 0.32 + i * 0.32,
          side * (Math.PI / 2),
          0.8
        );
  const item = new Object3D();
  const meshes = [yacht(), catamaran(), motorYacht()].map((shape, kind) => {
    const berths = kinds[kind].slice(0, some(kinds[kind].length));
    const mesh = new InstancedMesh(shape, kit.materials.life, berths.length);
    mesh.name = `bcn-moored-${["yachts", "catamarans", "motorboats"][kind]}`;
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);
    return { mesh, berths };
  });
  // Two boats with a round trip on offer, at the feet of Columbus
  const tours = [0, 1].map((i) =>
    add(`bcn-golondrina-${i + 1}`, golondrina(), kit.materials.landmark, [
      -11.13,
      -0.1,
      0.1 + i * 0.85,
    ])
  );
  each((time) => {
    for (const { mesh, berths } of meshes) {
      berths.forEach(({ at: [x, z], turn, size }, i) => {
        const phase = x * 3.1 + z * 5.7 + i;
        item.position.set(x, -0.105 + Math.sin(time * 1.5 + phase) * 0.012, z);
        item.rotation.set(
          Math.sin(time * 1.2 + phase) * 0.03,
          turn,
          Math.sin(time * 1.6 + phase * 1.3) * 0.055
        );
        item.scale.setScalar(size);
        item.updateMatrix();
        mesh.setMatrixAt(i, item.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    tours.forEach((tour, i) => {
      tour.position.y = -0.1 + Math.sin(time * 1.1 + i * 2) * 0.012;
      tour.rotation.z = Math.sin(time * 1.3 + i) * 0.035;
    });
  });
}
