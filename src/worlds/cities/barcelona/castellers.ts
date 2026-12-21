import { CapsuleGeometry, MathUtils, SphereGeometry, Vector3 } from "three";
import { paint } from "../../engine/clay";
import { troupe } from "../../engine/troupe";
import type { World } from "../../engine/world";
import { CASTELL } from "./plan";

/** From one pair of shoulders to the next */
const STEP = 0.25;
/** Who stands on each level: four by four, then two, one, and the child */
const LEVELS = [4, 4, 4, 4, 2, 1, 1];
const CROWD = 48;
/** How far the tower stands while nobody asks for more */
const RESTING = 0.36;

/** Red shirt, black sash, white trousers */
const casteller = (arms: boolean) =>
  paint([
    {
      geometry: new CapsuleGeometry(0.05, 0.1, 4, 8),
      color: "#c8323a",
      at: [0, 0.19, 0],
    },
    {
      geometry: new CapsuleGeometry(0.052, 0.02, 3, 8),
      color: "#20242c",
      at: [0, 0.125, 0],
    },
    {
      geometry: new CapsuleGeometry(0.038, 0.06, 3, 6),
      color: "#f6f3ec",
      at: [0, 0.07, 0],
    },
    {
      geometry: new SphereGeometry(0.043, 8, 6),
      color: "#c99a78",
      at: [0, 0.315, 0],
    },
    // Reaching in, to hold whoever stands in front
    ...(arms ? [-1, 1] : []).map((side) => ({
      geometry: new CapsuleGeometry(0.016, 0.13, 3, 6),
      color: "#c8323a",
      at: [side * 0.045, 0.25, 0.08] as [number, number, number],
      turn: [1.15, 0, 0] as [number, number, number],
    })),
  ]);

const seats = LEVELS.flatMap((count, level) =>
  Array.from({ length: count }, (_, i) => ({
    level,
    angle: (i / count) * Math.PI * 2 + (level === 4 ? 0 : Math.PI / 4),
    out: count === 1 ? 0 : count === 2 ? 0.06 : 0.095,
  }))
);

/** A tower of people. A click, and it grows until a child stands on top. */
export function castellers(world: World) {
  const { kit, fx, ground, target, egg, play } = world;
  const [x, z] = CASTELL;
  const y = ground(x, z);
  let built = RESTING;
  let wave = 0;

  // The pinya: everybody who holds the base
  troupe(world, {
    name: "bcn-pinya",
    layers: [[casteller(true), kit.materials.landmark]],
    count: CROWD,
    pose(item, i, time) {
      const ring = i < 10 ? 0 : i < 26 ? 1 : 2;
      const place = ring ? (ring === 1 ? i - 10 : i - 26) : i;
      const angle = (place / [10, 16, 22][ring]) * Math.PI * 2 + ring * 0.2;
      const out = 0.24 + ring * 0.13;
      item.position.set(
        x + Math.sin(angle) * out,
        y + Math.max(0, Math.sin(time * 9 + i)) * wave * 0.05,
        z + Math.cos(angle) * out
      );
      item.rotation.set(0.16, angle + Math.PI, 0, "YXZ");
      item.scale.setScalar(0.95 + ((i * 7) % 5) * 0.03);
    },
  });

  troupe(world, {
    name: "bcn-castellers",
    layers: [[casteller(false), kit.materials.landmark]],
    count: seats.length,
    pose(item, i, time) {
      const { level, angle, out } = seats[i];
      const isChild = level === LEVELS.length - 1;
      const turn = MathUtils.clamp(built * (seats.length + 3) * 1.02 - i, 0, 3);
      const near = MathUtils.smoothstep(turn, 0, 1.2);
      const up = MathUtils.smoothstep(turn, 0.6, 3);
      // Higher up it sways more
      const sway = Math.sin(time * 1.7) * 0.0035 * (level * up) ** 2;
      const away = MathUtils.lerp(0.78, out + (1 - up) * 0.05, near);
      item.position.set(
        x + Math.sin(angle) * away + sway,
        y + up * level * STEP,
        z + Math.cos(angle) * away
      );
      item.rotation.set(
        isChild ? 0 : 0.1 * near,
        angle + Math.PI,
        isChild ? Math.sin(time * 10) * 0.25 * wave : 0,
        "YXZ"
      );
      item.scale.setScalar(isChild ? 0.68 : level > 3 ? 0.82 : 1);
    },
  });

  const top = LEVELS.length * STEP;
  target({
    name: "Castellers",
    quip: "Everybody is a stair.",
    mesh: "bcn-castellers",
    reach: 0.8,
    label: (into) => into.set(x, y + 0.5 + built * top, z),
    hover: (into) => into.set(x, y + 0.35, z),
  });
  let busy = false;
  egg("castell", () => {
    if (busy) return;
    busy = true;
    play("gralla");
    let cheered = false;
    fx.during(15, (share) => {
      const grown =
        MathUtils.smoothstep(share, 0, 0.55) *
        (1 - MathUtils.smoothstep(share, 0.74, 1));
      built = RESTING + (1 - RESTING) * grown;
      wave =
        MathUtils.smoothstep(share, 0.55, 0.6) *
        (1 - MathUtils.smoothstep(share, 0.72, 0.78));
      if (share === 1) busy = false;
      if (share < 0.56 || cheered) return;
      cheered = true;
      play("applause");
      fx.burst({
        at: new Vector3(x, y + top + 0.2, z),
        count: 80,
        colors: ["#ffcf33", "#d6323a", "#ffffff"],
        up: 1.1,
        out: 1,
        gravity: 1.2,
        life: 2.8,
        size: 0.045,
        glow: true,
        over: 0.4,
      });
    });
  });
}
