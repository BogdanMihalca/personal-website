import {
  Color,
  DoubleSide,
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type Object3D,
} from "three";

const chalk = {
  side: 0xe2e3e0,
  land: 0xf4f4f2,
  block: 0xffffff,
  mark: 0xffffff,
  sea: 0xe6eafb,
  paper: 0xffffff,
  accent: 0x2346ff,
  plume: 0xffffff,
  planeEdge: 0x111214,
  sky: { top: 0xffffff, ground: 0xc9ccd2, strength: 1.25 },
  sun: 1.9,
};

const obsidian: typeof chalk = {
  side: 0x15181d,
  land: 0x20252c,
  block: 0x2b313a,
  mark: 0x3a414c,
  sea: 0x172248,
  paper: 0xe9ebef,
  accent: 0x6f86ff,
  plume: 0xc9d2ff,
  planeEdge: 0xffffff,
  sky: { top: 0x9aa6c8, ground: 0x0d0f12, strength: 0.9 },
  sun: 1.6,
};

/** Everything in the scene is matte paper; only the accent has a colour. */
export function createPaper(dark: boolean) {
  const colors = dark ? obsidian : chalk;
  const matte = (color: number, options = {}) =>
    new MeshStandardMaterial({
      color,
      roughness: 0.92,
      flatShading: true,
      ...options,
    });

  const materials = {
    side: matte(colors.side),
    land: matte(colors.land),
    block: matte(colors.block),
    mark: matte(colors.mark),
    sea: matte(colors.sea, { roughness: 0.6 }),
    paper: matte(colors.paper, { side: DoubleSide }),
    panel: matte(colors.accent, { roughness: 0.5, metalness: 0.2 }),
    accent: new MeshBasicMaterial({ color: colors.accent }),
    window: new MeshBasicMaterial({ color: new Color(0x9fb0ff) }),
  };
  // Fine edges keep the dark model crisp on dim screens
  const edge = new LineBasicMaterial({
    color: 0x5b6577,
    transparent: true,
    opacity: 0.75,
  });

  return {
    dark,
    colors,
    materials,
    edge,
    /** Adds one piece to a parent. */
    add(
      parent: Object3D,
      geometry: BufferGeometry,
      material: Material | Material[],
      [x, y, z]: [number, number, number] = [0, 0, 0],
      { shadow = true, edges = 0 } = {}
    ) {
      const mesh = new Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = shadow;
      mesh.receiveShadow = true;
      if (dark && edges) {
        mesh.add(new LineSegments(new EdgesGeometry(geometry, edges), edge));
      }
      parent.add(mesh);
      return mesh;
    },
  };
}

export type Paper = ReturnType<typeof createPaper>;
