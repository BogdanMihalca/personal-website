import {
  BufferGeometry,
  Float32BufferAttribute,
  MeshBasicMaterial,
} from "three";
import type { World } from "./world";

/** A point where rock meets water, and the way out to the open sea */
export type Rim = [x: number, z: number, outX: number, outZ: number];

/** White water along rocks. It laps, and gets wilder with the wind. */
export function foam(
  { kit, root }: World,
  name: string,
  lines: Rim[][],
  reach = 0.34
) {
  const position: number[] = [];
  const strength: number[] = [];
  const index: number[] = [];
  for (const line of lines) {
    line.forEach(([x, z, outX, outZ], row) => {
      const b = position.length / 3;
      for (const [share, alpha] of [
        [0.3, 0.9],
        [0.62, 0.75],
        [1, 0],
      ]) {
        position.push(
          x + outX * share * reach,
          -0.085,
          z + outZ * share * reach
        );
        strength.push(alpha);
      }
      if (!row) return;
      for (const k of [0, 1])
        index.push(b - 3 + k, b + k, b - 2 + k, b - 2 + k, b + k, b + 1 + k);
    });
  }
  const white = kit.dress(
    new MeshBasicMaterial({ color: 0xffffff, depthWrite: false, side: 2 }),
    {
      melts: true,
      vertexHead: "attribute float strength; varying float vStrength;",
      vertex: "vStrength = strength;",
      head: "varying float vStrength;",
      color: `float chop = 0.55 + min(0.6, length(uWind) * 0.8);
        float lap = noise(vPlace.xz * 5.0 + vec2(0.0, -uTime * 0.5))
          + 0.35 * sin(uTime * 0.9 + vPlace.x * 1.4);
        diffuseColor.a *= vStrength * chop * smoothstep(0.2, 0.75, lap)
          * (1.0 - uNight * 0.55);`,
    }
  );
  kit.own.push(white);
  const mesh = kit.add(
    root,
    new BufferGeometry()
      .setAttribute("position", new Float32BufferAttribute(position, 3))
      .setAttribute("strength", new Float32BufferAttribute(strength, 1))
      .setIndex(index),
    white,
    [0, 0, 0],
    false
  );
  mesh.name = name;
  mesh.renderOrder = 1;
  return mesh;
}
