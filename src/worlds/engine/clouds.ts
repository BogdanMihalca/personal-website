import {
  CylinderGeometry,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
  SphereGeometry,
  Vector3,
} from "three";
import type { Atmosphere } from "./atmosphere";
import type { World } from "./world";

/** Seconds a small shower lasts */
const SHOWER = 3;
const GOLDEN = 2.399963;

/**
 * A poke turns a cloud into vapour, and the wind brings a new one. The next poke
 * squeezes a short shower out of one instead.
 */
export function cloudPlay(world: World, { clouds, renew, now }: Atmosphere) {
  const { kit, ground, phone } = world;

  const mist = kit.dress(
    new MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x8fa0b4,
      emissiveIntensity: 0.3,
      opacity: 0.42,
      depthWrite: false,
    }),
    { melts: true }
  );
  kit.own.push(mist);
  const PUFFS = 22;
  const vapour = world.pool<{ at: Vector3; size: number }>({
    name: "cloud-vapour",
    layers: [[new SphereGeometry(1, 12, 9), mist]],
    most: 6,
    per: PUFFS,
    step(item, { data: { at, size }, share, age, k }) {
      const angle = k * GOLDEN;
      const wide = Math.sqrt((k + 0.5) / PUFFS);
      const away = 1 + 0.85 * (1 - (1 - share) ** 3);
      item.position.set(
        at.x + Math.cos(angle) * wide * 1.5 * size * away + now.wind[0] * age,
        at.y + Math.sin(k * 1.7) * 0.4 * size * away + age * 0.12,
        at.z + Math.sin(angle) * wide * 0.8 * size * away + now.wind[1] * age
      );
      item.scale.setScalar(
        size *
          (0.5 + 0.3 * Math.abs(Math.sin(k * 2.1))) *
          (1 + share * 0.7) *
          (1 - MathUtils.smoothstep(share, 0.45, 1))
      );
    },
  });

  const water = new MeshBasicMaterial({
    color: 0x5f93b8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  kit.own.push(water);
  const DROPS = phone ? 26 : 54;
  const spot = new Vector3();
  const shower = world.pool<number>({
    name: "cloud-shower",
    layers: [[new CylinderGeometry(0.026, 0.026, 1, 5), water]],
    most: 4,
    per: DROPS,
    step(item, { data: cloud, share, age, k }) {
      const { position, scale } = clouds[cloud];
      const angle = k * GOLDEN;
      const wide = Math.sqrt((k + 0.5) / DROPS) * scale.x;
      spot.set(
        position.x + Math.cos(angle) * wide * 1.6,
        0,
        position.z + Math.sin(angle) * wide * 0.7
      );
      const top = position.y - 0.3;
      const floor = ground(spot.x, spot.z);
      const high = top - floor;
      // Each drop falls again and again, and none starts once it is over
      const fall = age * 1.5 - ((k * 0.618) % 1);
      const left = share > 0.8 && fall % 1 < (share - 0.8) * 5;
      if (fall < 0 || left) return void item.scale.setScalar(0);
      item.position.set(spot.x, top - (fall % 1) * high, spot.z);
      item.scale.set(1, 0.55, 1);
    },
  });

  let pokes = 0;
  clouds.forEach((cloud, i) => {
    world.handle({
      at: (into) => into.copy(cloud.position),
      get reach() {
        return cloud.visible ? cloud.scale.x * 1.35 : 0;
      },
      poke() {
        pokes += 1;
        world.play(pokes % 2 ? "swoosh" : "bubbles");
        if (pokes % 2 === 0) return shower.spawn(i, SHOWER);
        vapour.spawn({ at: cloud.position.clone(), size: cloud.scale.x }, 2.6);
        renew(i);
      },
    });
  });
}
