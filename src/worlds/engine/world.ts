import {
  CatmullRomCurve3,
  Color,
  Group,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type Material,
  type Mesh,
} from "three";
import type { CityScene, SoundEffect, Spot, Vec3 } from "../core/types";
import type { Sky } from "../core/weatherService";
import { createRandom } from "./clay";
import type { Effects } from "./effects";
import type { Land } from "./ground";
import type { Kit } from "./materials";
import { createPool, type Pool, type PoolOptions } from "./pool";

const UP = new Vector3(0, 1, 0);
const ACROSS = new Vector3(1, 0, 0);
const SAMPLES = 240;

export interface Crowd {
  /** The object's name in the scene */
  name: string;
  /** What each member is made of. The first layer takes the colours. */
  layers: [BufferGeometry, Material][];
  path: CatmullRomCurve3;
  count: number;
  /** Units a second. Negative goes the other way. */
  speed: number;
  /** Sideways from the path, for lanes and people who do not march in line */
  lane?: number;
  spread?: number;
  size?: number;
  /** Height and pace of the steps, or of waves */
  bob?: [height: number, pace: number];
  /** Goes back and forth instead of around */
  returns?: boolean;
  colors?: string[];
  /** Points its nose up and down with the path */
  climbs?: boolean;
  /** Grows from nothing and shrinks away again, like steam */
  vanishes?: boolean;
  /** Starts slowly and gets faster, like a plane on its runway */
  takesOff?: boolean;
  /** Members in one train, this far apart */
  cars?: number;
  gap?: number;
  /** Stops along the way, as shares of the path, and how long it waits */
  stops?: number[];
  wait?: number;
}

export interface Mover {
  mesh: InstancedMesh;
  /** Where the first of them is right now */
  locate: (into: Vector3) => Vector3;
  /** Which way it is heading */
  course: (into: Vector3) => Vector3;
  /** Hurries this much further, over so many seconds */
  dash: (distance: number, seconds: number) => void;
}

/** Words that hang in the air over something for a while */
export interface Float {
  /** Changes along the way, from 0 to 1 */
  text: (share: number) => string;
  at: (into: Vector3) => Vector3;
  start: number;
  seconds: number;
}

/** Something that takes the camera along when it is clicked */
export interface Vehicle {
  /** What the sign says one is riding */
  name: string;
  locate: (into: Vector3) => Vector3;
  course: (into: Vector3) => Vector3;
  /** Where the camera sits, and how far ahead it looks */
  behind: number;
  up: number;
  ahead?: number;
  side?: number;
  /** Which side of it to stay on, whichever way it goes: positive is the sea */
  seaward?: number;
  /** True once it has left, like a plane */
  isGone?: () => boolean;
}

/** Something in the air one can poke. It has no label and hides no egg. */
export interface Handle {
  at: (into: Vector3) => Vector3;
  reach: number;
  poke: () => void;
  /** A drag across it does the same */
  drags?: boolean;
  /** A click belongs to the target in the same place */
  onlyDrags?: boolean;
}

/** A piece of ground or water that answers a click */
export interface Patch {
  holds: (x: number, z: number, night: number) => boolean;
  poke: (at: Vector3) => void;
}

/**
 * What a click on something sets off. The text it returns goes on the card. A
 * thing without an easter egg can have one too, under the name of its object.
 */
export type EggRun = (context: {
  time: number;
  at: Vector3;
  night: number;
}) => string | { text: string; sound?: SoundEffect } | void;

/** Something one can point at and click */
export interface Target {
  name: string;
  quip?: string;
  /** What a click tells, when there is no easter egg */
  fact?: string;
  /** Heard on a click */
  sound?: SoundEffect;
  /** The object in the scene it stands for: easter eggs find it by this */
  mesh: string;
  /** The easter egg behind it, when several objects share one */
  egg?: string;
  /** How far around its hover point it can be clicked */
  reach: number;
  /** Where the label stands and where one points at it */
  label: (into: Vector3) => Vector3;
  hover: (into: Vector3) => Vector3;
}

interface Parts {
  root: Group;
  kit: Kit;
  scene: CityScene;
  land: Land;
  shore: (x: number, z: number) => number;
  phone: boolean;
  fx: Effects;
  sky: Sky;
  breathe: () => Promise<void>;
}

