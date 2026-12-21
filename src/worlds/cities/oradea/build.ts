import {
  CatmullRomCurve3,
  InstancedMesh,
  MathUtils,
  Matrix4,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import type { World } from "../../engine/world";
import { matrix, paint } from "../../engine/clay";
import { drift, voyage, type Drifter } from "../../engine/drift";
import { treeShapes } from "../../engine/trees";
import { person } from "../../engine/shapes";
import {
  republicii,
  suburbs,
  townhouses,
  unirii,
  willows,
} from "./assets/houses";
import {
  CLOCK,
  clockHand,
  codeSigns,
  duck,
  kayak,
  MOON,
  moonBall,
  paperBoat,
  toadstool,
  toyDuck,
  tramCar,
} from "./assets/landmarks";
import { describeMoon, moonPhase } from "./moon";
import {
  BRIDGE,
  CAMPUS,
  CITADEL,
  CITY_HALL,
  MOON_CHURCH,
  river,
  TRAM,
  UNIRII,
  ZIGZAG,
} from "./plan";

/** What only Oradea has, and what its easter eggs do. */
export async function build(world: World) {
  townhouses(world);
  await world.breathe();
  willows(world);
  suburbs(world);
  unirii(world);
  republicii(world);
  square(world);
  await world.breathe();
  stainedGlass(world);
  moon(world);
  clock(world);
  tram(world);
  fortress(world);
  lookout(world);
  await world.breathe();
  code(world);
  onTheRiver(world);
  coffee(world);
}

/** People who cross the square, stop and turn back */
function square({ crowd, kit, path, some }: World) {
  const [x, z] = UNIRII;
  for (const [shirt, legs, speed, wide] of [
    ["#c65d3b", "#2a3340", 0.13, 1.9],
    ["#7fa694", "#475873", -0.1, 1.3],
    ["#f6f3ec", "#5c4a3a", 0.08, 0.8],
  ] as const) {
    crowd({
      name: "square-walkers",
      layers: [[person(shirt, legs), kit.materials.life]],
      path: path(
        Array.from({ length: 10 }, (_, i) => {
          const angle = (i / 10) * Math.PI * 2;
          return [
            x - 0.6 + Math.cos(angle) * wide,
            z + Math.sin(angle) * wide * 0.6,
          ];
        }),
        0.03,
        true
      ),
      count: some(12),
      speed,
      spread: 0.5,
      size: 0.9,
      bob: [0.02, 6],
    });
  }
}

/** The glass of the passage. A click sends the light through every pane. */
function stainedGlass({ kit, mesh, egg, fx }: World) {
  const glow = { value: 0 };
  const palace = mesh("omr-black-eagle");
  if (!palace) return;
  palace.material = kit.showpiece(
    `if (vLamp > 5.0) {
       vec2 pane = vec2(vPlace.x * 7.0 + vPlace.z * 2.0, vPlace.z * 7.0 + vPlace.y * 5.0);
       vec2 cell = floor(pane);
       float pick = fract(sin(dot(cell, vec2(12.98, 78.23))) * 43758.5);
       vec3 glass = pick < 0.4 ? vec3(1.0, 0.52, 0.08)
         : pick < 0.72 ? vec3(0.05, 0.68, 0.36)
         : pick < 0.88 ? vec3(0.86, 0.12, 0.12) : vec3(0.2, 0.42, 0.95);
       vec2 lead = abs(fract(pane) - 0.5);
       float open = 1.0 - smoothstep(0.4, 0.47, max(lead.x, lead.y));
       float wave = 0.5 + 0.5 * sin(uTime * 3.0 + pick * 9.0 - vPlace.y * 4.0);
       diffuseColor.rgb = mix(vec3(0.12), glass, open * 0.75);
       totalEmissiveRadiance = glass * open
         * (0.12 + uNight * 0.75 + uGlow * (0.6 + 1.1 * wave));
     }`,
    { uGlow: glow }
  );
  egg("black-eagle", ({ at }) => {
    fx.during(9, (share) => {
      glow.value = Math.sin(Math.min(1, share * 4) * 1.57) * (1 - share ** 4);
    });
    const top = at.clone().setY(1.5);
    ["#ffae3d", "#2fd08a", "#ff5a4a"].forEach((color, i) =>
      fx.beam({ at: top, color, phase: i * 2, life: 8, height: 4, width: 0.8 })
    );
    fx.burst({
      at: top,
      count: 40,
      colors: ["#ffae3d", "#2fd08a", "#ff5a4a", "#6d9bff"],
      up: 0.7,
      out: 0.7,
      life: 3,
      size: 0.05,
      glow: true,
      over: 4,
      spread: 0.4,
    });
  });
}

/** The moon in the church tower shows the same side as the one in the sky */
function moon({ add, kit, egg, each, fx }: World) {
  const [x, z] = MOON_CHURCH;
  const SCALE = 1.12;
  const ball = add(
    "omr-moon",
    moonBall(),
    kit.materials.landmark,
    [x + MOON[0] * SCALE, MOON[1] * SCALE - 0.03, z + MOON[2] * SCALE],
    { scale: SCALE }
  );
  // At full moon the golden half faces the front. A growing moon is lit on the right.
  let spin = 0;
  each(() => {
    ball.rotation.y = (0.5 - moonPhase()) * Math.PI * 2 + spin;
  });
  egg("moon-church", () => {
    fx.during(5, (share) => {
      spin = MathUtils.smootherstep(share, 0, 1) * Math.PI * 6;
      ball.scale.setScalar(SCALE * (1 + Math.sin(share * Math.PI) * 0.55));
    });
    fx.ring({ at: ball.position.clone(), color: "#ffd98a", radius: 1.3 });
    const { name, lit } = describeMoon();
    return `Tonight: ${name}, ${lit}% lit. The ball in the tower has followed the real moon since the 1790s.`;
  });
}

/** The clock shows the time in Oradea */
function clock({ add, kit, egg, each, fx }: World) {
  const SCALE = 1.1;
  const at = new Vector3(
    CITY_HALL[0] + CLOCK[0] * SCALE,
    CLOCK[1] * SCALE - 0.03,
    CITY_HALL[1] + CLOCK[2] * SCALE
  );
  const hands = [
    add("omr-hour-hand", clockHand(0.11, 0.03), kit.materials.landmark),
    add("omr-minute-hand", clockHand(0.17, 0.02), kit.materials.landmark),
  ];
  hands.forEach((hand, i) => {
    hand.position.copy(at);
    hand.position.z += 0.012 + i * 0.01;
  });
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bucharest",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts();
  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);
  const since = Date.now();
  const minutes = read("hour") * 60 + read("minute");
  let hurry = 0;
  each(() => {
    const now = minutes + (Date.now() - since) / 6e4 + hurry;
    hands[0].rotation.z = -(now / 720) * Math.PI * 2;
    hands[1].rotation.z = -(now / 60) * Math.PI * 2;
  });
  egg("clock-chime", () => {
    fx.during(5, (share) => {
      // Once around, back to the right time
      hurry = MathUtils.smootherstep(share, 0, 1) * 720;
      if (share === 1) hurry = 0;
      const beat = 1 + Math.abs(Math.sin(share * Math.PI * 5)) * 0.7;
      hands.forEach((hand) => hand.scale.setScalar(beat * (1 - share) + share));
    });
    fx.ring({ at, color: "#f2c14e", radius: 5, count: 5, life: 3 });
  });
}

