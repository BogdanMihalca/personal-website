import {
  CapsuleGeometry,
  CylinderGeometry,
  Group,
  MathUtils,
  SphereGeometry,
  TorusGeometry,
  Vector3,
} from "three";
import { paint, rectangle, slab, type Part } from "../../engine/clay";
import type { World } from "../../engine/world";
import { SPRINGS } from "./plan";

/** Where the lily grows, seen from the middle of the baths */
const LILY = [0.95, 0.15] as const;

/** The deck, a hall with a round roof, two slides and people who float */
const baths = () => {
  const parts: Part[] = [
    {
      geometry: slab(rectangle(3.5, 2, 0.3, 5), 0.09, { bevel: 0.03 }),
      color: "#efe6d6",
    },
    // The rims of the two pools
    {
      geometry: slab(rectangle(1.75, 0.95, 0.34, 6), 0.05, { bevel: 0.02 }),
      color: "#ffffff",
      at: [-0.62, 0.08, 0.32],
    },
    {
      geometry: new CylinderGeometry(0.55, 0.57, 0.05, 32),
      color: "#ffffff",
      at: [LILY[0], 0.105, LILY[1]],
    },
    {
      geometry: new CylinderGeometry(
        0.42,
        0.42,
        2.2,
        24,
        1,
        false,
        0,
        Math.PI
      ).rotateZ(Math.PI / 2),
      color: "#8fc7cf",
      at: [-0.3, 0.09, -0.62],
      lamp: 0.7,
    },
    // The tower of the slides
    {
      geometry: new CylinderGeometry(0.1, 0.12, 0.95, 12),
      color: "#f6f1e6",
      at: [-1.5, 0.5, -0.25],
    },
    {
      geometry: new CylinderGeometry(0.01, 0.2, 0.18, 12),
      color: "#e4572e",
      at: [-1.5, 1.06, -0.25],
    },
  ];
  for (const [color, wide, turns, x] of [
    ["#f2b134", 0.24, 0, -1.28],
    ["#2f7fd0", 0.17, 1, -1.3],
  ] as const) {
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 8) * Math.PI * 1.6 + turns * 2.4;
      parts.push({
        geometry: new CapsuleGeometry(0.045, 0.1, 3, 8),
        color,
        at: [
          x + Math.cos(angle) * wide,
          0.85 - i * 0.082,
          -0.05 + turns * 0.05 + Math.sin(angle) * wide,
        ],
        turn: [Math.PI / 2 - 0.35, 0, -angle],
      });
    }
  }
  // Heads above the water, each in a ring of its own or a cap
  for (const [x, z, color] of [
    [-1.05, 0.2, "#ff6b57"],
    [-0.6, 0.5, "#ffd23f"],
    [-0.2, 0.22, "#2fb3a6"],
    [-0.75, 0.12, "#ffffff"],
  ] as const) {
    parts.push(
      {
        geometry: new SphereGeometry(0.038, 8, 6),
        color: "#c99a78",
        at: [x, 0.17, z],
      },
      {
        geometry: new TorusGeometry(0.06, 0.02, 6, 14).rotateX(Math.PI / 2),
        color,
        at: [x, 0.145, z],
      }
    );
  }
  return paint(parts);
};

