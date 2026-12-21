import {
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  MathUtils,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { paint, type Part, type Triple } from "../../engine/clay";
import { person } from "../../engine/shapes";
import { troupe } from "../../engine/troupe";
import type { World } from "../../engine/world";
import { KECAK, MONKEYS, OGOH } from "./plan";

const SKIN = "#a9714b";
/** From the inside out */
const RINGS = [11, 17, 23];

/** Sits on the ground in checked cloth, with a flower behind the ear */
const singer = () =>
  paint([
    {
      geometry: new CylinderGeometry(0.05, 0.085, 0.06, 10),
      color: "#23262b",
      at: [0, 0.03, 0],
    },
    {
      geometry: new TorusGeometry(0.062, 0.012, 5, 12).rotateX(Math.PI / 2),
      color: "#f3f0e8",
      at: [0, 0.055, 0],
    },
    {
      geometry: new CapsuleGeometry(0.045, 0.07, 4, 8),
      color: SKIN,
      at: [0, 0.13, 0],
      lamp: 0.45,
    },
    {
      geometry: new SphereGeometry(0.038, 8, 6),
      color: "#b07a52",
      lamp: 0.45,
      at: [0, 0.235, 0],
    },
    {
      geometry: new SphereGeometry(0.014, 6, 5),
      color: "#e4383f",
      at: [0.036, 0.255, 0],
    },
  ]);
const arms = () =>
  paint(
    [-1, 1].map((side) => ({
      geometry: new CapsuleGeometry(0.014, 0.13, 3, 6),
      color: SKIN,
      lamp: 0.5,
      at: [side * 0.055, 0.07, 0] as Triple,
      turn: [0, 0, side * -0.25] as Triple,
    }))
  );
/** Hanuman, the white monkey of the story */
const hanuman = () =>
  paint([
    {
      geometry: new CapsuleGeometry(0.055, 0.12, 4, 8),
      color: "#ffffff",
      at: [0, 0.17, 0],
    },
    {
      geometry: new CylinderGeometry(0.06, 0.07, 0.05, 10),
      color: "#e4383f",
      at: [0, 0.1, 0],
    },
    {
      geometry: new SphereGeometry(0.052, 10, 8),
      color: "#ffffff",
      at: [0, 0.32, 0],
    },
    {
      geometry: new ConeGeometry(0.05, 0.09, 8),
      color: "#f2b134",
      at: [0, 0.39, 0],
      lamp: 0.5,
    },
    {
      geometry: new TorusGeometry(0.11, 0.014, 6, 12, 4),
      color: "#ffffff",
      at: [0, 0.2, -0.13],
      turn: [0, Math.PI / 2, 0.6],
    },
  ]);

/** The choir of Uluwatu. After sunset it sings, around a fire. */
export function kecak(world: World) {
  const { kit, fx, ground, target, egg, each, add, play } = world;
  const [x, z] = KECAK;
  const y = ground(x, z);
  let up = 0;
  let wild = 0;
  const seats = RINGS.flatMap((count, ring) =>
    Array.from({ length: count }, (_, i) => ({
      angle: ((i + ring * 0.5) / count) * Math.PI * 2,
      out: 0.42 + ring * 0.17,
      ring,
    }))
  );
  add(
    "dps-kecak-stage",
    new CylinderGeometry(0.98, 1.04, 0.05, 40),
    kit.materials.stone,
    [x, y + 0.02, z]
  );
  troupe(world, {
    name: "dps-kecak",
    layers: [
      [singer(), kit.materials.landmark],
      [arms(), kit.materials.landmark],
    ],
    count: seats.length,
    pose(item, i, time, layer) {
      const { angle, out, ring } = seats[i];
      // A wave of arms that runs around the circle
      const roll = Math.max(0, Math.sin(time * 3.4 - angle * 2 + ring * 0.5));
      const lift = up * (0.35 + 0.65 * roll);
      item.position.set(
        x + Math.sin(angle) * out,
        y + 0.045 + (layer ? 0.17 : 0),
        z + Math.cos(angle) * out
      );
      item.rotation.set(
        0.08 + up * 0.2 * Math.sin(time * 3.4 + ring),
        angle + Math.PI,
        Math.sin(time * (1.1 + up * 2.3) + ring) * (0.06 + up * 0.14),
        "YXZ"
      );
      if (layer) item.scale.set(1, 0.25 + lift * 1.05, 1);
    },
  });
  const dancer = add("dps-hanuman", hanuman(), kit.materials.landmark);
  each((time) => {
    const round = time * (0.5 + wild * 0.4);
    const leap = Math.abs(Math.sin(time * 4)) * (0.02 + wild * 0.22);
    dancer.position.set(
      x + Math.sin(round) * 0.22,
      y + 0.045 + leap,
      z + Math.cos(round) * 0.22
    );
    dancer.rotation.y = round + Math.PI / 2 + wild * time * 3;
  });
  let next = 0;
  each((_, real) => {
    if (kit.lit.value < 0.12 || real < next) return;
    next = real + 0.13;
    fx.burst({
      at: new Vector3(x, y + 0.1, z),
      count: wild ? 5 : 2,
      colors: ["#ff7a2f", "#ffb347", "#ffe08a"],
      up: 0.5 + wild * 0.6,
      out: 0.1,
      life: 0.8,
      size: 0.045 + wild * 0.025,
      glow: true,
      spread: 0.05,
    });
  });
  target({
    name: "Kecak",
    quip: "Fifty men, and not one instrument.",
    mesh: "dps-kecak",
    reach: 1.1,
    label: (into) => into.set(x, y + 0.9, z),
    hover: (into) => into.set(x, y + 0.15, z),
  });
  egg("kecak-circle", () => {
    play("chant");
    fx.during(11, (share) => {
      up = wild = share < 1 ? Math.min(1, share * 8, (1 - share) * 6) : 0;
    });
  });
}

/** A demon of paper and bamboo: round, blue and in a very bad mood */
const demon = () => {
  const parts: Part[] = [];
  const BLUE = "#2f6fae";
  for (let i = 0; i < 4; i += 1) {
    parts.push(
      {
        geometry: new CylinderGeometry(0.022, 0.022, 1.5, 6).rotateZ(
          Math.PI / 2
        ),
        color: "#c9a45c",
        at: [0, 0.34, -0.45 + i * 0.3],
      },
      {
        geometry: new CylinderGeometry(0.022, 0.022, 1.2, 6).rotateX(
          Math.PI / 2
        ),
        color: "#b98f48",
        at: [-0.6 + i * 0.4, 0.37, 0],
      }
    );
  }
  parts.push(
    {
      geometry: new SphereGeometry(0.34, 20, 14).scale(1, 0.95, 0.85),
      color: BLUE,
      at: [0, 0.78, 0],
    },
    {
      geometry: new SphereGeometry(0.22, 16, 12),
      color: "#8fb9de",
      at: [0, 0.74, 0.14],
    },
    {
      geometry: new CylinderGeometry(0.3, 0.36, 0.16, 18),
      color: "#23262b",
      at: [0, 0.52, 0],
    },
    {
      geometry: new CylinderGeometry(0.31, 0.32, 0.05, 18),
      color: "#e4383f",
      at: [0, 0.62, 0],
    },
    {
      geometry: new SphereGeometry(0.29, 20, 14),
      color: BLUE,
      at: [0, 1.25, 0.04],
    },
    // A mouth with room for a bad spirit
    {
      geometry: new SphereGeometry(0.16, 14, 10).scale(1.2, 0.62, 0.6),
      color: "#7a1420",
      at: [0, 1.13, 0.26],
    },
    {
      geometry: new SphereGeometry(0.07, 10, 8).scale(1, 0.4, 2),
      color: "#ff5a6e",
      at: [0, 1.07, 0.38],
      turn: [0.6, 0, 0],
    }
  );
  for (const side of [-1, 1]) {
    parts.push(
      {
        geometry: new SphereGeometry(0.095, 12, 10),
        color: "#ffffff",
        at: [side * 0.12, 1.36, 0.25],
        lamp: 0.7,
      },
      {
        geometry: new SphereGeometry(0.042, 8, 6),
        color: "#d61f2b",
        at: [side * 0.12, 1.36, 0.33],
        lamp: 1,
      },
      {
        geometry: new ConeGeometry(0.035, 0.17, 8),
        color: "#fff6dc",
        at: [side * 0.13, 1.22, 0.33],
        turn: [0.2, 0, side * -0.15],
      },
      {
        geometry: new ConeGeometry(0.06, 0.24, 8),
        color: "#f2b134",
        at: [side * 0.21, 1.52, 0],
        turn: [0, 0, side * -0.5],
      },
      {
        geometry: new CapsuleGeometry(0.075, 0.34, 4, 10),
        color: BLUE,
        at: [side * 0.45, 1.12, 0.05],
        turn: [0, 0, side * -0.75],
      },
      {
        geometry: new SphereGeometry(0.1, 10, 8),
        color: BLUE,
        at: [side * 0.6, 1.32, 0.06],
      },
      {
        geometry: new TorusGeometry(0.085, 0.02, 6, 14).rotateX(Math.PI / 2),
        color: "#f2b134",
        at: [side * 0.55, 1.23, 0.05],
      }
    );
    for (const finger of [-1, 0, 1]) {
      parts.push({
        geometry: new ConeGeometry(0.026, 0.16, 6),
        color: "#fff6dc",
        at: [side * 0.62 + finger * 0.06, 1.45, 0.06],
        turn: [0, 0, finger * -0.35],
      });
    }
  }
  // Hair that has not met a comb
  for (let i = 0; i < 13; i += 1) {
    const angle = (i / 12 - 0.5) * 3.4;
    parts.push({
      geometry: new ConeGeometry(0.07, 0.4, 6),
      color: "#1c1f26",
      at: [Math.sin(angle) * 0.24, 1.3 + Math.cos(angle) * 0.24, -0.12],
      turn: [-0.5, 0, -angle],
    });
  }
  return paint(parts);
};

/** The night before Nyepi: first the noise, then the whole island goes dark */
export function ogohOgoh(world: World) {
  const { kit, root, fx, ground, target, egg, each, play } = world;
  const [x, z] = OGOH;
  const y = ground(x, z);
  const TURN = 0.2;
  const monster = new Group();
  monster.name = "dps-ogoh-ogoh";
  monster.position.set(x, y, z);
  monster.rotation.y = TURN;
  root.add(monster);
  kit.add(monster, demon(), kit.materials.landmark);
  let mad = 0;
  let spun = 0;
  each((time) => {
    monster.position.y =
      y + Math.abs(Math.sin(time * 6)) * (0.008 + mad * 0.13);
    monster.rotation.set(
      Math.sin(time * 5) * mad * 0.1,
      TURN + spun,
      Math.sin(time * (1.2 + mad * 4)) * (0.015 + mad * 0.13)
    );
  });
  const local = new Vector3();
  troupe(world, {
    name: "dps-bearers",
    layers: [[person("#23262b", "#f3f0e8"), kit.materials.landmark]],
    count: 14,
    pose(item, i, time) {
      const side = i % 2 ? 1 : -1;
      const at = (i >> 1) / 6;
      local
        .set((at - 0.5) * 1.4, 0, side * 0.52)
        .applyAxisAngle(item.up, TURN + spun);
      item.position.set(
        x + local.x,
        y + Math.abs(Math.sin(time * 6 + i)) * (0.004 + mad * 0.08),
        z + local.z
      );
      item.rotation.y = TURN + spun;
      item.scale.setScalar(1.1);
    },
  });
  target({
    name: "Ogoh-ogoh",
    quip: "He only looks like this once a year.",
    mesh: "dps-ogoh-ogoh",
    reach: 1.2,
    label: (into) => into.set(x, y + 2, z),
    hover: (into) => into.set(x, y + 0.8, z),
  });
  let busy = false;
  egg("nyepi", ({ night }) => {
    if (busy) return;
    busy = true;
    play("drums");
    let quiet = false;
    fx.during(17, (share) => {
      const loud = share * 17;
      mad = MathUtils.clamp(Math.min(loud * 2, (7 - loud) * 2), 0, 1);
      spun = MathUtils.smootherstep(loud, 1, 6.5) * Math.PI * 2;
      kit.hush.value =
        MathUtils.smoothstep(loud, 7, 8) *
        (1 - MathUtils.smoothstep(loud, 15, 17));
      if (share === 1) {
        busy = false;
        spun = kit.hush.value = 0;
      }
      if (loud < 7 || quiet) return;
      quiet = true;
      play("nyepi");
    });
    return night > 0.45
      ? "First so much noise that every bad spirit leaves. And then Nyepi: no light, no travel, not a sound."
      : "First so much noise that every bad spirit leaves, then a day of silence. After dark you can watch the lights go out.";
  });
}

const monkey = () =>
  paint([
    {
      geometry: new SphereGeometry(0.075, 10, 8).scale(0.9, 1, 1.15),
      color: "#8a7a66",
      at: [0, 0.1, 0],
    },
    {
      geometry: new SphereGeometry(0.058, 10, 8),
      color: "#8a7a66",
      at: [0, 0.22, 0.05],
    },
    {
      geometry: new SphereGeometry(0.038, 8, 6),
      color: "#e2b996",
      at: [0, 0.212, 0.085],
    },
    ...[-1, 1].map((side) => ({
      geometry: new SphereGeometry(0.02, 6, 5),
      color: "#e2b996",
      at: [side * 0.058, 0.235, 0.04] as Triple,
    })),
    {
      geometry: new TorusGeometry(0.1, 0.012, 5, 12, 3.6),
      color: "#8a7a66",
      at: [0, 0.17, -0.12],
      turn: [0, Math.PI / 2, 0.4],
    },
  ]);
const glasses = () =>
  paint([
    ...[-1, 1].map((side) => ({
      geometry: new SphereGeometry(0.024, 8, 6).scale(1, 0.85, 0.4),
      color: "#15181d",
      at: [side * 0.026, 0.228, 0.122] as Triple,
    })),
    {
      geometry: new CylinderGeometry(0.004, 0.004, 0.1, 5).rotateZ(Math.PI / 2),
      color: "#e4383f",
      at: [0, 0.236, 0.12],
    },
  ]);

/** One of them has found something */
export function monkeys(world: World) {
  const { kit, fx, ground, target, egg } = world;
  const spots = MONKEYS.map(([x, z]) => new Vector3(x, ground(x, z), z));
  let run = 0;
  let laps = 0;
  const thief = new Vector3();
  const pose = (
    item: { position: Vector3; rotation: { y: number }; scale: Vector3 },
    i: number,
    time: number
  ) => {
    const home = spots[i];
    const hop = Math.max(0, Math.sin(time * 1.3 + i * 2.1) - 0.86) * 0.9;
    item.position.copy(home).setY(home.y + hop);
    item.rotation.y = Math.sin(time * 0.4 + i * 2) * 0.9;
    if (i === 0) {
      const angle = laps * Math.PI * 2;
      item.position.x += Math.sin(angle) * 0.85;
      item.position.z += (Math.cos(angle) - 1) * 0.42;
      item.position.y =
        home.y + hop + Math.abs(Math.sin(laps * 26)) * 0.2 * run;
      if (run) item.rotation.y = angle + Math.PI / 2;
      thief.copy(item.position);
    }
    item.scale.setScalar(1.25);
  };
  troupe(world, {
    name: "dps-monkeys",
    layers: [[monkey(), kit.materials.landmark]],
    count: spots.length,
    pose,
  });
  troupe(world, {
    name: "dps-sunglasses",
    layers: [[glasses(), kit.materials.landmark]],
    count: 1,
    pose,
  });
  target({
    name: "Monkeys",
    quip: "Were those your sunglasses?",
    mesh: "dps-monkeys",
    reach: 0.6,
    label: (into) => into.copy(thief).setY(thief.y + 0.6),
    hover: (into) => into.copy(thief).setY(thief.y + 0.15),
  });
  const says = [
    "Too slow. The price is one bag of fruit.",
    "It looks at your phone now. Better put it away.",
    "Researchers found that they ask for more when the loot is worth more.",
  ];
  let asked = 0;
  egg("dps-monkeys", () => {
    fx.during(4.5, (share) => {
      laps = MathUtils.smootherstep(share, 0, 1) * 2;
      run = share < 1 ? 1 : 0;
      if (share === 1) laps = 0;
    });
    return { text: says[asked++ % says.length], sound: "monkey" };
  });
}
