import {
  DirectionalLight,
  HemisphereLight,
  Line,
  MathUtils,
  Mesh,
  PCFSoftShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { labelled, type CityPack } from "@/scenes/types";
import { buildCity } from "./city";
import { createPad, createPlanes, createStation } from "./flight";
import { createPaper } from "./paper";

export interface StageOptions {
  pack: CityPack;
  dark: boolean;
  phone: boolean;
  /** Keeps the picture readable after drawing, for the poster script */
  still?: boolean;
}

/** A point in the scene, in pixels from the top left of the canvas. */
export interface Anchor {
  x: number;
  y: number;
  onScreen: boolean;
}

/** The moment the posters show. The live scene starts here, so they match. */
export const POSTER_TIME = 19.5;

/** Where the station stands on the posters and while there is no orbit data. */
const RESTING = { desktop: 0.19, phone: -0.01 };

/** Everything that draws. No DOM events, timers or data: see live.tsx. */
export function createStage(
  canvas: HTMLCanvasElement,
  { pack, dark, phone, still = false }: StageOptions
) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: still,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  const paper = createPaper(dark);
  const { sky } = paper.colors;
  scene.add(new HemisphereLight(sky.top, sky.ground, sky.strength));
  const sun = new DirectionalLight(0xffffff, paper.colors.sun);
  sun.position.set(-18, 30, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -26,
    right: 26,
    top: 18,
    bottom: -18,
    near: 1,
    far: 90,
  });
  sun.shadow.bias = -0.0006;
  sun.shadow.radius = 4;
  scene.add(sun);
  if (dark) {
    const rim = new DirectionalLight(0xaab6ff, 1.1);
    rim.position.set(14, 10, -30);
    scene.add(rim);
  }

  scene.add(buildCity(pack, paper, phone));
  const padX = phone ? pack.pad.phone : pack.pad.desktop;
  const padAt = new Vector3(padX, 0, pack.coast(padX) - 1.5);
  const pad = createPad(scene, paper, padAt);
  const movePlanes = createPlanes(scene, paper, phone ? 3 : 4);
  const station = createStation(scene, paper, phone);
  const resting = phone ? RESTING.phone : RESTING.desktop;
  station.place(resting);

  const camera = new PerspectiveCamera(phone ? 30 : 26, 1, 0.1, 400);
  const target = phone ? new Vector3(4, 3.5, -4) : new Vector3(-3.5, 3.2, -4);
  const distance = phone ? 44 : 62;
  const start = phone ? { yaw: -0.2, pitch: 0.6 } : { yaw: -0.16, pitch: 0.52 };
  const view = { ...start };
  const size = { width: 1, height: 1 };
  /** The part of the orbit that is on screen, as angles from its top */
  let arc = { from: -0.2, to: 0.2 };

  function aim({ yaw, pitch }: typeof view) {
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  const point = new Vector3();
  function project(position: Vector3): Anchor {
    position.project(camera);
    const x = (position.x * 0.5 + 0.5) * size.width;
    const y = (-position.y * 0.5 + 0.5) * size.height;
    return {
      x,
      y,
      onScreen: x > 40 && x < size.width - 40 && y > 0 && y < size.height,
    };
  }

  const landmarks = labelled(pack).map(
    ({ name, at, label = 3, hover = 1 }) => ({
      name,
      label: new Vector3(at[0], label, at[1]),
      hover: new Vector3(at[0], hover, at[1]),
    })
  );

  return {
    resize(width: number, height: number, pixelRatio: number) {
      Object.assign(size, { width, height });
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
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

    /** Turns the camera. Limited, so the slab never shows its underside. */
    look(yaw: number, pitch: number) {
      view.yaw = MathUtils.clamp(yaw, -0.87, 0.87);
      view.pitch = MathUtils.clamp(pitch, 0.25, 0.95);
      aim(view);
    },
    view,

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

    render(time: number, planesTime = time) {
      pad.update(time);
      movePlanes(planesTime);
      renderer.render(scene, camera);
      // Moving shadows are too much for phones, so they draw theirs once
      if (phone) renderer.shadowMap.autoUpdate = false;
    },

    anchors: () => ({
      station: project(station.locate(point)),
      pad: project(point.copy(padAt).setY(0.6)),
      landmarks: landmarks.map(({ name, label, hover }) => ({
        name,
        label: project(point.copy(label)),
        hover: project(point.copy(hover)),
      })),
    }),

    dispose() {
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Line)) return;
        object.geometry.dispose();
        const used: Material | Material[] = object.material;
        [used].flat().forEach((material) => material.dispose());
      });
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type Stage = ReturnType<typeof createStage>;
