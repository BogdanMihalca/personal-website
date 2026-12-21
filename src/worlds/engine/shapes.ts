import {
  BufferGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  SphereGeometry,
} from "three";
import { paint, rectangle, slab, type Part } from "./clay";

// Small things that move or stand around in numbers. All of them face +z.

/** A round hull, narrow at the bow and at the keel */
export function hull(width: number, length: number, height: number) {
  const shape = slab(rectangle(width, length, width * 0.46, 4), height, {
    bevel: height * 0.3,
  });
  const { position } = shape.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const bow = Math.max(0, position.getZ(i) / (length / 2));
    const keel = 0.72 + 0.28 * Math.min(1, position.getY(i) / (height * 0.7));
    position.setX(i, position.getX(i) * (1 - bow * bow * 0.85) * keel);
  }
  shape.computeVertexNormals();
  return shape;
}

export const person = (shirt: string, legs: string) =>
  paint([
    {
      geometry: new CapsuleGeometry(0.045, 0.1, 4, 8),
      color: shirt,
      at: [0, 0.16, 0],
    },
    {
      geometry: new CapsuleGeometry(0.03, 0.06, 3, 6),
      color: legs,
      at: [0, 0.06, 0],
    },
    {
      geometry: new SphereGeometry(0.042, 8, 6),
      color: "#c99a78",
      at: [0, 0.3, 0],
    },
  ]);
export const car = () =>
  paint([
    {
      geometry: slab(rectangle(0.2, 0.42, 0.06), 0.11, { bevel: 0.04 }),
      color: "#ffffff",
      at: [0, 0.02, 0],
    },
    {
      geometry: slab(rectangle(0.17, 0.22, 0.05), 0.1, {
        bevel: 0.04,
        taper: 0.82,
      }),
      color: "#5b7182",
      at: [0, 0.11, -0.02],
    },
    ...[-0.06, 0.06].flatMap((x) => [
      {
        geometry: new SphereGeometry(0.024, 6, 5),
        color: "#fff2cf",
        at: [x, 0.08, 0.205] as [number, number, number],
        lamp: 3,
      },
      {
        geometry: new SphereGeometry(0.02, 6, 5),
        color: "#d43a2f",
        at: [x, 0.08, -0.205] as [number, number, number],
        lamp: 2,
      },
    ]),
  ]);
export const boat = () => {
  const sail = (points: number[]) => {
    const flat = new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute(
        // Both sides, since this material draws fronts only
        [
          ...points,
          ...points.slice(6),
          ...points.slice(3, 6),
          ...points.slice(0, 3),
        ],
        3
      )
    );
    flat.computeVertexNormals();
    return flat;
  };
  return paint([
    { geometry: hull(0.3, 0.86, 0.16), color: "#f6f3ec" },
    {
      geometry: new CylinderGeometry(0.012, 0.014, 0.95, 6),
      color: "#8a6a4a",
      at: [0, 0.6, 0.04],
    },
    {
      geometry: sail([
        0.005, 0.24, -0.36, 0.005, 0.24, 0.02, 0.005, 1.02, 0.03,
      ]),
      color: "#ffffff",
      lamp: 0.25,
    },
    {
      geometry: sail([0.02, 0.24, 0.07, 0.02, 0.24, 0.38, 0.02, 0.86, 0.06]),
      color: "#f0d9c0",
      lamp: 0.25,
    },
  ]);
};
/** A flat shape that fades backwards, with the strength in the colour's alpha */
export const fan = (near: number, far: number, length: number) => {
  const sign = Math.sign(length);
  const corners = [
    [-near, 0, 1],
    [near, 0, 1],
    [-far, length, 0],
    [far, length, 0],
  ];
  const order = sign > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2];
  return new BufferGeometry()
    .setAttribute(
      "position",
      new Float32BufferAttribute(
        order.flatMap((i) => [corners[i][0], 0, corners[i][1]]),
        3
      )
    )
    .setAttribute(
      "color",
      new Float32BufferAttribute(
        order.flatMap((i) => [1, 1, 1, corners[i][2]]),
        4
      )
    );
};

/** An airliner as small as a car park needs it */
export const jetParts = (stripe: string): Part[] => [
  {
    geometry: new CapsuleGeometry(0.1, 0.95, 5, 10).rotateX(Math.PI / 2),
    color: "#f6f5f1",
    at: [0, 0.17, 0],
  },
  {
    geometry: slab(rectangle(1.15, 0.2, 0.05), 0.03, { bevel: 0.012 }),
    color: "#dfe5e8",
    at: [0, 0.13, 0],
  },
  {
    geometry: slab(rectangle(0.46, 0.12, 0.03), 0.025, { bevel: 0.01 }),
    color: "#dfe5e8",
    at: [0, 0.2, -0.5],
  },
  {
    geometry: slab(rectangle(0.035, 0.2, 0.01), 0.3, {
      bevel: 0.01,
      taper: 0.6,
    }),
    color: stripe,
    at: [0, 0.2, -0.5],
  },
  ...[-0.26, 0.26].map((x): Part => ({
    geometry: new CapsuleGeometry(0.04, 0.1, 3, 8).rotateX(Math.PI / 2),
    color: stripe,
    at: [x, 0.1, 0.06],
  })),
];

