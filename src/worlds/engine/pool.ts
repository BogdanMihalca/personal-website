import {
  Color,
  InstancedMesh,
  Matrix4,
  Object3D,
  type BufferGeometry,
  type Material,
} from "three";

const NOTHING = new Matrix4().makeScale(0, 0, 0);

export interface PoolOptions<T> {
  /** The object's name in the scene */
  name: string;
  layers: [BufferGeometry, Material][];
  /** How many there can be. One more takes the place of the oldest. */
  most: number;
  /** The layers are different shapes, and each toy has one of them */
  kinds?: boolean;
  /** Each spawn brings its own colours */
  colored?: boolean;
  /** Copies of the shape that belong to each of them, like sparks */
  per?: number;
  /** Puts copy `k` where it belongs. `share` goes from 0 to 1. */
  step: (
    item: Object3D,
    toy: { data: T; share: number; age: number; k: number; time: number }
  ) => void;
}

/** Things a visitor can make as many of as they like: a ring buffer of them. */
export function createPool<T>(
  parent: Object3D,
  { name, layers, most, per = 1, kinds = false, colored, step }: PoolOptions<T>
) {
  const [mesh, ...others] = layers.map(([geometry, material], i) => {
    const layer = new InstancedMesh(geometry, material, most * per);
    layer.name = i ? `${name}-${i}` : name;
    layer.frustumCulled = false;
    layer.visible = false;
    // From the start, or the first one would have to wait for a new shader
    if (colored) layer.setColorAt(0, new Color());
    parent.add(layer);
    return layer;
  });
  if (!kinds) {
    others.forEach((layer) => (layer.instanceMatrix = mesh.instanceMatrix));
  }
  const all = [mesh, ...others];
  const slots: ({
    data: T;
    start: number;
    seconds: number;
    kind: number;
  } | null)[] = Array.from({ length: most }, () => null);
  const item = new Object3D();
  const tint = new Color();
  let next = 0;
  let now = 0;

  return {
    mesh,
    alive: () => slots.filter(Boolean).length,
    /** `colors` paint its copies, one after the other */
    spawn(
      data: T,
      seconds: number,
      { colors, kind = 0 }: { colors?: string[]; kind?: number } = {}
    ) {
      const slot = next % most;
      next += 1;
      slots[slot] = { data, seconds, kind, start: now };
      if (!colors) return;
      for (let k = 0; k < per; k += 1) {
        tint.set(colors[k % colors.length]);
        all.forEach((layer) => layer.setColorAt(slot * per + k, tint));
      }
      all.forEach((layer) => (layer.instanceColor!.needsUpdate = true));
    },
    update(real: number, time: number) {
      now = real;
      let busy = false;
      slots.forEach((toy, slot) => {
        const age = toy ? real - toy.start : 0;
        const share = toy ? age / toy.seconds : 1;
        if (toy && share >= 1) slots[slot] = null;
        const lives = !!toy && share < 1;
        busy ||= lives;
        for (let k = 0; k < per; k += 1) {
          item.position.set(0, 0, 0);
          item.rotation.set(0, 0, 0);
          item.scale.setScalar(lives ? 1 : 0);
          if (lives) step(item, { data: toy.data, share, age, k, time });
          item.updateMatrix();
          if (!kinds) {
            mesh.setMatrixAt(slot * per + k, item.matrix);
            continue;
          }
          all.forEach((layer, i) =>
            layer.setMatrixAt(
              slot * per + k,
              lives && toy.kind === i ? item.matrix : NOTHING
            )
          );
        }
      });
      if (busy || mesh.visible) {
        all.forEach((layer) => (layer.instanceMatrix.needsUpdate = true));
      }
      all.forEach((layer) => (layer.visible = busy));
    },
  };
}

export type Pool<T> = ReturnType<typeof createPool<T>>;
