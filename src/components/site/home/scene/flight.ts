import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Vector3,
  type Object3D,
} from "three";
import type { Paper } from "./paper";

/** Paper planes on slow loops with dashed contrails. */
export function createPlanes(scene: Object3D, paper: Paper, count: number) {
  const shape = new BufferGeometry().setAttribute(
    "position",
    new Float32BufferAttribute(
      // Two wings and the fold under them
      [
        [0, 0, 1, 0, 0, -0.55, -0.62, 0.06, -0.62],
        [0, 0, 1, 0.62, 0.06, -0.62, 0, 0, -0.55],
        [0, 0, 1, 0, -0.22, -0.55, 0, 0, -0.55],
      ].flat(),
      3
    )
  );
  shape.computeVertexNormals();
  const folds = new EdgesGeometry(shape);
  const foldLine = new LineBasicMaterial({
    color: paper.colors.planeEdge,
    transparent: true,
    opacity: paper.dark ? 0.5 : 0.7,
  });
  const contrail = new LineDashedMaterial({
    color: paper.colors.accent,
    dashSize: 0.25,
    gapSize: 0.22,
    transparent: true,
    opacity: 0.55,
  });
  const CONTRAIL_POINTS = 70;

  const planes = [
    { x: -3, z: -4, rx: 13, rz: 6, height: 5.2, speed: 0.16, start: 0.2 },
    { x: 4, z: -2, rx: 9, rz: 5, height: 7.4, speed: -0.2, start: 2.1 },
    { x: -8, z: 0, rx: 6, rz: 4, height: 4, speed: 0.26, start: 4 },
    { x: 6, z: -6, rx: 7, rz: 3.5, height: 9.2, speed: 0.13, start: 5.1 },
  ]
    .slice(0, count)
    .map((loop) => {
      const plane = new Mesh(shape, paper.materials.paper);
      plane.scale.setScalar(1.6);
      plane.castShadow = true;
      plane.add(new LineSegments(folds, foldLine));
      const trail = new Line(
        new BufferGeometry().setAttribute(
          "position",
          new Float32BufferAttribute(CONTRAIL_POINTS * 3, 3)
        ),
        contrail
      );
      trail.frustumCulled = false; // its points move every frame
      scene.add(plane, trail);
      return { ...loop, plane, trail };
    });

  const place = (
    loop: (typeof planes)[number],
    time: number,
    into: Vector3
  ) => {
    const angle = loop.start + time * loop.speed;
    return into.set(
      loop.x + Math.cos(angle) * loop.rx,
      loop.height + Math.sin(angle * 2) * 0.6,
      loop.z + Math.sin(angle) * loop.rz
    );
  };
  const point = new Vector3();
  const next = new Vector3();

  return (time: number) => {
    for (const loop of planes) {
      const direction = Math.sign(loop.speed);
      place(loop, time, loop.plane.position);
      place(loop, time + 0.05 * direction, next);
      loop.plane.lookAt(next);
      const climb = next.y - loop.plane.position.y;
      loop.plane.rotateZ(-direction * 0.35 - climb * 2);

      const { position } = loop.trail.geometry.attributes;
      for (let i = 0; i < CONTRAIL_POINTS; i += 1) {
        const { x, y, z } = place(loop, time - i * 0.045 * direction, point);
        position.setXYZ(i, x, y, z);
      }
      position.needsUpdate = true;
      loop.trail.computeLineDistances();
    }
  };
}

const FLIGHT = 6.5; // seconds
const PUFFS = 3.5;
const TRAIL_POINTS = 160;
const MAX_ROCKETS = 3;

