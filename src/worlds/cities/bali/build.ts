import {
  CatmullRomCurve3,
  InstancedMesh,
  MathUtils,
  Object3D,
  SphereGeometry,
  Vector3,
  type Matrix4,
} from "three";
import { matrix, paint } from "../../engine/clay";
import { foam, type Rim } from "../../engine/foam";
import { fan } from "../../engine/shapes";
import type { World } from "../../engine/world";
import { beach, terraces, villas } from "./assets/island";
import { firewood, jukung, seaCliff, surfScooter } from "./assets/landmarks";
import {
  AGUNG,
  CLIFF,
  cliffEdge,
  coast,
  FIRE,
  GATE,
  JATILUWIH,
  LANE,
  TANAH_LOT,
  TERRACES,
} from "./plan";
import { kecak, monkeys, ogohOgoh } from "./rituals";
import { surf } from "./surf";

/** What only Bali has, and what its easter eggs do. */
export async function build(world: World) {
  villas(world);
  await world.breathe();
  terraces(world);
  beach(world);
  await world.breathe();
  surf(world);
  headland(world);
  outriggers(world);
  await world.breathe();
  scooter(world);
  sunriseFields(world);
  tide(world);
  gate(world);
  food(world);
  bonfire(world);
  mist(world);
  await world.breathe();
  kecak(world);
  ogohOgoh(world);
  monkeys(world);
}

/** The cliff of Uluwatu, and the swell that breaks at its foot all day */
function headland(world: World) {
  const { add, kit, fx, each, sky } = world;
  const [cx, cz] = CLIFF.at;
  add("dps-uluwatu-cliff", seaCliff(), kit.materials.life, [cx, 0, cz]);
  const rim = Array.from({ length: 70 }, (_, i): Rim => {
    const angle = -0.15 + (i / 69) * (Math.PI + 0.3);
    const [x, z] = cliffEdge(angle);
    const long = Math.hypot(x, z);
    return [cx + x, cz + z, x / long, z / long];
  });
  foam(world, "dps-cliff-foam", [rim], 0.85);
  let next = 1;
  each((_, real) => {
    if (real < next) return;
    const strong = Math.hypot(...sky.wind);
    next = real + 1.5 - Math.min(1, strong);
    const [x, z] = cliffEdge(0.35 + Math.random() * 2.2);
    fx.burst({
      at: new Vector3(cx + x * 1.03, -0.05, cz + z * 1.03),
      count: 9,
      colors: ["#ffffff", "#dff5f3"],
      up: 1 + strong,
      out: 0.45,
      gravity: 2.8,
      life: 1.1,
      size: 0.09,
      spread: 0.3,
    });
  });
}

/** Painted jukungs under sail, out past the breakers */
function outriggers({ crowd, kit }: World) {
  const wake = fan(0.05, 0.3, -1.3).translate(0, 0.02, -0.4);
  (
    [
      ["#2f7fd0", ["#ff6b57", "#ffd23f"], -9, 5.5, 8, 0.3],
      ["#e4572e", ["#f6f3ec", "#2fb3a6"], 0, 6.6, 6, -0.26],
      ["#2fb3a6", ["#ffd23f", "#f6f3ec"], -16, 6.1, 7, 0.24],
    ] as const
  ).forEach(([color, sail, x, away, width, speed], i) => {
    crowd({
      name: `dps-jukung-${i}`,
      layers: [
        [jukung(color, [...sail]), kit.materials.life],
        [wake.clone(), kit.materials.wake],
      ],
      path: new CatmullRomCurve3(
        Array.from({ length: 16 }, (_, k) => {
          const angle = (k / 16) * Math.PI * 2;
          const px = x + Math.cos(angle) * width;
          // Around the headland, not over it
          const shore = Math.min(3.2, coast(px));
          return new Vector3(px, -0.14, shore + away + Math.sin(angle) * 0.6);
        }),
        true
      ),
      count: 2,
      speed,
      size: 1,
      bob: [0.03, 1.1],
    });
  });
}

/** One scooter has its board along */
function scooter({ crowd, kit, path, target, egg, fx, vehicle }: World) {
  const rider = crowd({
    name: "dps-scooter",
    layers: [[surfScooter(), kit.materials.life]],
    path: path(
      LANE.filter(([x]) => x > -20 && x < 9),
      0.015
    ),
    count: 1,
    speed: 0.55,
    returns: true,
    lane: -0.1,
    size: 1.45,
  });
  vehicle("dps-scooter", {
    ...rider,
    name: "Surfboard scooter",
    behind: 1.5,
    up: 0.62,
    ahead: 0.6,
  });
  target({
    name: "Scooter",
    quip: "Board on the side, sand everywhere.",
    mesh: "dps-scooter",
    reach: 1,
    label: (into) => rider.locate(into).setY(0.9),
    hover: rider.locate,
  });
  egg("scooter-loop", () => {
    rider.dash(26, 9);
    let last = -1;
    fx.during(9, (share) => {
      const beat = Math.floor(share * 60);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: rider.locate(new Vector3()).setY(0.05),
        count: 2,
        colors: ["#efe0c0", "#e2cfa8"],
        up: 0.25,
        out: 0.25,
        life: 1.1,
        size: 0.07,
        drift: 0.3,
      });
    });
  });
}

