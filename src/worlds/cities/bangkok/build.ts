import { CatmullRomCurve3, CylinderGeometry, MathUtils, Vector3 } from "three";
import { paint } from "../../engine/clay";
import {
  drift,
  shimmer,
  shimmerMaterial,
  voyage,
  type Drifter,
} from "../../engine/drift";
import { car, fan, longtail, person, tuktuk } from "../../engine/shapes";
import type { World } from "../../engine/world";
import { giantSwing } from "./swing";
import { lizard } from "./lizard";
import { barge, krathong, pier, skyCar } from "./assets/landmarks";
import {
  downtown,
  nightMarket,
  palms,
  park,
  shophouses,
  suburbs,
  viaduct,
} from "./assets/quarters";
import {
  CARRIAGEWAY,
  deck,
  LOOP,
  MARKET,
  RAIL_HEIGHT,
  RAMA,
  river,
  RIVER_WIDTH,
  SKYTRAIN,
  STATE_TOWER,
  STATION,
  taksinDeck,
  trackOff,
} from "./plan";

/** What only Bangkok has, and what its easter eggs do. */
export async function build(world: World) {
  shophouses(world);
  await world.breathe();
  downtown(world);
  suburbs(world);
  viaduct(world);
  park(world);
  palms(world);
  await world.breathe();
  market(world);
  skytrain(world);
  tukTuks(world);
  boats(world);
  krathongs(world);
  overTheBridge(world);
  await world.breathe();
  pixels(world);
  dawn(world);
  giantSwing(world);
  lizard(world);
  skybar(world);
  coffee(world);
}

/** The water of the river, from west to east */
const stream = () =>
  new CatmullRomCurve3(
    Array.from({ length: 60 }, (_, i) => {
      const x = -36 + (i / 59) * 64;
      return new Vector3(x, -0.13, river(x));
    })
  );

function market(world: World) {
  const { fx, egg, target, crowd, kit, path, some } = world;
  nightMarket(world);
  const [x, z] = MARKET;
  for (const [shirt, legs, speed, off] of [
    ["#ff7f6b", "#2a3340", 0.12, -0.02],
    ["#f6f3ec", "#475873", -0.1, 0.02],
  ] as const) {
    crowd({
      name: "market-walkers",
      layers: [[person(shirt, legs), kit.materials.life]],
      path: path(
        [
          [x - 2, z + 0.08 + off],
          [x + 0.05, z + 0.08 + off],
          [x + 2, z + 0.08 + off],
        ],
        0.02
      ),
      count: some(12),
      speed,
      returns: true,
      spread: 0.12,
      size: 0.85,
      bob: [0.02, 6],
    });
  }
  target({
    name: "Night market",
    quip: "Mango sticky rice o’clock.",
    mesh: "bkk-night-market",
    reach: 1.6,
    label: (into) => into.set(x, 1.1, z),
    hover: (into) => into.set(x, 0.3, z),
  });
  egg("night-market", () => {
    for (let i = 0; i < 9; i += 1) {
      const at = new Vector3(
        x - 1.6 + (i % 3) * 1.6,
        0.5,
        z - 0.8 + Math.floor(i / 3) * 0.85
      );
      fx.burst({
        at,
        count: 12,
        colors: ["#ffffff", "#ffe9cf"],
        up: 0.8,
        out: 0.15,
        life: 2.8,
        size: 0.13,
        over: 4,
        drift: 0.4,
      });
    }
    // Strings of light that go up over the tents
    fx.burst({
      at: new Vector3(x, 0.6, z),
      count: 90,
      colors: ["#ffd58a", "#ff8f6b", "#6be3d6", "#fff3c4"],
      up: 0.35,
      out: 0.2,
      life: 4,
      size: 0.04,
      glow: true,
      over: 3,
      spread: 1.7,
    });
  });
}

/**
 * Two trains, half a lap apart. The bridge has a single track, so while one is on
 * it the other is always far away.
 */
