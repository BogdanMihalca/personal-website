import { ConeGeometry, Vector2 } from "three";
import { paint, slab, type Part } from "@/components/site/home/scene/clay";
import { box, turned } from "@/components/site/home/scene/landmarks";

const GOLD = "#e3b44a";
const WHITE = "#f1ece0";

/** A tower that narrows in rounded steps up to a fine point */
const prang = (height: number, radius: number, color = WHITE): Part => ({
  geometry: turned(
    [
      [1, 0],
      [0.92, 0.12],
      [0.78, 0.14],
      [0.7, 0.3],
      [0.58, 0.32],
      [0.5, 0.5],
      [0.4, 0.52],
      [0.32, 0.7],
      [0.2, 0.72],
      [0.12, 0.88],
      [0.03, 0.98],
      [0.001, 1],
    ].map(([r, y]) => [r * radius, y * height]),
    16
  ),
  color,
});

/** A roof in tiers, with the ends swept up */
const roof = (width: number, depth: number, color: string): Part => ({
  geometry: slab(
    [
      new Vector2(-width / 2, -depth / 2),
      new Vector2(width / 2, -depth / 2),
      new Vector2(width / 2, depth / 2),
      new Vector2(-width / 2, depth / 2),
    ],
    0.12,
    { bevel: 0.04, peak: 0.34 }
  ),
  color,
});

/** Landmarks of Bangkok: temples by the river, glass towers, a night market */
export const bangkokShapes = {
  // The Temple of Dawn: one tall prang and four small ones
  dawn() {
    const parts: Part[] = [
      { geometry: box(2, 0.25, 2, 0.06), color: "#e9e1cf" },
      { ...prang(3.4, 0.62), at: [0, 0.25, 0], lamp: 0.6 },
    ];
    for (const [x, z] of [
      [-0.75, -0.75],
      [0.75, -0.75],
      [-0.75, 0.75],
      [0.75, 0.75],
    ]) {
      parts.push({ ...prang(1.4, 0.24), at: [x, 0.25, z], lamp: 0.6 });
    }
    return paint(parts);
  },

  // Halls with layered roofs of gold and green, and a spire
  palace() {
    const parts: Part[] = [
      { geometry: box(2.6, 0.3, 1.6, 0.06), color: WHITE },
      { geometry: box(1.6, 0.4, 0.9, 0.06), color: WHITE, at: [0, 0.3, 0] },
      { ...roof(1.9, 1.1, "#3f8a5a"), at: [0, 0.7, 0] },
      { ...roof(1.5, 0.85, "#c65d3b"), at: [0, 0.96, 0] },
      { ...prang(1.6, 0.2, GOLD), at: [0, 1.25, 0], lamp: 1 },
    ];
    for (const x of [-1, 1]) {
      parts.push(
        {
          geometry: box(0.5, 0.35, 0.5, 0.05),
          color: WHITE,
          at: [x, 0.3, 0.3],
        },
        { ...prang(1.1, 0.14, GOLD), at: [x, 0.65, 0.3], lamp: 1 }
      );
    }
    return paint(parts);
  },

  // Glass towers by the river, lit floor by floor at night
  towers() {
    const parts: Part[] = [];
    [
      [0, 0, 3.8, 0.55],
      [0.8, 0.4, 2.8, 0.5],
      [-0.8, 0.3, 3.1, 0.45],
      [0.3, -0.8, 2.3, 0.6],
      [-0.4, 0.95, 1.8, 0.5],
    ].forEach(([x, z, height, width], i) => {
      parts.push({
        geometry: box(width, height, width, 0.06),
        color: i % 2 ? "#a9c3d6" : "#8fb0c8",
        at: [x, 0, z],
        lamp: 0.9,
      });
    });
    return paint(parts);
  },

  // Rows of stalls under coloured awnings
  market() {
    const parts: Part[] = [];
    const awnings = ["#d43a2f", "#f2c230", "#2e7fbf", "#3f8a5a"];
    for (let row = 0; row < 3; row += 1) {
      for (let i = 0; i < 4; i += 1) {
        parts.push({
          geometry: new ConeGeometry(0.28, 0.16, 4).rotateY(Math.PI / 4),
          color: awnings[(row + i) % 4],
          at: [-0.6 + i * 0.4, 0.3, -0.45 + row * 0.45],
          lamp: 2.6,
        });
      }
    }
    return paint(parts);
  },
};
