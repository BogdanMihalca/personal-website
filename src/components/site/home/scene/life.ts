import {
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  BufferGeometry,
  Group,
  InstancedMesh,
  Mesh,
  Matrix4,
  Quaternion,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type Material,
} from "three";
import type { CityPack, Mover, Spot, Traffic } from "@/scenes/types";
import { createRandom, paint, rectangle, slab } from "./clay";
import {
  EAST,
  WEST,
  curveOf,
  hasBeach,
  promenade,
  sands,
  type Land,
} from "./ground";
import type { Breathe } from "./city";
import type { Kit } from "./materials";
import {
  boat,
  car,
  fan,
  jetParts,
  longtail,
  monkey,
  person,
  railCar,
  scooter,
  surfer,
  tuktuk,
} from "./shapes";

const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
const SAMPLES = 240;

interface Crowd {
  /** What each member is made of. The first layer takes the colours. */
  layers: [BufferGeometry, Material][];
  path: CatmullRomCurve3;
  count: number;
  /** Units a second. Negative goes the other way. */
  speed: number;
  /** Sideways from the path, for lanes and people who do not march in line */
  lane?: number;
  spread?: number;
  size?: number;
  /** Height and pace of the steps, or of waves */
  bob?: [height: number, pace: number];
  /** Goes back and forth instead of around */
  returns?: boolean;
  colors?: string[];
  /** Points its nose up and down with the path */
  climbs?: boolean;
  /** Starts slowly and gets faster, like a plane on its runway */
  /** Grows from nothing and shrinks away again, like steam */
  vanishes?: boolean;
  takesOff?: boolean;
}

