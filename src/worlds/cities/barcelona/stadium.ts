import {
  Group,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
} from "three";
import type { World } from "../../engine/world";
import { craneJib, craneLoad, craneMast } from "./assets/landmarks";
import { matchRibbon, roofCables, stadiumRoof } from "./assets/stadium";
import { CAMP_NOU } from "./plan";

/** Seconds the roof takes to come down */
const LOWERING = 3.2;

/** Spotify Camp Nou as a building site, and one click later as it will be */
export function campNou(world: World) {
  const { kit, root, each, egg, fx, add } = world;
  const { landmark } = kit.materials;
  const site = new Group();
  site.name = "bcn-camp-nou-site";
  site.position.set(CAMP_NOU[0], 0, CAMP_NOU[1]);
  root.add(site);

  const share = { value: 0 };
  const skin = kit.dress(
    new MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.5,
      transparent: true,
      depthWrite: false,
    }),
    {
      vertexHead: "attribute float lamp; varying float vLamp;",
      vertex: "vLamp = lamp;",
      head: "varying float vLamp; uniform float uShare;",
      color: "diffuseColor.a *= 0.72 * uShare;",
      light:
        "totalEmissiveRadiance += diffuseColor.rgb * uNight * vLamp * 0.7;",
      uniforms: { uShare: share },
    }
  );
  // Blue and garnet, running around the ring
  const pulse = kit.dress(
    new MeshBasicMaterial({ transparent: true, depthWrite: false }),
    {
      head: "uniform float uShare;",
      color: `float around = atan(vPlace.z - (${CAMP_NOU[1].toFixed(2)}), vPlace.x - (${CAMP_NOU[0].toFixed(2)}));
        float beat = smoothstep(-0.15, 0.15, sin(around * 6.0 - uTime * 1.8));
        diffuseColor.rgb = mix(vec3(0.05, 0.28, 0.95), vec3(0.85, 0.05, 0.25), beat)
          * (0.75 + 0.35 * sin(uTime * 3.2));
        diffuseColor.a *= uShare * (0.55 + 0.45 * uNight);`,
      uniforms: { uShare: share },
    }
  );
  kit.own.push(skin, pulse);
  const roof = new Group();
  roof.name = "bcn-camp-nou-roof";
  roof.add(
    add("bcn-camp-nou-canopy", stadiumRoof(), skin, [0, 0, 0], {
      shadow: false,
    }),
    add("bcn-camp-nou-cables", roofCables(), skin, [0, 0, 0], {
      shadow: false,
    }),
    add("bcn-camp-nou-ribbon", matchRibbon(), pulse, [0, 0.15, 0], {
      shadow: false,
    })
  );
  roof.visible = false;
  site.add(roof);

  const cranes = [
    [-1.75, -1.15, 1.5],
    [1.8, -0.9, 1.7],
    [1.55, 1.25, 1.35],
    [-1.7, 1.1, 1.2],
  ].map(([x, z, size], i) => {
    const crane = new Group();
    crane.name = `bcn-camp-nou-crane-${i + 1}`;
    crane.position.set(x, 0, z);
    crane.scale.setScalar(size);
    const jib = new Group();
    jib.position.y = 1.5;
    const load = add(`${crane.name}-load`, craneLoad(), landmark, [0.95, 0, 0]);
    jib.add(add(`${crane.name}-jib`, craneJib(), landmark), load);
    crane.add(add(`${crane.name}-mast`, craneMast(), landmark), jib);
    site.add(crane);
    return { crane, jib, load, size };
  });
  each((time) => {
    cranes.forEach(({ jib, load }, i) => {
      jib.rotation.y = i * 1.7 + 0.6 + Math.sin(time * 0.11 + i * 2.1) * 0.55;
      load.scale.y = 0.35 + 0.15 * Math.sin(time * 0.17 + i);
      load.rotation.z = Math.sin(time * 1.4 + i) * 0.04;
    });
  });

  let future = false;
  egg("bcn-camp-nou", ({ at }) => {
    future = !future;
    const mine = future;
    const from = share.value;
    if (mine) roof.visible = true;
    fx.during(LOWERING, (step) => {
      // The visitor may have changed their mind since
      if (mine !== future) return;
      share.value = from + (Number(mine) - from) * step;
      const down = MathUtils.smoothstep(share.value, 0, 1);
      roof.position.y = 0.9 + (1 - down) * 2.6;
      for (const { crane, size } of cranes)
        crane.scale.setScalar(Math.max(0.001, size * (1 - down)));
      if (step === 1 && !mine) roof.visible = false;
    });
    fx.ring({
      at: at.clone().setY(0.1),
      color: mine ? "#c8385a" : "#e0a13a",
      radius: 2.6,
      strength: 0.4,
    });
    return {
      text: mine
        ? "2028, as planned: a white roof on 92 cables and 105,000 seats. Work on the roof is due to start in June 2027. Click again for today."
        : "December 2026: two tiers are open, for 62,652 people. The third is a frame, and the steel ring for the roof is closed.",
      sound: "chime",
    };
  });
}
