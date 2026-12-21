import {
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  Vector2,
  Vector3,
} from "three";

// Soft shapes for the clay model: rounded outlines, pillow edges, smooth normals.

export type Triple = [number, number, number];

/** The same numbers every time, so the posters match the live scene. */
export function createRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function matrix(at: Triple, size: Triple | number = 1, turn = 0) {
  return new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn),
    typeof size === "number"
      ? new Vector3().setScalar(size)
      : new Vector3(...size)
  );
}

/** Rounds every corner of an outline. */
function soften(corners: Vector2[], radius: number, steps: number) {
  return corners.flatMap((corner, i) => {
    const before = corners[(i + corners.length - 1) % corners.length];
    const after = corners[(i + 1) % corners.length];
    const from = corner
      .clone()
      .add(before.clone().sub(corner).setLength(radius));
    const to = corner.clone().add(after.clone().sub(corner).setLength(radius));
    return Array.from({ length: steps + 1 }, (_, k) => {
      const t = k / steps;
      return new Vector2(
        (1 - t) ** 2 * from.x + 2 * t * (1 - t) * corner.x + t * t * to.x,
        (1 - t) ** 2 * from.y + 2 * t * (1 - t) * corner.y + t * t * to.y
      );
    });
  });
}

export const rectangle = (
  width: number,
  depth: number,
  radius = Math.min(width, depth) * 0.22,
  steps = 3
) =>
  soften(
    [
      new Vector2(-width / 2, -depth / 2),
      new Vector2(width / 2, -depth / 2),
      new Vector2(width / 2, depth / 2),
      new Vector2(-width / 2, depth / 2),
    ],
    radius,
    steps
  );

/** A square with cut corners, like the blocks of the Eixample. */
export function chamfered(width: number, cut: number) {
  const half = width / 2;
  return soften(
    [
      [-half + cut, -half],
      [half - cut, -half],
      [half, -half + cut],
      [half, half - cut],
      [half - cut, half],
      [-half + cut, half],
      [-half, half - cut],
      [-half, -half + cut],
    ].map(([x, z]) => new Vector2(x, z)),
    cut * 0.2,
    2
  );
}

interface SlabOptions {
  bevel?: number;
  /** Size of the courtyard, as a share of the outline */
  courtyard?: number;
  /** How far the middle of the roof rises above its edge */
  peak?: number;
  /** Width of the top as a share of the foot, for tapered shapes */
  taper?: number;
}

/**
 * An outline pulled up, with a round upper edge. `part` says what a point
 * belongs to (0 wall, 1 edge of the roof, 1.3 roof, 2 courtyard) and `along` how far around it is.
 */
