import {
  CatmullRomCurve3,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import type { Spot } from "../../core/types";
import type { World } from "../../engine/world";
import { CAFE_JOMO, CAFE_PRIMATE, CAFE_SAGA } from "./plan";

/** From SAGA over La Rambla and along the Ronda, by Casa Primate, to JOMO */
const STOPS: Spot[] = [
  CAFE_SAGA,
  [-10.5, -3.25],
  [-8.6, -4.3],
  [-6.7, -4.75],
  CAFE_PRIMATE,
  [-4.75, -5.35],
  CAFE_JOMO,
];
const PULSES = 4;

/** The coffee crawl: a line of light that shows with the coffee pins */
export function coffeeRoute(world: World) {
  const { kit, root, fx, ground, each } = world;
  const shown = { value: 0 };
  const path = new CatmullRomCurve3(
    STOPS.map(([x, z]) => new Vector3(x, ground(x, z) + 0.34, z)),
    false,
    "centripetal"
  );
  // It shines through the houses, or it would only show at the crossings
  const line = kit.dress(
    new MeshBasicMaterial({
      color: 0xffa63d,
      depthTest: false,
      depthWrite: false,
      fog: false,
    }),
    {
      melts: true,
      vertexHead: "varying float vAlong;",
      vertex: "vAlong = uv.x;",
      head: "varying float vAlong; uniform float uShown;",
      color: `float dash = fract(vAlong * 26.0 - uTime * 0.55);
        float on = smoothstep(0.0, 0.08, dash) * (1.0 - smoothstep(0.56, 0.64, dash));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.86, 0.6), uNight * 0.35);
        // It draws itself from the first cup to the last
        diffuseColor.a *= on * 0.95 * step(vAlong, uShown);`,
      uniforms: { uShown: shown },
    }
  );
  const spark = new MeshBasicMaterial({
    color: 0xfff3d6,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    fog: false,
  });
  kit.own.push(line, spark);
  const route = kit.add(
    root,
    new TubeGeometry(path, 160, 0.085, 6),
    line,
    [0, 0, 0],
    false
  );
  route.name = "bcn-coffee-route";
  route.renderOrder = 6;
  const pulses = new InstancedMesh(
    new SphereGeometry(0.19, 10, 8),
    spark,
    PULSES
  );
  pulses.name = "bcn-coffee-pulses";
  pulses.renderOrder = 7;
  pulses.frustumCulled = false;
  root.add(pulses);
  route.visible = pulses.visible = false;

  const at = new Vector3();
  const place = new Matrix4();
  each((time) => {
    if (!route.visible) return;
    for (let i = 0; i < PULSES; i += 1) {
      const share = (time * 0.075 + i / PULSES) % 1;
      const size =
        share < shown.value ? Math.min(1, share * 14, (1 - share) * 14) : 0;
      path.getPointAt(share, at);
      pulses.setMatrixAt(
        i,
        place.makeScale(size, size, size).setPosition(at.x, at.y, at.z)
      );
    }
    pulses.instanceMatrix.needsUpdate = true;
  });

  let wanted = false;
  world.onFilter((filter) => {
    const next = filter === "coffee";
    if (next === wanted) return;
    wanted = next;
    const from = shown.value;
    if (next) route.visible = pulses.visible = true;
    fx.during(next ? 1.6 : 0.5, (share) => {
      // The visitor may have changed their mind since
      if (wanted !== next) return;
      shown.value = from + (Number(next) * 1.001 - from) * share;
      if (share === 1 && !next) route.visible = pulses.visible = false;
    });
  });
}