/** Everything that moves by itself: people, cars, boats, cabins, birds, clouds. */
export async function createLife(
  scene: Group,
  kit: Kit,
  pack: CityPack,
  land: Land,
  phone: boolean,
  breathe: Breathe
) {
  const { materials } = kit;
  const { coast } = pack;
  const random = createRandom(21);
  const some = (count: number) => Math.round(count * (phone ? 0.5 : 1));

  const updates: ((time: number) => void)[] = [];
  function crowd({
    layers,
    path,
    count,
    speed,
    lane = 0,
    spread = 0,
    size = 1,
    bob,
    returns,
    colors,
    climbs,
    takesOff,
    vanishes,
  }: Crowd) {
    const [mesh, ...others] = layers.map(([geometry, material]) => {
      const layer = new InstancedMesh(geometry, material, count);
      layer.frustumCulled = false;
      scene.add(layer);
      return layer;
    });
    others.forEach((layer) => (layer.instanceMatrix = mesh.instanceMatrix));
    const length = path.getLength();
    const points = path.getSpacedPoints(SAMPLES);
    const members = Array.from({ length: count }, (_, i) => ({
      offset: (i + random() * 0.7) / count,
      side: lane + (random() - 0.5) * spread,
      pace: 1 + (random() - 0.5) * 0.12 * (bob ? 1 : 0),
      size: size * (1 + (random() - 0.5) * 0.15),
      phase: random() * 7,
    }));
    if (colors) {
      members.forEach((_, i) =>
        mesh.setColorAt(i, new Color(colors[i % colors.length]))
      );
    }

    const at = new Vector3();
    const heading = new Vector3();
    const turn = new Quaternion();
    const nose = new Quaternion();
    const scale = new Vector3();
    const place = new Matrix4();
    updates.push((time) => {
      members.forEach((member, i) => {
        let share = member.offset + (time * speed * member.pace) / length;
        share -= Math.floor(share);
        let forward = speed > 0;
        if (returns) {
          forward = share < 0.5;
          share = forward ? share * 2 : 2 - share * 2;
        }
        if (takesOff) share = Math.max(0, share * 1.5 - 0.5) ** 1.9;
        const step = Math.min(share * SAMPLES, SAMPLES - 0.001);
        const a = points[Math.floor(step)];
        const b = points[Math.floor(step) + 1];
        at.lerpVectors(a, b, step % 1);
        heading.subVectors(b, a);
        if (!climbs) heading.setY(0);
        heading.normalize();
        if (!forward) heading.negate();
        at.x -= heading.z * member.side;
        at.z += heading.x * member.side;
        if (bob) {
          at.y += Math.abs(Math.sin(time * bob[1] + member.phase)) * bob[0];
        }
        turn.setFromAxisAngle(UP, Math.atan2(heading.x, heading.z));
        if (climbs)
          turn.multiply(nose.setFromAxisAngle(ACROSS, -Math.asin(heading.y)));
        mesh.setMatrixAt(
          i,
          place.compose(
            at,
            turn,
            scale.setScalar(
              member.size * (vanishes ? Math.sin(share * Math.PI) : 1)
            )
          )
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    /** Where the first of them is right now */
    return (into: Vector3) => {
      mesh.getMatrixAt(0, place);
      return into.setFromMatrixPosition(place);
    };
  }

  type Locate = (into: Vector3) => Vector3;
  const movers: Partial<Record<Mover, Locate>> = {};

  // ---- the promenade
  const walkSpots = promenade(pack);
  const walk = walkSpots && curveOf(walkSpots, land, 0.01);
  for (const [shirt, legs, speed] of !walk
    ? []
    : ([
        ["#c65d3b", "#2a3340", 0.16],
        ["#1f7a8c", "#475873", -0.14],
        ["#f6f3ec", "#5c7a52", 0.12],
      ] as const)) {
    crowd({
      layers: [[person(shirt, legs), materials.life]],
      path: walk!,
      count: some(22),
      speed,
      spread: 0.36,
      size: 0.95,
      bob: [0.02, 6],
    });
  }
  // And on the sand, some on their way and some just standing in the sun
  const sand = curveOf(sands(pack), land, 0.01);
  for (const [shirt, legs, speed] of !hasBeach(pack)
    ? []
    : ([
        ["#d9a441", "#c99a78", 0.07],
        ["#1f7a8c", "#b98560", -0.06],
        ["#d43a2f", "#d8ae8e", 0],
        ["#f6f3ec", "#a8744f", 0],
      ] as const)) {
    crowd({
      layers: [[person(shirt, legs), materials.life]],
      path: sand,
      count: some(26),
      speed,
      spread: 0.62,
      size: 1.1,
      bob: speed ? [0.015, 5] : undefined,
    });
  }
  // Someone is always running their 10K along the sea
  if (walk && pack.movers?.runner) {
    movers.runner = crowd({
      layers: [[person("#e4572e", "#16233b"), materials.life]],
      path: walk,
      count: 2,
      speed: 0.62,
      lane: 0.12,
      size: 1.3,
      bob: [0.06, 11],
    });
  }

  await breathe();

  // ---- traffic on the main streets
  const vehicles: Record<Traffic, BufferGeometry> = {
    cars: car(),
    tuktuks: tuktuk(),
    scooters: scooter(),
  };
  const beam = fan(0.06, 0.16, 0.6).translate(0, 0.015, 0.22);
  for (const { spots, traffic = "cars" } of pack.streets) {
    if (!traffic) continue;
    const path = curveOf(spots, land, 0.015);
    for (const speed of [0.75, -0.68]) {
      const locate = crowd({
        layers: [
          [vehicles[traffic], materials.life],
          [beam, materials.glow],
        ],
        path,
        count: some(
          Math.round(path.getLength() / (traffic === "cars" ? 4.2 : 3.2))
        ),
        speed: traffic === "cars" ? speed : speed * 0.8,
        lane: traffic === "scooters" ? 0.09 : 0.13,
        colors:
          traffic !== "cars"
            ? undefined
            : [
                "#f6f3ec",
                "#c65d3b",
                "#d9a441",
                "#2a3340",
                "#6fa3b3",
                "#e9e2d3",
              ],
      });
      if (traffic === "tuktuks") movers.tuktuk ??= locate;
      if (traffic === "scooters") movers.scooter ??= locate;
    }
  }

  // ---- trams in the street and trains on their viaduct
  for (const { spots, height, train } of pack.rails ?? []) {
    const path = new CatmullRomCurve3(
      spots.map(
        ([x, z]) => new Vector3(x, Math.max(0, land(x, z)) + height + 0.01, z)
      )
    );
    const sky = train === "skytrain";
    movers[sky ? "train" : "tram"] ??= crowd({
      layers: [
        [
          sky
            ? railCar("#f3f1ec", "#2c9a4a", 1.5)
            : railCar("#f2c230", "#c65d3b", 0.9),
          materials.landmark,
        ],
      ],
      path,
      count: sky ? 2 : 2,
      speed: sky ? 1.1 : 0.45,
      returns: !sky,
    });
  }

  await breathe();

  // ---- boats and their wakes
  const boatShape = boat();
  const wake = fan(0.06, 0.34, -1.5).translate(0, 0.02, -0.3);
  const laps: [x: number, out: number, width: number, depth: number][] =
    pack.sea === false
      ? []
      : [
          [4, 4, 8.5, 1],
          [-1, 5.6, 9, 0.8],
          [10, 2.8, 5, 0.6],
        ];
  laps.forEach(([x, out, width, depth], i) => {
    const path = new CatmullRomCurve3(
      Array.from({ length: 16 }, (_, k) => {
        const angle = (k / 16) * Math.PI * 2 * (i % 2 ? 1 : -1);
        const px = x + Math.cos(angle) * width;
        return new Vector3(
          px,
          -0.15,
          coast(px) + out + Math.sin(angle) * depth
        );
      }),
      true
    );
    crowd({
      layers: [
        [boatShape, materials.life],
        [wake, materials.wake],
      ],
      path,
      count: 2,
      speed: 0.32 - i * 0.06,
      size: 1.05,
    });
  });

  await breathe();

  // Up and down the river
  if (pack.river && pack.riverBoats) {
    const path = new CatmullRomCurve3(
      pack.river.spots.map(([x, z]) => new Vector3(x, -0.13, z))
    );
    for (const [lane, speed] of [
      [0.25, 0.42],
      [-0.25, -0.36],
    ]) {
      movers.longtail ??= crowd({
        layers: [
          [longtail(), materials.life],
          [wake, materials.wake],
        ],
        path,
        count: pack.riverBoats,
        speed,
        lane,
      });
    }
  }
  // Out past the breakers
  if (pack.surf) {
    const [from, to] = pack.surf;
    movers.surfer = crowd({
      layers: [[surfer(), materials.life]],
      path: new CatmullRomCurve3(
        [from, (from + to) / 2, to].map(
          (x) => new Vector3(x, -0.1, pack.coast(x) + 1.6)
        )
      ),
      count: some(8),
      speed: 0.05,
      spread: 0.9,
      size: 1.3,
      bob: [0.05, 1.8],
      returns: true,
    });
  }
  if (pack.monkey) {
    const [x, z] = pack.monkey;
    const y = Math.max(0, land(x, z));
    movers.monkey = crowd({
      layers: [[monkey(), materials.life]],
      path: new CatmullRomCurve3([
        new Vector3(x - 0.5, y, z),
        new Vector3(x, y, z + 0.3),
        new Vector3(x + 0.5, y, z),
      ]),
      count: 1,
      speed: 0.25,
      size: 1.6,
      bob: [0.14, 5],
      returns: true,
    });
  }

  // ---- the red cable car: beach, harbour, Montjuïc
  if (pack.cableCar) {
    const stops = pack.cableCar.map(
      ({ at: [x, z], height }) =>
        new Vector3(x, Math.max(0, land(x, z)) + height, z)
    );
    const path = new CatmullRomCurve3(
      stops.flatMap((stop, i) => {
        const next = stops[i + 1];
        if (!next) return [stop];
        const middle = stop.clone().lerp(next, 0.5);
        middle.y -= 0.22;
        return [stop, middle];
      })
    );
    const rope = new Mesh(
      new TubeGeometry(path, 80, 0.018, 5),
      new MeshStandardMaterial({ color: 0x4a5866, roughness: 0.8 })
    );
    scene.add(rope);
    movers.cabin = crowd({
      layers: [
        [
          paint([
            {
              geometry: slab(rectangle(0.3, 0.4, 0.1), 0.32, { bevel: 0.1 }),
              color: "#d62b20",
              at: [0, -0.56, 0],
              lamp: 0.9,
            },
            {
              geometry: slab(rectangle(0.31, 0.41, 0.1), 0.11, {
                bevel: 0.02,
              }),
              color: "#fff1d0",
              at: [0, -0.42, 0],
              lamp: 1.6,
            },
            {
              geometry: new CylinderGeometry(0.016, 0.016, 0.26, 6),
              color: "#2a3340",
              at: [0, -0.12, 0],
            },
          ]),
          materials.landmark,
        ],
      ],
      path,
      count: 4,
      size: 1.2,
      speed: 0.4,
      returns: true,
    });
  }

  // ---- a plane leaves the airport now and then
  if (pack.departures) {
    crowd({
      layers: [[paint(jetParts("#2456e6")), materials.landmark]],
      path: new CatmullRomCurve3(
        pack.departures.map((point) => new Vector3(...point))
      ),
      count: 1,
      speed: 1.5,
      size: 1.25,
      climbs: true,
      takesOff: true,
    });
  }

  await breathe();

  // ---- clouds that drift along the hills
  const blob = new SphereGeometry(1, 18, 12);
  const puffs = [
    [0, 0, 0, 1],
    [1, -0.12, 0.1, 0.72],
    [-1, -0.14, 0, 0.66],
    [0.35, 0.3, -0.2, 0.7],
    [1.75, -0.28, 0, 0.42],
    [-1.7, -0.3, 0.1, 0.4],
  ];
  const cloud = paint(
    puffs.map(([z, y, x, size]) => ({
      geometry: blob.clone(),
      color: "#ffffff",
      at: [x, y, z],
      size: [size * 0.8, size * 0.6, size],
    }))
  );
  const coffee = pack.landmarks.find(({ kind }) => kind === "cafe");
  if (coffee) {
    const [x, z] = coffee.at;
    const y = land(x, z) + 0.4;
    crowd({
      layers: [
        [
          paint([{ geometry: blob.clone(), color: "#ffffff" }]),
          materials.cloud,
        ],
      ],
      path: new CatmullRomCurve3([
        new Vector3(x, y, z),
        new Vector3(x + 0.1, y + 0.4, z),
        new Vector3(x - 0.04, y + 0.8, z),
        new Vector3(x + 0.14, y + 1.2, z),
      ]),
      count: 7,
      speed: 0.22,
      size: 0.1,
      vanishes: true,
    });
  }
  blob.dispose();
  const sky: Spot[] = [
    [WEST, -14],
    [-12, -11],
    [9, -13],
    [EAST, -11],
  ];
  crowd({
    layers: [[cloud, materials.cloud]],
    path: new CatmullRomCurve3(
      sky.map(([x, z], i) => new Vector3(x, 5.6 + (i % 2) * 0.5, z))
    ),
    count: phone ? 3 : 5,
    speed: 0.14,
    spread: 4,
    size: 0.85,
  });

  return {
    update: (time: number) => updates.forEach((update) => update(time)),
    /** Things one can point at although they move */
    movers,
  };
}
