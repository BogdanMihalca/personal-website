import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Euler,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  LineSegments,
  Matrix4,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector2,
  Vector3,
} from "three";
import type { CityPack, LandmarkKind } from "@/scenes/types";
import type { Paper } from "./paper";

const WIDTH = 44;
const DEPTH = 28;
const THICKNESS = 1.2;
const BLOCK_STEP = 1.05;
const OBSIDIAN_EDGES = 30;

/** The same numbers every time, so the posters match the live scene. */
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds the parts that never move: slab, sea, blocks, hills and landmarks. */
export function buildCity(pack: CityPack, paper: Paper, phone: boolean) {
  const { materials, add, dark } = paper;
  const { coast, grid, oldTown } = pack;
  const city = new Group();
  const random = createRandom(7);
  const between = ([from, to]: [number, number]) =>
    from + random() * (to - from);

  // The slab. Its front edge follows the coast.
  const outline = new Shape();
  outline.moveTo(-WIDTH / 2, -DEPTH / 2);
  outline.lineTo(WIDTH / 2, -DEPTH / 2);
  for (let x = WIDTH / 2; x >= -WIDTH / 2; x -= 1) outline.lineTo(x, coast(x));
  const land = new ExtrudeGeometry(outline, {
    depth: THICKNESS,
    bevelEnabled: false,
  });
  land.rotateX(Math.PI / 2);
  add(city, land, [materials.land, materials.side], [0, 0, 0], {
    shadow: false,
  });
  const { side, sea } = materials;
  add(
    city,
    new BoxGeometry(WIDTH, THICKNESS * 0.8, 7),
    [side, side, sea, side, side, side],
    [0, -THICKNESS * 0.6, 4.5],
    { shadow: false }
  );

  // Street grid
  const half = 0.42;
  const cut = grid.chamfered ? 0.12 : 0.001;
  const footprint = new Shape();
  footprint.moveTo(-half + cut, -half);
  footprint.lineTo(half - cut, -half);
  footprint.lineTo(half, -half + cut);
  footprint.lineTo(half, half - cut);
  footprint.lineTo(half - cut, half);
  footprint.lineTo(-half + cut, half);
  footprint.lineTo(-half, half - cut);
  footprint.lineTo(-half, -half + cut);
  const block = new ExtrudeGeometry(footprint, {
    depth: 1,
    bevelEnabled: false,
  });
  block.rotateX(-Math.PI / 2);

  const spots: [number, number][] = [];
  for (let column = grid.columns[0]; column <= grid.columns[1]; column += 1) {
    for (let row = grid.rows[0]; row <= grid.rows[1]; row += 1) {
      const x = column * BLOCK_STEP;
      const z = row * BLOCK_STEP - 0.6;
      if (z > coast(x) - 1.4 || grid.isOpen(x, z)) continue;
      if (phone && random() < 0.15) continue;
      spots.push([x, z]);
    }
  }
  const blocks = instances(
    block,
    spots.map(([x, z]) => {
      const height = 0.32 + random() * 0.28 + (Math.abs(z + 6) < 3 ? 0.1 : 0);
      return new Matrix4().makeScale(1, height, 1).setPosition(x, 0, z);
    })
  );

  if (oldTown) {
    const houses: Matrix4[] = [];
    for (let i = 0; i < (phone ? 40 : 70); i += 1) {
      const x = between(oldTown.x);
      const z = between(oldTown.z);
      if (z > coast(x) - 0.9) continue;
      houses.push(
        new Matrix4().compose(
          new Vector3(x, 0.2, z),
          new Quaternion().setFromEuler(new Euler(0, random() * 0.6 - 0.3, 0)),
          new Vector3(
            0.35 + random() * 0.4,
            0.25 + random() * 0.35,
            0.35 + random() * 0.4
          )
        )
      );
    }
    instances(new BoxGeometry(), houses);
  }

  if (dark) {
    city.add(
      new LineSegments(instanceEdges(block, blocks), paper.edge),
      scatterWindows()
    );
  }

  pack.hills.forEach(({ at: [x, z], size }, i) => {
    const hill = add(
      city,
      new IcosahedronGeometry(1, 1),
      materials.land,
      [x, -0.3, z],
      { edges: 40 }
    );
    hill.scale.set(...size);
    hill.rotation.y = i;
  });

  for (const landmark of pack.landmarks) {
    const group = new Group();
    group.position.set(landmark.at[0], 0, landmark.at[1]);
    group.scale.setScalar(landmark.scale ?? 1);
    builders[landmark.kind]((geometry, position) =>
      add(group, geometry, materials.mark, position, { edges: OBSIDIAN_EDGES })
    );
    city.add(group);
  }

  return city;

  function instances(geometry: BufferGeometry, matrices: Matrix4[]) {
    const mesh = new InstancedMesh(geometry, materials.block, matrices.length);
    matrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    city.add(mesh);
    return matrices;
  }

  /** A few lit windows on the rooftops. */
  function scatterWindows() {
    const count = phone ? 70 : 140;
    const lights = new InstancedMesh(
      new BoxGeometry(0.07, 0.07, 0.07),
      materials.window,
      count
    );
    for (let i = 0; i < count; i += 1) {
      const [x, z] = spots[Math.floor(random() * spots.length)];
      lights.setMatrixAt(
        i,
        new Matrix4().makeTranslation(
          x + (random() - 0.5) * 0.6,
          0.62 + random() * 0.05,
          z + (random() - 0.5) * 0.6
        )
      );
    }
    return lights;
  }
}