/** Tram number 1 crosses the river and the square, under its wire */
function tram(world: World) {
  const { crowd, path, kit, target, egg, add, fx, scatter } = world;
  const track = path(TRAM, 0.02);
  const mover = crowd({
    name: "omr-tram",
    layers: [[tramCar(), kit.materials.life]],
    path: track,
    count: 2,
    cars: 3,
    gap: 0.47, // back and forth: every step counts twice
    speed: 0.4,
    lane: 0.16,
    returns: true,
    size: 1.12,
  });
  world.movers.set("omr-tram", mover);
  world.vehicle("omr-tram", {
    ...mover,
    name: "Tram #1",
    behind: 3.1,
    up: 0.85,
    ahead: 0.4,
    side: 1,
  });
  target({
    name: "Tram #1",
    quip: "Ding ding, over the river.",
    mesh: "omr-tram",
    reach: 1.1,
    label: (into) => mover.locate(into).setY(1),
    hover: (into) => mover.locate(into).setY(0.2),
  });

  // The wires, and the masts that hold them
  const masts: Matrix4[] = [];
  for (const side of [-0.18, 0.18]) {
    const points = track.getSpacedPoints(90).map((point, i, all) => {
      const ahead = all[Math.min(90, i + 1)]
        .clone()
        .sub(all[Math.max(0, i - 1)]);
      const off = side / ahead.length();
      return new Vector3(point.x - ahead.z * off, 0.6, point.z + ahead.x * off);
    });
    const wire = new CatmullRomCurve3(points);
    add(
      "tram-wire",
      new TubeGeometry(wire, 200, 0.007, 4),
      kit.materials.iron,
      [0, 0, 0],
      { shadow: false }
    );
    points.forEach((point, i) => {
      if (i % 5 === 2) masts.push(matrix([point.x, 0, point.z + side * 1.3]));
    });
  }
  scatter(
    "tram-masts",
    new SphereGeometry(0.014, 6, 4).scale(1, 23, 1).translate(0, 0.32, 0),
    kit.materials.iron,
    masts
  );

  egg("oradea-tram", () => {
    mover.dash(6, 7);
    let last = -1;
    fx.during(7, (share) => {
      const beat = Math.floor(share * 45);
      if (beat === last || kit.night.value < 0.3) return;
      last = beat;
      fx.burst({
        at: mover.locate(new Vector3()).setY(0.62),
        count: 4,
        colors: ["#dff1ff", "#8fc7ff", "#fff3c4"],
        up: 0.4,
        out: 0.8,
        gravity: 3,
        life: 0.6,
        size: 0.035,
        glow: true,
        spread: 0.03,
      });
    });
    return kit.night.value < 0.3
      ? "Ding ding, and full speed across Piața Unirii. After dark the wire sparks."
      : undefined;
  });
}