/** Warm water from under the city, and the lily that likes it */
export function springs(world: World) {
  const { add, kit, fx, ground, target, egg, each, play } = world;
  const [x, z] = SPRINGS;
  const y = ground(x, z);
  add("omr-springs", baths(), kit.materials.landmark, [x, y, z]);

  const warmth = { value: 0 };
  const water = kit.showpiece(
    `float swell = sin(vPlace.x * 9.0 + uTime * 1.3) * sin(vPlace.z * 11.0 - uTime);
     diffuseColor.rgb = mix(vec3(0.16, 0.66, 0.7), vec3(0.5, 0.9, 0.88), 0.5 + 0.35 * swell);
     vec3 warm = mix(vec3(0.1, 0.9, 0.85), vec3(1.0, 0.45, 0.6),
       0.5 + 0.5 * sin(uTime * 1.6 + vPlace.x * 2.0));
     totalEmissiveRadiance += vec3(0.05, 0.4, 0.42) * uNight + warm * uWarmth * 0.7;`,
    { uWarmth: warmth },
    { roughness: 0.25 }
  );
  const pools = paint([
    {
      geometry: slab(rectangle(1.6, 0.8, 0.3, 6), 0.02, { bevel: 0.005 }),
      color: "#4fc4c4",
      at: [-0.62, 0.125, 0.32],
    },
    {
      geometry: new CylinderGeometry(0.48, 0.48, 0.02, 32),
      color: "#4fc4c4",
      at: [LILY[0], 0.135, LILY[1]],
    },
  ]);
  add("omr-springs-water", pools, water, [x, y, z], { shadow: false });

  // The lily: three rounds of petals on one leaf. Closed, they stand up.
  const lily = new Group();
  lily.name = "omr-lily";
  lily.position.set(x + LILY[0], y + 0.15, z + LILY[1]);
  world.root.add(lily);
  const life = kit.materials.landmark;
  const leaf = paint([
    {
      geometry: new CylinderGeometry(0.3, 0.28, 0.012, 24, 1, false, 0.2, 5.9),
      color: "#3f8f5a",
    },
    {
      geometry: new SphereGeometry(0.045, 10, 8),
      color: "#f2b134",
      at: [0, 0.05, 0],
      lamp: 0.8,
    },
  ]);
  kit.add(lily, leaf, life);
  const petals: { hinge: Group; round: number }[] = [];
  for (let round = 0; round < 3; round += 1) {
    const count = 9 - round * 2;
    for (let i = 0; i < count; i += 1) {
      const hinge = new Group();
      hinge.rotation.order = "YXZ";
      hinge.rotation.y = ((i + round * 0.5) / count) * Math.PI * 2;
      hinge.position.y = 0.012 + round * 0.012;
      const petal = paint([
        {
          geometry: new SphereGeometry(0.1, 10, 8).scale(0.42, 0.14, 1),
          color: ["#ffd9e6", "#ffeaf1", "#ffffff"][round],
          at: [0, 0, 0.1],
          size: 1 - round * 0.14,
          lamp: 0.35,
        },
      ]);
      kit.add(hinge, petal, life);
      lily.add(hinge);
      petals.push({ hinge, round });
    }
  }
  let open = 0;
  const bloom = () => {
    for (const { hinge, round } of petals) {
      hinge.rotation.x =
        -1.35 + open * (1.15 - round * 0.3) + (1 - open) * round * 0.06;
    }
    lily.scale.setScalar(0.85 + open * 0.75);
  };
  bloom();

  const steam = (count: number, up: number, over = 0) =>
    fx.burst({
      at: new Vector3(x + (Math.random() - 0.5) * 2.2, y + 0.2, z + 0.25),
      count,
      colors: ["#ffffff", "#f1f6f6"],
      up,
      out: 0.12,
      life: 2.8,
      size: 0.1,
      over,
      drift: 0.4,
      spread: 0.5,
    });
  let next = 0;
  each((_, real) => {
    if (real < next) return;
    next = real + 1.1;
    steam(2, 0.32);
  });

  target({
    name: "Thermal baths",
    quip: "Warm all year, and nobody has to light a fire.",
    mesh: "omr-springs",
    reach: 1.3,
    label: (into) => into.set(x, y + 1.4, z),
    hover: (into) => into.set(x, y + 0.2, z),
  });
  egg("thermal-lily", () => {
    play("bubbles");
    steam(60, 0.9, 5);
    fx.during(10, (share) => {
      open =
        MathUtils.smoothstep(share, 0.08, 0.4) *
        (1 - MathUtils.smoothstep(share, 0.82, 1));
      warmth.value = Math.sin(share * Math.PI) ** 0.6;
      if (share === 1) warmth.value = open = 0;
      bloom();
    });
    fx.during(0.1, () => {}, {
      delay: 3.2,
      end: () => {
        play("harp");
        fx.burst({
          at: new Vector3(x + LILY[0], y + 0.4, z + LILY[1]),
          count: 36,
          colors: ["#ffd9e6", "#fff0c4", "#ffffff"],
          up: 0.5,
          out: 0.45,
          life: 2.8,
          size: 0.035,
          glow: true,
          over: 1.4,
        });
      },
    });
  });
}
