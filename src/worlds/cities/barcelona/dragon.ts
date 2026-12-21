import {
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { paint, rectangle, slab, type Part } from "../../engine/clay";
import type { World } from "../../engine/world";
import { GUELL } from "./plan";

/** Two flights of steps, and the two houses at the gate like gingerbread */
const entrance = () => {
  const parts: Part[] = [];
  for (let i = 0; i < 6; i += 1) {
    for (const side of [-1, 1]) {
      parts.push({
        geometry: slab(rectangle(0.62, 0.2, 0.02), 0.08 + i * 0.075, {
          bevel: 0.012,
        }),
        color: i % 2 ? "#f3ead8" : "#e8dcc4",
        at: [side * 0.62, 0, 0.45 - i * 0.18],
      });
    }
    parts.push({
      geometry: slab(rectangle(0.6, 0.2, 0.02), 0.03 + i * 0.07, {
        bevel: 0.012,
      }),
      color: ["#c96f4a", "#7f9d62"][i % 2],
      at: [0, 0, 0.45 - i * 0.18],
    });
  }
  // The hall of columns at the top
  parts.push({
    geometry: slab(rectangle(2.3, 0.62, 0.12, 4), 0.12, { bevel: 0.03 }),
    color: "#ecd9b4",
    at: [0, 0.98, -0.92],
  });
  for (let i = 0; i < 7; i += 1) {
    parts.push({
      geometry: new CylinderGeometry(0.05, 0.065, 1, 10),
      color: "#f3ead8",
      at: [-0.93 + i * 0.31, 0.5, -0.72],
    });
  }
  for (const side of [-1, 1]) {
    const at = (up: number): [number, number, number] => [side * 1.5, up, 0.5];
    parts.push(
      {
        geometry: slab(rectangle(0.62, 0.52, 0.16, 5), 0.42, { bevel: 0.05 }),
        color: "#c9a06c",
        at: at(0),
      },
      {
        geometry: new SphereGeometry(0.4, 18, 10).scale(1, 0.55, 0.85),
        color: side > 0 ? "#f1ece0" : "#b96a45",
        at: at(0.42),
      },
      {
        geometry: new SphereGeometry(0.09, 10, 8),
        color: "#f6f3ec",
        at: at(0.68),
      }
    );
  }
  // The tower in blue and white checks, with its cross
  for (let i = 0; i < 6; i += 1) {
    parts.push({
      geometry: new CylinderGeometry(
        0.085 - i * 0.008,
        0.093 - i * 0.008,
        0.12,
        12
      ),
      color: i % 2 ? "#4a7fc1" : "#ffffff",
      at: [1.72, 0.7 + i * 0.12, 0.42],
      lamp: 0.15,
    });
  }
  parts.push({
    geometry: new ConeGeometry(0.05, 0.16, 8),
    color: "#f2b134",
    at: [1.72, 1.45, 0.42],
  });
  return paint(parts);
};

/** Head down, as if it were on its way to the gate */
const lizard = () => {
  const parts: Part[] = [];
  const spine = (t: number): [number, number, number] => [
    Math.sin(t * 5.2) * 0.1 * t,
    0.24 + t * 0.4,
    0.62 - t * 1.05,
  ];
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const fat = t < 0.6 ? 0.1 + 0.09 * Math.sin((t / 0.6) * Math.PI) : 0;
    const size = t < 0.6 ? fat : 0.1 * (1 - (t - 0.6) / 0.42);
    parts.push({
      geometry: new SphereGeometry(Math.max(0.02, size), 14, 10),
      color: "#ffffff",
      at: spine(t),
    });
  }
  parts.push({
    geometry: new SphereGeometry(0.13, 16, 12).scale(1, 0.72, 1.35),
    color: "#ffffff",
    at: [0, 0.26, 0.74],
  });
  for (const [t, reach] of [
    [0.14, 0.24],
    [0.48, 0.24],
  ]) {
    for (const side of [-1, 1]) {
      const [x, y, z] = spine(t);
      parts.push({
        geometry: new CapsuleGeometry(0.042, 0.2, 4, 8),
        color: "#ffffff",
        at: [x + side * reach, y - 0.05, z + 0.05],
        turn: [0.4, 0, side * 1.05],
      });
    }
  }
  return paint(parts);
};
const eyes = () =>
  paint(
    [-1, 1].map((side) => ({
      geometry: new SphereGeometry(0.035, 10, 8),
      color: "#20242c",
      at: [side * 0.09, 0.33, 0.8] as [number, number, number],
    }))
  );

/** The dragon of Park Güell. Its skin of broken tiles can do more than shine. */
export function dragon(world: World) {
  const { add, kit, fx, ground, target, egg, play } = world;
  const [x, z] = GUELL;
  const y = ground(x, z);
  add("bcn-park-guell", entrance(), kit.materials.landmark, [x, y, z]);
  const wave = { value: 0 };
  const skin = kit.showpiece(
    `vec3 tile = vPlace * 13.0;
     tile.x += 0.5 * sin(tile.y * 1.7) + 0.4 * sin(tile.z * 2.3);
     tile.y += 0.4 * sin(tile.z * 1.3 + tile.x);
     vec3 shard = floor(tile);
     vec3 inside = abs(fract(tile) - 0.5);
     float joint = smoothstep(0.4, 0.49, max(inside.x, max(inside.y, inside.z)));
     float pick = fract(sin(dot(shard, vec3(12.98, 78.23, 37.72))) * 43758.5);
     vec3 glaze = pick < 0.3 ? vec3(0.02, 0.27, 0.6)
       : pick < 0.55 ? vec3(0.02, 0.5, 0.42)
       : pick < 0.75 ? vec3(0.95, 0.45, 0.03)
       : pick < 0.88 ? vec3(0.95, 0.72, 0.1) : vec3(0.75, 0.86, 0.9);
     float turn = pick * 3.0 + uTime * 2.4 - vPlace.z * 5.0;
     vec3 party = 0.5 + 0.5 * cos(turn + vec3(0.0, 2.1, 4.2));
     glaze = mix(glaze, party, uWave);
     diffuseColor.rgb = mix(glaze, vec3(0.85, 0.82, 0.74), joint * 0.75);
     totalEmissiveRadiance += glaze * (0.12 * uNight + 0.55 * uWave) * (1.0 - joint);`,
    { uWave: wave },
    { roughness: 0.28 }
  );
  add("bcn-dragon", lizard(), skin, [x, y, z]);
  add("bcn-dragon-eyes", eyes(), kit.materials.landmark, [x, y, z]);

  target({
    name: "The dragon of Park Güell",
    quip: "Some say salamander. It does not mind.",
    mesh: "bcn-dragon",
    reach: 1.1,
    label: (into) => into.set(x, y + 1.7, z),
    hover: (into) => into.set(x, y + 0.45, z + 0.2),
  });
  egg("park-guell-dragon", () => {
    play("strum");
    fx.during(9, (share) => {
      wave.value = Math.min(1, share * 6, (1 - share) * 4);
    });
    // Out of its mouth and down the steps
    let last = -1;
    fx.during(6, (share) => {
      const beat = Math.floor(share * 50);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: new Vector3(x, y + 0.24, z + 0.94),
        count: 3,
        colors: ["#dff5f7", "#9fdbe6", "#ffffff"],
        up: 0.45,
        out: 0.2,
        gravity: 2.6,
        life: 0.7,
        size: 0.035,
        spread: 0.02,
      });
    });
  });
}