/** A motor yacht for the marina */
export const yachtParts = (): Part[] => [
  {
    geometry: hull(0.24, 0.66, 0.15),
    color: "#f8f7f3",
  },
  {
    geometry: slab(rectangle(0.15, 0.3, 0.05), 0.1, {
      bevel: 0.04,
      taper: 0.8,
    }),
    color: "#33475c",
    at: [0, 0.13, -0.05],
  },
  {
    geometry: slab(rectangle(0.13, 0.2, 0.04), 0.03, { bevel: 0.01 }),
    color: "#f8f7f3",
    at: [0, 0.22, -0.06],
  },
];

/** A three-wheeled taxi with an open back and a striped roof */
export const tuktuk = () =>
  paint([
    {
      geometry: slab(rectangle(0.18, 0.36, 0.05), 0.1, { bevel: 0.04 }),
      color: "#2e7fbf",
      at: [0, 0.03, 0],
    },
    {
      geometry: slab(rectangle(0.2, 0.3, 0.05), 0.03, { bevel: 0.012 }),
      color: "#f2c230",
      at: [0, 0.24, -0.03],
    },
    ...[-0.08, 0.08].map((x): Part => ({
      geometry: new CylinderGeometry(0.01, 0.01, 0.12, 5),
      color: "#2a3340",
      at: [x, 0.18, -0.15],
    })),
    {
      geometry: new SphereGeometry(0.024, 6, 5),
      color: "#fff2cf",
      at: [0, 0.09, 0.18],
      lamp: 3,
    },
  ]);

/** A scooter with its rider */
export const scooter = () =>
  paint([
    {
      geometry: slab(rectangle(0.06, 0.24, 0.025), 0.07, { bevel: 0.02 }),
      color: "#e9e2d3",
      at: [0, 0.03, 0],
    },
    {
      geometry: new CapsuleGeometry(0.035, 0.06, 3, 6),
      color: "#c65d3b",
      at: [0, 0.17, -0.02],
    },
    {
      geometry: new SphereGeometry(0.036, 8, 6),
      color: "#f6f3ec",
      at: [0, 0.26, -0.01],
    },
    {
      geometry: new SphereGeometry(0.018, 6, 5),
      color: "#fff2cf",
      at: [0, 0.1, 0.13],
      lamp: 3,
    },
  ]);

/** A rail car: a tram on the street, or the skytrain on its viaduct */
export const railCar = (body: string, stripe: string, length: number) =>
  paint([
    {
      geometry: slab(rectangle(0.26, length, 0.08), 0.2, { bevel: 0.05 }),
      color: body,
      at: [0, 0.03, 0],
    },
    {
      geometry: slab(rectangle(0.27, length - 0.06, 0.08), 0.06, {
        bevel: 0.02,
      }),
      color: "#fff1d0",
      at: [0, 0.13, 0],
      lamp: 1.4,
    },
    {
      geometry: slab(rectangle(0.27, length + 0.01, 0.08), 0.03, {
        bevel: 0.01,
      }),
      color: stripe,
      at: [0, 0.06, 0],
    },
  ]);

/** A long, narrow boat with its engine on a pole at the back */
export const longtail = () =>
  paint([
    { geometry: hull(0.16, 0.9, 0.1), color: "#9a6a3e" },
    {
      geometry: slab(rectangle(0.13, 0.36, 0.04), 0.03, { bevel: 0.01 }),
      color: "#d43a2f",
      at: [0, 0.16, -0.05],
    },
    {
      geometry: new CylinderGeometry(0.008, 0.008, 0.5, 5),
      color: "#3a4048",
      at: [0, 0.08, -0.6],
      turn: [1.35, 0, 0],
    },
  ]);

/** Someone on a board, waiting for the next wave */
export const surfer = () =>
  paint([
    {
      geometry: slab(rectangle(0.08, 0.34, 0.035), 0.02, { bevel: 0.008 }),
      color: "#f6f3ec",
    },
    {
      geometry: new CapsuleGeometry(0.03, 0.05, 3, 6),
      color: "#16233b",
      at: [0, 0.07, 0],
    },
    {
      geometry: new SphereGeometry(0.03, 8, 6),
      color: "#a8744f",
      at: [0, 0.15, 0],
    },
  ]);

/** A small monkey with a curled tail */
export const monkey = () =>
  paint([
    {
      geometry: new SphereGeometry(0.07, 10, 8),
      color: "#8a6a4a",
      at: [0, 0.08, 0],
      size: [1, 0.85, 1.15],
    },
    {
      geometry: new SphereGeometry(0.05, 10, 8),
      color: "#a5835f",
      at: [0, 0.17, 0.06],
    },
    {
      geometry: new CapsuleGeometry(0.012, 0.12, 3, 5),
      color: "#8a6a4a",
      at: [0, 0.16, -0.09],
      turn: [-0.5, 0, 0],
    },
  ]);