/** Floodlights at the foot of the walls, and a torch that runs around them */
function fortress({ kit, mesh, egg, fx }: World) {
  const sweep = { value: 0 };
  const power = { value: 0 };
  const walls = mesh("omr-citadel");
  if (!walls) return;
  const [x, z] = CITADEL;
  walls.material = kit.showpiece(
    `if (vLamp > 0.9 && normal.y < 5.0) {
       totalEmissiveRadiance *= 0.0;
       float foot = 1.0 - smoothstep(0.02, 0.5, vPlace.y);
       totalEmissiveRadiance += vec3(1.0, 0.56, 0.2) * foot * uNight * 0.9;
     }
     float around = atan(vPlace.z - ${z.toFixed(2)}, vPlace.x - ${x.toFixed(2)});
     float behind = mod(uSweep - around, 6.28318) / 6.28318;
     float torch = pow(1.0 - behind, 5.0);
     totalEmissiveRadiance += vec3(1.0, 0.5, 0.12) * torch * uPower
       * smoothstep(0.7, 1.5, distance(vPlace.xz, vec2(${x.toFixed(2)}, ${z.toFixed(2)})));`,
    { uSweep: sweep, uPower: power }
  );
  egg("citadel-lights", () => {
    let lit = -1;
    fx.during(9, (share) => {
      sweep.value = share * Math.PI * 6;
      power.value = Math.min(1, share * 6, (1 - share) * 4) * 1.5;
      const corner = Math.floor(share * 15);
      if (corner === lit || share === 1) return;
      lit = corner;
      const angle = (corner / 5) * Math.PI * 2 - 0.25;
      fx.burst({
        at: new Vector3(
          x + Math.cos(angle) * 2.3,
          0.55,
          z + Math.sin(angle) * 2.3
        ),
        count: 9,
        colors: ["#ffb347", "#ff7a2f", "#ffe08a"],
        up: 0.7,
        out: 0.2,
        life: 1.4,
        size: 0.06,
        glow: true,
        spread: 0.06,
      });
    });
  });
}

