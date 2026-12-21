import {
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  SphereGeometry,
  Vector3,
} from "three";
import { paint, rectangle, slab, type Part } from "../../engine/clay";
import type { World } from "../../engine/world";
import { SWING } from "./plan";

const RED = "#b3202c";
const HIGH = 2.5;

/** Two red masts that lean together, and the carved beam between them */
const frame = () => {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(2.2, 1.2, 0.3, 6), 0.1, { bevel: 0.03 }),
      color: "#ece4d3",
    },
    {
      geometry: slab(rectangle(1.8, 0.85, 0.2, 6), 0.08, { bevel: 0.02 }),
      color: "#d9cdb6",
      at: [0, 0.09, 0],
    },
  ];
  for (const side of [-1, 1]) {
    parts.push({
      geometry: new CylinderGeometry(0.055, 0.085, HIGH, 12),
      color: RED,
      at: [side * 0.5, 0.1 + HIGH / 2, 0],
      turn: [0, 0, side * 0.055],
    });
    for (const front of [-1, 1]) {
      parts.push({
        geometry: new CylinderGeometry(0.035, 0.05, 1.15, 10),
        color: RED,
        at: [side * 0.55, 0.65, front * 0.13],
        turn: [front * -0.1, 0, side * 0.055],
      });
    }
  }
  parts.push(
    {
      geometry: slab(rectangle(1.45, 0.12, 0.03), 0.09, { bevel: 0.02 }),
      color: RED,
      at: [0, HIGH - 0.1, 0],
    },
    {
      geometry: slab(rectangle(1.25, 0.1, 0.03), 0.07, { bevel: 0.02 }),
      color: "#d9a72e",
      at: [0, HIGH + 0.04, 0],
      lamp: 0.4,
    },
    {
      geometry: slab(rectangle(1.05, 0.08, 0.03), 0.16, {
        bevel: 0.02,
        taper: 0.5,
      }),
      color: RED,
      at: [0, HIGH + 0.11, 0],
    }
  );
  for (const side of [-1, 1]) {
    parts.push({
      geometry: new CapsuleGeometry(0.03, 0.22, 4, 8),
      color: "#d9a72e",
      at: [side * 0.74, HIGH + 0.06, 0],
      turn: [0, 0, side * -0.7],
      lamp: 0.4,
    });
  }
  // The pole with the purse
  parts.push(
    {
      geometry: new CylinderGeometry(0.018, 0.026, 2.2, 8),
      color: "#c9a06c",
      at: [0, 1.1, 1.62],
    },
    {
      geometry: new SphereGeometry(0.075, 10, 8).scale(1, 1.2, 1),
      color: "#f2b134",
      at: [0, 2.16, 1.52],
      lamp: 0.8,
    }
  );
  return paint(parts);
};

/** The plank with its riders, hanging from the beam */
const plank = () => {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(0.42, 0.62, 0.04), 0.04, { bevel: 0.015 }),
      color: "#9a5b34",
      at: [0, -1.95, 0],
    },
  ];
  for (const side of [-1, 1]) {
    for (const front of [-1, 1]) {
      parts.push({
        geometry: new CylinderGeometry(0.008, 0.008, 1.95, 5),
        color: "#e8dcc4",
        at: [side * 0.18, -0.97, front * 0.13],
        turn: [front * -0.135, 0, 0],
      });
    }
  }
  for (const [z, x] of [
    [-0.2, -0.07],
    [-0.2, 0.08],
    [0.2, -0.07],
    [0.2, 0.08],
  ]) {
    parts.push(
      {
        geometry: new CapsuleGeometry(0.04, 0.14, 4, 8),
        color: "#ffffff",
        at: [x, -1.78, z],
      },
      {
        geometry: new SphereGeometry(0.036, 8, 6),
        color: "#b98560",
        at: [x, -1.64, z],
      },
      {
        geometry: new CylinderGeometry(0.004, 0.036, 0.1, 8),
        color: "#d9a72e",
        at: [x, -1.57, z],
      }
    );
  }
  return paint(parts);
};

/** Sao Chingcha. Nobody has been on it since 1935, except in here. */
export function giantSwing(world: World) {
  const { kit, root, fx, ground, target, egg, each, play } = world;
  const [x, z] = SWING;
  const y = ground(x, z);
  const TURN = 1.15; // seen a little from the side, or one would miss the swing
  const place = new Group();
  place.name = "bkk-giant-swing";
  place.position.set(x, y, z);
  place.rotation.y = TURN;
  root.add(place);
  kit.add(place, frame(), kit.materials.landmark);
  const seat = new Group();
  seat.position.y = HIGH;
  place.add(seat);
  kit.add(seat, plank(), kit.materials.landmark);

  let far = 0.05;
  let sway = 0;
  let last = 0;
  each((time, real) => {
    // While it swings it runs on the clock on the wall
    sway += Math.min(0.1, real - last) * (far > 0.06 ? 2.9 : 1.3);
    last = real;
    seat.rotation.x = -far * Math.sin(far > 0.06 ? sway : time * 1.3);
  });
  target({
    name: "Giant Swing",
    quip: "Red, very tall, and closed for good reasons.",
    mesh: "bkk-giant-swing",
    reach: 1.1,
    label: (into) => into.set(x, y + 3, z),
    hover: (into) => into.set(x, y + 1.3, z),
  });
  egg("giant-swing", () => {
    play("gong");
    sway = 0;
    let caught = false;
    const purse = new Vector3(0, 2.16, 1.52);
    fx.during(13, (share) => {
      far = 0.05 + 1.02 * Math.min(1, share * 1.7, (1 - share) * 4);
      if (share === 1) far = 0.05;
      // Up on the side of the purse, once it goes high enough
      if (caught || share < 0.55 || Math.sin(sway) < 0.97) return;
      caught = true;
      play("coins");
      fx.burst({
        at: place.localToWorld(purse.clone()),
        count: 90,
        colors: ["#f2b134", "#ffe08a", "#d9a72e"],
        up: 1.2,
        out: 0.8,
        gravity: 2.6,
        life: 1.8,
        size: 0.05,
        glow: true,
        over: 0.6,
      });
    });
  });
}
