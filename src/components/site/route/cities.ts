import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import {
  blackEagle,
  cityHall,
  moonChurch,
  saintLadislaus,
  synagogue,
} from "@/worlds/cities/oradea/assets/landmarks";
import {
  chamfered,
  createRandom,
  paint,
  slab,
  type Part,
  type Triple,
} from "@/worlds/engine/clay";
import {
  cucaCabin,
  rails,
  sagratCor,
  wheelRim,
  wheelStand,
} from "@/worlds/cities/barcelona/assets/tibidabo";
import { landmarkShapes } from "@/worlds/engine/landmarks";

interface Landmark {
  shape: () => BufferGeometry;
  at: Triple;
  size: number;
  turn?: number;
  /** Houses keep this far away */
  room: number;
}

export interface MiniCity {
  landmarks: Landmark[];
  /** Everything between them, as one piece */
  streets: (room: (x: number, z: number) => boolean) => BufferGeometry;
}

const WINDOW = "#f6c667";

const tree = (x: number, z: number, size: number, color: string): Part[] => [
  {
    geometry: new CylinderGeometry(0.03, 0.04, 0.2, 6),
    color: "#8a6446",
    at: [x, 0.1, z],
  },
  {
    geometry: new IcosahedronGeometry(size, 1).scale(1, 1.15, 1),
    color,
    at: [x, 0.16 + size, z],
  },
];

/** A house with a pitched roof and lit windows towards the reader */
function house(
  [x, z]: [number, number],
  [w, h, d]: Triple,
  wall: string,
  roof: string,
  lit: number
): Part[] {
  const parts: Part[] = [
    { geometry: new BoxGeometry(w, h, d), color: wall, at: [x, h / 2, z] },
    // Three sides make the roof
    {
      geometry: new CylinderGeometry(1, 1, 1, 3)
        .rotateZ(Math.PI / 2)
        .rotateX(-Math.PI / 6 + Math.PI / 3)
        .translate(0, 0.5, 0)
        .scale(w * 1.06, 0.3, d * 0.62),
      color: roof,
      at: [x, h - 0.02, z],
    },
  ];
  const across = Math.max(2, Math.round(w / 0.24));
  const floors = Math.max(1, Math.round(h / 0.34));
  for (let i = 0; i < across; i += 1)
    for (let k = 0; k < floors; k += 1) {
      const on = (i * 5 + k * 3 + lit) % 4 !== 0;
      parts.push({
        geometry: new BoxGeometry(0.085, 0.13, 0.02),
        color: on ? WINDOW : "#6c7f8c",
        at: [
          x + ((i + 0.5) / across - 0.5) * w * 0.9,
          ((k + 0.5) / floors) * h,
          z + d / 2 + 0.004,
        ],
        lamp: on ? 1.6 : 0,
      });
    }
  return parts;
}

/** The wheel on Tibidabo, and the cars that climb up to it */
function funicular() {
  const way = new CatmullRomCurve3(
    [
      [3.75, 0.12, -0.75],
      [3.7, 0.62, -1.25],
      [3.6, 1.55, -1.8],
    ].map((at) => new Vector3(...at))
  );
  const wheel: Triple = [3.95, 1.95, -2.35];
  const parts = rails(way, {
    gauge: 0.14,
    color: "#75808a",
    bed: "#e6dcc6",
    ground: () => 0,
    posts: 99,
  });
  for (const [geometry, size] of [
    [wheelRim(), 0.7],
    [wheelStand(), 0.7],
    [cucaCabin(), 1],
    [cucaCabin(), 1],
  ] as const)
    parts.push({ geometry, at: wheel, size });
  [0.42, 0.6].forEach((share, i) => {
    parts[parts.length - 2 + i].at = way.getPointAt(share).toArray();
  });
  return paint(parts);
}