function skytrain(world: World) {
  const { crowd, kit, egg, fx, target } = world;
  const middle = new CatmullRomCurve3(
    SKYTRAIN.map(([x, z]) => new Vector3(x, RAIL_HEIGHT + 0.02, z))
  ).getSpacedPoints(120);
  const lane = (side: number) =>
    middle.map(({ x, y, z }) => new Vector3(x + side * trackOff(z), y, z));
  // Out on the left track and back on the other one. It turns where nobody looks.
  const track = new CatmullRomCurve3([...lane(1), ...lane(-1).reverse()], true);
  const points = track.getSpacedPoints(600);
  const stops = [points.slice(0, 300), points.slice(300)].map((half, i) => {
    const away = ({ x, z }: Vector3) =>
      Math.hypot(x - STATION[0], z - STATION[1]);
    const nearest = half.reduce(
      (best, point, k) => (away(point) < away(half[best]) ? k : best),
      0
    );
    // So that the middle of the train is in the middle of the platform
    return (nearest + i * 300) / 600 + 1.3 / track.getLength();
  });
  const train = crowd({
    name: "bkk-bts",
    layers: [[skyCar(), kit.materials.life]],
    path: track,
    count: 2,
    cars: 4,
    gap: 0.86,
    speed: 1.5,
    stops,
    wait: 4,
  });
  world.vehicle("bkk-bts", {
    ...train,
    name: "BTS Skytrain",
    behind: 5.4,
    up: 1.1,
    ahead: -0.6,
    side: 1.5,
  });
  target({
    name: "BTS Skytrain",
    quip: "Above the traffic, and on time.",
    mesh: "bkk-bts",
    egg: "bts-express",
    reach: 1.1,
    label: (into) => train.locate(into).setY(2),
    hover: train.locate,
  });
  target({
    name: "The station",
    quip: "Stand behind the yellow line, please.",
    mesh: "bkk-station",
    egg: "bts-express",
    reach: 1.2,
    label: (into) => into.set(STATION[0], 2.4, STATION[1]),
    hover: (into) => into.set(STATION[0], RAIL_HEIGHT + 0.2, STATION[1]),
  });
  egg("bts-express", () => {
    train.dash(14, 7);
    let last = -1;
    fx.during(7, (share) => {
      const beat = Math.floor(share * 50);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: train.locate(new Vector3()).setY(RAIL_HEIGHT + 0.1),
        count: 3,
        colors: ["#8fd0ff", "#ffe7ae"],
        up: 0.12,
        out: 0.1,
        life: 0.9,
        size: 0.045,
        glow: true,
        spread: 0.08,
      });
    });
  });
}

/** One tuk-tuk goes round the market all night, with light under its floor */
function tukTuks(world: World) {
  const { crowd, kit, egg, fx, target, path } = world;
  const underglow = paint([
    {
      geometry: new CylinderGeometry(0.26, 0.26, 0.004, 18).scale(
        0.75,
        1,
        1.15
      ),
      color: "#ff3dc8",
      at: [0, 0.012, 0],
      lamp: 1.5,
    },
  ]);
  const taxi = crowd({
    name: "bkk-tuktuk",
    layers: [
      [tuktuk(), kit.materials.life],
      [underglow, kit.materials.neon],
    ],
    path: path(LOOP, 0.02, true),
    count: 3,
    speed: 0.7,
    size: 1.15,
  });
  target({
    name: "Tuk-tuk",
    quip: "Fixed price? Let’s talk.",
    mesh: "bkk-tuktuk",
    reach: 0.9,
    label: (into) => taxi.locate(into).setY(0.8),
    hover: taxi.locate,
  });
  egg("tuk-tuk-dash", () => {
    taxi.dash(26, 7);
    let last = -1;
    fx.during(7, (share) => {
      const beat = Math.floor(share * 80);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: taxi.locate(new Vector3()).setY(0.06),
        count: 3,
        colors: ["#ff3dc8", "#22d3ee", "#b14bff"],
        up: 0.1,
        out: 0.25,
        life: 1.3,
        size: 0.05,
        glow: true,
        spread: 0.05,
      });
    });
  });
}

/** Longtails with white wakes, dinner cruises that shine, wooden piers */
function boats(world: World) {
  const { crowd, kit, egg, fx, target, add } = world;
  const water = stream();
  const wake = fan(0.05, 0.42, -1.9).translate(0, 0.02, -0.35);
  const [boat] = [0.62, -0.5].map((speed, i) =>
    crowd({
      name: i ? "longtails" : "bkk-longtail",
      layers: [
        [longtail(), kit.materials.life],
        [wake.clone(), kit.materials.wake],
      ],
      path: water,
      count: 6,
      speed,
      lane: 0.42,
      spread: 0.25,
      size: 1.15,
    })
  );
  crowd({
    name: "bkk-dinner-cruise",
    layers: [
      [barge(), kit.materials.life],
      [fan(0.16, 0.6, -2.2).translate(0, 0.02, -0.9), kit.materials.wake],
    ],
    path: water,
    count: 3,
    speed: 0.2,
    lane: -0.08,
    size: 0.85,
  });
  for (const [x, side] of [
    [-8.4, -1],
    [-1.2, 1],
    [-3.4, -1],
    [-17, 1],
    [10.2, 1],
    [12.6, -1],
  ]) {
    add(
      "bkk-pier",
      pier(),
      kit.materials.landmark,
      [x, -0.02, river(x) + side * (RIVER_WIDTH / 2 - 0.3)],
      { turn: side > 0 ? Math.PI : 0, scale: 0.8 }
    );
  }
  world.vehicle("bkk-longtail", {
    ...boat,
    name: "Chao Phraya longtail",
    behind: 2.3,
    up: 0.75,
    ahead: 0.6,
    side: 0.7,
  });
  target({
    name: "Longtail boat",
    quip: "Loud engine, long tail.",
    mesh: "bkk-longtail",
    reach: 0.9,
    label: (into) => boat.locate(into).setY(0.8),
    hover: boat.locate,
  });
  egg("longtail-wake", () => {
    boat.dash(15, 7);
    let last = -1;
    fx.during(7, (share) => {
      const beat = Math.floor(share * 70);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: boat.locate(new Vector3()).setY(-0.06),
        count: 4,
        colors: ["#ffffff", "#ffe1ad", "#d9f4ff"],
        up: 0.35,
        out: 0.45,
        gravity: 1.2,
        life: 1.1,
        size: 0.06,
        glow: kit.night.value > 0.4,
        spread: 0.08,
      });
    });
  });
}

