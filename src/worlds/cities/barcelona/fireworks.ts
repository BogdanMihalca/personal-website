import { MathUtils, MeshBasicMaterial, SphereGeometry, Vector3 } from "three";
import { shimmer, shimmerMaterial } from "../../engine/drift";
import type { World } from "../../engine/world";

/** Rockets at the same time */
const MOST = 4;
const SPARKS = 72;
const GLINTS = 14;
/** The share of its life a rocket climbs */
const CLIMB = 0.2;
const GOLDEN = 2.399963;

const palettes = [
  ["#ff5a6e", "#ffb35c", "#fff1c9"],
  ["#5cc8ff", "#a48bff", "#f3f0ff"],
  ["#ffd45c", "#ff8a4c", "#fff6dc"],
  ["#62ffb4", "#5cc8ff", "#f0fff9"],
  ["#ff6fd8", "#ffd45c", "#ffeefa"],
];

interface Rocket {
  x: number;
  z: number;
  high: number;
  wide: number;
  turn: number;
}

/** After dark, a click on the beach or the water in front of it lights a rocket. */
export function fireworks(world: World) {
  const { kit, scene, fx } = world;
  const { coast } = scene;
  const fire = new MeshBasicMaterial({ color: 0xffffff, fog: false });
  kit.own.push(fire);

  const sky = world.pool<Rocket>({
    name: "bcn-fireworks",
    layers: [[new SphereGeometry(1, 6, 5), fire]],
    most: MOST,
    per: SPARKS,
    colored: true,
    step(item, { data: { x, z, high, wide, turn }, share, k }) {
      if (share < CLIMB) {
        // One spark climbs, a few more trail behind it
        if (k > 5) return void item.scale.setScalar(0);
        const up = Math.max(0, share / CLIMB - k * 0.05);
        item.position.set(
          x + Math.sin(up * 9 + turn) * 0.04,
          high * (1 - (1 - up) ** 2),
          z
        );
        item.scale.setScalar(0.06 * (1 - k * 0.14));
        return;
      }
      const t = (share - CLIMB) / (1 - CLIMB);
      const y = 1 - ((k + 0.5) / SPARKS) * 2;
      const round = Math.sqrt(1 - y * y);
      const angle = k * GOLDEN + turn;
      const away = wide * (1 - Math.exp(-t * 4.5)) * (k % 3 ? 1 : 0.62);
      item.position.set(
        x + Math.cos(angle) * round * away,
        high + y * away - 1.9 * t * t,
        z + Math.sin(angle) * round * away * 0.8
      );
      const twinkle = t > 0.55 ? 0.65 + 0.35 * Math.sin(k * 7 + t * 60) : 1;
      item.scale.setScalar(0.1 * (1 - t ** 2.4) * twinkle);
    },
  });

  // The same colours, broken into streaks by the waves
  const glints = world.pool<Rocket>({
    name: "bcn-firework-glints",
    layers: [[shimmer(1, "#ffffff", 0.5), shimmerMaterial(kit)]],
    most: MOST,
    per: GLINTS,
    colored: true,
    step(item, { data: { x, turn }, share, k, time }) {
      const t = (share - CLIMB) / (1 - CLIMB);
      if (t <= 0) return void item.scale.setScalar(0);
      const at = x + Math.sin(k * GOLDEN + turn) * 2.1;
      const out = 0.5 + ((k * 0.618) % 1) * 4.2;
      item.position.set(
        at + Math.sin(time * 2.3 + k) * 0.06,
        -0.05,
        Math.max(coast(at) + 0.35, coast(x) + out)
      );
      const bright =
        Math.min(1, t * 10) * (1 - MathUtils.smoothstep(t, 0.35, 0.95));
      item.scale.set(
        (0.5 + 0.25 * Math.sin(time * 5 + k * 2)) * bright,
        1,
        0.14 * bright
      );
    },
  });

  let shots = 0;
  const launch = (at: { x: number }) => {
    const x = MathUtils.clamp(at.x, -3.5, 24);
    const rocket = {
      x,
      z: coast(x) + 1.1,
      high: 7.4 + Math.random() * 2,
      wide: 2.5 + Math.random() * 0.9,
      turn: Math.random() * 7,
    };
    const colors = palettes[(shots += 1) % palettes.length];
    world.play("rocket");
    sky.spawn(rocket, 2.9, { colors });
    glints.spawn(rocket, 2.9, { colors });
    fx.ring({ at: new Vector3(x, -0.06, rocket.z), radius: 0.8, count: 1 });
  };
  world.patch({
    holds: (x, z, night) =>
      night > 0.45 && x > -4.2 && x < 26 && z > coast(x) - 2.1 && z < 9,
    poke: launch,
  });
  return launch;
}