export const cities: Record<string, MiniCity> = {
  oradea: {
    landmarks: [
      { shape: cityHall, at: [-1.5, 0, -0.9], size: 0.92, room: 1.35 },
      {
        shape: moonChurch,
        at: [1.15, 0, -1.2],
        size: 0.95,
        turn: Math.PI / 2,
        room: 1.05,
      },
      { shape: synagogue, at: [3, 0, -0.7], size: 0.95, room: 1 },
      { shape: blackEagle, at: [0.9, 0, 0.75], size: 0.66, room: 1.05 },
      { shape: saintLadislaus, at: [-3.35, 0, 0.35], size: 0.85, room: 0.9 },
    ],
    streets(free) {
      const random = createRandom(7);
      const walls = ["#ecd9b0", "#e3b98f", "#dfe3d3", "#e9c7a6", "#d8dfe4"];
      const roofs = ["#c1583a", "#a94a2d", "#cf7146"];
      const parts: Part[] = [];
      for (let z = -3.1; z < 1.5; z += 0.86)
        for (let x = -3.7; x < 3.8; x += 0.74) {
          const at: [number, number] = [
            x + (random() - 0.5) * 0.12,
            z + (random() - 0.5) * 0.16,
          ];
          const pick = random();
          if (!free(...at)) continue;
          if (pick < 0.2)
            parts.push(...tree(...at, 0.17 + random() * 0.08, "#7f9b6a"));
          else
            parts.push(
              ...house(
                at,
                [0.52 + random() * 0.16, 0.42 + random() * 0.42, 0.46],
                walls[Math.floor(random() * walls.length)],
                roofs[Math.floor(random() * roofs.length)],
                Math.floor(random() * 9)
              )
            );
        }
      return paint(parts);
    },
  },
  barcelona: {
    landmarks: [
      {
        shape: landmarkShapes.spires,
        at: [0.3, 0, -0.75],
        size: 0.86,
        room: 1.3,
      },
      {
        shape: landmarkShapes.bullet,
        at: [1.75, 0, -0.35],
        size: 0.78,
        room: 0.8,
      },
      {
        shape: landmarkShapes.sail,
        at: [-2.75, 0, 0.6],
        size: 0.72,
        room: 1.25,
      },
      {
        shape: landmarkShapes.twins,
        at: [-1.75, 0, -1.9],
        size: 0.72,
        turn: 0.2,
        room: 1,
      },
      {
        shape: landmarkShapes.column,
        at: [-0.95, 0, 1],
        size: 0.62,
        room: 0.5,
      },
      {
        shape: sagratCor,
        at: [3.25, 1.5, -2.3],
        size: 0.8,
        room: 1.35,
      },
      {
        shape: funicular,
        at: [0, 0, 0],
        size: 1,
        room: 0,
      },
    ],
    streets(free) {
      const random = createRandom(4);
      const walls = ["#e8c79c", "#dcae80", "#efe0c2", "#d99f78", "#e6d3b1"];
      const parts: Part[] = [
        // Tibidabo, behind the city
        {
          geometry: new SphereGeometry(
            1,
            26,
            12,
            0,
            Math.PI * 2,
            0,
            Math.PI / 2
          ).scale(1.3, 1.6, 1.3),
          color: "#7f9b6a",
          at: [3.2, -0.02, -2.3],
        },
      ];
      // Blocks with cut corners, as in the Eixample
      for (let z = -2.9; z < 1.5; z += 0.84)
        for (let x = -3.4; x < 3.9; x += 0.84) {
          const pick = random();
          const high = 0.5 + random() * 0.34;
          const color = walls[Math.floor(random() * walls.length)];
          if (!free(x, z)) continue;
          if (pick < 0.15) {
            parts.push(...tree(x, z, 0.2, "#6f9560"));
            parts.push(...tree(x + 0.26, z + 0.12, 0.15, "#87a870"));
            continue;
          }
          parts.push(
            {
              geometry: slab(chamfered(0.68, 0.15), high, {
                courtyard: 0.42,
                bevel: 0.03,
              }),
              color,
              at: [x, 0, z],
            },
            ...tree(x, z, 0.1, "#87a870")
          );
          for (let i = 0; i < 4; i += 1)
            for (let k = 0; k < 2; k += 1) {
              const on = (i * 3 + k * 5 + Math.floor(pick * 40)) % 3 !== 0;
              parts.push({
                geometry: new BoxGeometry(0.06, 0.12, 0.02),
                color: on ? WINDOW : "#8b7763",
                at: [x + (i - 1.5) * 0.1, 0.15 + k * 0.24, z + 0.342],
                lamp: on ? 1.6 : 0,
              });
            }
        }
      return paint(parts);
    },
  },
};