export function slab(
  outline: Vector2[],
  height: number,
  { bevel = 0.06, courtyard = 0, peak = 0, taper = 1 }: SlabOptions = {}
) {
  const halfX = Math.max(...outline.map(({ x }) => Math.abs(x)));
  const halfZ = Math.max(...outline.map(({ y }) => Math.abs(y)));
  const STEPS = 3;
  interface Ring {
    /** How far in from the edge, or a share of the outline */
    inset?: number;
    share?: number;
    y: number;
    part: number;
    /** Starts a new surface, with a sharp edge to the one before */
    cut?: boolean;
  }
  const rings: Ring[] = [
    { inset: 0, y: 0, part: 0 },
    { inset: 0, y: height - bevel, part: 0 },
  ];
  for (let i = 1; i <= STEPS; i += 1) {
    const angle = (i / STEPS) * (Math.PI / 2);
    rings.push({
      inset: bevel * (1 - Math.cos(angle)),
      y: height - bevel + bevel * Math.sin(angle),
      part: 1,
    });
  }
  if (courtyard) {
    rings.push(
      // A parapet around the flat roof, and another around the courtyard
      { inset: bevel + 0.02, y: height, part: 1 },
      { inset: bevel + 0.035, y: height - 0.07, part: 1.3 },
      { share: courtyard + 0.03, y: height - 0.07, part: 1.3 },
      { share: courtyard, y: height - 0.09, part: 1 },
      { share: courtyard, y: 0.05, part: 0 },
      { share: courtyard, y: 0.05, part: 2, cut: true }
    );
  }

  if (!courtyard) {
    rings.push({ inset: bevel + 0.02, y: height, part: peak ? 1.3 : 1 });
    // A low parapet, but only on something tall enough to have one
    if (!peak && height > 0.5)
      rings.push({ inset: bevel + 0.035, y: height - 0.05, part: 1.3 });
  }

  const position: number[] = [];
  const parts: number[] = [];
  const along: number[] = [];
  const index: number[] = [];
  const count = outline.length + 1; // the first point again closes the ring
  rings.forEach(({ inset = 0, share, y, part, cut }, row) => {
    const narrow = 1 - (1 - taper) * (y / height);
    let walked = 0;
    for (let i = 0; i < count; i += 1) {
      const point = outline[i % outline.length];
      if (i) walked += point.distanceTo(outline[i - 1]);
      position.push(
        point.x * (share ?? 1 - inset / halfX) * narrow,
        y,
        point.y * (share ?? 1 - inset / halfZ) * narrow
      );
      parts.push(part);
      along.push(walked);
      if (!row || cut || i === count - 1) continue;
      const below = (row - 1) * count + i;
      const here = row * count + i;
      index.push(below, here, below + 1, below + 1, here, here + 1);
    }
  });
  const last = rings[rings.length - 1];
  const centre = position.length / 3;
  position.push(0, last.y + peak, 0);
  parts.push(peak ? 1.3 : last.part);
  along.push(0);
  for (let i = 0; i < count - 1; i += 1) {
    const edge = (rings.length - 1) * count + i;
    index.push(edge, centre, edge + 1);
  }

  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("part", new Float32BufferAttribute(parts, 1))
    .setAttribute("along", new Float32BufferAttribute(along, 1))
    .setIndex(index);
  geometry.computeVertexNormals();
  // The seam of every ring: its first and last point are the same one
  const { normal } = geometry.attributes;
  const sum = new Vector3();
  const other = new Vector3();
  rings.forEach((_, row) => {
    const first = row * count;
    const end = first + count - 1;
    sum
      .fromBufferAttribute(normal, first)
      .add(other.fromBufferAttribute(normal, end))
      .normalize();
    normal.setXYZ(first, sum.x, sum.y, sum.z);
    normal.setXYZ(end, sum.x, sum.y, sum.z);
  });
  return geometry;
}

/**
 * A profile pulled along a line on the ground: walls, kerbs, viaducts, paths.
 * The profile is [out to the right, up], and faces the side its points run
 * clockwise around.
 */
