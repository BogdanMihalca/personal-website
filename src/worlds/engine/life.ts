import {
  CatmullRomCurve3,
  CylinderGeometry,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import type { Mover as MoverKind, Traffic } from "../core/types";
import { paint, rectangle, slab } from "./clay";
import { curveOf, hasBeach, promenade, sands } from "./ground";
import {
  boat,
  car,
  fan,
  longtail,
  monkey,
  person,
  railCar,
  scooter,
  surfer,
  tuktuk,
} from "./shapes";
import type { Mover, World } from "./world";

/** What moves in more than one city: people, cars, boats, cabins. */
export async function createLife(world: World) {
  const { kit, land, scene: pack, crowd, some, breathe, root: scene } = world;
  const { materials } = kit;
  const { coast } = pack;
  const movers: Partial<Record<MoverKind, Mover>> = {};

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
      name: "walkers",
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
      name: "sunbathers",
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
      name: "runner",
      layers: [[person("#e4572e", "#16233b"), materials.life]],
      // Back and forth where one can see them
      path: curveOf(
        walkSpots.filter(([x]) => x < 13),
        land,
        0.01
      ),
      returns: true,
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
        name: "traffic",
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
      name: "rail",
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
          [10, 4.4, 5, 0.6],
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
      name: "sailboats",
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
        name: "river-boats",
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
      name: "surfers",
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
      name: "monkey",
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
    rope.name = "cable-rope";
    scene.add(rope);
    movers.cabin = crowd({
      name: "cable-cabins",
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

  // ---- steam over the coffee
  const coffee = pack.landmarks.filter(({ kind }) => kind === "cafe");
  coffee.forEach(({ id, at: [x, z] }) => {
    const y = world.ground(x, z) + 0.4;
    crowd({
      name: `${id}-steam`,
      layers: [
        [
          paint([{ geometry: new SphereGeometry(1, 10, 8), color: "#ffffff" }]),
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
  });

  // ---- what one can point at although it moves
  for (const [kind, info] of Object.entries(pack.movers ?? {})) {
    const mover = movers[kind as MoverKind];
    if (!mover) continue;
    mover.mesh.name = info.id;
    world.movers.set(info.id, mover);
    world.target({
      name: info.name,
      quip: info.quip,
      mesh: info.id,
      reach: 1.1,
      label: (into) => mover.locate(into).setY(into.y + 0.5),
      hover: mover.locate,
    });
  }
  return movers;
}
