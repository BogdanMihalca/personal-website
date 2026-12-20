import { ConeGeometry, SphereGeometry, Vector2 } from "three";
import { paint, slab, type Part } from "@/components/site/home/scene/clay";
import { box, rod } from "@/components/site/home/scene/landmarks";

const BRICK = "#b86a4b";
const STONE = "#8c8a7e";
const THATCH = "#6b5338";

/** A thatched roof, steep and wide */
const thatch = (width: number, y: number, height = 0.3): Part => ({
  geometry: new ConeGeometry(width, height, 4).rotateY(Math.PI / 4),
  color: THATCH,
  at: [0, y, 0],
});

/** Landmarks of Bali: a split gate, a temple on the rocks, a volcano that smokes */
export const baliShapes = {
  // Candi bentar: one tower cut in two, with the way through the middle
  gate() {
    const parts: Part[] = [];
    for (const side of [-1, 1]) {
      for (let tier = 0; tier < 5; tier += 1) {
        const width = 0.7 - tier * 0.11;
        parts.push({
          geometry: box(width, 0.36, 0.7 - tier * 0.1, 0.04),
          color: tier % 2 ? STONE : BRICK,
          at: [side * (0.28 + width / 2), tier * 0.36, 0],
        });
      }
    }
    return paint(parts);
  },

  // A small temple with a roof in tiers, on a rock in the surf
  rock() {
    const parts: Part[] = [
      {
        geometry: new SphereGeometry(1, 14, 10),
        color: "#6f6458",
        size: [1.3, 0.75, 1.05],
      },
    ];
    for (let tier = 0; tier < 4; tier += 1) {
      parts.push(thatch(0.42 - tier * 0.08, 0.95 + tier * 0.22, 0.2));
    }
    parts.push({
      geometry: box(0.4, 0.3, 0.4, 0.05),
      color: BRICK,
      at: [0, 0.7, 0],
    });
    return paint(parts);
  },

  // A warung: a counter under a roof of thatch
  warung() {
    const parts: Part[] = [
      { geometry: box(0.7, 0.28, 0.4, 0.05), color: "#e9dcc2", lamp: 1 },
      thatch(0.6, 0.65, 0.32),
    ];
    for (const [x, z] of [
      [-0.3, -0.18],
      [0.3, -0.18],
      [-0.3, 0.18],
      [0.3, 0.18],
    ]) {
      parts.push({
        geometry: rod(0.02, 0.5),
        color: "#8a6a4a",
        at: [x, 0.25, z],
      });
    }
    return paint(parts);
  },

  // Smoke over the crater
  plume() {
    return paint(
      [
        [0, -0.9, 0, 0.5],
        [0.4, -0.4, 0.1, 0.42],
        [-0.2, 0, -0.1, 0.36],
        [0.5, 0.4, 0, 0.3],
      ].map(([x, y, z, size]) => ({
        geometry: new SphereGeometry(size, 10, 8),
        color: "#f4f1ea",
        at: [x, y, z] as [number, number, number],
      }))
    );
  },

  // A pavilion by the beach, open on all sides
  pavilion() {
    const parts: Part[] = [
      {
        geometry: slab(
          [
            new Vector2(-0.5, -0.5),
            new Vector2(0.5, -0.5),
            new Vector2(0.5, 0.5),
            new Vector2(-0.5, 0.5),
          ],
          0.16,
          { bevel: 0.04 }
        ),
        color: "#d8c4a0",
      },
      thatch(0.85, 0.85, 0.42),
    ];
    for (const [x, z] of [
      [-0.4, -0.4],
      [0.4, -0.4],
      [-0.4, 0.4],
      [0.4, 0.4],
    ]) {
      parts.push({
        geometry: rod(0.03, 0.5),
        color: "#8a6a4a",
        at: [x, 0.4, z],
      });
    }
    return paint(parts);
  },
};
