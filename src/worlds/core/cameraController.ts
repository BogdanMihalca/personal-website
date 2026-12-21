import { MathUtils, PerspectiveCamera, Vector3 } from "three";
import type { CityConfig, Vec3 } from "./types";

/** Two degrees */
const GLANCE = 0.035;
/** How far a drag turns the city on the page, 35 degrees either way */
const TURN = 0.61;

/** A point in the scene, in pixels from the top left of the canvas. */
export interface Anchor {
  x: number;
  y: number;
  onScreen: boolean;
  /** Pixels one unit of the scene takes there */
  scale: number;
}

/** A camera position and what it looks at, as angles and a distance */
function angles(position: Vec3, target: Vec3) {
  const [x, y, z] = position.map((value, i) => value - target[i]);
  const away = Math.hypot(x, y, z);
  return { yaw: Math.atan2(x, z), pitch: Math.asin(y / away), away };
}

/** Orbits a city, glides to a pin, and opens from the page to full screen. */
export function createCamera(
  { defaultCamera, framing }: Pick<CityConfig, "defaultCamera" | "framing">,
  phone: boolean
) {
  const camera = new PerspectiveCamera(30, 1, 0.1, 400);
  camera.name = "camera";
  const usual = angles(defaultCamera.position, defaultCamera.target);
  const target = phone
    ? new Vector3(0.7, 3.4, -4)
    : new Vector3(...defaultCamera.target);
  const distance = phone ? 43 : usual.away;
  /** On small screens a drag also slides along the city, since less of it fits */
  let slide = phone ? 15 : 0;
  const start = phone
    ? { yaw: -0.2, pitch: 0.6 }
    : { yaw: usual.yaw, pitch: usual.pitch };
  /** Where the camera is, and where it is heading. x, y and z move its target. */
  const rest = { ...start, zoom: 1, x: 0, y: 0, z: 0 };
  const view = { ...rest };
  const goal = { ...rest };
  /**
   * How far the full-screen view has opened, from 0 to 1. It starts exactly as
   * the hero stands on the page, so nothing jumps: `from` is that place.
   */
  let open = 0;
  let from = { left: 0, top: 0, width: 1, height: 1 };
  let worldAway = distance;
  const FOV = phone ? 30 : 26;
  /** 0 to 1: how far the page has scrolled past the hero */
  let pulledBack = 0;
  let pullGoal = 0;
  const lean = new Vector3();
  const leanGoal = new Vector3();
  /** A little of the view follows the pointer: -1 to 1, across and down */
  const glance = { x: 0, y: 0, toX: 0, toY: 0 };
  const size = { width: 1, height: 1 };
  /** A model on a plinth is shown whole, one that melts away is cropped */
  const whole = framing === "river-valley";

  /** Opens the lens from the hero's frame to the whole screen. */
  function lens() {
    const { width, height } = size;
    const tangent = Math.tan(MathUtils.degToRad(FOV / 2));
    camera.aspect = width / height;
    if (open === 0) {
      camera.fov = FOV;
      camera.clearViewOffset();
    } else {
      const onPage = (tangent * height) / from.height;
      const now = onPage ** (1 - open) * tangent ** open;
      camera.fov = MathUtils.radToDeg(Math.atan(now)) * 2;
      const off = 1 - open;
      camera.setViewOffset(
        width,
        height,
        (width / 2 - from.left - from.width / 2) * off,
        (height / 2 - from.top - from.height / 2) * off,
        width,
        height
      );
      // A wide screen shows the whole city, a narrow one a part of it
      const across = MathUtils.clamp(width / 26, 19, whole ? 56 : 50);
      worldAway = MathUtils.clamp(
        across / (2 * tangent * camera.aspect),
        50,
        whole ? 92 : 84
      );
    }
    camera.updateProjectionMatrix();
  }

  const focus = new Vector3();
  function aim(at: typeof view, sway = 0) {
    const yaw = at.yaw + sway + glance.x * GLANCE;
    const pitch = at.pitch + pulledBack * 0.2 + glance.y * GLANCE;
    const away = MathUtils.lerp(
      distance * (1 + pulledBack * 0.22),
      worldAway / at.zoom,
      open
    );
    // Close to something, a turn orbits it instead of sliding past
    const loose = 1 / Math.max(1, at.zoom) ** 2;
    const along = (MathUtils.lerp(slide, phone ? 17 : 11, open) / TURN) * loose;
    focus.copy(target).add(lean);
    focus.x += MathUtils.clamp(at.yaw - start.yaw, -TURN, TURN) * along + at.x;
    focus.y += at.y;
    focus.z += at.z;
    camera.position.set(
      focus.x + Math.sin(yaw) * Math.cos(pitch) * away,
      focus.y + Math.sin(pitch) * away,
      focus.z + Math.cos(yaw) * Math.cos(pitch) * away
    );
    camera.lookAt(focus);
    camera.updateMatrixWorld();
  }

  const tangentNow = () => Math.tan(MathUtils.degToRad(camera.fov / 2));
  function project(position: Vector3, margin = 40): Anchor {
    const away = position.distanceTo(camera.position);
    position.project(camera);
    const x = (position.x * 0.5 + 0.5) * size.width;
    const y = (-position.y * 0.5 + 0.5) * size.height;
    return {
      x,
      y,
      scale: size.height / (2 * tangentNow() * away),
      onScreen:
        position.z < 1 &&
        x > margin &&
        x < size.width - margin &&
        y > 0 &&
        y < size.height,
    };
  }

  return {
    camera,
    goal,
    focus,
    project,
    /** Aims at the view the hero starts with, to measure what fits */
    aimAtRest: () => aim(rest),
    aim: () => aim(view),
    isOpen: () => open > 0,
    share: () => open,
    zoom: () => view.zoom,

    resize(width: number, height: number) {
      Object.assign(size, { width, height });
      if (!phone) slide = width < 1024 ? 9 : 0;
      lens();
    },

    /** Turns the camera. Limited, so the model never shows its underside. */
    look(yaw: number, pitch: number) {
      // Around a single pin one may walk further than around the whole city
      const turn = open > 0 ? (goal.zoom > 1.6 ? 2.6 : 1.15) : TURN;
      goal.yaw = MathUtils.clamp(yaw, start.yaw - turn, start.yaw + turn);
      goal.pitch = open
        ? MathUtils.clamp(pitch, 0.14, 1.2)
        : MathUtils.clamp(pitch, 0.3, 0.9);
    },
    zoomBy(factor: number) {
      goal.zoom = MathUtils.clamp(goal.zoom * factor, 0.7, 5);
    },

    /** Rises until the city is a small island far below, for a flight */
    depart() {
      Object.assign(goal, rest, { zoom: 0.42, pitch: 1.2 });
    },
    /** Starts high above, then settles into the usual view */
    arrive() {
      Object.assign(view, rest, { zoom: 0.55, pitch: 1.1 });
      Object.assign(goal, rest);
    },

    /** Opens the full-screen view from a place on the page. */
    startFrom(box: typeof from) {
      from = box;
    },
    expand(share: number) {
      open = share;
      lens();
    },
    /**
     * Flies to a spot. `offset` is where the camera ends up, seen from there.
     * Without a spot it goes back to the whole city.
     */
    flyTo(spot: Vector3 | null, offset?: Vec3) {
      Object.assign(goal, rest);
      if (!spot) return;
      goal.x = spot.x - target.x;
      goal.y = spot.y - target.y;
      goal.z = spot.z - target.z;
      goal.zoom = 2.6;
      if (!offset) return;
      const { yaw, pitch, away } = angles(offset, [0, 0, 0]);
      goal.yaw = yaw;
      goal.pitch = pitch;
      goal.zoom = MathUtils.clamp(worldAway / away, 1, 5);
    },
    glance(x: number, y: number) {
      glance.toX = x;
      glance.toY = y;
    },
    /** The camera steps back while the page scrolls on. */
    pullBack(share: number) {
      pullGoal = MathUtils.clamp(share, 0, 1);
    },
    /** Leans towards something chosen, or back */
    leanTo(at: Vector3 | null) {
      if (at)
        leanGoal
          .copy(at)
          .sub(target)
          .multiplyScalar(0.12 * (1 - open));
      else leanGoal.setScalar(0);
    },

    /** One step towards the goal. Without a time it arrives at once. */
    update(seconds: number, sway: number) {
      const ease = 1 - Math.exp(-seconds * 7);
      // Over the city the camera glides; on the page it answers at once
      const glide = open ? 1 - Math.exp(-seconds * 3.4) : ease;
      for (const key of Object.keys(view) as (keyof typeof view)[]) {
        view[key] = MathUtils.lerp(view[key], goal[key], glide);
      }
      pulledBack = MathUtils.lerp(pulledBack, pullGoal, ease);
      lean.lerp(leanGoal, ease);
      const slow = 1 - Math.exp(-seconds * 2.5);
      glance.x = MathUtils.lerp(glance.x, glance.toX, slow);
      glance.y = MathUtils.lerp(glance.y, glance.toY, slow);
      aim(view, sway / Math.max(1, view.zoom));
    },
  };
}

export type CameraController = ReturnType<typeof createCamera>;
