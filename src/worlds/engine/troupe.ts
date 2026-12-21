import {
  InstancedMesh,
  Object3D,
  type BufferGeometry,
  type Material,
} from "three";
import type { World } from "./world";

/** People, or parts of one creature, that each strike a pose of their own */
export function troupe(
  { root, each }: Pick<World, "root" | "each">,
  {
    name,
    layers,
    count,
    pose,
  }: {
    name: string;
    layers: [BufferGeometry, Material][];
    count: number;
    /** Puts member `i` in its place. `layer` for those that move apart. */
    pose: (item: Object3D, i: number, time: number, layer: number) => void;
  }
) {
  const meshes = layers.map(([geometry, material], i) => {
    const mesh = new InstancedMesh(geometry, material, count);
    mesh.name = i ? `${name}-${i}` : name;
    mesh.castShadow = i === 0;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  const item = new Object3D();
  each((time) => {
    meshes.forEach((mesh, layer) => {
      for (let i = 0; i < count; i += 1) {
        item.position.set(0, 0, 0);
        item.rotation.set(0, 0, 0);
        item.scale.setScalar(1);
        pose(item, i, time, layer);
        item.updateMatrix();
        mesh.setMatrixAt(i, item.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    });
  });
  return meshes[0];
}