/** The tools a city builds itself with: see `build` in its scene.ts. */
export function createWorld({
  root,
  kit,
  scene,
  land,
  shore,
  phone,
  fx,
  sky,
  breathe,
}: Parts) {
  const random = createRandom(21);
  const updates: ((time: number, real: number) => void)[] = [];
  const targets: Target[] = [];
  const runs = new Map<string, EggRun>();
  const movers = new Map<string, Mover>();
  const vehicles = new Map<string, Vehicle>();
  const handles: Handle[] = [];
  const patches: Patch[] = [];
  const pools: { alive: () => number }[] = [];
  const filters: ((filter: string) => void)[] = [];
  const now: {
    float: Float | null;
    hear: ((sound: SoundEffect) => void) | null;
  } = { float: null, hear: null };
  /** Seconds that do not stand still with reduced motion */
  let real = 0;

  const ground = (x: number, z: number) => Math.max(0, land(x, z));

  function add(
    name: string,
    geometry: BufferGeometry,
    material: Material,
    at: Vec3 = [0, 0, 0],
    { turn = 0, scale = 1, shadow = true } = {}
  ): Mesh {
    const mesh = kit.add(root, geometry, material, at, shadow);
    mesh.name = name;
    mesh.rotation.y = turn;
    mesh.scale.setScalar(scale);
    return mesh;
  }

  /** The same shape many times over, each in its own colour */
  function scatter(
    name: string,
    geometry: BufferGeometry,
    material: Material,
    matrices: Matrix4[],
    colors?: (Color | string)[],
    shadow = true
  ) {
    const mesh = new InstancedMesh(geometry, material, matrices.length);
    const tint = new Color();
    matrices.forEach((item, i) => {
      mesh.setMatrixAt(i, item);
      if (colors) mesh.setColorAt(i, tint.set(colors[i % colors.length]));
    });
    mesh.name = name;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  /** Something that moves along a path, once or many times over */
  function crowd({
    name,
    layers,
    path,
    count,
    speed,
    lane = 0,
    spread = 0,
    size = 1,
    bob,
    returns,
    colors,
    climbs,
    takesOff,
    vanishes,
    cars = 1,
    gap = 0,
    stops,
    wait = 3,
  }: Crowd): Mover {
    const all = count * cars;
    const [mesh, ...others] = layers.map(([geometry, material], i) => {
      const layer = new InstancedMesh(geometry, material, all);
      layer.frustumCulled = false;
      layer.name = i ? `${name}-${i}` : name;
      root.add(layer);
      return layer;
    });
    others.forEach((layer) => (layer.instanceMatrix = mesh.instanceMatrix));
    const length = path.getLength();
    const points = path.getSpacedPoints(SAMPLES);
    const members = Array.from({ length: all }, (_, i) => {
      const group = Math.floor(i / cars);
      return {
        offset: (group + random() * (cars > 1 ? 0 : 0.7)) / count,
        /** Carriages follow the first one */
        behind: (i % cars) * gap,
        side: lane + (random() - 0.5) * spread,
        pace: 1 + (random() - 0.5) * 0.12 * (bob ? 1 : 0),
        size: size * (1 + (random() - 0.5) * (cars > 1 ? 0 : 0.15)),
        phase: random() * 7,
      };
    });
    if (colors) {
      members.forEach((_, i) =>
        mesh.setColorAt(i, new Color(colors[i % colors.length]))
      );
    }

    // A train that waits at its stops covers the distance in jumps
    const lap = Math.abs(length / speed);
    const halts = [...(stops ?? [])].sort((a, b) => a - b);
    const shareAt = (time: number) => {
      if (!halts.length) return time / lap;
      const whole = lap + halts.length * wait;
      const laps = Math.floor(time / whole);
      let left = time - laps * whole;
      let from = 0;
      for (const halt of halts) {
        const drive = (halt - from) * lap;
        if (left < drive) {
          return laps + from + (halt - from) * ease(left / drive);
        }
        left -= drive;
        if (left < wait) return laps + halt;
        left -= wait;
        from = halt;
      }
      return laps + from + (1 - from) * ease(left / ((1 - from) * lap));
    };

    let dashed = 0;
    let dashes: { start: number; seconds: number; distance: number }[] = [];
    const at = new Vector3();
    const heading = new Vector3();
    const turn = new Quaternion();
    const nose = new Quaternion();
    const scale = new Vector3();
    const place = new Matrix4();
    updates.push((time, now) => {
      let extra = dashed;
      dashes = dashes.filter(({ start, seconds, distance }) => {
        const share = (now - start) / seconds;
        if (share >= 1) {
          dashed += distance;
          extra += distance;
          return false;
        }
        extra += distance * ease(Math.max(0, share));
        return true;
      });
      members.forEach((member, i) => {
        let share =
          member.offset +
          Math.sign(speed) *
            (shareAt(time * member.pace) + (extra - member.behind) / length);
        share -= Math.floor(share);
        let forward = speed > 0;
        if (returns) {
          forward = share < 0.5;
          share = forward ? share * 2 : 2 - share * 2;
        }
        if (takesOff) share = Math.max(0, share * 1.5 - 0.5) ** 1.9;
        const step = Math.min(share * SAMPLES, SAMPLES - 0.001);
        const a = points[Math.floor(step)];
        const b = points[Math.floor(step) + 1];
        at.lerpVectors(a, b, step % 1);
        heading.subVectors(b, a);
        if (!climbs) heading.setY(0);
        heading.normalize();
        if (!forward) heading.negate();
        at.x -= heading.z * member.side;
        at.z += heading.x * member.side;
        if (bob) {
          at.y += Math.abs(Math.sin(time * bob[1] + member.phase)) * bob[0];
        }
        turn.setFromAxisAngle(UP, Math.atan2(heading.x, heading.z));
        if (climbs)
          turn.multiply(nose.setFromAxisAngle(ACROSS, -Math.asin(heading.y)));
        mesh.setMatrixAt(
          i,
          place.compose(
            at,
            turn,
            scale.setScalar(
              member.size * (vanishes ? Math.sin(share * Math.PI) : 1)
            )
          )
        );
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    return {
      mesh,
      locate: (into) => {
        mesh.getMatrixAt(0, place);
        return into.setFromMatrixPosition(place);
      },
      course: (into) => {
        mesh.getMatrixAt(0, place);
        return into.setFromMatrixColumn(place, 2).normalize();
      },
      dash: (distance, seconds) =>
        void dashes.push({ start: real, seconds, distance }),
    };
  }

  return {
    root,
    kit,
    scene,
    land,
    ground,
    shore,
    phone,
    fx,
    /** The weather right now. Read it, never write it. */
    sky,
    random,
    breathe,
    add,
    scatter,
    crowd,
    /** On phones only half of what stands around in numbers */
    some: (count: number) => Math.round(count * (phone ? 0.5 : 1)),
    /** Runs every frame with the time of the scene */
    each: (update: (time: number, real: number) => void) =>
      void updates.push(update),
    target: (target: Target) => void targets.push(target),
    /** What the easter egg with this id does */
    egg: (id: string, run: EggRun) => void runs.set(id, run),
    /** Heard at once, if the sound is on */
    play: (sound: SoundEffect) => now.hear?.(sound),
    /** Lets words hang over something */
    float(seconds: number, at: Float["at"], text: Float["text"]) {
      now.float = { seconds, at, text, start: real };
    },
    /** A click on the object with this name takes the camera along */
    vehicle: (mesh: string, vehicle: Vehicle) =>
      void vehicles.set(mesh, vehicle),
    vehicles,
    handle: (handle: Handle) => void handles.push(handle),
    handles,
    patch: (patch: Patch) => void patches.push(patch),
    patches,
    /** Toys a visitor can have many of, up to a limit */
    pool<T>(options: PoolOptions<T>): Pool<T> {
      const pool = createPool(root, options);
      pools.push(pool);
      updates.push((time, now) => pool.update(now, time));
      return pool;
    },
    /** True while some of them are still about */
    isPlaying: () => pools.some((pool) => pool.alive() > 0),
    /** Hears which pins the visitor wants to see */
    onFilter: (listener: (filter: string) => void) =>
      void filters.push(listener),
    setFilter: (filter: string) => filters.forEach((tell) => tell(filter)),
    /** A gust that bends the trees and dies down again */
    gust(seconds: number, strength = 1) {
      fx.during(seconds, (share) => {
        kit.gust.value = Math.sin(share * Math.PI) * strength;
      });
    },
    now,
    /** What moves and has a name, by that of its object */
    movers,
    mesh: <T extends Mesh = Mesh>(name: string) =>
      root.getObjectByName(name) as T | undefined,
    /** A curve over the ground */
    path: (spots: Spot[], lift = 0.01, closed = false) =>
      new CatmullRomCurve3(
        spots.map(([x, z]) => new Vector3(x, ground(x, z) + lift, z)),
        closed
      ),
    targets,
    runs,
    update(time: number, now: number) {
      real = now;
      updates.forEach((update) => update(time, now));
    },
  };
}

const ease = (share: number) => MathUtils.smoothstep(share, 0, 1);

export type World = ReturnType<typeof createWorld>;
