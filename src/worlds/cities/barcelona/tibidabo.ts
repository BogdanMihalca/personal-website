import {
  CatmullRomCurve3,
  Color,
  Group,
  InstancedMesh,
  MathUtils,
  Object3D,
  Vector3,
} from "three";
import { paint } from "../../engine/clay";
import type { World } from "../../engine/world";
import {
  bush,
  cabinColours,
  carousel,
  coasterCar,
  cucaCabin,
  cucaStation,
  cucaWall,
  cypress,
  planeMast,
  rails,
  redPlane,
  stand,
  TALAIA,
  talaiaArm,
  talaiaBasket,
  talaiaMast,
  terrace,
  visitors,
  WHEEL,
  wheelCabin,
  wheelRim,
  wheelStand,
} from "./assets/tibidabo";
import { CUCA, RIDES, SUMMIT } from "./plan";

/** The top of Collserola: the church, the old rides, and the way up */
export function tibidabo(world: World) {
  const { add, kit, root, each, fx, mesh, scene, crowd, ground, target } =
    world;
  const { landmark } = kit.materials;
  const top = SUMMIT.top + 0.02;
  const garden = RIDES.top - 0.7;

  // ---- three terraces down the slope
  add(
    "bcn-tibidabo-terraces",
    paint([
      ...terrace({ at: [-6.5, -14.4], size: [4.9, 2.05], top, deep: 2.2 }),
      ...terrace({
        at: [-7.02, -12.75],
        size: [4.06, 1.4],
        top: RIDES.top,
        deep: 1.9,
      }),
      ...terrace({
        at: [-7.1, -11.85],
        size: [3.1, 0.8],
        top: garden,
        deep: 1.5,
      }),
      ...stand([-7.05, RIDES.top, -13.1], "#e8483b"),
      ...stand([-8.7, RIDES.top, -13.1], "#3c7dc4"),
      ...stand([-6.2, garden, -11.95], "#2fa58d"),
      ...stand([-8.1, garden, -11.95], "#ef7f3a"),
      ...[-8.5, -7.45, -6.8, -5.7].flatMap((x, i) =>
        cypress([x, garden, -11.7 + (i % 2) * 0.12], 0.42)
      ),
      ...[-8.75, -5.85, -4.25].flatMap((x) => cypress([x, top, -13.65], 0.5)),
      // Shrubs at the foot of the walls
      ...Array.from({ length: 26 }, (_, i) => {
        const left = i < 16;
        const x = left ? -8.75 + i * 0.235 : -5.35 + (i % 2) * 0.16;
        const z = left ? -11.36 + (i % 3) * 0.07 : -11.95 + (i - 16) * 0.02;
        const at = left ? x : x + ((i - 16) >> 1) * 0.08;
        return bush([at, ground(at, z), z], 0.12 + ((i * 7) % 5) * 0.022);
      }),
      ...visitors([
        [-7.4, top, -13.55],
        [-7.28, top, -13.52],
        [-6.1, top, -13.6],
        [-5.55, top, -13.55],
        [-5.4, top, -13.5],
        [-7.2, RIDES.top, -12.75],
        [-7.05, RIDES.top, -12.7],
        [-7, RIDES.top, -12.25],
        [-5.7, RIDES.top, -12.3],
        [-5.55, RIDES.top, -12.25],
        [-8.6, RIDES.top, -12.6],
        [-7.6, garden, -11.7],
        [-7.15, garden, -11.65],
        [-7.03, garden, -11.68],
        [-6.4, garden, -11.65],
      ]),
    ]),
    landmark
  );

  // ---- the rides. One clock moves them all, and a click winds it up.
  const wound = { value: 0 };
  let clock = 0;
  let last: number | null = null;
  each((time) => {
    clock += Math.max(0, time - (last ?? time)) * (1 + wound.value * 5);
    last = time;
  });

  const wheel: [number, number, number] = [-4.95, top + 1.02, -14.2];
  add("bcn-giradabo-stand", wheelStand(), landmark, wheel);
  const rim = add("bcn-giradabo", wheelRim(), landmark, wheel);
  const cabins = new InstancedMesh(wheelCabin(), landmark, 12);
  cabins.name = "bcn-giradabo-cabins";
  cabins.castShadow = true;
  cabins.frustumCulled = false;
  const tint = new Color();
  for (let i = 0; i < 12; i += 1)
    cabins.setColorAt(i, tint.set(cabinColours[i % cabinColours.length]));
  root.add(cabins);

  const flight = new Vector3(-6.35, RIDES.top, -12.55);
  add("bcn-avio-mast", planeMast(), landmark, flight.toArray());
  const plane = add("bcn-avio", redPlane(), landmark, [
    flight.x,
    flight.y + 0.72,
    flight.z,
  ]);
  const horses = add("bcn-carousel", carousel(), landmark, [
    -7.9,
    RIDES.top,
    -12.65,
  ]);

  const lookout = new Group();
  lookout.name = "bcn-talaia";
  lookout.position.set(-8.5, top, -14.45);
  root.add(lookout);
  const arm = add("bcn-talaia-arm", talaiaArm(), landmark, [0, 1.42, 0]);
  const baskets = [-1, 1].map((side) =>
    add(`bcn-talaia-basket${side}`, talaiaBasket(), landmark)
  );
  lookout.add(add("bcn-talaia-mast", talaiaMast(), landmark), arm, ...baskets);
  lookout.rotation.y = 0.5;

  const spot = new Object3D();
  each(() => {
    rim.rotation.z = -clock * 0.16;
    for (let i = 0; i < 12; i += 1) {
      const angle = (i / 12) * Math.PI * 2 + clock * 0.16;
      spot.position.set(
        wheel[0] + Math.sin(angle) * WHEEL,
        wheel[1] + Math.cos(angle) * WHEEL,
        wheel[2]
      );
      spot.updateMatrix();
      cabins.setMatrixAt(i, spot.matrix);
    }
    cabins.instanceMatrix.needsUpdate = true;
    plane.rotation.y = clock * 0.5;
    horses.rotation.y = clock * 0.6;
    const tilt = Math.sin(clock * 0.22) * 0.55;
    arm.rotation.z = tilt;
    baskets.forEach((basket, i) => {
      const side = i ? 1 : -1;
      basket.position.set(
        Math.cos(tilt) * TALAIA * side,
        1.42 + Math.sin(tilt) * TALAIA * side,
        0
      );
    });
  });

  // ---- the roller coaster runs down into the trees and back
  const track = new CatmullRomCurve3(
    [
      [-9.5, 4.55, -13],
      [-10.4, 4.15, -12.95],
      [-11.15, 2.9, -12.4],
      [-10.95, 1.75, -11.6],
      [-10.2, 2.3, -11.25],
      [-9.45, 1.75, -11.2],
      [-9.15, 2.25, -11.65],
      [-9.75, 2.95, -11.95],
      [-10.1, 3.2, -12.3],
      [-9.6, 3.75, -12.55],
      [-9.2, 4.25, -12.75],
    ].map(([x, y, z]) => new Vector3(x, Math.max(y, ground(x, z) + 0.22), z)),
    true
  );
  add(
    "bcn-coaster",
    paint(rails(track, { gauge: 0.1, color: "#d8402f", ground, closed: true })),
    landmark
  );
  crowd({
    name: "bcn-coaster-train",
    layers: [[coasterCar(), landmark]],
    path: track,
    count: 1,
    cars: 4,
    gap: 0.22,
    speed: 0.95,
    climbs: true,
  });

  const fact = scene.landmarks.find(({ id }) => id === "bcn-tibidabo")?.fact;
  let turn = 0;
  world.egg("bcn-tibidabo", () => {
    const mine = (turn += 1);
    fx.during(11, (share) => {
      if (mine === turn) wound.value = Math.min(1, share * 5, (1 - share) * 3);
    });
    const church = mesh("bcn-tibidabo");
    if (church)
      fx.burst({
        at: church.position.clone().add(new Vector3(0, 2.8, 0)),
        count: 46,
        colors: cabinColours,
        up: 1.1,
        out: 1.2,
        gravity: 0.9,
        life: 3.2,
        size: 0.07,
        glow: true,
      });
    return fact;
  });

  target({
    name: "Avió del Tibidabo",
    quip: "It has been taking off since 1928, and never got anywhere.",
    fact: "The red plane copies the first one that flew from Barcelona to Madrid. Its propeller turns it around the mast, out over the edge of the hill.",
    sound: "jet",
    mesh: "bcn-avio",
    reach: 0.55,
    label: (into) => into.copy(flight).setY(flight.y + 1.4),
    hover: (into) => into.copy(flight).setY(flight.y + 0.5),
  });

  cucaDeLlum(world);
}

