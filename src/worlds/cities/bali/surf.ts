import {
  BufferGeometry,
  Float32BufferAttribute,
  InstancedMesh,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { surfer } from "../../engine/shapes";
import type { World } from "../../engine/world";
import { bend, coast, CREST } from "./plan";

const WEST = -33;
const EAST = 9;
const NEAR = 0.25;
const FAR = 5.2;
/** Clicks until the sea is at its wildest, and seconds until it calms down */
const PEAK = 4;
const STIRRED = 8;
/** Seconds a wipeout is in the air, and until one has paddled back */
const AIR = 0.75;
const BACK = 4.5;
/** Where a set starts and where it runs out */
const SET = { from: 4.7, to: 0.9 };

/**
 * Waves that roll in and break into white water. Wind makes them higher and
 * quicker. The surfers stand on the same waves as the shader draws.
 */
export function surf(world: World) {
  const { kit, root, each, phone, sky, egg, target, fx } = world;
  const uniforms = {
    uPhase: { value: 0 },
    uSwell: { value: 0.3 },
    /** The big wave of the easter egg: how high, how far out and around which x */
    uSet: { value: 0 },
    uSetAt: { value: SET.from },
    uSetX: { value: 0 },
  };

  const columns = phone ? 150 : 300;
  const rows = phone ? 40 : 76;
  const position: number[] = [];
  const out: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= columns; i += 1) {
    const x = WEST + (i / columns) * (EAST - WEST);
    for (let j = 0; j <= rows; j += 1) {
      const away = NEAR + (j / rows) * (FAR - NEAR);
      position.push(x, -0.115, coast(x) + away);
      out.push(away);
      if (i === columns || j === rows) continue;
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("away", new Float32BufferAttribute(out, 1))
    .setIndex(index);
  geometry.computeVertexNormals();
  const material = kit.dress(
    new MeshStandardMaterial({ roughness: 0.32, metalness: 0 }),
    {
      melts: true,
      vertexHead: `attribute float away; varying float vAway; varying float vHigh;
        varying float vLine; varying float vSet;
        uniform float uPhase; uniform float uSwell; uniform float uSet;
        uniform float uSetAt; uniform float uSetX;`,
      vertex: `vAway = away;
        float bend_ = sin(position.x * 0.35) * 0.6 + sin(position.x * 0.13 + 1.0) * 0.9;
        vLine = away * ${CREST.toFixed(3)} + uPhase + bend_;
        float crest = pow(0.5 + 0.5 * sin(vLine), 5.0);
        float zone = smoothstep(0.3, 1.2, away) * (1.0 - smoothstep(3.5, 4.9, away));
        float side = exp(-pow((position.x - uSetX) / 5.0, 2.0));
        vSet = uSet * side * exp(-pow((away - uSetAt) / 0.42, 2.0));
        vHigh = crest * zone * uSwell * (1.0 - uSet * side * 0.7) + vSet * 0.95;
        transformed.y += vHigh;
        // The top leans towards the beach
        transformed.z -= vHigh * 0.55;`,
      head: `varying float vAway; varying float vHigh; varying float vLine; varying float vSet;
        uniform float uSwell; uniform float uSetAt; uniform float uSet;`,
      color: `float crest = pow(0.5 + 0.5 * sin(vLine), 5.0);
        float broken = 1.0 - smoothstep(1.3, 3.1, vAway + (noise(vPlace.xz * 0.8) - 0.5) * 1.3);
        float lace = noise(vPlace.xz * 5.0 + vec2(0.0, uTime * 0.5));
        float white = smoothstep(0.45, 0.85, crest) * broken;
        // White water that stays behind the wave
        float tail = pow(0.5 + 0.5 * sin(vLine - 1.15), 2.5) * broken
          * smoothstep(0.42, 0.72, lace) * 0.75;
        float lip = smoothstep(0.62, 0.9, vSet) * (0.55 + 0.45 * lace);
        float setTail = uSet * smoothstep(0.0, 0.5, vAway - uSetAt)
          * (1.0 - smoothstep(0.5, 1.7, vAway - uSetAt)) * smoothstep(0.45, 0.7, lace)
          * (1.0 - smoothstep(2.4, 3.6, uSetAt));
        float foam = clamp(max(max(white, tail), max(lip, setTail)), 0.0, 1.0);
        vec3 glass = mix(vec3(0.05, 0.42, 0.5), vec3(0.32, 0.86, 0.78),
          smoothstep(0.05, 0.6, vHigh));
        diffuseColor.rgb = mix(glass, vec3(1.0), foam);
        diffuseColor.rgb *= 1.0 - 0.55 * uNight;
        diffuseColor.a = max(foam, smoothstep(0.03, 0.2, vHigh) * 0.9)
          * smoothstep(0.25, 0.6, vAway) * (1.0 - smoothstep(4.6, 5.1, vAway))
          * (1.0 - smoothstep(4.6, 8.4, vPlace.x));`,
      bump: `vec3 up_ = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
        up_ *= sign(up_.y);
        normal = normalize((viewMatrix * vec4(normalize(up_ + vec3(0.0, 0.5, 0.0)), 0.0)).xyz);`,
      light: "totalEmissiveRadiance += diffuseColor.rgb * 0.06;",
      uniforms,
    }
  );
  kit.own.push(material);
  const water = kit.add(root, geometry, material, [0, 0, 0], false);
  water.name = "dps-swell-waves";
  water.renderOrder = -1;
  water.frustumCulled = false;

  // ---- the surfers
  const homes = [-14.2, -9.8, -4.6, 1.2];
  const riders = new InstancedMesh(surfer(), kit.materials.life, homes.length);
  riders.name = "dps-surfers";
  riders.frustumCulled = false;
  riders.castShadow = true;
  root.add(riders);
  const dummy = new Object3D();
  const spots = homes.map(() => new Vector3());
  const GAP = (Math.PI * 2) / CREST;
  /** Every click makes the sea a little wilder, for a while */
  const stirred = { clicks: 0, until: 0, power: 0 };
  let now = 0;
  const stir = () => {
    stirred.clicks = Math.min(PEAK, stirred.clicks + 1);
    stirred.until = now + STIRRED;
  };
  /** The one who falls: a jump, a splash, then the long way back out */
  const fall = { who: -1, start: 0, rests: 0, splashed: false };
  const fell = new Vector3();
  let last: number | null = null;
  each((time, real) => {
    now = real;
    if (real > stirred.until) stirred.clicks = 0;
    stirred.power = MathUtils.lerp(
      stirred.power,
      stirred.clicks / PEAK,
      stirred.clicks ? 0.05 : 0.02
    );
    const { power } = stirred;
    const strong = Math.min(1.2, Math.hypot(...sky.wind));
    uniforms.uSwell.value = 0.2 + strong * 0.42 + power * 0.62;
    const step = last === null ? 0 : Math.max(0, Math.min(0.1, time - last));
    last = time;
    uniforms.uPhase.value += step * (0.75 + strong * 0.9 + power * 1.1);
    const set = uniforms.uSet.value;
    homes.forEach((home, i) => {
      const line =
        (Math.PI / 2 - uniforms.uPhase.value - bend(home)) / CREST + i * GAP;
      // One crest carries each of them in, then they paddle out again
      const at = MathUtils.euclideanModulo(line, GAP) + 0.85;
      const rides = at > 1.35;
      const share = rides ? (at - 1.35) / (GAP + 0.85 - 1.35) : 0;
      let away = rides
        ? at - 0.12
        : MathUtils.mapLinear(at, 1.35, 0.85, 1.35, 4.1);
      let x = home + (rides ? (1 - share) * 1.7 : ((at - 0.85) / 0.5) * 1.7);
      let high = rides
        ? uniforms.uSwell.value *
          0.75 *
          MathUtils.smoothstep(away, 0.3, 1.2) *
          (1 - MathUtils.smoothstep(away, 3.5, 4.9))
        : 0;
      let lean = rides ? Math.sin(time * 1.8 + i) * (0.28 + power * 0.4) : 0;
      let turn = rides ? Math.PI - 0.75 : 0.1;
      if (set > 0.01) {
        // Everybody takes the same wave, one behind the other
        const weight = MathUtils.smoothstep(set, 0, 0.7);
        const carve = Math.sin(time * 1.7 + i * 1.3);
        const down = uniforms.uSetAt.value + 0.1 + 0.12 * carve;
        const along = uniforms.uSetX.value - 2.4 + i * 1.45 + carve * 0.5;
        const side = Math.exp(-(((along - uniforms.uSetX.value) / 5) ** 2));
        const lift =
          0.95 *
          set *
          side *
          Math.exp(-(((down - uniforms.uSetAt.value) / 0.42) ** 2));
        away = MathUtils.lerp(away, down, weight);
        x = MathUtils.lerp(x, along, weight);
        high = MathUtils.lerp(high, lift, weight);
        lean = MathUtils.lerp(lean, carve * 0.55, weight);
        turn = MathUtils.lerp(
          turn,
          Math.PI - 0.6 + Math.cos(time * 1.7 + i * 1.3) * 0.7,
          weight
        );
      }
      dummy.position.set(x, -0.1 + high, coast(x) + away - high * 0.55);
      dummy.rotation.set(rides ? -0.12 : 0, turn, lean);
      dummy.scale.setScalar(1.7);
      const falls = power > 0.8 && set < 0.01 && fall.who < 0;
      if (falls && real > fall.rests && share > 0.15 && share < 0.5) {
        Object.assign(fall, { who: i, start: real, splashed: false });
        fell.copy(dummy.position);
      }
      if (fall.who === i) wipeOut(real - fall.start, i);
      dummy.updateMatrix();
      riders.setMatrixAt(i, dummy.matrix);
      spots[i].copy(dummy.position);
    });
    riders.instanceMatrix.needsUpdate = true;
  });

  function wipeOut(age: number, i: number) {
    const x = fell.x;
    if (age < AIR) {
      const t = age / AIR;
      dummy.position.set(
        x + t * 0.35,
        fell.y + Math.sin(t * Math.PI) * 0.75 - t * fell.y,
        fell.z + t * 0.3
      );
      dummy.rotation.set(t * 9, t * 5, t * 3);
      return;
    }
    if (!fall.splashed) {
      fall.splashed = true;
      const at = new Vector3(x + 0.35, -0.05, fell.z + 0.3);
      fx.burst({
        at,
        count: 34,
        colors: ["#ffffff", "#e3f7f6"],
        up: 1.7,
        out: 0.9,
        gravity: 3.4,
        life: 1.1,
        size: 0.1,
        spread: 0.12,
      });
      // The puff of a cartoon
      fx.burst({
        at: at.clone().setY(0.15),
        count: 12,
        colors: ["#ffffff"],
        up: 0.35,
        out: 0.7,
        life: 1.3,
        size: 0.2,
        spread: 0.1,
      });
      fx.ring({ at, radius: 1.4, count: 2, life: 1.8 });
    }
    // Under for a moment, then flat on the board and out again
    const out = (age - AIR) / BACK;
    if (out >= 1) {
      Object.assign(fall, { who: -1, rests: now + 3 });
      return;
    }
    const line = MathUtils.smoothstep(out, 0.75, 1);
    const home = dummy.position.clone();
    const { x: lean, y: turn, z: roll } = dummy.rotation;
    const away = MathUtils.lerp(
      fell.z + 0.3 - coast(x),
      4.1,
      MathUtils.smoothstep(out, 0.12, 0.8)
    );
    dummy.position.set(
      x + 0.35,
      -0.1 +
        Math.sin(now * 5 + i) * 0.03 -
        0.5 * (1 - MathUtils.smoothstep(out, 0, 0.16)),
      coast(x) + away
    );
    dummy.position.lerp(home, line);
    dummy.rotation.set(
      lean * line,
      MathUtils.lerp(0.1, turn, line),
      Math.sin(now * 6) * 0.18 * (1 - line) + roll * line
    );
  }

  world.patch({
    holds: (x, z) =>
      x > -30 && x < 7.4 && z - coast(x) > 0.15 && z - coast(x) < FAR,
    poke(at) {
      stir();
      world.play("splash");
      fx.ring({ at: at.setY(0.02), radius: 0.9, count: 2, life: 1.6 });
      fx.burst({
        at,
        count: 8,
        colors: ["#ffffff", "#dff5f3"],
        up: 0.8,
        out: 0.4,
        gravity: 2.8,
        life: 0.8,
        size: 0.06,
      });
    },
  });

  target({
    name: "Surfers",
    quip: "Waiting for the next set.",
    mesh: "dps-surfers",
    reach: 1.3,
    label: (into) => into.copy(spots[1]).setY(0.9),
    hover: (into) => into.copy(spots[1]).setY(0.1),
  });
  egg("surf-set", () => {
    stir();
    uniforms.uSetX.value = -6;
    fx.during(
      11,
      (share) => {
        uniforms.uSet.value = Math.min(1, share * 5, (1 - share) * 5);
        uniforms.uSetAt.value = MathUtils.lerp(
          SET.from,
          SET.to,
          MathUtils.smoothstep(share, 0.05, 1)
        );
      },
      { end: () => (uniforms.uSet.value = 0) }
    );
  });
}
