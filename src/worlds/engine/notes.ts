import { BoxGeometry, SphereGeometry, type Camera, Vector3 } from "three";
import { paint } from "./clay";
import type { World } from "./world";

const COLORS = ["#f2b134", "#ff7f6b", "#4fb3a4", "#7d8cff"];

/** One quaver, a unit high */
const quaver = () =>
  paint([
    {
      geometry: new SphereGeometry(0.2, 12, 8).scale(1.25, 0.9, 0.7),
      color: "#ffffff",
      at: [0, 0.18, 0],
      turn: [0, 0, 0.35],
      lamp: 1.2,
    },
    {
      geometry: new BoxGeometry(0.07, 0.8, 0.07),
      color: "#ffffff",
      at: [0.2, 0.6, 0],
      lamp: 1.2,
    },
    {
      geometry: new BoxGeometry(0.34, 0.12, 0.07),
      color: "#ffffff",
      at: [0.34, 0.9, 0],
      turn: [0, 0, -0.6],
      lamp: 1.2,
    },
  ]);

/** Notes that rise from wherever the city makes music, while the sound is on */
export function createNotes(
  { pool, kit, ground }: World,
  camera: Camera,
  isCalm: () => boolean
) {
  const LIFE = 3.6;
  const GAP = 0.34;
  const at = new Vector3();
  const notes = pool<{ x: number; y: number; z: number; wait: number }>({
    name: "sound-notes",
    layers: [[quaver(), kit.materials.neon]],
    most: 20,
    colored: true,
    step: (item, { data, age }) => {
      const share = (age - data.wait) / LIFE;
      if (share <= 0 || share >= 1) return void item.scale.setScalar(0);
      // About as large on the screen from everywhere
      const size = at.copy(camera.position).sub(data).length() * 0.013;
      const grown = Math.min(1, share * 6, (1 - share) * 3);
      item.position.set(
        data.x + Math.sin(share * 7 + data.wait * 9) * size * 0.9,
        data.y + share * size * 6,
        data.z
      );
      item.quaternion.copy(camera.quaternion);
      item.scale.setScalar(size * grown);
    },
  });
  let color = 0;
  return ([x, z]: [number, number], count: number) => {
    if (isCalm()) return;
    for (let i = 0; i < count; i += 1) {
      const wait = i * GAP;
      const y = ground(x, z) + 1.1;
      notes.spawn({ x, y, z, wait }, LIFE + wait, {
        colors: [COLORS[color++ % COLORS.length]],
      });
    }
  };
}
