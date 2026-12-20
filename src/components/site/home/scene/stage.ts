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
import { labelled, type CityPack } from "@/scenes/types";
import { createAircraft } from "./aircraft";
import { buildCity } from "./city";
import { createPad, createStation } from "./flight";
import { createLife } from "./life";
import { createLight, still as stillLight, type Light } from "./light";
import { createMaterials } from "./materials";
import { landOf } from "./ground";

export interface StageOptions {
  pack: CityPack;
  /** Theme of the page. The light in the scene is separate, see setLight. */
  dark: boolean;
  phone: boolean;
  /** Keeps the picture readable after drawing, for the poster script */
  still?: boolean;
  /** Stops a build that nobody waits for any more */
  signal?: AbortSignal;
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
  { pack, dark, phone, still = false, signal }: StageOptions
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
  const { materials, night, clock } = kit;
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
  const shore = pack.coast(padX);
  const padAt = new Vector3(padX, 0, shore - 1.5);
  const pad = createPad(scene, kit, padAt, shore + 1.2);
  const aircraft = createAircraft(scene, kit, phone ? 3 : 4, !phone);
  const station = createStation(scene, kit, phone);
  const resting = phone ? RESTING.phone : RESTING.desktop;
  station.place(resting);

  const camera = new PerspectiveCamera(phone ? 30 : 26, 1, 0.1, 400);
  const target = phone ? new Vector3(0.7, 3.4, -4) : new Vector3(-4.6, 2.9, -4);
  const distance = phone ? 43 : 58;
  /** On small screens a drag also slides along the coast, since less of it fits */
  let slide = phone ? 15 : 0;
  const start = phone ? { yaw: -0.2, pitch: 0.6 } : { yaw: -0.16, pitch: 0.52 };
  /** Where the camera is, and where it is heading */
  const view = { ...start };
  const goal = { ...start };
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

  const focus = new Vector3();
  function aim(from: typeof view, sway = 0) {
    const yaw = from.yaw + sway + glance.x * GLANCE;
    const pitch = from.pitch + pulledBack * 0.2 + glance.y * GLANCE;
    const away = distance * (1 + pulledBack * 0.22);
    focus.copy(target).add(lean);
    focus.x += (from.yaw - start.yaw) * (slide / TURN);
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

  const landmarks = labelled(pack).map(
    ({ name, quip, at, label = 3, hover = 1 }) => {
      const ground = Math.max(0, land(...at));
      return {
        name,
        quip,
        label: new Vector3(at[0], ground + label, at[1]),
        hover: new Vector3(at[0], ground + hover, at[1]),
      };
    }
  );

  return {
    resize(width: number, height: number, pixelRatio: number) {
      Object.assign(size, { width, height });
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      if (!phone) slide = width < 1024 ? 9 : 0;
      camera.updateProjectionMatrix();

      // Find the arc that fits this screen, seen from the starting view
      aim(start);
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
      goal.yaw = MathUtils.clamp(yaw, start.yaw - TURN, start.yaw + TURN);
      goal.pitch = MathUtils.clamp(pitch, 0.3, 0.9);
    },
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
      const at = landmarks.find((landmark) => landmark.name === name)?.hover;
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
      view.yaw = MathUtils.lerp(view.yaw, goal.yaw, ease);
      view.pitch = MathUtils.lerp(view.pitch, goal.pitch, ease);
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
      landmarks: landmarks.map(({ name, quip, label, hover }) => ({
        name,
        quip,
        label: project(point.copy(label), 8),
        hover: project(point.copy(hover), 8),
      })),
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
