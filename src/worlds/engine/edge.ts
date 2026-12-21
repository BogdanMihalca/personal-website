import { MathUtils } from "three";
import type { CityScene } from "../core/types";

/** Where a city on a coast ends. One without a sea brings its own. */
const COAST: NonNullable<CityScene["edge"]> = {
  at: [-4.5, -4],
  size: [32, 14],
};
const POWER = 2.7;

export const edgeOf = ({ edge = COAST }: Pick<CityScene, "edge">) => edge;

/**
 * How far out a point is: 0 in the middle, 1 where nothing is left. The shader
 * below draws the same oval, so what stands on the land can thin out with it.
 */
export function outwards(scene: Pick<CityScene, "edge">) {
  const { at, size } = edgeOf(scene);
  return (x: number, z: number) =>
    (Math.abs((x - at[0]) / size[0]) ** POWER +
      Math.abs((z - at[1]) / size[1]) ** POWER) **
    (1 / POWER);
}

/**
 * How empty the outskirts are: 0 in the city, 1 in the open land. It wanders, so
 * no straight line of houses shows where the city ends.
 */
export function thinning(scene: Pick<CityScene, "edge">) {
  const out = outwards(scene);
  return (x: number, z: number) =>
    MathUtils.smoothstep(
      out(x, z) +
        0.07 * Math.sin(x * 0.55 + z * 0.4) +
        0.05 * Math.sin(z * 0.9 - x * 0.35),
      0.5,
      0.76
    );
}

export const NOISE = `
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = smoothstep(0.0, 1.0, fract(p));
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x),
      f.y
    );
  }`;

/** How far out vPlace is, in GLSL. It needs vPlace, uFrame and noise(). */
export const EDGE_SHARE = `float edge = pow(
    pow(abs(vPlace.x - uFrame.x) / uFrame.z, ${POWER})
      + pow(abs(vPlace.z - uFrame.y) / uFrame.w, ${POWER}),
    1.0 / ${POWER}
  ) + (noise(vPlace.xz * 0.35) - 0.5) * 0.12;`;

/**
 * The edge fade of the diorama. First everything takes on the colour of the
 * page, like haze, then there is nothing at all. It goes after the conversion to
 * screen colours and needs vPlace, uPage, uFrame and noise().
 */
export const EDGE_FADE = `${EDGE_SHARE}
  gl_FragColor.rgb = mix(gl_FragColor.rgb, uPage, smoothstep(0.62, 0.98, edge));
  gl_FragColor.a *= 1.0 - smoothstep(0.8, 1.0, edge);`;
