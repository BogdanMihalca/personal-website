import {
  AdditiveBlending,
  CircleGeometry,
  Color,
  Float32BufferAttribute,
  MathUtils,
  MeshBasicMaterial,
  type Object3D,
} from "three";
import type { Kit } from "./materials";

/** Something small that a river carries away */
export interface Drifter {
  /** Where it was put into the water */
  x: number;
  /** Off the middle of the river */
  off: number;
  /** Which way and how fast. Negative goes west. */
  speed: number;
  phase: number;
}

/** Where the mist has swallowed it */
const GONE = { west: -31, east: 24 };

/** Seconds until the river has carried it out of sight */
export const voyage = ({ x, speed }: Pick<Drifter, "x" | "speed">) =>
  Math.max(4, ((speed < 0 ? GONE.west : GONE.east) - x) / speed);

/** Drops it in, then lets it bob and turn along the river */
export function drift(
  item: Object3D,
  river: (x: number) => number,
  { x, off, speed, phase }: Drifter,
  age: number,
  size: number
) {
  // It finds its way to the middle, so it fits under every bridge
  const calm = off * Math.exp(-age * 0.12);
  const at = x + speed * age;
  const ahead = at + Math.sign(speed) * 0.2;
  const drop = Math.max(0, 1 - age / 0.3);
  item.position.set(
    at,
    -0.12 + drop * drop * 0.6 + Math.sin(age * 2.6 + phase) * 0.016,
    river(at) + calm + Math.sin(age * 0.7 + phase) * 0.06
  );
  item.rotation.set(
    Math.sin(age * 2.1 + phase) * 0.09,
    Math.atan2(ahead - at, river(ahead) - river(at)) +
      Math.sin(age * 0.6 + phase) * 0.35,
    Math.sin(age * 1.7 + phase) * 0.11
  );
  item.scale.setScalar(size * MathUtils.smoothstep(age, 0, 0.3));
}

/** A pool of light on the water: bright in the middle, nothing at its rim */
export function shimmer(radius: number, color: string, strength: number) {
  const shape = new CircleGeometry(radius, 20).rotateX(-Math.PI / 2);
  const { count } = shape.attributes.position;
  const { r, g, b } = new Color(color);
  shape.setAttribute(
    "color",
    new Float32BufferAttribute(
      Array.from({ length: count }, (_, i) => [
        r,
        g,
        b,
        i ? 0 : strength,
      ]).flat(),
      4
    )
  );
  return shape;
}

export function shimmerMaterial(kit: Kit) {
  const material = kit.dress(
    new MeshBasicMaterial({
      vertexColors: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: false,
    }),
    { melts: true, color: "diffuseColor.a *= smoothstep(0.2, 0.7, uNight);" }
  );
  kit.own.push(material);
  return material;
}