/** Sunrise runs over the water in the fields, whatever the time */
function sunriseFields({ egg, fx, kit, gust }: World) {
  egg("rice-terrace-glow", () => {
    gust(9, 0.7);
    fx.during(11, (share) => {
      kit.gleam.value = Math.sin(share * Math.PI) ** 0.7;
      if (share === 1) kit.gleam.value = 0;
    });
    for (const [x, z] of [TERRACES, JATILUWIH])
      fx.burst({
        at: new Vector3(x, 2.6, z + 1),
        count: 40,
        colors: ["#ffd98a", "#fff0c4", "#ffbf6b"],
        up: 0.25,
        out: 0.5,
        life: 4,
        size: 0.04,
        glow: true,
        over: 6,
        spread: 3,
        drift: 0.4,
      });
  });
}

/** Spray around the rock at Tanah Lot: a little all day, a lot on a click */
function tide({ egg, fx, each, sky }: World) {
  const [x, z] = TANAH_LOT;
  const splash = (count: number, tall: number, angle: number) =>
    fx.burst({
      at: new Vector3(
        x + Math.cos(angle) * 1.6,
        -0.05,
        z + Math.sin(angle) * 1.15
      ),
      count,
      colors: ["#ffffff", "#dff5f3"],
      up: tall,
      out: 0.55,
      gravity: 2.8,
      life: 1.2,
      size: 0.08,
      spread: 0.22,
    });
  let next = 3;
  each((_, real) => {
    if (real < next) return;
    const strong = Math.hypot(...sky.wind);
    next = real + 3.6 - Math.min(2, strong * 2);
    splash(7, 0.8 + strong, 0.4 + Math.random() * 2.4);
  });
  egg("tanah-lot-tide", () => {
    let last = -1;
    fx.during(7, (share) => {
      const beat = Math.floor(share * 14);
      if (beat === last) return;
      last = beat;
      splash(22, 2.3, beat * 0.9);
    });
    fx.ring({ at: new Vector3(x, -0.08, z), radius: 3.4, count: 4, life: 3 });
  });
}

/** Incense, and petals of frangipani in the wind */
function gate({ egg, fx, ground }: World) {
  egg("candi-bentar", () => {
    const y = ground(...GATE);
    for (const side of [-0.72, 0.72]) {
      fx.burst({
        at: new Vector3(GATE[0] + side, y + 0.6, GATE[1] + 0.6),
        count: 30,
        colors: ["#f1ede4", "#ddd6c8"],
        up: 0.5,
        out: 0.06,
        life: 3.4,
        size: 0.09,
        over: 5,
        drift: 0.35,
        spread: 0.03,
      });
    }
    fx.burst({
      at: new Vector3(GATE[0], y + 2.5, GATE[1] + 0.3),
      count: 70,
      colors: ["#fff8e6", "#ffe27a", "#ffc0cf"],
      up: 0.15,
      out: 0.8,
      gravity: 0.35,
      life: 3.6,
      size: 0.055,
      over: 4,
      spread: 0.6,
      drift: 0.5,
    });
  });
}

function food({ egg, fx, scene, ground }: World) {
  egg("warung-coffee", () => {
    for (const { egg: hidden, at } of scene.landmarks) {
      if (hidden !== "warung-coffee") continue;
      fx.burst({
        at: new Vector3(at[0] - 0.2, ground(...at) + 0.75, at[1] + 0.25),
        count: 34,
        colors: ["#ffffff", "#f4ead9"],
        up: 0.7,
        out: 0.12,
        life: 2.6,
        size: 0.11,
        over: 4,
        drift: 0.35,
      });
    }
  });
}

