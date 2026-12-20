import {
  Line,
  MathUtils,
  Mesh,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { labelled, type CityPack, type Mover, type Spot } from "@/scenes/types";
import { createAircraft } from "./aircraft";
import { buildCity } from "./city";
import { createPad, createStation } from "./flight";
import { createLife } from "./life";
import { createLight, still as stillLight, type Light } from "./light";
import { createMaterials } from "./materials";
import { landOf, padSpot } from "./ground";

export interface StageOptions {
  pack: CityPack;
  /** Theme of the page. The light in the scene is separate, see setLight. */
  dark: boolean;
  phone: boolean;
  /** Keeps the picture readable after drawing, for the poster script */
  still?: boolean;
  /** Stops a build that nobody waits for any more */
  signal?: AbortSignal;
  /** Spots for the photo pins of the full-screen view */
  pins?: { at: Spot; pin: number }[];
}

/** A point in the scene, in pixels from the top left of the canvas. */
export interface Anchor {
  x: number;
  y: number;
  onScreen: boolean;
}

/** The moment the posters show. The live scene starts here, so they match. */
export const POSTER_TIME = 19.5;

/** Two degrees */
const GLANCE = 0.035;
/** How far a drag turns the city, 35 degrees either way */
const TURN = 0.61;

/** Where the station stands on the posters and while there is no orbit data. */
const RESTING = { desktop: 0.19, phone: -0.01 };

/** Everything that draws. No DOM events, timers or data: see live.tsx. */
export async function createStage(
  canvas: HTMLCanvasElement,
  { pack, dark, phone, still = false, signal, pins = [] }: StageOptions
) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: still,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const kit = createMaterials(
    pack,
    dark ? 0x6f93ff : 0x2456e6,
    dark ? 0x071521 : 0xebf2f6 // --tone-hero in site.css
  );
  const { materials, night, clock, backdrop } = kit;
  const pageColor = backdrop.value.clone();
  const light = createLight(scene, phone, night);
  light.set(stillLight(dark ? "night" : "day"), true);

  const padX = phone ? pack.pad.phone : pack.pad.desktop;
  const land = landOf(pack);
  const breathe = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    if (!signal?.aborted) return;
    renderer.dispose();
    renderer.forceContextLoss();
    signal.throwIfAborted();
  };
  await breathe();
  const { city, monuments } = await buildCity(
    pack,
    kit,
    land,
    phone,
    padX,
    breathe
  );
  scene.add(city);
  await breathe();
  const life = await createLife(city, kit, pack, land, phone, breathe);
  await breathe();
  const [, padZ] = padSpot(pack, padX);
  const padAt = new Vector3(padX, Math.max(0, land(padX, padZ)), padZ);
  const pad = createPad(scene, kit, padAt, padZ + 2.7);
  const aircraft = createAircraft(scene, kit, phone ? 3 : 4, !phone);
  const station = createStation(scene, kit, phone);
  const resting = phone ? RESTING.phone : RESTING.desktop;
  station.place(resting);

  const camera = new PerspectiveCamera(30, 1, 0.1, 400);
  const target = phone ? new Vector3(0.7, 3.4, -4) : new Vector3(-4.6, 2.9, -4);
  const distance = phone ? 43 : 58;
  /** On small screens a drag also slides along the coast, since less of it fits */
  let slide = phone ? 15 : 0;
  const start = phone ? { yaw: -0.2, pitch: 0.6 } : { yaw: -0.16, pitch: 0.52 };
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
  /** The chosen landmark. It lifts a little and the camera leans towards it. */
  let chosen: string | null = null;
  const lean = new Vector3();
  const leanGoal = new Vector3();
  /** A little of the view follows the pointer: -1 to 1, across and down */
  const glance = { x: 0, y: 0, toX: 0, toY: 0 };
  const size = { width: 1, height: 1 };
  /** The part of the orbit that is on screen, as angles from its top */
  let arc = { from: -0.2, to: 0.2 };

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
      const across = MathUtils.clamp(width / 26, 19, 50);
      worldAway = MathUtils.clamp(
        across / (2 * tangent * camera.aspect),
        50,
        84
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
    const along = MathUtils.lerp(slide, phone ? 17 : 11, open) / TURN;
    focus.copy(target).add(lean);
    focus.x += (at.yaw - start.yaw) * along + at.x;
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

  const point = new Vector3();
  function project(position: Vector3, margin = 40): Anchor {
    position.project(camera);
    const x = (position.x * 0.5 + 0.5) * size.width;
    const y = (-position.y * 0.5 + 0.5) * size.height;
    return {
      x,
      y,
      onScreen:
        position.z < 1 &&
        x > margin &&
        x < size.width - margin &&
        y > 0 &&
        y < size.height,
    };
  }

  interface Target {
    name: string;
    quip?: string;
    /** Where the label stands and where one points at it */
    label: (into: Vector3) => Vector3;
    hover: (into: Vector3) => Vector3;
  }
  const targets: Target[] = labelled(pack).map(
    ({ name, quip, at, label = 3, hover = 1 }) => {
      const ground = Math.max(0, land(...at));
      return {
        name,
        quip,
        label: (into) => into.set(at[0], ground + label, at[1]),
        hover: (into) => into.set(at[0], ground + hover, at[1]),
      };
    }
  );
  const movers = Object.entries(pack.movers ?? {}) as [
    Mover,
    { name: string; quip: string },
  ][];
  for (const [kind, { name, quip }] of movers) {
    const locate = life.movers[kind];
    if (!locate) continue;
    targets.push({
      name,
      quip,
      label: (into) => locate(into).setY(into.y + 0.5),
      hover: locate,
    });
  }
  const pinSpots = pins.map(
    ({ at, pin }) => new Vector3(at[0], Math.max(0, land(...at)) + pin, at[1])
  );

  return {
    resize(width: number, height: number, pixelRatio: number) {
      Object.assign(size, { width, height });
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      if (!phone) slide = width < 1024 ? 9 : 0;
      lens();
      // The full-screen view keeps the orbit it came with
      if (open > 0) return;

      // Find the arc that fits this screen, seen from the starting view
      aim(rest);
      const visible: number[] = [];
      for (let angle = -0.6; angle <= 0.6; angle += 0.01) {
        station.place(angle);
        scene.updateMatrixWorld();
        const { x, y } = project(station.locate(point));
        if (x > 60 && x < width - 60 && y > 40 && y < height) {
          visible.push(angle);
        }
      }
      arc = { from: visible[0] ?? -0.2, to: visible.at(-1) ?? 0.2 };
      station.place(resting);
      aim(view);
    },

    /** Turns the camera. Limited, so the model never shows its underside. */
    look(yaw: number, pitch: number) {
      const turn = open > 0 ? 1.15 : TURN;
      goal.yaw = MathUtils.clamp(yaw, start.yaw - turn, start.yaw + turn);
      goal.pitch = open
        ? MathUtils.clamp(pitch, 0.14, 1.2)
        : MathUtils.clamp(pitch, 0.3, 0.9);
    },
    zoom(factor: number) {
      goal.zoom = MathUtils.clamp(goal.zoom * factor, 0.7, 3.4);
    },

    /** Rises until the city is a small island far below, for a flight */
    depart() {
      Object.assign(goal, rest, { zoom: 0.42, pitch: 1.3 });
    },
    /** Starts high above, then settles into the usual view */
    arrive() {
      Object.assign(view, rest, { zoom: 0.42, pitch: 1.3 });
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
    /** Goes to a photo pin. Null goes back to the whole city. */
    visit(index: number | null) {
      const spot = index === null ? undefined : pinSpots[index];
      Object.assign(goal, rest);
      if (!spot) return;
      goal.x = spot.x - target.x;
      goal.y = spot.y - target.y;
      goal.z = spot.z - target.z;
      goal.zoom = 2.5;
    },
    /** The sky behind the open view, as CSS colours */
    sky() {
      const { haze, zenith } = light.sky();
      return { haze: haze.getStyle(), zenith: zenith.getStyle() };
    },
    night: () => night.value,
    goal,
    glance(x: number, y: number) {
      glance.toX = x;
      glance.toY = y;
    },

    /** The camera steps back while the page scrolls on. */
    pullBack(share: number) {
      pullGoal = MathUtils.clamp(share, 0, 1);
    },

    choose(name: string | null) {
      chosen = name;
      const at = targets.find((item) => item.name === name)?.hover(point);
      if (at) leanGoal.copy(at).sub(target).multiplyScalar(0.12);
      else leanGoal.setScalar(0);
    },

    setLight(next: Light, instant = false) {
      light.set(next, instant);
      renderer.shadowMap.needsUpdate = true;
    },

    trick: aircraft.trick,
    linkStation: station.link,

    launch: pad.launch,
    isFlying: pad.isFlying,

    /**
     * Shows the station's real progress. One lap of the Earth is one crossing of
     * this sky: it enters on the left as it comes over the far side, stands in
     * the middle when it is closest to home, and leaves on the right, eastwards.
     */
    trackStation(lap: number) {
      station.place(MathUtils.lerp(arc.from, arc.to, (lap / Math.PI + 1) / 2));
    },

    /** Compiles the shaders without blocking, so the first frame is quick. */
    prepare: () => renderer.compileAsync(scene, camera),

    /**
     * Draws one frame. Without `seconds` everything that eases jumps to its end,
     * which is what the posters and a reduced-motion still need.
     */
    render(time: number, { seconds = Infinity, flying = time } = {}) {
      const ease = 1 - Math.exp(-seconds * 7);
      // Over the city the camera glides; on the page it answers at once
      const glide = open ? 1 - Math.exp(-seconds * 4) : ease;
      for (const key of Object.keys(view) as (keyof typeof view)[]) {
        view[key] = MathUtils.lerp(view[key], goal[key], glide);
      }
      pulledBack = MathUtils.lerp(pulledBack, pullGoal, ease);
      lean.lerp(leanGoal, ease);
      const slow = 1 - Math.exp(-seconds * 2.5);
      glance.x = MathUtils.lerp(glance.x, glance.toX, slow);
      glance.y = MathUtils.lerp(glance.y, glance.toY, slow);
      // Drifts on its own, and starts where the poster stands
      aim(view, Math.sin((flying - POSTER_TIME) * 0.16) * 0.045);
      for (const { name, mesh, base, size } of monuments) {
        const up = name && name === chosen ? 1 : 0;
        mesh.position.y = MathUtils.lerp(
          mesh.position.y,
          base + up * 0.45,
          ease
        );
        mesh.scale.setScalar(
          MathUtils.lerp(mesh.scale.x, size * (1 + up * 0.08), ease)
        );
      }

      if (light.update(seconds)) renderer.shadowMap.needsUpdate = true;
      clock.value = flying;
      // Far away the city melts into whatever sky is behind it
      backdrop.value
        .copy(light.sky().haze)
        .convertLinearToSRGB()
        .lerp(pageColor, 1 - open);
      materials.beacon.opacity =
        flying % 2 < 1 ? 0.35 + night.value * 0.65 : 0.12;

      pad.update(time);
      aircraft.update(flying, night.value);
      life.update(flying);
      renderer.render(scene, camera);
      // Moving shadows are too much for phones: only a new light redraws them
      if (phone) renderer.shadowMap.autoUpdate = false;
    },

    anchors: () => ({
      station: project(station.locate(point)),
      pad: project(point.copy(padAt).setY(0.6)),
      aircraft: aircraft
        .positions()
        .map((position) => project(point.copy(position))),
      landmarks: targets.map(({ name, quip, label, hover }) => ({
        name,
        quip,
        label: project(label(point), 8),
        hover: project(hover(point), 8),
      })),
      pins: pinSpots.map((spot) => project(point.copy(spot), 8)),
    }),

    dispose() {
      pad.dispose();
      aircraft.dispose();

      Object.values(materials).forEach((material) => material.dispose());
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Line)) return;
        object.geometry.dispose();
        const used: Material | Material[] = object.material;
        [used].flat().forEach((material) => material.dispose());
      });
      light.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type Stage = Awaited<ReturnType<typeof createStage>>;
