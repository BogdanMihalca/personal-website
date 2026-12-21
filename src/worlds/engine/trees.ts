import {
  Color,
  ConeGeometry,
  CylinderGeometry,
  SphereGeometry,
  type BufferGeometry,
} from "three";
import { paint, type Part, type Triple } from "./clay";

const TRUNK = "#8a6a4a";

export const trunk = (height: number, radius = 0.025): Part => ({
  geometry: new CylinderGeometry(radius * 0.7, radius, height, 6),
  color: TRUNK,
  at: [0, height / 2, 0],
});

/** Trees in the green of a city. They all take the `tree` material. */
export function treeShapes(green: string) {
  const leaves = (shift = 0) =>
    `#${new Color(green).offsetHSL(0, 0, shift).getHexString()}`;
  const ball = (
    x: number,
    y: number,
    z: number,
    size: number,
    shift = 0
  ): Part => ({
    geometry: new SphereGeometry(size, 10, 8),
    color: leaves(shift),
    at: [x, y, z],
  });
  const crown = (
    height: number,
    fronds: number,
    length: number,
    droop: number,
    lean = 0
  ): Part[] =>
    Array.from({ length: fronds }, (_, i) => ({
      geometry: new ConeGeometry(length * 0.13, length, 5)
        .scale(1, 1, 0.35)
        .translate(0, length * 0.47, 0)
        .rotateX(droop),
      color: leaves(i % 2 ? 0.03 : -0.01),
      at: [lean, height, 0] as Triple,
      turn: [0, (i / fronds) * Math.PI * 2, 0] as Triple,
    }));
  return {
    get round(): BufferGeometry {
      return paint([
        trunk(0.3),
        ball(0, 0.4, 0, 0.17),
        ball(0.09, 0.34, 0.05, 0.12, -0.02),
        ball(-0.08, 0.36, -0.05, 0.12, 0.02),
      ]);
    },
    get pine(): BufferGeometry {
      return paint([
        trunk(0.3, 0.03),
        ball(0, 0.42, 0, 0.2),
        ball(0.16, 0.36, 0.04, 0.15, -0.03),
        ball(-0.14, 0.37, 0.07, 0.15, 0.02),
        ball(0.02, 0.37, -0.15, 0.14),
      ]);
    },
    get palm(): BufferGeometry {
      return paint([trunk(0.62, 0.028), ...crown(0.63, 7, 0.36, 1.95)]);
    },
    /** Taller, on a trunk that leans towards the light */
    get coconut(): BufferGeometry {
      const parts: Part[] = [];
      for (let i = 0; i < 5; i += 1) {
        const x = 0.012 * i * i;
        parts.push({
          geometry: new CylinderGeometry(0.022, 0.028, 0.21, 6),
          color: TRUNK,
          at: [x, 0.1 + i * 0.19, 0],
          turn: [0, 0, -0.06 * i],
        });
      }
      parts.push(...crown(1, 8, 0.44, 2.05, 0.23));
      for (const x of [0.17, 0.28]) {
        parts.push({
          geometry: new SphereGeometry(0.035, 6, 5),
          color: "#9a7a3c",
          at: [x, 0.95, 0.03],
        });
      }
      return paint(parts);
    },
    /** Its branches hang down to the water */
    get willow(): BufferGeometry {
      const parts: Part[] = [trunk(0.36, 0.035), ball(0, 0.5, 0, 0.17, 0.05)];
      for (let i = 0; i < 9; i += 1) {
        const angle = (i / 9) * Math.PI * 2;
        parts.push({
          geometry: new ConeGeometry(0.055, 0.42, 5).rotateX(Math.PI),
          color: leaves(i % 2 ? 0.08 : 0.04),
          at: [Math.cos(angle) * 0.2, 0.32, Math.sin(angle) * 0.2],
        });
      }
      return paint(parts);
    },
  };
}