/** Lanterns along the path up the hill */
function lookout(world: World) {
  const { path, ground, kit, scatter, egg, fx, mesh, add, target } = world;
  const lamps = path(ZIGZAG)
    .getSpacedPoints(34)
    .map(({ x, z }) => new Vector3(x, ground(x, z) + 0.12, z));
  const string = scatter(
    "omr-ciuperca-lights",
    paint([
      { geometry: new SphereGeometry(0.035, 8, 6), color: "#ffd08a", lamp: 3 },
    ]),
    kit.materials.neon,
    lamps.map(({ x, y, z }) => matrix([x, y, z])),
    undefined,
    false
  ) as InstancedMesh;
  // A secret beyond the ten: half behind a bush, where nobody looks
  const [bx, bz] = [-14.75, -10.35];
  add(
    "omr-toadstool",
    toadstool(),
    kit.materials.landmark,
    [bx, ground(bx, bz) - 0.01, bz],
    { scale: 0.12, turn: 0.4 }
  );
  scatter(
    "omr-toadstool-bush",
    treeShapes(world.scene.palette.tree).round,
    kit.materials.tree,
    [matrix([bx + 0.1, ground(bx, bz) - 0.15, bz + 0.09], 0.5)]
  );
  target({
    name: "Is that a…?",
    quip: "Small, red and very proud.",
    mesh: "omr-toadstool",
    reach: 0.22,
    label: (into) => into.set(bx, ground(bx, bz) + 0.4, bz),
    hover: (into) => into.set(bx, ground(bx, bz) + 0.08, bz),
  });
  egg("omr-toadstool", ({ at }) => {
    fx.burst({
      at,
      count: 14,
      colors: ["#c23a26", "#fffaf0"],
      up: 0.6,
      out: 0.3,
      gravity: 1,
      life: 1.2,
      size: 0.025,
      spread: 0.03,
    });
    return "Ciuperca means mushroom. This is the only one left up here.";
  });

  const place = new Matrix4();
  egg("ciuperca-sunset", ({ at }) => {
    let reached = -1;
    fx.during(9, (share) => {
      lamps.forEach((lamp, i) => {
        const age = share * 1.5 - (i / lamps.length) * 1.1;
        const size =
          1 + 1.9 * MathUtils.clamp(age * 8, 0, 1) * (1 - share ** 6);
        string.setMatrixAt(
          i,
          place.copy(matrix([lamp.x, lamp.y, lamp.z], size))
        );
      });
      string.instanceMatrix.needsUpdate = true;
      const now = Math.min(
        lamps.length - 1,
        Math.floor((share * 1.5 * lamps.length) / 1.1)
      );
      if (now === reached) return;
      reached = now;
      fx.burst({
        at: lamps[now],
        count: 5,
        colors: ["#ffd08a", "#ff9d5c"],
        up: 0.5,
        out: 0.3,
        life: 1.2,
        size: 0.04,
        glow: true,
        spread: 0.05,
      });
    });
    const pavilion = mesh("omr-ciuperca-terrace");
    if (pavilion) {
      fx.beam({ at: at.clone(), color: "#ffb469", height: 5, life: 8 });
    }
  });
}