/** After dark a click sets a lotus with a candle on the river, as at Loi Krathong */
function krathongs(world: World) {
  const { kit, fx, target, egg } = world;
  const lights = world.pool<Drifter>({
    name: "bkk-krathong-pool",
    layers: [
      [krathong(), kit.materials.life],
      [
        shimmer(0.55, "#ff9a3c", 0.34).translate(0, 0.035, 0),
        shimmerMaterial(kit),
      ],
    ],
    most: 20,
    step: (item, { data, age }) => drift(item, river, data, age, 1.5),
  });
  const float = (at: { x: number; z: number }) => {
    const { x } = at;
    const off = MathUtils.clamp(at.z - river(x), -1.15, 1.15);
    const light = { x, off, speed: 0.5, phase: Math.random() * 7 };
    world.play("harp");
    lights.spawn(light, voyage(light));
    fx.ring({
      at: new Vector3(x, -0.1, river(x) + off),
      color: "#ffcf8a",
      radius: 0.6,
      count: 2,
      life: 1.8,
    });
  };
  world.patch({
    holds: (x, z, night) =>
      night > 0.45 &&
      x > -28 &&
      x < 20 &&
      Math.abs(z - river(x)) < RIVER_WIDTH / 2 - 0.1,
    poke: float,
  });
  const x = -4.6;
  target({
    name: "Chao Phraya",
    quip: "After dark it carries your lights away.",
    mesh: "bkk-krathong-pool",
    reach: 0.8,
    label: (into) => into.set(x, 0.7, river(x)),
    hover: (into) => into.set(x, -0.05, river(x)),
  });
  egg("bkk-krathong-pool", ({ at, night }) => {
    if (night <= 0.45) return "Come back after dark and set a light on it.";
    float({ x: at.x, z: at.z + (Math.random() - 0.5) * 1.6 });
  });
}

/** Traffic that follows the roads up and over the river */
function overTheBridge({ crowd, kit, target }: World) {
  target({
    name: "Rama VIII Bridge",
    quip: "One pylon, 84 cables, no legs in the water.",
    fact: "Open since 2002, with a span of 300 metres. It was one of the largest bridges of its kind that hang from a single tower.",
    mesh: "bkk-rama8-bridge",
    reach: 1.2,
    label: (into) => into.set(RAMA[0], 4.9, RAMA[1] + 5),
    hover: (into) => into.set(RAMA[0], 2.4, RAMA[1] + 5),
  });
  const colors = ["#ff6fb0", "#2fae66", "#f6f3ec", "#f2c230"];
  const rama = new CatmullRomCurve3(
    Array.from({ length: 48 }, (_, i) => {
      const z = 17 - (i / 47) * 19.1;
      return new Vector3(RAMA[0], deck(z) + 0.035, RAMA[1] + z);
    })
  );
  const taksin = new CatmullRomCurve3(
    new CatmullRomCurve3(SKYTRAIN.map(([x, z]) => new Vector3(x, 0, z)))
      .getSpacedPoints(90)
      .map(({ x, z }) => new Vector3(x, taksinDeck(z) + 0.03, z))
  );
  for (const [path, lane, count] of [
    [rama, 0.16, 6],
    [taksin, CARRIAGEWAY - 0.12, 7],
    [taksin, CARRIAGEWAY + 0.12, 7],
  ] as const)
    for (const speed of [0.7, -0.64])
      crowd({
        name: "bridge-traffic",
        layers: [[car(), kit.materials.life]],
        path,
        count,
        speed: speed * (lane > CARRIAGEWAY ? 0.85 : 1),
        // They keep left
        lane: -lane,
        climbs: true,
        size: 0.9,
        colors,
      });
}

