import {
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector2,
} from "three";
import { paint, slab, type Part } from "@/components/site/home/scene/clay";
import { box, rod, turned } from "@/components/site/home/scene/landmarks";

const PASTEL = ["#f2d7c9", "#d9e8d4", "#f3e3a8", "#e2d4ea"];

/** Landmarks of Oradea: Art Nouveau, a river with bridges, a star fortress */
export const oradeaShapes = {
  // Black Eagle Palace: a long front, gables and a glass passage
  palace() {
    const parts: Part[] = [
      { geometry: box(3, 0.9, 1.1, 0.1), color: "#efe3cf", lamp: 0.5 },
      {
        geometry: box(0.7, 0.08, 1.15, 0.03),
        color: "#bfe0ea",
        at: [0, 0.9, 0],
        lamp: 1.6,
      },
    ];
    for (const x of [-1.15, -0.4, 0.4, 1.15]) {
      parts.push({
        geometry: slab(
          [
            new Vector2(-0.22, -0.56),
            new Vector2(0.22, -0.56),
            new Vector2(0.22, 0.56),
            new Vector2(-0.22, 0.56),
          ],
          0.32,
          { bevel: 0.08, peak: 0.22 }
        ),
        color: "#d98f6a",
        at: [x, 0.9, 0],
      });
    }
    parts.push({
      geometry: new SphereGeometry(0.12, 10, 8),
      color: "#1c2430",
      at: [0, 1.5, 0.5],
    });
    return paint(parts);
  },

  // City Hall and its tall clock tower
  clocktower() {
    return paint([
      { geometry: box(1.8, 0.75, 1, 0.1), color: "#efe7d6", lamp: 0.4 },
      {
        geometry: box(0.46, 3, 0.46, 0.06),
        color: "#e8dcc4",
        at: [0.55, 0, 0],
      },
      ...[0.24, -0.24].map((z): Part => ({
        geometry: new CylinderGeometry(0.13, 0.13, 0.02, 16).rotateX(
          Math.PI / 2
        ),
        color: "#f6f1e2",
        at: [0.55, 2.55, z],
        lamp: 2.2,
      })),
      {
        geometry: turned([
          [0.3, 0],
          [0.22, 0.3],
          [0.08, 0.75],
          [0.001, 0.95],
        ]),
        color: "#5f7a72",
        at: [0.55, 3, 0],
      },
    ]);
  },

  // The fortress: five pointed bastions around a courtyard
  starfort() {
    const star = Array.from({ length: 10 }, (_, i) => {
      const angle = (i / 10) * Math.PI * 2;
      const radius = i % 2 ? 1.25 : 2.1;
      return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
    });
    return paint([
      {
        geometry: slab(star, 0.42, { bevel: 0.1, courtyard: 0.6 }),
        color: "#cdb48c",
        lamp: 0.2,
      },
      { geometry: box(0.9, 0.5, 0.5, 0.08), color: "#e9dcc2", at: [0, 0, 0] },
      {
        geometry: slab(
          [
            new Vector2(-0.45, -0.25),
            new Vector2(0.45, -0.25),
            new Vector2(0.45, 0.25),
            new Vector2(-0.45, 0.25),
          ],
          0.2,
          { bevel: 0.05, peak: 0.16 }
        ),
        color: "#a85a3c",
        at: [0, 0.5, 0],
        lamp: 0.4,
      },
    ]);
  },

  // A bridge with two low arches, its deck level with the street
  bridge() {
    const parts: Part[] = [
      {
        geometry: box(0.95, 0.12, 2.6, 0.03),
        color: "#d8d0c2",
        at: [0, -0.1, 0],
      },
    ];
    for (const z of [-0.55, 0.55]) {
      parts.push({
        geometry: new TorusGeometry(0.5, 0.09, 8, 18, Math.PI),
        color: "#cfc4b2",
        at: [0, -0.62, z],
        turn: [0, Math.PI / 2, 0],
        size: [1, 1, 5],
      });
    }
    for (const x of [-0.46, 0.46]) {
      parts.push({
        geometry: box(0.05, 0.09, 2.6, 0.02),
        color: "#bfb4a2",
        at: [x, 0.02, 0],
      });
    }
    return paint(parts);
  },

  // The theatre on its square: columns under a pediment
  theatre() {
    const parts: Part[] = [
      { geometry: box(1.6, 0.85, 1.2, 0.1), color: "#f1e6d0", lamp: 0.4 },
      {
        geometry: slab(
          [
            new Vector2(-0.85, -0.65),
            new Vector2(0.85, -0.65),
            new Vector2(0.85, 0.65),
            new Vector2(-0.85, 0.65),
          ],
          0.12,
          { bevel: 0.05, peak: 0.28 }
        ),
        color: "#e7d9bd",
        at: [0, 0.85, 0],
      },
    ];
    for (let i = 0; i < 6; i += 1) {
      parts.push({
        geometry: rod(0.05, 0.75),
        color: "#fbf6ea",
        at: [-0.62 + i * 0.25, 0.4, 0.68],
        lamp: 0.6,
      });
    }
    return paint(parts);
  },

  // Where kids learned to code, with a block from Scratch on the roof
  classroom() {
    return paint([
      { geometry: box(1, 0.55, 0.7, 0.08), color: PASTEL[1], lamp: 0.8 },
      {
        geometry: slab(
          [
            new Vector2(-0.34, -0.12),
            new Vector2(-0.1, -0.12),
            new Vector2(-0.06, -0.06),
            new Vector2(0.06, -0.06),
            new Vector2(0.1, -0.12),
            new Vector2(0.34, -0.12),
            new Vector2(0.34, 0.12),
            new Vector2(-0.34, 0.12),
          ],
          0.12,
          { bevel: 0.03 }
        ),
        color: "#ffab19",
        at: [0, 0.6, 0],
        turn: [Math.PI / 2, 0, 0],
        lamp: 1.2,
      },
    ]);
  },
};