/** The outlines of every block in one geometry, so they cost one draw call. */
function instanceEdges(geometry: BufferGeometry, matrices: Matrix4[]) {
  const edges = new EdgesGeometry(geometry, OBSIDIAN_EDGES).attributes.position;
  const points: number[] = [];
  const point = new Vector3();
  for (const matrix of matrices) {
    for (let i = 0; i < edges.count; i += 1) {
      point.fromBufferAttribute(edges, i).applyMatrix4(matrix);
      points.push(point.x, point.y + 0.002, point.z);
    }
  }
  return new BufferGeometry().setAttribute(
    "position",
    new Float32BufferAttribute(points, 3)
  );
}

type Add = (
  geometry: BufferGeometry,
  position: [number, number, number]
) => { rotation: Euler };

const builders: Record<LandmarkKind, (add: Add) => void> = {
  // A nave with two rows of spires and two taller towers
  spires(add) {
    add(new BoxGeometry(1.9, 1, 1.1), [0, 0.5, 0]);
    const spire = (x: number, z: number, height: number, radius: number) => {
      add(new CylinderGeometry(radius * 0.25, radius, height, 10), [
        x,
        height / 2,
        z,
      ]);
      add(new SphereGeometry(radius * 0.35, 8, 6), [x, height, z]);
    };
    [-0.75, -0.25, 0.25, 0.75].forEach((x, i) => {
      const inner = i === 1 || i === 2;
      spire(x, 0.6, inner ? 3.35 : 3, 0.17);
      spire(x, -0.6, inner ? 3.1 : 2.8, 0.16);
    });
    spire(0, 0, 4.6, 0.34);
    spire(0.55, -0.1, 3.7, 0.24);
  },
  bullet(add) {
    const profile = Array.from({ length: 17 }, (_, i) => {
      const t = i / 16;
      return new Vector2(
        0.62 * Math.sqrt(Math.max(0, 1 - t ** 3.2)) + 0.001,
        t * 3.9
      );
    });
    add(new LatheGeometry(profile, 20), [0, 0, 0]);
  },
  // A straight back edge and a curved front, on a breakwater
  sail(add) {
    const sail = new Shape();
    sail.moveTo(0, 0);
    sail.lineTo(1.5, 0);
    sail.bezierCurveTo(1.55, 1.6, 0.9, 3, 0.08, 3.9);
    sail.lineTo(0, 3.9);
    const geometry = new ExtrudeGeometry(sail, {
      depth: 0.42,
      bevelEnabled: false,
      curveSegments: 16,
    });
    geometry.translate(-0.75, 0, -0.21);
    add(new BoxGeometry(2.6, 0.3, 1.4), [0, 0.15, 0]);
    add(geometry, [0, 0.3, 0]).rotation.y = -0.55;
  },
  "castle-hill"(add) {
    add(new BoxGeometry(1, 0.45, 1), [-0.3, 1.75, -0.1]);
  },
  column(add) {
    add(new CylinderGeometry(0.06, 0.09, 1.8, 8), [0, 0.9, 0]);
    add(new SphereGeometry(0.12, 8, 6), [0, 1.85, 0]);
  },
  temple(add) {
    add(new BoxGeometry(0.6, 0.9, 0.6), [0, 2.6, 0]);
    add(new ConeGeometry(0.22, 0.9, 8), [0, 3.5, 0]);
  },
  mast(add) {
    add(new CylinderGeometry(0.03, 0.07, 4.2, 6), [0, 4, 0]);
    add(new CylinderGeometry(0.45, 0.45, 0.12, 12), [0, 4.5, 0]);
  },
};
