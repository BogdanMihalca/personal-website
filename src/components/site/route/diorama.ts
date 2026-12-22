import {
  BoxGeometry,
  Color,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  SphereGeometry,
  CylinderGeometry,
  type BufferGeometry,
} from "three";
import {
  createRandom,
  paint,
  rectangle,
  slab,
  type Part,
  type Triple,
} from "@/worlds/engine/clay";
import { boat } from "@/worlds/engine/shapes";
import { createStudio } from "../clay/studio";
import { isDark } from "../theme";
import { createAirliner } from "./airliner";
import { cities } from "@/worlds/route/cities";

const { clamp, damp, lerp, smoothstep } = MathUtils;

const DEPTH = 4.3; // half of the base
const RUNWAY = 2.75; // how far in front
const PEAK = 6.4; // the height of the route
const ROLL = 0.09; // share of the way on the runway, at each end
const DOTS = 54;

/** Two layouts: cities far apart, or close together on narrow screens */
const layouts = {
  wide: { city: 14.3, width: 40.4, plane: 1 },
  narrow: { city: 6.3, width: 23.2, plane: 1.12 },
};
type Layout = (typeof layouts)[keyof typeof layouts];

const pause = () => new Promise((run) => setTimeout(run, 0));

/** The peaks of the way: grey below, white above */
function peak(seed: number, wide: number, high: number) {
  const random = createRandom(seed);
  const cone = new ConeGeometry(wide, high, 9, 6).toNonIndexed();
  const { position } = cone.attributes;
  const moved = new Map<string, Triple>();
  for (let i = 0; i < position.count; i += 1) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)]
      // Whole numbers, as -0 and 0 are the same corner
      .map((value) => Math.round(value * 1000) || 0)
      .join();
    if (!moved.has(key)) {
      const rough = position.getY(i) > high * 0.45 ? 0.05 : 0.2;
      moved.set(key, [
        position.getX(i) + (random() - 0.5) * wide * rough,
        position.getY(i) + (random() - 0.5) * high * rough * 0.6,
        position.getZ(i) + (random() - 0.5) * wide * rough,
      ]);
    }
    position.setXYZ(i, ...moved.get(key)!);
  }
  cone.computeVertexNormals();
  const colors: number[] = [];
  const color = new Color();
  for (let i = 0; i < position.count; i += 3) {
    const y =
      (position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3;
    const share = y / high + 0.5 + (random() - 0.5) * 0.12;
    color.set(share > 0.56 ? "#f6f6f2" : share > 0.26 ? "#9aa3a3" : "#7f9b6a");
    for (let k = 0; k < 3; k += 1) colors.push(color.r, color.g, color.b);
  }
  return cone.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

/** The table the way stands on: plain, mountains, sea and coast */
function landscape({ city }: Layout) {
  const end = city + 4.35;
  // Where the sea begins and ends between the two cities
  const shore = city - 4.05;
  const beach = city > 10 ? 3.4 : -0.1;
  const middle = 4.2 - city; // the last houses of the first city
  const random = createRandom(12);
  const block = (
    from: number,
    to: number,
    y: number,
    high: number,
    color: string,
    deep = DEPTH,
    z = 0
  ): Part => ({
    geometry: slab(
      rectangle(to - from, deep * 2, Math.min(0.9, (to - from) / 3), 7),
      high,
      { bevel: 0.07 }
    ),
    color,
    at: [(from + to) / 2, y, z],
  });
  const parts: Part[] = [
    // A little narrower than the land, or both would flicker where they meet
    block(beach - 1.5, end, -0.95, 0.86, "#4b9ab2", DEPTH - 0.04),
    block(-end, beach, -0.95, 0.82, "#a97f55"),
    block(-end, beach, -0.2, 0.2, "#9db57c"),
    block(shore, end, -0.95, 0.8, "#b98a62", 3.75, -0.55),
    block(shore, end, -0.18, 0.15, "#ecd6a4", 3.75, -0.55),
    block(shore + 0.35, end - 0.05, -0.12, 0.12, "#d9cdb0", 3.45, -0.8),
    // The streets of the first city
    block(-end + 0.25, 4 - city, -0.17, 0.19, "#d8cdb2", 2.55, -1.2),
  ];
  // Fields, in strips like seen from a window seat
  const tones = ["#c9b765", "#8fab6b", "#b6c47c", "#dcc987", "#7f9b6a"];
  const plain = beach - middle;
  const rows = city > 10 ? 6 : 3;
  for (let i = 0; i < rows; i += 1)
    for (let k = 0; k < 4; k += 1) {
      const wide = (plain * 0.92) / rows;
      parts.push({
        geometry: slab(rectangle(wide * 0.93, 1.5, 0.1), 0.06, { bevel: 0.02 }),
        color: tones[Math.floor(random() * tones.length)],
        at: [middle + (i + 0.62) * wide, -0.02, -3.1 + k * 1.72],
      });
    }
  // The mountains
  const peaks: Triple[] =
    city > 10
      ? [
          [-3.4, 1.15, 1.9],
          [-2, 1.5, 2.9],
          [-0.35, 1.7, 3.6],
          [1.2, 1.35, 2.6],
          [2.2, 0.9, 1.6],
          [-1.1, 1.05, 1.8],
          [0.5, 1.0, 1.7],
        ]
      : [
          [-1.35, 0.95, 2],
          [-0.75, 0.8, 1.4],
        ];
  peaks.forEach(([x, wide, high], i) => {
    const front = i > 4 || (city < 10 && i > 0);
    parts.push({
      geometry: peak(i + 3, wide, high),
      at: [x, high / 2 - 0.05, front ? -0.5 : -2.1 + (i % 2) * 0.5],
    });
  });
  // Trees in the plain, never on the runway
  for (let i = 0; i < (city > 10 ? 54 : 12); i += 1) {
    const x = lerp(middle + 0.3, beach - 0.5, random());
    const z = lerp(-3.9, 3.9, random());
    const hill = peaks.some(
      ([px, wide], k) =>
        Math.abs(px - x) < wide &&
        Math.abs(z + (k > 4 ? 0.5 : 1.8)) < wide + 0.3
    );
    if (hill || Math.abs(z - RUNWAY) < 0.75) continue;
    const size = 0.13 + random() * 0.11;
    parts.push({
      geometry:
        random() < 0.5
          ? new ConeGeometry(size, size * 3.2, 8).translate(0, size * 1.6, 0)
          : new IcosahedronGeometry(size * 1.2, 1).translate(0, size * 1.3, 0),
      color: random() < 0.5 ? "#5f8257" : "#779a62",
      at: [x, 0, z],
    });
  }
  // A runway in front of each city
  for (const side of [-1, 1]) {
    const x = side * (city - 0.35);
    parts.push({
      geometry: slab(rectangle(7.1, 0.9, 0.12), 0.07, { bevel: 0.02 }),
      color: "#59636b",
      at: [x, side < 0 ? 0 : -0.04, RUNWAY],
    });
    const top = side < 0 ? 0.075 : 0.035;
    for (let i = 0; i < 9; i += 1)
      parts.push({
        geometry: new BoxGeometry(0.36, 0.012, 0.05),
        color: "#f3f1ea",
        at: [x + (i - 4) * 0.66, top, RUNWAY],
      });
    for (const edge of [-1, 1]) {
      for (let k = 0; k < 4; k += 1)
        parts.push({
          geometry: new BoxGeometry(0.34, 0.012, 0.06),
          color: "#f3f1ea",
          at: [x + edge * 3.25, top, RUNWAY + (k - 1.5) * 0.18],
        });
      for (let i = 0; i < 9; i += 1)
        parts.push({
          geometry: new SphereGeometry(0.032, 6, 5),
          color: "#ffd98a",
          at: [x + (i - 4) * 0.85, top + 0.02, RUNWAY + edge * 0.5],
          lamp: 2.4,
        });
    }
  }
  return paint(parts);
}

const cloud = (seed: number) => {
  const random = createRandom(seed);
  return paint(
    Array.from({ length: 6 }, (_, i) => ({
      geometry: new IcosahedronGeometry(0.36 + random() * 0.26, 3).scale(
        1.2,
        0.8,
        1
      ),
      color: "#ffffff",
      at: [
        (i - 2.5) * 0.42,
        random() * 0.24 - Math.abs(i - 2.5) * 0.07,
        (random() - 0.5) * 0.5,
      ] as Triple,
    }))
  );
};

/** Height over the ground, 0 to 1, at a share of the way */
const lift = (share: number) => {
  const up = clamp((share - ROLL) / (1 - 2 * ROLL), 0, 1);
  return ((1 - Math.cos(up * Math.PI * 2)) / 2) ** 0.86;
};

/**
 * The way between two cities as a model on a table, with an airliner that takes
 * off, climbs and lands when it comes into view. Scrolling back sends it home.
 */
export async function mountDiorama(
  host: HTMLElement,
  from: string,
  to: string,
  signal: AbortSignal
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const studio = createStudio(() => {
    colours();
    draw();
  });
  const { renderer, scene, material, sun, floor } = studio;
  const camera = new PerspectiveCamera(15, 1, 25, 110);
  sun.position.set(-9, 17, 13);
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.radius = 3;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, {
    left: -21,
    right: 21,
    top: 9,
    bottom: -9,
    near: 1,
    far: 48,
  });
  floor.position.y = -1;
  floor.scale.setScalar(8);

  const place = (geometry: BufferGeometry, into: Object3D = scene) => {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    into.add(mesh);
    return mesh;
  };

  // Piece by piece, so that the page stays quick to the touch meanwhile
  const ends: Group[] = [];
  for (const name of [from, to]) {
    const { landmarks, streets } = cities[name];
    const group = new Group();
    for (const { shape, at, size, turn = 0 } of landmarks) {
      const mesh = place(shape(), group);
      mesh.position.set(...at);
      mesh.scale.setScalar(size);
      mesh.rotation.y = turn;
      await pause();
    }
    place(
      streets(
        (x, z) =>
          !landmarks.some(
            ({ at, room }) => Math.hypot(at[0] - x, at[2] - z) < room
          )
      ),
      group
    );
    ends.push(group);
    scene.add(group);
    await pause();
  }
  const plane = createAirliner(material);
  scene.add(plane.group);
  const clouds = [
    [-7.4, 5.3, -2.6, 0.9],
    [-1.6, 6.9, -3.2, 1.15],
    [5.4, 5.1, -2.4, 1],
    [9.4, 7.3, -3.4, 0.75],
  ].map(([x, y, z, size], i) => {
    const mesh = place(cloud(i + 2));
    mesh.scale.setScalar(size);
    mesh.castShadow = false;
    return { mesh, x, y, z };
  });
  const boats = [0.3, 0.68].map((share, i) => {
    const mesh = place(boat());
    mesh.scale.setScalar(0.62);
    return { mesh, share, i };
  });
  // Thin air behind the engines, high up only
  const steam = new MeshBasicMaterial({
    color: "#ffffff",
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const trails = [-0.62, 0.62].map((x) => {
    const trail = new Mesh(
      new CylinderGeometry(0.045, 0.004, 1, 8)
        .rotateX(Math.PI / 2)
        .translate(0, 0, -0.5),
      steam
    );
    trail.position.set(x, 0.25, 0);
    plane.group.add(trail);
    return trail;
  });
  const ink = new MeshBasicMaterial({ color: "#ffffff" });
  const dots = new InstancedMesh(new SphereGeometry(0.055, 10, 8), ink, DOTS);
  scene.add(dots);
  if (signal.aborted) {
    studio.dispose();
    return () => {};
  }

  let layout: Layout | undefined;
  let land: Mesh | undefined;
  let goal = 0;
  let share = calm ? 0.36 : 0;
  let speed = 0;
  let heading = 1; // 1 towards the second city, -1 back
  let bank = 0;
  let time = 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  const pointer = { x: 0, y: 0 };
  const view = { x: 0, y: 0, distance: 1 };
  const spot = new Object3D();
  const near = new Color();
  const done = new Color();

  const colours = () => {
    const dark = isDark();
    near.set(dark ? "#86a2ff" : "#2f5fe0");
    done.set(dark ? "#f08a5c" : "#d2613c");
  };

  const way = (at: number) => {
    const { city } = layout!;
    return {
      x: lerp(-city - 1.3, city + 0.9, at),
      y: 0.07 + lift(at) * PEAK,
      z: RUNWAY - smoothstep(lift(at), 0, 1) * 2.1,
    };
  };

  const draw = () => {
    if (!layout) return;
    const { x, y, z } = way(share);
    const high = lift(share);
    const ahead = way(clamp(share + 0.004, 0, 1));
    const back = way(clamp(share - 0.004, 0, 1));
    const slope = Math.atan2(ahead.y - back.y, ahead.x - back.x || 1);
    // The nose comes up a little before the wheels leave the ground
    const flare =
      0.1 *
      smoothstep(Math.min(share, 1 - share), 0.05, 0.1) *
      (1 - smoothstep(high, 0.02, 0.25));
    plane.group.position.set(x, y, z);
    plane.group.rotation.set(
      -(slope * 0.72 * heading) - flare * Math.abs(heading),
      (heading * Math.PI) / 2,
      bank,
      "YXZ"
    );
    plane.group.scale.setScalar(layout.plane);
    plane.pose(
      time,
      1 - smoothstep(high, 0.03, 0.14),
      0.3 + Math.abs(speed) * 4
    );
    const thin =
      smoothstep(high, 0.6, 0.95) * clamp(Math.abs(speed) * 9, calm ? 1 : 0, 1);
    for (const trail of trails) {
      trail.visible = thin > 0.02;
      trail.scale.set(1, 1, 0.01 + thin * 4.4);
    }

    for (let i = 0; i < DOTS; i += 1) {
      const at = ROLL + ((i + 0.5) / DOTS) * (1 - 2 * ROLL);
      const point = way(at);
      spot.position.set(point.x, point.y + 0.45, point.z);
      // The ones it has passed are done, and those right at it make room
      const apart = Math.abs(point.x - x);
      spot.scale.setScalar(
        smoothstep(apart, 1.2, 2.3) * smoothstep(lift(at), 0.24, 0.34)
      );
      spot.updateMatrix();
      dots.setMatrixAt(i, spot.matrix);
      dots.setColorAt(i, at < share ? done : near);
    }
    dots.instanceMatrix.needsUpdate = true;
    if (dots.instanceColor) dots.instanceColor.needsUpdate = true;

    for (const { mesh, x: at, y: height, z: deep } of clouds) {
      const reach = layout.city + 3;
      const drift =
        ((at * (layout.city / 14.3) + time * 0.09 + reach * 3) % (reach * 2)) -
        reach;
      mesh.position.set(drift, height, deep);
      // Comes and goes at the ends instead of jumping
      mesh.visible = Math.abs(drift) < reach - 0.2;
    }
    const sea = [layout.city > 10 ? 3.4 : -0.1, layout.city - 4.05];
    for (const { mesh, share: at, i } of boats) {
      mesh.position.set(
        lerp(sea[0], sea[1], at) + Math.sin(time * 0.12 + i * 2) * 0.35,
        -0.1 + Math.sin(time * 1.4 + i) * 0.02,
        i ? -1.7 : 1.1
      );
      mesh.rotation.set(0, 1.2 + i * 0.7, Math.sin(time * 1.1 + i * 2) * 0.05);
    }

    // The camera leans after the plane and the pointer
    const target = 3.05;
    const angle = 0.24 - view.y * 0.05;
    const side = view.x * 0.07 + (x / layout.city) * 0.035;
    camera.position.set(
      Math.sin(side) * view.distance,
      target + Math.sin(angle) * view.distance,
      Math.cos(side) * Math.cos(angle) * view.distance
    );
    camera.lookAt(0, target, 0);
    renderer.render(scene, camera);
  };

  const step = (now: number) => {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += passed;
    // Heavy: it gathers speed, and has a top speed however fast one scrolls
    const wish = clamp((goal - share) * 2.4, -0.2, 0.2);
    speed = damp(
      speed,
      wish,
      Math.abs(wish) > Math.abs(speed) ? 1.5 : 5,
      passed
    );
    share = clamp(share + speed * passed, 0, 1);
    // Turns only when it has to go back a good bit
    const turn =
      goal - share > 0.02 ? 1 : share - goal > 0.02 ? -1 : heading > 0 ? 1 : -1;
    const before = heading;
    heading = damp(heading, turn, 3, passed);
    bank = damp(
      bank,
      clamp((heading - before) / passed, -1, 1) * 0.5 * lift(share),
      6,
      passed
    );
    view.x = damp(view.x, pointer.x, 3, passed);
    view.y = damp(view.y, pointer.y, 3, passed);
    draw();
    frame = requestAnimationFrame(step);
  };
  /** Runs only while somebody can see it */
  const run = () => {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden || calm) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const follow = () => {
    const { top, height } = host.getBoundingClientRect();
    // Once it is off it always gets there: no plane stops in the air. It leaves
    // when most of the card shows, and goes home when little of it is left.
    const shows = (innerHeight - top) / height;
    if (shows > 0.85) goal = 1;
    else if (shows < 0.45) goal = 0;
  };

  const resize = () => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    const next =
      clientWidth / clientHeight > 2.2 ? layouts.wide : layouts.narrow;
    if (next !== layout) {
      layout = next;
      land?.geometry.dispose();
      land?.removeFromParent();
      land = place(landscape(next));
      ends.forEach((group, i) => (group.position.x = (i ? 1 : -1) * next.city));
    }
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    const half = Math.tan(MathUtils.degToRad(camera.fov / 2));
    // All of the table, and enough air over it
    view.distance = Math.max(
      next.width / 2 / (half * camera.aspect),
      5.7 / half
    );
    camera.updateProjectionMatrix();
    draw();
  };
  const sized = new ResizeObserver(resize);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    follow();
    run();
  });
  const options = { signal, passive: true };
  document.addEventListener("visibilitychange", run, options);
  addEventListener("scroll", follow, options);
  host.addEventListener(
    "pointermove",
    ({ clientX, clientY }) => {
      const { left, top, width, height } = host.getBoundingClientRect();
      pointer.x = ((clientX - left) / width) * 2 - 1;
      pointer.y = ((clientY - top) / height) * 2 - 1;
    },
    options
  );
  host.addEventListener(
    "pointerleave",
    () => Object.assign(pointer, { x: 0, y: 0 }),
    options
  );
  host.append(renderer.domElement);
  colours();
  resize();
  follow();
  // Opened further down the page it has already arrived
  if (!calm && host.getBoundingClientRect().bottom < 0) share = 1;
  sized.observe(host);
  seen.observe(host);

  return () => {
    cancelAnimationFrame(frame);
    sized.disconnect();
    seen.disconnect();
    steam.dispose();
    ink.dispose();
    dots.dispose();
    studio.dispose();
  };
}