/** A wave of light that climbs the missing pixels of the Mahanakhon */
function pixels({ kit, mesh, egg, fx }: World) {
  const wave = { value: -1 };
  const tower = mesh("bkk-mahanakhon");
  if (!tower) return;
  tower.material = kit.showpiece(
    `float floorAt = floor(vPlace.y / 0.165) * 0.165;
     float near_ = uWave - floorAt / 7.2;
     float crest = uWave < -0.5 ? 0.0 : smoothstep(0.22, 0.0, abs(near_));
     float after = uWave < -0.5 ? 0.0 : step(0.0, near_) * 0.4;
     vec3 hue = 0.55 + 0.45 * cos(6.283 * (floorAt * 0.16 - uTime * 0.2 + vec3(0.0, 0.33, 0.67)));
     totalEmissiveRadiance += hue * (crest * 1.6 + after) * step(2.0, vLamp);
     totalEmissiveRadiance += vec3(0.6, 0.85, 1.0) * crest * 0.35 * step(vLamp, 2.0);`,
    { uWave: wave },
    { roughness: 0.5 }
  );
  egg("mahanakhon-pulse", ({ at }) => {
    fx.during(
      10,
      (share) => {
        wave.value = ((share * 3) % 1) * 1.5 - 0.2;
      },
      { end: () => (wave.value = -1) }
    );
    fx.ring({
      at: at.clone().setY(7.1),
      color: "#9fe0ff",
      radius: 3,
      count: 4,
      life: 3,
    });
  });
}

/** Porcelain that glitters by day and turns to gold when asked */
function dawn({ kit, mesh, egg, fx }: World) {
  const gold = { value: 0 };
  const temple = mesh("bkk-wat-arun");
  if (!temple) return;
  temple.material = kit.showpiece(
    `float tile = hash(floor(vPlace.xy * 26.0) + floor(vPlace.zz * 26.0));
     float speck = step(0.82, tile) * step(0.3, vLamp);
     vec3 glaze = 0.6 + 0.35 * cos(6.283 * (tile * 5.0 + vec3(0.0, 0.3, 0.6)));
     diffuseColor.rgb = mix(diffuseColor.rgb, glaze, speck * 0.45);
     float up = smoothstep(0.0, 1.0, uGold * 5.4 - vPlace.y);
     float glint = pow(0.5 + 0.5 * sin(uTime * 3.0 + tile * 40.0), 12.0) * speck;
     totalEmissiveRadiance *= vec3(1.0, 0.86, 0.6);
     totalEmissiveRadiance += vec3(1.0, 0.62, 0.16) * up * min(1.0, uGold * 6.0)
       * (0.42 + glint * 1.6) * (0.3 + vLamp);`,
    { uGold: gold }
  );
  egg("wat-arun-gold", ({ at }) => {
    fx.during(11, (share) => {
      gold.value = Math.min(1, share * 3.2, (1 - share) * 3);
    });
    fx.burst({
      at: at.clone().setY(1),
      count: 60,
      colors: ["#ffd36b", "#ffb347", "#fff0c4"],
      up: 0.6,
      out: 0.35,
      life: 3.4,
      size: 0.045,
      glow: true,
      over: 6,
      spread: 1,
    });
  });
}

function skybar({ egg, fx }: World) {
  egg("skybar-toast", () => {
    const top = new Vector3(STATE_TOWER[0], 4.9, STATE_TOWER[1]);
    ["#ffd36b", "#ff9d5c", "#8fd0ff"].forEach((color, i) =>
      fx.beam({ at: top, color, phase: i * 2.1, life: 9, height: 9, sway: 0.5 })
    );
    fx.burst({
      at: top,
      count: 50,
      colors: ["#ffe7ae", "#ffffff", "#ffb36b"],
      up: 1.5,
      out: 0.8,
      gravity: 1,
      life: 2.4,
      size: 0.05,
      glow: true,
      over: 2.5,
      spread: 0.3,
    });
  });
}

/** Cold mist and sparkling ice over the carts */
function coffee({ egg, fx, scene }: World) {
  egg("bkk-coffee", () => {
    for (const { kind, at } of scene.landmarks) {
      if (kind !== "cart") continue;
      const over = new Vector3(at[0], 0.55, at[1]);
      fx.burst({
        at: over,
        count: 26,
        colors: ["#ffffff", "#dff4ff"],
        up: -0.12,
        out: 0.4,
        life: 2.4,
        size: 0.1,
        over: 3,
        drift: 0.2,
      });
      fx.burst({
        at: over,
        count: 26,
        colors: ["#bfefff", "#ffffff", "#8fdcff"],
        up: 0.5,
        out: 0.35,
        gravity: 0.4,
        life: 1.8,
        size: 0.035,
        glow: true,
        over: 3,
        spread: 0.25,
      });
    }
  });
}