/** Logs by day. At night a small fire, and on a click a big one. */
function bonfire(world: World) {
  const { add, kit, land, target, egg, fx, each, scatter } = world;
  const [x, z] = FIRE;
  const y = land(x, z);
  add("dps-bonfire", firewood(), kit.materials.landmark, [x, y, z], {
    scale: 1.1,
  });
  const lights: Matrix4[] = [];
  const poles: Matrix4[] = [];
  const corners = [-0.95, 0.95];
  for (const side of corners) {
    for (const end of corners) {
      poles.push(matrix([x + end, y, z + side * 0.62]));
    }
  }
  const string = (from: [number, number], to: [number, number]) => {
    for (let i = 0; i <= 9; i += 1) {
      const t = i / 9;
      lights.push(
        matrix([
          x + MathUtils.lerp(from[0], to[0], t),
          y + 0.78 - Math.sin(t * Math.PI) * 0.16,
          z + MathUtils.lerp(from[1], to[1], t),
        ])
      );
    }
  };
  string([-0.95, -0.59], [0.95, -0.59]);
  string([-0.95, 0.59], [0.95, 0.59]);
  string([-0.95, -0.59], [-0.95, 0.59]);
  string([0.95, -0.59], [0.95, 0.59]);
  scatter(
    "fairy-light-poles",
    new SphereGeometry(0.016, 6, 4).scale(1, 25, 1).translate(0, 0.4, 0),
    kit.materials.dark,
    poles
  );
  const bulbs = scatter(
    "dps-fairy-lights",
    paint([
      { geometry: new SphereGeometry(0.028, 6, 5), color: "#ffd98a", lamp: 3 },
    ]),
    kit.materials.neon,
    lights,
    undefined,
    false
  );
  target({
    name: "Beach fire",
    quip: "Someone left a guitar here.",
    mesh: "dps-bonfire",
    reach: 1,
    label: (into) => into.set(x, y + 1.1, z),
    hover: (into) => into.set(x, y + 0.2, z),
  });
  let next = 0;
  let big = 0;
  each((_, real) => {
    bulbs.visible = kit.lit.value > 0.25;
    if (kit.lit.value < 0.4 || real < next) return;
    next = real + 0.14;
    fx.burst({
      at: new Vector3(x, y + 0.08, z),
      count: big ? 5 : 2,
      colors: ["#ff7a2f", "#ffb347", "#ffe08a"],
      up: big ? 1.3 : 0.55,
      out: 0.12,
      life: big ? 1.1 : 0.75,
      size: big ? 0.13 : 0.075,
      glow: true,
      spread: big ? 0.1 : 0.06,
    });
    if (!big) return;
    // Embers that the wind carries off
    fx.burst({
      at: new Vector3(x, y + 0.7, z),
      count: 2,
      colors: ["#ffb347", "#ff6a3d"],
      up: 1.1,
      out: 0.5,
      life: 2.6,
      size: 0.03,
      glow: true,
      drift: 0.8,
    });
  });
  egg("beach-bonfire", () => {
    fx.during(12, (share) => (big = share < 1 ? 1 : 0));
  });
}

/** The cloud ring around the volcano */
function mist({ kit, root, each, egg, fx }: World) {
  const COUNT = 26;
  const ring = new InstancedMesh(
    new SphereGeometry(1, 12, 9),
    kit.materials.cloud,
    COUNT
  );
  ring.name = "dps-agung-mist";
  ring.castShadow = false;
  ring.frustumCulled = false;
  root.add(ring);
  const puff = new Object3D();
  let open = 0;
  let turned = 0;
  each((time) => {
    for (let i = 0; i < COUNT; i += 1) {
      const angle = (i / COUNT) * Math.PI * 2 + time * 0.03 + turned;
      const uneven = Math.sin(i * 2.7);
      const wide = 1 + open * 0.85 + uneven * 0.07;
      puff.position.set(
        AGUNG[0] + Math.cos(angle) * 3.5 * wide,
        4.25 + uneven * 0.16 + Math.sin(time * 0.3 + i) * 0.06 + open * 0.5,
        AGUNG[1] + Math.sin(angle) * 1.9 * wide
      );
      const size = (0.42 + 0.17 * Math.sin(i * 1.9)) * (1 - open * 0.45);
      puff.scale.set(size * 1.7, size * 0.55, size);
      puff.updateMatrix();
      ring.setMatrixAt(i, puff.matrix);
    }
    ring.instanceMatrix.needsUpdate = true;
  });
  egg("agung-mist", () => {
    const from = turned;
    fx.during(11, (share) => {
      open = Math.sin(share * Math.PI) ** 0.6;
      if (share === 1) open = 0;
      turned = from + MathUtils.smootherstep(share, 0, 1) * Math.PI * 1.5;
    });
    // First light over the rim
    fx.burst({
      at: new Vector3(AGUNG[0], 5.7, AGUNG[1]),
      count: 60,
      colors: ["#ffd98a", "#fff0c4", "#ffb978"],
      up: 0.35,
      out: 0.6,
      life: 4,
      size: 0.05,
      glow: true,
      over: 6,
      spread: 0.9,
      drift: 0.3,
    });
  });
}
