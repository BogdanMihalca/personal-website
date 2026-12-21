import { CapsuleGeometry, MathUtils, SphereGeometry, Vector3 } from "three";
import { paint } from "../../engine/clay";
import { troupe } from "../../engine/troupe";
import type { World } from "../../engine/world";
import { PARK } from "./plan";

const PARTS = 16;
/** From one piece of it to the next, as an angle around the pond */
const GAP = 0.085;

const piece = () =>
  paint([
    {
      geometry: new SphereGeometry(0.1, 12, 8).scale(1, 0.75, 1.25),
      color: "#4a4f38",
    },
    {
      geometry: new SphereGeometry(0.06, 8, 6).scale(1.1, 0.5, 0.5),
      color: "#c9b45a",
      at: [0, 0.052, 0],
    },
  ]);
const face = () =>
  paint([
    {
      geometry: new CapsuleGeometry(0.062, 0.12, 4, 10).rotateX(Math.PI / 2),
      color: "#565b40",
      at: [0, 0.03, 0.08],
    },
    ...[-1, 1].map((side) => ({
      geometry: new SphereGeometry(0.018, 8, 6),
      color: "#f2c230",
      at: [side * 0.05, 0.075, 0.08] as [number, number, number],
    })),
  ]);
const tongue = () =>
  paint(
    [-1, 1].map((side) => ({
      geometry: new CapsuleGeometry(0.008, 0.12, 3, 6).rotateX(Math.PI / 2),
      color: "#d64b7a",
      at: [side * 0.014, 0, 0.07] as [number, number, number],
      turn: [0, side * 0.22, 0] as [number, number, number],
    }))
  );

/** One of the water monitors of Lumphini, on its round */
export function lizard(world: World) {
  const { kit, fx, target, egg, each, add, play } = world;
  const [px, pz] = [PARK[0] + 0.2, PARK[1] + 0.1];
  const at = (angle: number, into: Vector3) =>
    into.set(px + Math.cos(angle) * 0.98, 0.075, pz + Math.sin(angle) * 0.34);
  let ahead = 0;
  let hurry = 0;
  let head = 0;
  const here = new Vector3();
  const there = new Vector3();
  troupe(world, {
    name: "bkk-lizard",
    layers: [[piece(), kit.materials.landmark]],
    count: PARTS,
    pose(item, i, time) {
      if (i === 0) head = time * 0.16 + ahead;
      const angle = head - 0.12 - i * GAP;
      at(angle, here);
      at(angle + 0.05, there);
      const share = i / (PARTS - 1);
      const turn = Math.atan2(there.x - here.x, there.z - here.z);
      // It swims with its tail
      const bend =
        Math.sin(time * 4 + ahead * 9 - i * 0.6) * 0.07 * share * (1 + hurry);
      item.position
        .copy(here)
        .add(there.set(Math.cos(turn) * bend, 0, -Math.sin(turn) * bend));
      item.rotation.y = turn;
      item.scale.setScalar(
        MathUtils.lerp(0.75, 1.1, Math.sin(Math.min(1, share * 2.4) * 2.4)) *
          (share < 0.35 ? 1 : 1 - ((share - 0.35) / 0.65) * 0.8)
      );
    },
  });
  const front = add("bkk-lizard-head", face(), kit.materials.landmark);
  const flick = add("bkk-lizard-tongue", tongue(), kit.materials.landmark);
  let licking = 0;
  each((time) => {
    at(head, here);
    at(head + 0.05, there);
    const turn = Math.atan2(there.x - here.x, there.z - here.z);
    for (const part of [front, flick]) {
      part.position.copy(here);
      part.rotation.y = turn;
    }
    flick.position.set(
      here.x + Math.sin(turn) * 0.19,
      here.y + 0.02,
      here.z + Math.cos(turn) * 0.19
    );
    const out = Math.max(licking, Math.sin(time * 0.9) > 0.94 ? 1 : 0);
    flick.scale.set(1, 1, 0.01 + out * Math.abs(Math.sin(time * 14)));
  });

  target({
    name: "Water monitor",
    quip: "Regular guest. Swims every day.",
    mesh: "bkk-lizard",
    reach: 0.9,
    label: (into) => at(head, into).setY(0.8),
    hover: (into) => at(head, into),
  });
  egg("lumphini-lizard", () => {
    play("splash");
    const from = ahead;
    let last = -1;
    fx.during(6, (share) => {
      ahead = from + MathUtils.smootherstep(share, 0, 1) * Math.PI * 2;
      hurry = Math.sin(share * Math.PI);
      licking = share > 0.75 && share < 1 ? 1 : 0;
      const beat = Math.floor(share * 26);
      if (beat === last || share > 0.85) return;
      last = beat;
      const tail = at(head - PARTS * GAP, new Vector3());
      fx.burst({
        at: tail,
        count: 4,
        colors: ["#ffffff", "#cfeae4"],
        up: 0.8,
        out: 0.3,
        gravity: 2.8,
        life: 0.8,
        size: 0.04,
      });
      if (beat % 6 === 0) fx.ring({ at: tail, radius: 0.45, count: 1 });
    });
  });
}