export function sweep(
  line: Vector3[],
  profile: [out: number, up: number][],
  closed = false
) {
  const position: number[] = [];
  const index: number[] = [];
  const ahead = new Vector3();
  const rows = closed ? line.length + 1 : line.length;
  const columns = profile.length;
  for (let i = 0; i < rows; i += 1) {
    const here = line[i % line.length];
    const next = closed
      ? line[(i + 1) % line.length]
      : line[Math.min(i + 1, line.length - 1)];
    const last = closed
      ? line[(i + line.length - 1) % line.length]
      : line[Math.max(i - 1, 0)];
    ahead.subVectors(next, last).setY(0).normalize();
    // Every face has corners of its own, so the edges stay crisp
    for (let k = 0; k < columns - 1; k += 1) {
      for (const [out, up] of [profile[k], profile[k + 1]]) {
        position.push(
          here.x - ahead.z * out,
          here.y + up,
          here.z + ahead.x * out
        );
      }
    }
    if (!i) continue;
    const width = (columns - 1) * 2;
    for (let k = 0; k < width; k += 2) {
      const a = (i - 1) * width + k;
      const b = i * width + k;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * A house with a ridge along x, 1 wide, 1 deep and with walls 1 high. `rise` is
 * the height of the roof, `over` how far it reaches past the walls, and `side`
 * how far past the gables: 0 where houses stand wall to wall, or two roofs of
 * the same height would lie in one plane and flicker. The
 * attributes are those of slab(), so it takes the same material.
 */
export function gabled(rise = 0.5, over = 0.06, side = over) {
  const position: number[] = [];
  const parts: number[] = [];
  const along: number[] = [];
  const quad = (corners: Triple[], part: number, from: number, to: number) => {
    const [a, b, c, d] = corners;
    const run = [from, to, to, from];
    for (const i of corners.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]) {
      position.push(...[a, b, c, d][i]);
      parts.push(part);
      along.push(corners.length === 4 ? run[i] : from);
    }
  };
  const h = 0.5;
  const top = 1 + rise;
  quad(
    [
      [-h, 0, h],
      [h, 0, h],
      [h, 1, h],
      [-h, 1, h],
    ],
    0,
    0,
    1
  );
  quad(
    [
      [h, 0, -h],
      [-h, 0, -h],
      [-h, 1, -h],
      [h, 1, -h],
    ],
    0,
    1,
    2
  );
  quad(
    [
      [h, 0, h],
      [h, 0, -h],
      [h, 1, -h],
      [h, 1, h],
    ],
    0,
    2,
    3
  );
  quad(
    [
      [-h, 0, -h],
      [-h, 0, h],
      [-h, 1, h],
      [-h, 1, -h],
    ],
    0,
    3,
    4
  );
  quad(
    [
      [h, 1, h],
      [h, 1, -h],
      [h, top, 0],
    ],
    1,
    0,
    0
  );
  quad(
    [
      [-h, 1, -h],
      [-h, 1, h],
      [-h, top, 0],
    ],
    1,
    0,
    0
  );
  const e = h + over;
  const w = h + side;
  const drop = 1 - over * rise * 2;
  const thick = 0.05;
  for (const s of [1, -1]) {
    quad(
      [
        [-w * s, drop, e * s],
        [w * s, drop, e * s],
        [w * s, top, 0],
        [-w * s, top, 0],
      ],
      1.3,
      0,
      0
    );
    quad(
      [
        [-w * s, drop - thick, e * s],
        [w * s, drop - thick, e * s],
        [w * s, drop, e * s],
        [-w * s, drop, e * s],
      ],
      1.3,
      0,
      0
    );
  }
  const geometry = new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("part", new Float32BufferAttribute(parts, 1))
    .setAttribute("along", new Float32BufferAttribute(along, 1));
  geometry.computeVertexNormals();
  return geometry;
}

export interface Part {
  geometry: BufferGeometry;
  /** Leave it out when the geometry brings its own colours */
  color?: string;
  at?: Triple;
  turn?: Triple;
  size?: Triple | number;
  /** How much it shines at night */
  lamp?: number;
}

/** Joins painted parts into one geometry, which takes a single draw call. */
export function paint(parts: Part[]) {
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const lamp: number[] = [];
  for (const part of parts) {
    const piece = part.geometry.index
      ? part.geometry.toNonIndexed()
      : part.geometry.clone();
    const { at = [0, 0, 0], turn = [0, 0, 0], size = 1 } = part;
    piece.applyMatrix4(
      new Matrix4().compose(
        new Vector3(...at),
        new Quaternion().setFromEuler(new Euler(...turn)),
        typeof size === "number"
          ? new Vector3().setScalar(size)
          : new Vector3(...size)
      )
    );
    const { count } = piece.attributes.position;
    for (const value of piece.attributes.position.array) position.push(value);
    for (const value of piece.attributes.normal.array) normal.push(value);
    if (part.color) {
      const { r, g, b } = new Color(part.color);
      for (let i = 0; i < count; i += 1) color.push(r, g, b);
    } else {
      for (const value of piece.attributes.color.array) color.push(value);
    }
    const own = piece.attributes.lamp;
    for (let i = 0; i < count; i += 1) {
      lamp.push(own ? own.getX(i) : (part.lamp ?? 0));
    }
    piece.dispose();
    part.geometry.dispose();
  }
  return new BufferGeometry()
    .setAttribute("position", new Float32BufferAttribute(position, 3))
    .setAttribute("normal", new Float32BufferAttribute(normal, 3))
    .setAttribute("color", new Float32BufferAttribute(color, 3))
    .setAttribute("lamp", new Float32BufferAttribute(lamp, 1));
}