/** Signs and pixels rise from the campus like the first programs did */
function code({ root, kit, egg, fx }: World) {
  const EACH = 9;
  const kinds = codeSigns().map((geometry, i) => {
    const mesh = new InstancedMesh(geometry, kit.materials.neon, EACH);
    mesh.name = `omr-code-${i}`;
    mesh.visible = false;
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  const [x, z] = CAMPUS;
  const place = new Matrix4();
  egg("code-camp", () => {
    kinds.forEach((mesh) => (mesh.visible = true));
    fx.during(
      9,
      (share) => {
        kinds.forEach((mesh, kind) => {
          for (let i = 0; i < EACH; i += 1) {
            const seed = i * 4 + kind;
            const age = MathUtils.clamp(share * 1.6 - (seed / 36) * 0.6, 0, 1);
            const angle = seed * 2.4 + age * 1.6;
            const out = 0.3 + age * (0.9 + (seed % 5) * 0.16);
            place.copy(
              matrix(
                [
                  x + Math.cos(angle) * out,
                  0.7 + age * (2.2 + (seed % 7) * 0.22),
                  z + 0.3 + Math.sin(angle) * out * 0.7,
                ],
                Math.max(0.0001, Math.sin(age * Math.PI) * 1.5),
                Math.sin(angle) * 0.5
              )
            );
            mesh.setMatrixAt(i, place);
          }
          mesh.instanceMatrix.needsUpdate = true;
        });
      },
      { end: () => kinds.forEach((mesh) => (mesh.visible = false)) }
    );
  });
}

/** Ducks and kayaks. They hurry downstream when somebody makes waves. */
function onTheRiver(world: World) {
  const { crowd, kit, egg, fx, target } = world;
  const water = new CatmullRomCurve3(
    Array.from({ length: 60 }, (_, i) => {
      const x = -36 + (i / 59) * 64;
      return new Vector3(x, -0.13, river(x));
    })
  );
  const ducks = crowd({
    name: "omr-ducks",
    layers: [[duck(), kit.materials.life]],
    path: water,
    count: 22,
    speed: 0.12,
    spread: 1.1,
    size: 1.25,
    bob: [0.012, 2],
  });
  const kayaks = crowd({
    name: "omr-kayaks",
    layers: [[kayak(), kit.materials.life]],
    path: water,
    count: 6,
    speed: 0.34,
    spread: 0.7,
    size: 1.1,
    bob: [0.01, 1.6],
  });
  target({
    name: "Ducks",
    quip: "They were here before the tram.",
    mesh: "omr-ducks",
    egg: "river-ducks",
    reach: 0.8,
    label: (into) => ducks.locate(into).setY(0.6),
    hover: ducks.locate,
  });
  const launch = paperBoats(world);
  egg("river-ducks", ({ at }) => {
    launch(at);
    ducks.dash(7, 6);
    kayaks.dash(9, 6);
    const x = BRIDGE.walkers;
    [-0.9, 0, 1].forEach((off, i) =>
      fx.ring({
        at: new Vector3(x + off, -0.1, river(x + off)),
        radius: 0.9,
        life: 2.4 + i * 0.4,
        count: 3,
      })
    );
    fx.burst({
      at: new Vector3(x, -0.05, river(x)),
      count: 24,
      colors: ["#ffffff", "#cfeef0"],
      up: 1,
      out: 0.8,
      gravity: 3,
      life: 1,
      size: 0.05,
      spread: 0.4,
      over: 1.2,
    });
  });
}

/** A click on the river folds a paper boat. Now and then it is a toy duck. */
function paperBoats(world: World) {
  const { kit, fx } = world;
  const boats = world.pool<Drifter>({
    name: "omr-paper-boats",
    kinds: true,
    layers: [
      [paperBoat(), kit.materials.life],
      [toyDuck(), kit.materials.life],
    ],
    most: 12,
    step: (item, { data, age }) => drift(item, river, data, age, 1.7),
  });
  const launch = (at: { x: number; z: number }) => {
    const { x } = at;
    const off = MathUtils.clamp(at.z - river(x), -0.6, 0.6);
    // The Crișul Repede flows west, to Hungary
    const boat = { x, off, speed: -0.85, phase: Math.random() * 7 };
    boats.spawn(boat, voyage(boat), { kind: Math.random() < 0.2 ? 1 : 0 });
    fx.ring({
      at: new Vector3(x, -0.1, river(x) + off),
      radius: 0.5,
      count: 2,
      life: 1.6,
    });
  };
  world.patch({
    holds: (x, z) => x > -28 && x < 21 && Math.abs(z - river(x)) < 0.95,
    poke: launch,
  });
  return launch;
}

function coffee({ fx, egg, scene, ground }: World) {
  egg("republicii-coffee", () => {
    for (const { kind, at } of scene.landmarks) {
      if (kind !== "cafe") continue;
      fx.burst({
        at: new Vector3(at[0], ground(...at) + 0.5, at[1]),
        count: 26,
        colors: ["#ffffff", "#f1e6d8"],
        up: 0.7,
        out: 0.12,
        life: 2.6,
        size: 0.1,
        over: 3,
        drift: 0.35,
      });
    }
  });
}
