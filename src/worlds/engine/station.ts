import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Line,
  LineDashedMaterial,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  type Object3D,
} from "three";
import type { Kit } from "./materials";

const ORBIT = 70;
const FAINT = 0.32;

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
  const dashes = new LineDashedMaterial({
    color: kit.accentColor,
    dashSize: 0.7,
    gapSize: 0.9,
    transparent: true,
    opacity: FAINT,
    fog: false,
  });
  const line = new Line(new BufferGeometry().setFromPoints(circle), dashes);
  line.name = "iss-orbit";
  orbit.add(line.computeLineDistances());

  const station = new Group();
  station.name = "iss-station";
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
  beam.name = "iss-beam";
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
    /** The orbit shines, 0 to 1 */
    highlight(share: number) {
      dashes.opacity = FAINT + share * 0.68;
      dashes.gapSize = 0.9 - share * 0.6;
    },
    place(fromTop: number) {
      const angle = Math.PI / 2 - fromTop;
      station.position.set(Math.cos(angle) * ORBIT, Math.sin(angle) * ORBIT, 0);
      station.rotation.set(0.3, 0, angle);
    },
    locate: (into: Vector3) => station.getWorldPosition(into),
  };
}