const TRIP = 15;
const STOP = 4;

/** The funicular: two cars on one rope, so one comes down when one goes up */
function cucaDeLlum(world: World) {
  const { add, kit, root, each, ground, target, vehicle, egg, fx } = world;
  const { landmark } = kit.materials;
  const { from, to } = CUCA;
  const start = ground(...from) + 0.16;
  const end = RIDES.top + 0.1;
  const POINTS = 16;
  /** The way, and how far the two cars keep apart from its middle */
  const wayOf = (side: number) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const aside = [-(to[1] - from[1]) / long, (to[0] - from[0]) / long];
    return new CatmullRomCurve3(
      Array.from({ length: POINTS + 1 }, (_, i) => {
        const share = i / POINTS;
        // They only have two tracks where they meet
        const off =
          side *
          0.19 *
          MathUtils.smoothstep(0.24 - Math.abs(share - 0.5), 0, 0.12);
        const x = MathUtils.lerp(from[0], to[0], share) + aside[0] * off;
        const z = MathUtils.lerp(from[1], to[1], share) + aside[1] * off;
        const slope = start + (end - start) * share ** 1.35;
        return new Vector3(x, Math.max(slope, ground(x, z) + 0.12), z);
      })
    );
  };
  const ways = [wayOf(1), wayOf(-1)];
  add(
    "bcn-cuca-rails",
    paint(
      ways.flatMap((way) =>
        rails(way, {
          gauge: 0.15,
          color: "#75808a",
          bed: "#cfc4ad",
          ground,
          posts: 4,
        })
      )
    ),
    landmark
  );
  const facing = Math.atan2(from[0] - to[0], from[1] - to[1]);
  const at = (way: CatmullRomCurve3, share: number) => way.getPointAt(share);
  const low = at(ways[0], 0);
  const high = at(ways[0], 1);
  add("bcn-cuca-valley", cucaStation(), landmark, [low.x, low.y - 0.1, low.z], {
    turn: facing,
  });
  // The upper one stands on a wall of its own beside the terrace
  add("bcn-cuca-wall", cucaWall(high.y - 0.12), landmark, [high.x, 0, high.z], {
    turn: facing,
  });
  add(
    "bcn-cuca-summit",
    cucaStation(),
    landmark,
    [high.x, high.y - 0.1, high.z],
    {
      turn: facing,
    }
  );

  const CARS = 3;
  const GAP = 0.31;
  const cars = new InstancedMesh(cucaCabin(), landmark, CARS * 2);
  cars.name = "bcn-cuca-de-llum";
  cars.castShadow = true;
  cars.frustumCulled = false;
  root.add(cars);
  const length = ways[0].getLength();
  const margin = GAP / length;
  const spot = new Object3D();
  const middle = new Vector3();
  const course = new Vector3();
  each((time) => {
    // Up, wait, down, wait
    const whole = (time % ((TRIP + STOP) * 2)) / (TRIP + STOP);
    const leg = Math.min(1, ((whole % 1) * (TRIP + STOP)) / TRIP);
    const eased = MathUtils.smootherstep(leg, 0, 1);
    const up = whole < 1 ? eased : 1 - eased;
    ways.forEach((way, k) => {
      const share = MathUtils.lerp(margin, 1 - margin, k ? 1 - up : up);
      for (let i = 0; i < CARS; i += 1) {
        const mine = share + (i - 1) * margin;
        const ahead = way.getTangentAt(MathUtils.clamp(mine, 0, 1));
        way.getPointAt(MathUtils.clamp(mine, 0, 1), spot.position);
        if (!k && i === 1) {
          middle.copy(spot.position);
          course.copy(ahead).multiplyScalar(whole < 1 ? 1 : -1);
        }
        // Every cabin stays level, however steep it gets
        spot.rotation.y = Math.atan2(ahead.x, ahead.z);
        spot.updateMatrix();
        cars.setMatrixAt(k * CARS + i, spot.matrix);
      }
    });
    cars.instanceMatrix.needsUpdate = true;
  });

  const locate = (into: Vector3) => into.copy(middle).setY(middle.y + 0.2);
  target({
    name: "Cuca de Llum",
    quip: "All aboard for the top of Tibidabo.",
    sound: "train",
    mesh: "bcn-cuca-de-llum",
    reach: 0.75,
    label: (into) => locate(into).setY(middle.y + 0.8),
    hover: locate,
  });
  vehicle("bcn-cuca-de-llum", {
    name: "Cuca de Llum",
    locate,
    course: (into) => into.copy(course),
    behind: 2.6,
    up: 1.5,
    ahead: 0.7,
    seaward: 1.3,
  });
  egg("firefly", () => {
    let last = -1;
    fx.during(9, (share) => {
      const beat = Math.floor(share * 45);
      if (beat === last) return;
      last = beat;
      fx.burst({
        at: at(ways[beat % 2], (beat * 0.37) % 1).setY(
          at(ways[0], (beat * 0.37) % 1).y + 0.3
        ),
        count: 2,
        colors: ["#e6f25a", "#ffe27a"],
        up: 0.25,
        out: 0.35,
        life: 2.6,
        size: 0.018,
        glow: true,
        drift: 0.2,
        spread: 0.4,
      });
    });
  });
}
