import {
  BoxGeometry,
  BufferGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  EdgesGeometry,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  Path,
  Quaternion,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import type { CityPack, LandmarkKind } from "@/scenes/types";
import type { Kit } from "./materials";

const EDGE = 34; // half the width; the model has faded out before that
const BACK = -19;
const FRONT = 11;
const BLOCK_STEP = 1.05;
const UP = new Vector3(0, 1, 0);

/** The same numbers every time, so the posters match the live scene. */
function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const matrix = (
  [x, y, z]: [number, number, number],
  [width, height, depth]: [number, number, number],
  turn = 0
) =>
  new Matrix4().compose(
    new Vector3(x, y, z),
    new Quaternion().setFromAxisAngle(UP, turn),
    new Vector3(width, height, depth)
  );

/** Land or beach: everything between two lines that run west to east. */
function strip(
  back: (x: number) => number,
  front: (x: number) => number,
  depth: number
) {
  const shape = new Shape();
  for (let x = -EDGE; x <= EDGE; x += 1) {
    if (x === -EDGE) shape.moveTo(x, back(x));
    else shape.lineTo(x, back(x));
  }
  for (let x = EDGE; x >= -EDGE; x -= 0.5) shape.lineTo(x, front(x));
  return new ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(
    Math.PI / 2
  );
}

/** A grid that follows the coast and knows how far out each point is. */
function seaGeometry(coast: CityPack["coast"]) {
  const columns = 68;
  const rows = 10;
  const points: number[] = [];
  const depths: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= columns; i += 1) {
    const x = -EDGE + (i / columns) * EDGE * 2;
    for (let j = 0; j <= rows; j += 1) {
      const z = coast(x) - 0.2 + (FRONT + 2 - coast(x)) * (j / rows);
      points.push(x, 0, z);
      depths.push(z - coast(x));
      if (i === columns || j === rows) continue;
      const a = i * (rows + 1) + j;
      const b = a + rows + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(points, 3))
    .setAttribute("depth", new Float32BufferAttribute(depths, 1))
    .setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** Four streets' worth of houses around a courtyard, or a plain block. */
function blockGeometry(chamfered: boolean) {
  const octagon = (half: number, cut: number) => [
    new Vector2(-half + cut, -half),
    new Vector2(half - cut, -half),
    new Vector2(half, -half + cut),
    new Vector2(half, half - cut),
    new Vector2(half - cut, half),
    new Vector2(-half + cut, half),
    new Vector2(-half, half - cut),
    new Vector2(-half, -half + cut),
  ];
  const footprint = new Shape(octagon(0.43, chamfered ? 0.13 : 0.001));
  if (chamfered) footprint.holes.push(new Path(octagon(0.2, 0.05)));
  return new ExtrudeGeometry(footprint, {
    depth: 1,
    bevelEnabled: false,
  }).rotateX(-Math.PI / 2);
}

/** One layer of a hill: a rounded, slightly uneven slab. */
function terraceGeometry() {
  const points = Array.from({ length: 22 }, (_, i) => {
    const angle = (i / 22) * Math.PI * 2;
    const radius =
      1 + Math.sin(angle * 3 + 1) * 0.06 + Math.sin(angle * 5) * 0.04;
    return new Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
  });
  return new ExtrudeGeometry(new Shape(points), {
    depth: 1,
    bevelEnabled: false,
  }).rotateX(-Math.PI / 2);
}

export interface Monument {
  name?: string;
  group: Group;
  /** Its edges in the accent colour, shown while it is chosen */
  outline: LineSegments;
}

/** Builds the parts that never move: ground, sea, blocks, hills, landmarks. */
export function buildCity(
  pack: CityPack,
  kit: Kit,
  phone: boolean,
  padX: number
) {
  const { materials, palette, add } = kit;
  const { coast, grid, oldTown } = pack;
  const city = new Group();
  const random = createRandom(7);
  const between = ([from, to]: [number, number]) =>
    from + random() * (to - from);
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];

  const ground = (geometry: BufferGeometry, material: Material, y: number) => {
    const mesh = add(city, geometry, material, [0, y, 0]);
    mesh.castShadow = false;
    mesh.renderOrder = -2; // below everything else that fades
    return mesh;
  };
  ground(seaGeometry(coast), materials.sea, -0.16);
  ground(
    strip((x) => coast(x) - 1.2, coast, 0.3),
    materials.sand,
    -0.015
  );
  ground(
    strip(
      () => BACK,
      (x) => coast(x) - 0.62 - Math.sin(x * 0.7) * 0.07,
      0.3
    ),
    materials.ground,
    0
  );

  // Street grid
  const spots: { x: number; z: number; height: number }[] = [];
  for (let column = grid.columns[0]; column <= grid.columns[1]; column += 1) {
    for (let row = grid.rows[0]; row <= grid.rows[1]; row += 1) {
      const x = column * BLOCK_STEP;
      const z = row * BLOCK_STEP - 0.6;
      if (z > coast(x) - 1.4 || grid.isOpen(x, z)) continue;
      if (Math.hypot(x - padX, z - coast(padX) + 1.5) < 2.3) continue;
      const height =
        0.34 +
        random() * 0.34 +
        (Math.abs(z + 6) < 3 ? 0.1 : 0) +
        (random() > 0.94 ? 0.5 : 0);
      spots.push({ x, z, height });
    }
  }
  const blocks = instances(
    blockGeometry(grid.chamfered),
    [materials.roof, materials.wall],
    spots.map(({ x, z, height }) => matrix([x, 0, z], [1, height, 1]))
  );
  tint(blocks, () => pick(palette.roofs));
  if (grid.chamfered) {
    instances(
      new BoxGeometry(0.4, 0.06, 0.4),
      materials.courtyard,
      spots.map(({ x, z }) => matrix([x, 0.05, z], [1, 1, 1])),
      false
    );
  }

  if (oldTown) {
    const houses: Matrix4[] = [];
    for (let i = 0; i < (phone ? 50 : 90); i += 1) {
      const x = between(oldTown.x);
      const z = between(oldTown.z);
      if (z > coast(x) - 0.9) continue;
      const height = 0.28 + random() * 0.35;
      houses.push(
        matrix(
          [x, height / 2, z],
          [0.3 + random() * 0.35, height, 0.3 + random() * 0.35],
          random() * 0.6 - 0.3
        )
      );
    }
    const { roof, wall } = materials;
    tint(
      instances(
        new BoxGeometry(),
        [wall, wall, roof, wall, wall, wall],
        houses
      ),
      () => pick(palette.roofs)
    );
  }

  // Hills in contour layers, lighter towards the top, with some trees
  const terraces: Matrix4[] = [];
  const shades: Color[] = [];
  const trees: Matrix4[] = [];
  const LAYERS = 6;
  pack.hills.forEach(({ at: [x, z], size: [width, height, depth] }, hill) => {
    for (let layer = 0; layer < LAYERS; layer += 1) {
      const share = Math.sqrt(1 - (layer / LAYERS) ** 1.6);
      const step = height / LAYERS;
      terraces.push(
        matrix(
          [x, layer * step - 0.02, z],
          [width * share, step + 0.02, depth * share],
          Math.sin(hill * 2 + layer * 0.9) * 0.07
        )
      );
      shades.push(
        new Color(palette.hill).offsetHSL(0, -0.01 * layer, layer * 0.022)
      );
      for (let i = 0; i < (phone ? 3 : 6); i += 1) {
        const angle = random() * Math.PI * 2;
        const reach = share * (0.82 + random() * 0.12);
        const s = 0.1 + random() * 0.1;
        trees.push(
          matrix(
            [
              x + Math.cos(angle) * width * reach,
              (layer + 1) * step + s * 0.6,
              z + Math.sin(angle) * depth * reach,
            ],
            [s, s * 1.3, s]
          )
        );
      }
    }
  });
  const hills = instances(terraceGeometry(), materials.hill, terraces);
  shades.forEach((shade, i) => hills.setColorAt(i, shade));
  instances(new IcosahedronGeometry(1, 0), materials.tree, trees);

  scatterWindows();

  const monuments = pack.landmarks.map((landmark): Monument => {
    const group = new Group();
    group.position.set(landmark.at[0], landmark.base ?? 0, landmark.at[1]);
    group.scale.setScalar(landmark.scale ?? 1);
    builders[landmark.kind]((geometry, position, material = "stone") =>
      add(group, geometry, materials[material], position)
    );
    const outline = outlineOf(group, kit.accentColor);
    group.add(outline);
    city.add(group);
    return { name: landmark.name, group, outline };
  });

  return { city, monuments };

  function instances(
    geometry: BufferGeometry,
    material: Material | Material[],
    matrices: Matrix4[],
    shadow = true
  ) {
    const mesh = new InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((item, i) => mesh.setMatrixAt(i, item));
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    city.add(mesh);
    return mesh;
  }

  function tint(mesh: InstancedMesh, color: () => string) {
    for (let i = 0; i < mesh.count; i += 1) {
      mesh.setColorAt(
        i,
        new Color(color()).offsetHSL(0, 0, (random() - 0.5) * 0.06)
      );
    }
  }

  /** Lit windows on the walls that face the sea. They show after sunset. */
  function scatterWindows() {
    const lit: Matrix4[] = [];
    for (let i = 0; i < (phone ? 420 : 1100); i += 1) {
      const { x, z, height } = pick(spots);
      if (Math.abs(x) > 17) continue;
      const y = 0.08 + random() * Math.max(0.05, height - 0.16);
      const along = (random() - 0.5) * 0.56;
      lit.push(
        random() < 0.7
          ? matrix([x + along, y, z + 0.432], [0.085, 0.095, 0.012])
          : matrix(
              [x + (random() < 0.5 ? 0.432 : -0.432), y, z + along],
              [0.012, 0.095, 0.085]
            )
      );
    }
    instances(new BoxGeometry(), materials.window, lit, false).receiveShadow =
      false;
  }
}

/** The edges of every part of a landmark in one hidden line drawing. */
function outlineOf(group: Group, color: number) {
  const points: number[] = [];
  const point = new Vector3();
  for (const part of group.children) {
    if (!(part instanceof Mesh)) continue;
    part.updateMatrix();
    const edges = new EdgesGeometry(part.geometry, 28).attributes.position;
    for (let i = 0; i < edges.count; i += 1) {
      point.fromBufferAttribute(edges, i).applyMatrix4(part.matrix);
      points.push(point.x, point.y, point.z);
    }
  }
  const lines = new LineSegments(
    new BufferGeometry().setAttribute(
      "position",
      new Float32BufferAttribute(points, 3)
    ),
    new LineBasicMaterial({ color })
  );
  lines.visible = false;
  return lines;
}

type Add = (
  geometry: BufferGeometry,
  position: [number, number, number],
  material?:
    "stone" | "glazed" | "silver" | "white" | "trim" | "dark" | "beacon"
) => Mesh;

const builders: Record<LandmarkKind, (add: Add) => void> = {
  // A nave with bell towers on both fronts around the tall central tower
  spires(add) {
    add(new BoxGeometry(2, 0.95, 1), [0, 0.475, 0]);
    add(new BoxGeometry(0.9, 1.15, 1.5), [0.1, 0.575, 0]);
    const spire = (x: number, z: number, height: number, radius: number) => {
      const profile = [
        [1, 0],
        [0.95, 0.35],
        [0.72, 0.68],
        [0.34, 0.9],
        [0.05, 1],
      ].map(([r, y]) => new Vector2(r * radius, y * height));
      add(new LatheGeometry(profile, 9), [x, 0, z]);
      add(
        new SphereGeometry(radius * 0.34, 6, 5),
        [x, height + radius * 0.1, z],
        "trim"
      );
    };
    [-0.78, -0.28, 0.28, 0.78].forEach((x, i) => {
      const inner = i === 1 || i === 2;
      spire(x, 0.66, inner ? 3.2 : 2.75, 0.17);
      spire(x, -0.66, inner ? 2.95 : 2.55, 0.16);
    });
    spire(0.1, 0, 4.7, 0.4);
    spire(-0.55, 0, 3.7, 0.25);
    for (const [x, z] of [
      [0.5, 0.3],
      [0.5, -0.3],
      [-0.2, 0.36],
      [-0.2, -0.36],
    ]) {
      spire(x, z, 3.3, 0.16);
    }
  },
  // Red at the foot, blue at the top, in uneven panes
  bullet(add) {
    const RINGS = 26;
    const profile = Array.from({ length: RINGS + 1 }, (_, i) => {
      const t = i / RINGS;
      return new Vector2(
        0.64 * Math.sqrt(Math.max(0, 1 - t ** 3.2)) + 0.001,
        t * 4
      );
    });
    const geometry = new LatheGeometry(profile, 20).toNonIndexed();
    const random = createRandom(3);
    const { count } = geometry.attributes.position;
    const colors: number[] = [];
    const red = new Color(0xb8434a);
    const blue = new Color(0x5d8fc4);
    const pane = new Color();
    for (let i = 0; i < count; i += 6) {
      const height = geometry.attributes.position.getY(i) / 4;
      const share = height * 1.25 + (random() - 0.5) * 0.55;
      pane
        .lerpColors(red, blue, Math.min(1, Math.max(0, share)))
        .offsetHSL(0, 0, (random() - 0.5) * 0.12);
      for (let k = 0; k < 6; k += 1) colors.push(pane.r, pane.g, pane.b);
    }
    geometry.setAttribute("color", new Float32BufferAttribute(colors, 3));
    add(geometry, [0, 0, 0], "glazed");
  },
  // A straight back edge and a curved front, on its breakwater
  sail(add) {
    const profile = (grow: number) => {
      const sail = new Shape();
      sail.moveTo(-grow, 0);
      sail.lineTo(1.5 + grow, 0);
      sail.bezierCurveTo(1.55 + grow, 1.6, 0.9 + grow, 3, 0.08 + grow, 3.9);
      sail.lineTo(-grow, 3.9);
      return sail;
    };
    const TURN = -0.55;
    add(new BoxGeometry(3, 0.24, 1.7), [0, 0, 0]);
    add(new BoxGeometry(1.9, 0.3, 0.9), [0.1, 0.25, 0.05], "silver");
    add(
      new ExtrudeGeometry(profile(0), {
        depth: 0.42,
        bevelEnabled: false,
        curveSegments: 16,
      }).translate(-0.75, 0, -0.21),
      [0, 0.3, 0],
      "silver"
    ).rotation.y = TURN;
    // Floors, as thin bands that follow the curve
    for (let floor = 1; floor < 12; floor += 1) {
      const y = floor * 0.32;
      const t = y / 3.9;
      const width = 1.52 * (1 - t ** 1.75) + 0.1 * t;
      add(
        new BoxGeometry(width, 0.035, 0.45).translate(width / 2 - 0.75, 0, 0),
        [0, 0.3 + y, 0],
        "dark"
      ).rotation.y = TURN;
    }
  },
  // Low walls with four corner bastions and a watchtower
  fortress(add) {
    add(new BoxGeometry(1.9, 0.34, 1.2), [0, 0.17, 0]);
    add(new BoxGeometry(1.1, 0.24, 0.6), [0, 0.46, 0]);
    for (const x of [-0.95, 0.95]) {
      for (const z of [-0.6, 0.6]) {
        add(new CylinderGeometry(0.2, 0.27, 0.42, 5), [x, 0.21, z]);
      }
    }
    add(new BoxGeometry(0.26, 0.75, 0.26), [0.3, 0.75, 0]);
  },
  column(add) {
    add(new CylinderGeometry(0.24, 0.28, 0.2, 8), [0, 0.1, 0]);
    add(new CylinderGeometry(0.06, 0.09, 1.8, 8), [0, 1, 0]);
    add(new SphereGeometry(0.12, 8, 6), [0, 1.95, 0], "trim");
  },
  // The church on the summit, with the big wheel of the funfair next to it
  temple(add) {
    add(new BoxGeometry(0.95, 0.5, 0.7), [0, 0.25, 0]);
    add(new BoxGeometry(0.55, 0.5, 0.5), [0, 0.7, 0], "white");
    for (const x of [-0.24, 0.24]) {
      add(new ConeGeometry(0.1, 0.5, 6), [x, 1.15, 0.16], "white");
      add(new ConeGeometry(0.1, 0.5, 6), [x, 1.15, -0.16], "white");
    }
    add(new ConeGeometry(0.17, 1, 8), [0, 1.4, 0], "white");
    add(new TorusGeometry(0.42, 0.035, 6, 18), [1.15, 0.55, 0.1], "trim");
    for (let i = 0; i < 3; i += 1) {
      add(
        new BoxGeometry(0.82, 0.02, 0.02),
        [1.15, 0.55, 0.1],
        "white"
      ).rotation.z = (i * Math.PI) / 3;
    }
  },
  mast(add) {
    add(new CylinderGeometry(0.03, 0.09, 4, 6), [0, 2, 0], "white");
    add(new CylinderGeometry(0.34, 0.26, 0.5, 12), [0, 2.5, 0], "silver");
    add(new SphereGeometry(0.085, 8, 6), [0, 4.05, 0], "beacon");
  },
};
