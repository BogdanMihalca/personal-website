import {
  Group,
  InstancedMesh,
  Line,
  Mesh,
  PCFShadowMap,
  Points,
  Scene,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import {
  createLight,
  still as stillLight,
  type Light,
  type Veil,
} from "../core/timeOfDay";
import { createCamera, type Anchor } from "../core/cameraController";
import type { SoundEffect, CityConfig, CityScene } from "../core/types";
import type { Sky } from "../core/weatherService";
import { createAirspace } from "./airspace";
import { createAtmosphere } from "./atmosphere";
import { buildCity } from "./city";
import { createEffects } from "./effects";
import { landOf, shoreOf } from "./ground";
import { createLife } from "./life";
import { createMaterials } from "./materials";
import { createStation } from "./station";
import { createWorld, type Target } from "./world";

export type { Anchor } from "../core/cameraController";

/** What the stage has to know about a city besides its scene */
export type StageCity = Pick<
  CityConfig,
  "airspace" | "defaultCamera" | "framing" | "pins" | "easterEggs"
>;

export interface StageOptions {
  pack: CityScene;
  city: StageCity;
  /** Theme of the page. The light in the scene is separate, see setLight. */
  dark: boolean;
  phone: boolean;
  /** Keeps the picture readable after drawing, for the poster script */
  still?: boolean;
  /** Stops a build that nobody waits for any more */
  signal?: AbortSignal;
}

/** What came of a click */
export interface Discovery {
  /** The easter egg that was found, or none if it needs the night or rain */
  egg?: string;
  title: string;
  text: string;
  sound?: SoundEffect;
}

/** The moment the posters show. The live scene starts here, so they match. */
export const POSTER_TIME = 19.5;

/** Where the station stands on the posters and while there is no orbit data. */
const RESTING = { desktop: 0.19, phone: -0.01 };

/** Everything that draws. No DOM events, timers or data: see live.tsx. */
export async function createStage(
  canvas: HTMLCanvasElement,
  { pack, city, dark, phone, still = false, signal }: StageOptions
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
  scene.name = "world";
  const kit = createMaterials(
    pack,
    dark ? 0x6f93ff : 0x2456e6,
    dark ? 0x071521 : 0xebf2f6 // --tone-hero in site.css
  );
  const { materials, night, clock, backdrop } = kit;
  const pageColor = backdrop.value.clone();
  const veil: Veil = { cloud: 0, gloom: 0, flash: 0 };
  const light = createLight(scene, phone, night, veil);
  light.set(stillLight(dark ? "night" : "day"), true);
  const atmosphere = createAtmosphere(scene, kit, phone, veil);
  const fx = createEffects(scene, kit.wind.value);

  const breathe = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    if (!signal?.aborted) return;
    renderer.dispose();
    renderer.forceContextLoss();
    signal.throwIfAborted();
  };
  await breathe();

  const root = new Group();
  root.name = "city";
  scene.add(root);
  const world = createWorld({
    root,
    kit,
    scene: pack,
    land: landOf(pack),
    shore: shoreOf(pack),
    phone,
    fx,
    sky: atmosphere.now,
    breathe,
  });
  const monuments = await buildCity(world);
  await breathe();
  await createLife(world);
  await breathe();
  await pack.build?.(world);
  await breathe();
  const airspace = createAirspace(world, city.airspace);
  const station = city.airspace.issPass
    ? createStation(root, kit, phone)
    : null;
  const resting = phone ? RESTING.phone : RESTING.desktop;
  station?.place(resting);

  const view = createCamera(city, phone);
  const { camera, project } = view;

  /** The chosen landmark. It lifts a little and the camera leans towards it. */
  let chosen: string | null = null;
  /** The part of the orbit that is on screen, as angles from its top */
  let arc = { from: -0.2, to: 0.2 };
  let clockNow = POSTER_TIME;
  let calm = false;
  const point = new Vector3();
  const { targets } = world;
  const eggOf = (target: Target) =>
    city.easterEggs.find(({ id, meshName }) =>
      target.egg ? id === target.egg : meshName === target.mesh
    );

  const pinSpots = city.pins.map(
    ({ position: [x, y, z] }) => new Vector3(x, world.ground(x, z) + y, z)
  );

  /** The ground under each pin, for the stem it stands on */
  const pinFeet = pinSpots.map(
    ({ x, z }) => new Vector3(x, world.ground(x, z), z)
  );

  const run = (id: string, at: Vector3): Discovery | null => {
    const egg = city.easterEggs.find((item) => item.id === id);
    if (!egg) return null;
    if (egg.requiresNight === "dusk" && night.value < 0.08) {
      return { title: egg.label, text: "Come back when the sun is low." };
    }
    if (egg.requiresNight === true && night.value < 0.45) {
      return { title: egg.label, text: "Come back after dark for this one." };
    }
    const { condition } = atmosphere.goal;
    if (egg.requiresWeather && !egg.requiresWeather.includes(condition)) {
      return { title: egg.label, text: "This one waits for other weather." };
    }
    return {
      egg: id,
      title: egg.label,
      text: egg.note ?? "",
      sound: egg.sound,
      ...answer(id, at),
    };
  };
  const answer = (id: string, at: Vector3) => {
    const says = world.runs.get(id)?.({
      time: clockNow,
      at,
      night: night.value,
    });
    return typeof says === "string" ? { text: says } : says;
  };

  /** The words in the air right now, and where */
  const floating = () => {
    const { float } = world.now;
    if (!float) return null;
    const share = (clockNow - float.start) / float.seconds;
    if (share >= 1) {
      world.now.float = null;
      return null;
    }
    return { ...project(float.at(point), 8), text: float.text(share) };
  };

  const stage = {
    resize(width: number, height: number, pixelRatio: number) {
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      view.resize(width, height);
      // The full-screen view keeps the orbit it came with
      if (view.isOpen() || !station) return;

      // Find the arc that fits this screen, seen from the starting view
      view.aimAtRest();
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
      view.aim();
    },

    look(yaw: number, pitch: number) {
      world.now.ride = null;
      view.look(yaw, pitch);
    },
    zoom(factor: number) {
      world.now.ride = null;
      view.zoomBy(factor);
    },
    depart: view.depart,
    arrive: view.arrive,
    startFrom: view.startFrom,
    expand: view.expand,
    goal: view.goal,
    glance: view.glance,
    pullBack: view.pullBack,

    /** Goes to a pin. Null goes back to the whole city. */
    visit(id: string | null) {
      world.now.ride = null;
      const index = city.pins.findIndex((pin) => pin.id === id);
      view.flyTo(pinSpots[index] ?? null, city.pins[index]?.cameraOffset);
    },
    /** The sky behind the open view, as CSS colours */
    sky() {
      const { haze, zenith } = light.sky();
      return { haze: haze.getStyle(), zenith: zenith.getStyle() };
    },
    night: () => night.value,
    /** Where the camera looks and how close it is, for the sound */
    ear: () => ({
      x: view.focus.x,
      z: view.focus.z,
      zoom: view.zoom(),
      rain: atmosphere.now.rain,
      wind: Math.hypot(...atmosphere.now.wind),
      night: night.value,
    }),

    choose(name: string | null) {
      chosen = name;
      view.leanTo(
        targets.find((item) => item.name === name)?.hover(point) ?? null
      );
    },

    setLight(next: Light, instant = false) {
      light.set(next, instant);
      renderer.shadowMap.needsUpdate = true;
    },
    setWeather(next: Sky, instant = false) {
      atmosphere.set(next);
      if (instant)
        atmosphere.update(clockNow, Infinity, true, light.sky().haze);
      // Some easter eggs are the weather itself
      return city.easterEggs.filter(
        ({ meshName, requiresWeather }) =>
          meshName === "weather-rain" &&
          requiresWeather?.includes(next.condition)
      );
    },
    /** Without motion nothing flashes */
    setCalm: (on: boolean) => void (calm = on),

    /** Clicks on something: starts its easter egg, if it hides one */
    trigger(name: string): Discovery | null {
      const target = targets.find((item) => item.name === name);
      if (!target) return null;
      const egg = eggOf(target);
      const at = target.hover(new Vector3());
      if (egg) return run(egg.id, at);
      const says = answer(target.mesh, at);
      return says ? { title: target.name, ...says } : null;
    },
    /** Finds an easter egg without a click on its object, from a pin */
    reveal(egg: string): Discovery | null {
      const target = targets.find((item) => eggOf(item)?.id === egg);
      return run(egg, target?.hover(new Vector3()) ?? new Vector3());
    },
    /** The station overhead: its orbit lights up and home answers */
    contact(): Discovery | null {
      if (!station) return null;
      const from = station.locate(new Vector3());
      const found = run("contact-iss", from);
      const home = new Vector3(2, 0.2, -3);
      fx.during(5, (share) => station.highlight(Math.sin(share * Math.PI)));
      for (const radius of [4, 9]) {
        fx.ring({
          at: home,
          color: dark ? "#6f93ff" : "#2456e6",
          radius,
          life: 3,
          count: 3,
        });
      }
      return found;
    },
    linkStation: (on: boolean) => station?.link(on),
    isBusy: () => fx.isBusy(),

    /**
     * Shows the station's real progress. One lap of the Earth is one crossing of
     * this sky: it enters on the left as it comes over the far side, stands in
     * the middle when it is closest to home, and leaves on the right, eastwards.
     */
    trackStation(lap: number) {
      station?.place(
        arc.from + ((arc.to - arc.from) * (lap / Math.PI + 1)) / 2
      );
    },

    /** Compiles the shaders without blocking, so the first frame is quick. */
    prepare: () => renderer.compileAsync(scene, camera),

    /**
     * Draws one frame. Without `seconds` everything that eases jumps to its end,
     * which is what the posters and a reduced-motion still need.
     */
    render(time: number, { seconds = Infinity, flying = time } = {}) {
      clockNow = time;
      const { ride } = world.now;
      if (ride) {
        const over = time > ride.start + ride.seconds;
        if (over) world.now.ride = null;
        if (view.isOpen() && !calm) {
          view.flyTo(over ? null : ride.locate(point), ride.offset);
        }
      }
      // Drifts on its own, and starts where the poster stands
      view.update(seconds, Math.sin((flying - POSTER_TIME) * 0.16) * 0.045);
      const ease = 1 - Math.exp(-seconds * 7);
      for (const { name, mesh, base, size } of monuments) {
        const up = name && name === chosen ? 1 : 0;
        const lift = (up * 0.18 * size - (mesh.position.y - base)) * ease;
        mesh.position.y += lift;
        mesh.scale.setScalar(
          mesh.scale.x + (size * (1 + up * 0.05) - mesh.scale.x) * ease
        );
      }

      atmosphere.update(flying, seconds, calm, light.sky().haze);
      if (light.update(seconds)) renderer.shadowMap.needsUpdate = true;
      kit.sun.value.copy(light.sun.position).normalize();
      clock.value = flying;
      // Far away the city melts into whatever sky is behind it
      backdrop.value
        .copy(light.sky().haze)
        .convertLinearToSRGB()
        .lerp(pageColor, 1 - view.share());
      materials.beacon.opacity =
        flying % 2 < 1 ? 0.35 + night.value * 0.65 : 0.12;

      fx.update(time);
      world.update(flying, time);
      renderer.render(scene, camera);
      // Moving shadows are too much for phones: only a new light redraws them
      if (phone) renderer.shadowMap.autoUpdate = false;
    },

    /** The picture of this moment, with nothing of the interface */
    snapshot(time: number) {
      renderer.render(scene, camera);
      clockNow = time;
      const copy = document.createElement("canvas");
      copy.width = canvas.width;
      copy.height = canvas.height;
      const context = copy.getContext("2d")!;
      const { haze, zenith } = stage.sky();
      const sky = context.createLinearGradient(0, 0, 0, copy.height);
      sky.addColorStop(0, zenith);
      sky.addColorStop(0.58, haze);
      context.fillStyle = sky;
      context.fillRect(0, 0, copy.width, copy.height);
      context.drawImage(canvas, 0, 0);
      return copy;
    },

    anchors: () => ({
      station: station ? project(station.locate(point)) : null,
      targets: targets.map((target) => {
        const hover = project(target.hover(point), 8);
        return {
          name: target.name,
          quip: target.quip,
          egg: eggOf(target)?.id,
          reach: target.reach * hover.scale,
          label: project(target.label(point), 8),
          hover,
        };
      }),
      pins: pinSpots.map((spot, i) => ({
        ...project(point.copy(spot), 8),
        foot: project(point.copy(pinFeet[i]), 8),
      })),
      zoom: view.zoom(),
      float: floating(),
    }),

    /** For the checks: what the graphics card holds, and what is in the scene */
    inspect: () => ({
      memory: { ...renderer.info.memory },
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      weather: atmosphere.now,
      night: night.value,
    }),

    dispose() {
      fx.dispose();
      airspace.dispose();
      [...Object.values(materials), ...kit.own].forEach((material) =>
        material.dispose()
      );
      scene.traverse((object) => {
        if (!(
          object instanceof Mesh ||
          object instanceof Line ||
          object instanceof Points
        ))
          return;
        if (object instanceof InstancedMesh) object.dispose();
        object.geometry.dispose();
        const used: Material | Material[] = object.material;
        [used].flat().forEach((material) => material.dispose());
      });
      scene.clear();
      light.dispose();
      renderer.dispose();
      const left = { ...renderer.info.memory };
      renderer.forceContextLoss();
      return left;
    },
  };
  return stage;
}

export type Stage = Awaited<ReturnType<typeof createStage>>;
export type SceneAnchors = ReturnType<Stage["anchors"]>;
export type { Anchor as PinAnchor };