/** The launch pad and the rockets that leave it. */
export function createPad(scene: Object3D, paper: Paper, pad: Vector3) {
  const { materials, add } = paper;
  const site = new Group();
  site.position.copy(pad);
  scene.add(site);
  const edges = { edges: 30 };
  add(
    site,
    new CylinderGeometry(1.1, 1.25, 0.25, 16),
    materials.mark,
    [0, 0.12, 0],
    edges
  );
  add(
    site,
    new BoxGeometry(0.22, 2.6, 0.22),
    materials.mark,
    [-0.75, 1.3, 0],
    edges
  );
  add(
    site,
    new BoxGeometry(0.6, 0.06, 0.06),
    materials.mark,
    [-0.45, 2.2, 0],
    edges
  );

  const route = new CatmullRomCurve3(
    [
      [0, 0.25, 0],
      [0, 4, 0],
      [0.8, 10, 2.5],
      [3.5, 18, 9],
      [8, 26, 18],
    ].map(([x, y, z]) => new Vector3(pad.x + x, y, pad.z + z))
  );
  const routePoints = route.getPoints(TRAIL_POINTS);
  const shapes = {
    body: new CylinderGeometry(0.17, 0.19, 1.5, 14),
    nose: new ConeGeometry(0.17, 0.55, 14),
    band: new CylinderGeometry(0.175, 0.175, 0.1, 14),
    fin: new BoxGeometry(0.03, 0.4, 0.3),
    flame: new ConeGeometry(0.15, 0.9, 12, 1, true),
    puff: new IcosahedronGeometry(1, 0),
  };
  const flameMaterial = new MeshBasicMaterial({
    color: paper.colors.plume,
    transparent: true,
    opacity: 0.95,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const up = new Vector3(0, 1, 0);

  interface Rocket {
    start: number;
    ship: Group;
    flame: Mesh;
    trail: Line<BufferGeometry, LineBasicMaterial>;
    puffs: Mesh<BufferGeometry, MeshStandardMaterial>[];
  }
  const rockets: Rocket[] = [];

  function launch(time: number) {
    if (rockets.length >= MAX_ROCKETS) return;
    const ship = new Group();
    ship.scale.setScalar(1.5);
    add(ship, shapes.body, materials.paper, [0, 0.75, 0]);
    add(ship, shapes.nose, materials.paper, [0, 1.77, 0]);
    add(ship, shapes.band, materials.accent, [0, 1.25, 0]);
    for (let i = 0; i < 3; i += 1) {
      const angle = (i * Math.PI * 2) / 3;
      add(ship, shapes.fin, materials.paper, [
        Math.cos(angle) * 0.2,
        0.2,
        Math.sin(angle) * 0.2,
      ]).rotation.y = -angle;
    }
    const flame = add(ship, shapes.flame, flameMaterial, [0, -0.45, 0], {
      shadow: false,
    });
    flame.rotation.x = Math.PI;

    const trail = new Line(
      new BufferGeometry().setFromPoints(routePoints),
      new LineBasicMaterial({ color: paper.colors.accent, transparent: true })
    );
    const puffs = Array.from({ length: 9 }, () => {
      const puff = new Mesh(
        shapes.puff,
        new MeshStandardMaterial({
          color: paper.colors.paper,
          flatShading: true,
          transparent: true,
        })
      );
      scene.add(puff);
      return puff;
    });
    scene.add(ship, trail);
    rockets.push({ start: time, ship, flame, trail, puffs });
  }

  function update(time: number) {
    for (const { start, ship, flame, trail, puffs } of rockets) {
      const progress = Math.min(1, (time - start) / FLIGHT);
      const along = Math.min(
        0.999,
        progress * progress * (0.6 + 0.4 * progress)
      );
      route.getPointAt(along, ship.position);
      ship.quaternion.setFromUnitVectors(up, route.getTangentAt(along));
      flame.scale.y = 1 + Math.sin(time * 40) * 0.15 + along * 1.4;
      trail.geometry.setDrawRange(0, Math.floor(along * TRAIL_POINTS));
      trail.material.opacity = 0.9 * Math.min(1, (1 - progress) / 0.15);

      const spread = Math.min(1, (time - start) / PUFFS);
      puffs.forEach((puff, i) => {
        const angle = (i / puffs.length) * Math.PI * 2;
        const distance = 0.3 + spread * 2.2;
        puff.position.set(
          pad.x + Math.cos(angle) * distance,
          0.4 + spread * 0.5 + (i % 2) * 0.2,
          pad.z + Math.sin(angle) * distance
        );
        puff.scale.setScalar((0.35 + (i % 3) * 0.15) * (0.4 + spread));
        puff.material.opacity = 0.9 * (1 - spread);
      });
    }
    while (rockets.length && time - rockets[0].start >= FLIGHT) {
      const { ship, trail, puffs } = rockets.shift()!;
      scene.remove(ship, trail, ...puffs);
      trail.geometry.dispose();
      trail.material.dispose();
      puffs.forEach((puff) => puff.material.dispose());
    }
  }

  return { launch, update, isFlying: () => rockets.length > 0 };
}

const ORBIT = 70;

/** The station on its dashed orbit. The angle is measured from the top. */
export function createStation(scene: Object3D, paper: Paper, phone: boolean) {
  const { materials, add } = paper;
  const orbit = new Group();
  orbit.position.set(0, phone ? -61 : -58, -20);
  orbit.rotation.set(0.1, 0, -0.16);
  scene.add(orbit);

  const circle = Array.from({ length: 257 }, (_, i) => {
    const angle = (i / 256) * Math.PI * 2;
    return new Vector3(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0);
  });
  orbit.add(
    new Line(
      new BufferGeometry().setFromPoints(circle),
      new LineDashedMaterial({
        color: paper.colors.accent,
        dashSize: 0.7,
        gapSize: 0.9,
        transparent: true,
        opacity: 0.32,
      })
    ).computeLineDistances()
  );

  const station = new Group();
  station.scale.setScalar(0.9);
  add(station, new BoxGeometry(4.2, 0.12, 0.12), materials.paper);
  add(
    station,
    new CylinderGeometry(0.2, 0.2, 1.8, 10),
    materials.paper
  ).rotation.x = Math.PI / 2;
  const panel = new BoxGeometry(0.42, 0.02, 1.3);
  for (const x of [-1.9, -1.35, 1.35, 1.9]) {
    for (const z of [-0.85, 0.85]) {
      add(station, panel, materials.panel, [x, 0, z]);
    }
  }
  orbit.add(station);

  return {
    place(fromTop: number) {
      const angle = Math.PI / 2 - fromTop;
      station.position.set(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0);
      station.rotation.set(0.3, 0, angle);
    },
    locate: (into: Vector3) => station.getWorldPosition(into),
  };
}
