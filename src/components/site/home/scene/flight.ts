import {
  AdditiveBlending,
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Line,
  LineBasicMaterial,
  LineDashedMaterial,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RingGeometry,
  SphereGeometry,
  Vector3,
  type Object3D,
} from "three";
import type { Kit } from "./materials";

const FLIGHT = 6.5; // seconds
const PUFFS = 3.5;
const TRAIL_POINTS = 160;
const MAX_ROCKETS = 3;

/** The launch pad and the rockets that leave it. */
export function createPad(
  scene: Object3D,
  kit: Kit,
  pad: Vector3,
  /** Where the water in front of the pad is */
  shore: number
) {
  const { materials, add } = kit;
  const site = new Group();
  site.position.copy(pad);
  scene.add(site);
  add(
    site,
    new CylinderGeometry(1.1, 1.25, 0.25, 16),
    materials.stone,
    [0, 0.12, 0]
  );
  add(site, new BoxGeometry(0.22, 2.6, 0.22), materials.stone, [-0.75, 1.3, 0]);
  add(site, new BoxGeometry(0.6, 0.06, 0.06), materials.stone, [-0.45, 2.2, 0]);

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
    puff: new SphereGeometry(1, 14, 10),
  };
  const flameMaterial = new MeshBasicMaterial({
    color: 0xffb061,
    transparent: true,
    opacity: 0.95,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  const up = new Vector3(0, 1, 0);

  // Every launch sends two rings out over the water
  const ring = new RingGeometry(0.94, 1, 48).rotateX(-Math.PI / 2);
  const RIPPLE = 4.2;

  interface Rocket {
    start: number;
    ship: Group;
    flame: Mesh;
    trail: Line<BufferGeometry, LineBasicMaterial>;
    puffs: Mesh<BufferGeometry, MeshStandardMaterial>[];
    rings: Mesh<BufferGeometry, MeshBasicMaterial>[];
  }
  const rockets: Rocket[] = [];

  function launch(time: number) {
    if (rockets.length >= MAX_ROCKETS) return false;
    const ship = new Group();
    ship.scale.setScalar(1.5);
    add(ship, shapes.body, materials.white, [0, 0.75, 0]);
    add(ship, shapes.nose, materials.white, [0, 1.77, 0]);
    add(ship, shapes.band, materials.trim, [0, 1.25, 0]);
    for (let i = 0; i < 3; i += 1) {
      const angle = (i * Math.PI * 2) / 3;
      add(ship, shapes.fin, materials.trim, [
        Math.cos(angle) * 0.2,
        0.2,
        Math.sin(angle) * 0.2,
      ]).rotation.y = -angle;
    }
    const flame = add(ship, shapes.flame, flameMaterial, [0, -0.45, 0], false);
    flame.rotation.x = Math.PI;

    const trail = new Line(
      new BufferGeometry().setFromPoints(routePoints),
      new LineBasicMaterial({ color: kit.accentColor, transparent: true })
    );
    const puffs = Array.from({ length: 9 }, () => {
      const puff = new Mesh(
        shapes.puff,
        new MeshStandardMaterial({
          color: 0xf6f5f1,
          transparent: true,
        })
      );
      scene.add(puff);
      return puff;
    });
    const rings = [0, 1].map(() => {
      const wave = new Mesh(
        ring,
        new MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          depthWrite: false,
        })
      );
      wave.position.set(pad.x, -0.08, shore);
      return wave;
    });
    scene.add(ship, trail, ...rings);
    rockets.push({ start: time, ship, flame, trail, puffs, rings });
    return true;
  }

  function update(time: number) {
    for (const { start, ship, flame, trail, puffs, rings } of rockets) {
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
      rings.forEach((wave, i) => {
        const age = MathUtils.clamp((time - start - i * 0.7) / RIPPLE, 0, 1);
        wave.scale.setScalar(0.4 + age * 5.5);
        wave.material.opacity = age ? 0.65 * (1 - age) : 0;
      });
    }
    while (rockets.length && time - rockets[0].start >= FLIGHT) {
      const { ship, trail, puffs, rings } = rockets.shift()!;
      scene.remove(ship, trail, ...puffs, ...rings);
      trail.geometry.dispose();
      trail.material.dispose();
      [...puffs, ...rings].forEach(({ material }) => material.dispose());
    }
  }

  return {
    launch,
    update,
    isFlying: () => rockets.length > 0,
    dispose() {
      while (rockets.length) {
        const { ship, trail, puffs, rings } = rockets.shift()!;
        scene.remove(ship, trail, ...puffs, ...rings);
        trail.geometry.dispose();
        trail.material.dispose();
        [...puffs, ...rings].forEach(({ material }) => material.dispose());
      }
      Object.values(shapes).forEach((geometry) => geometry.dispose());
      ring.dispose();
      flameMaterial.dispose();
    },
  };
}

const ORBIT = 70;

/** The station on its dashed orbit. The angle is measured from the top. */
export function createStation(scene: Object3D, kit: Kit, phone: boolean) {
  const { materials, add } = kit;
  const orbit = new Group();
  orbit.position.set(0, phone ? -61 : -58, -20);
  orbit.rotation.set(0.1, 0, -0.16);
  scene.add(orbit);

  // Only the part above the horizon
  const circle = Array.from({ length: 161 }, (_, i) => {
    const angle = Math.PI * (0.16 + (i / 160) * 0.68);
    return new Vector3(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0);
  });
  orbit.add(
    new Line(
      new BufferGeometry().setFromPoints(circle),
      new LineDashedMaterial({
        color: kit.accentColor,
        dashSize: 0.7,
        gapSize: 0.9,
        transparent: true,
        opacity: 0.32,
      })
    ).computeLineDistances()
  );

  const station = new Group();
  station.scale.setScalar(0.9);
  add(station, new BoxGeometry(4.2, 0.12, 0.12), materials.white);
  add(
    station,
    new CylinderGeometry(0.2, 0.2, 1.8, 10),
    materials.white
  ).rotation.x = Math.PI / 2;
  const panel = new BoxGeometry(0.42, 0.02, 1.3);
  for (const x of [-1.9, -1.35, 1.35, 1.9]) {
    for (const z of [-0.85, 0.85]) {
      add(station, panel, materials.panel, [x, 0, z]);
    }
  }
  orbit.add(station);

  // A faint cone from the station down to the city, while it is chosen
  const HEIGHT = 1;
  const beam = new Mesh(
    new ConeGeometry(0.14, HEIGHT, 28, 1, true)
      .translate(0, -HEIGHT / 2, 0)
      .rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: kit.accentColor,
      transparent: true,
      opacity: 0.1,
      side: DoubleSide,
      depthWrite: false,
    })
  );
  beam.visible = false;
  scene.add(beam);
  const city = new Vector3(0, 0, -5);

  return {
    /** Draws the link between the station and the city, or takes it away. */
    link(on: boolean) {
      beam.visible = on;
      if (!on) return;
      station.getWorldPosition(beam.position);
      beam.lookAt(city);
      beam.scale.setScalar(beam.position.distanceTo(city));
    },
    place(fromTop: number) {
      const angle = Math.PI / 2 - fromTop;
      station.position.set(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0);
      station.rotation.set(0.3, 0, angle);
    },
    locate: (into: Vector3) => station.getWorldPosition(into),
  };
}
