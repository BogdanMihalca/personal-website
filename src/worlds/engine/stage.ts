import {
  Group,
  InstancedMesh,
  Line,
  Mesh,
  PCFShadowMap,
  Points,
  Scene,
  Vector2,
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
import { createCamera } from "../core/cameraController";
import type { SoundEffect, CityConfig, CityScene } from "../core/types";
import type { Sky } from "../core/weatherService";
import { createAirspace } from "./airspace";
import { createAtmosphere } from "./atmosphere";
import { createBlueprint, type Blueprint } from "./blueprint";
import { cloudPlay } from "./clouds";
import { buildCity } from "./city";
import { createEffects } from "./effects";
import { landOf, shoreOf } from "./ground";
import { createLife } from "./life";
import { createNotes } from "./notes";
import { createMaterials } from "./materials";
import { createStation } from "./station";
import { createWorld, type Target, type Vehicle } from "./world";

export type { Anchor } from "../core/cameraController";

/** What the stage has to know about a city besides its scene */
type StageCity = Pick<
  CityConfig,
  "airspace" | "defaultCamera" | "framing" | "pins" | "easterEggs"
>;

interface StageOptions {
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

/** The height of the water */
const WATER = -0.1;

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

  const disposeScene = () => {
    fx.dispose();
    [...Object.values(materials), ...kit.own].forEach((material) =>
      material.dispose()
    );
    scene.traverse((object) => {
      if (
        !(
          object instanceof Mesh ||
          object instanceof Line ||
          object instanceof Points
        )
      )
        return;
      if (object instanceof InstancedMesh) object.dispose();
      object.geometry.dispose();
      const used: Material | Material[] = object.material;
      [used].flat().forEach((material) => {
        if ("map" in material && material.map && typeof material.map === "object" && "dispose" in material.map) {
          (material.map as { dispose: () => void }).dispose();
        }
        material.dispose();
      });
    });
    scene.clear();
    light.dispose();
    renderer.dispose();
  };

  const breathe = async () => {
    await new Promise((resolve) => setTimeout(resolve));
    if (!signal?.aborted) return;
    disposeScene();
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
  cloudPlay(world, atmosphere);
  const station = city.airspace.issPass
    ? createStation(root, kit, phone)
    : null;
  const resting = phone ? RESTING.phone : RESTING.desktop;
  station?.place(resting);

  const view = createCamera(city, phone);
  const { camera, project } = view;
  const sing = createNotes(world, camera, () => calm);

  /** The chosen landmark. It lifts a little and the camera leans towards it. */
  let chosen: string | null = null;
  /** It hops when it is clicked */
  let hop = { name: "", height: 0 };
  const hopUp = (name: string) => {
    if (calm) return;
    const mine = (hop = { name, height: 0 });
    fx.during(0.7, (share) => {
      mine.height = 2.4 * Math.sin(share * Math.PI);
    });
  };
  /** The part of the orbit that is on screen, as angles from its top */
  let arc = { from: -0.2, to: 0.2 };
  let clockNow = POSTER_TIME;
  let calm = false;
  const point = new Vector3();
  const size2 = new Vector2();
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

  // ---- riding along
  let ride: Vehicle | null = null;
  const heading = new Vector3();
  const leave = () => {
    if (!ride) return;
    ride = null;
    view.letGo();
  };
  /** Gets on, or off again */
  const board = (vehicle: Vehicle) => {
    const same = ride === vehicle;
    leave();
    if (!same) ride = vehicle;
  };

  // ---- the city as a drawing
  let blueprint: Blueprint | null = null;
  const paint = () =>
    blueprint
      ? blueprint.render(scene, camera)
      : renderer.render(scene, camera);

  // ---- what answers a poke without being a target
  const poked = new Vector3();
  const handleAt = (x: number, y: number, drag = false) => {
    let best: (typeof world.handles)[number] | null = null;
    let closest = 1;
    for (const handle of world.handles) {
      if (!handle.reach || (drag ? !handle.drags : handle.onlyDrags)) continue;
      const at = project(handle.at(point), 0);
      const off =
        Math.hypot(at.x - x, at.y - y) / Math.max(16, handle.reach * at.scale);
      if (!at.onScreen || off >= closest) continue;
      closest = off;
      best = handle;
    }
    return best;
  };
  const patchAt = (x: number, y: number) => {
    const { width, height } = renderer.getSize(size2);
    poked
      .set((x / width) * 2 - 1, 1 - (y / height) * 2, 0.5)
      .unproject(camera)
      .sub(camera.position);
    if (poked.y > -0.001) return null;
    poked
      .multiplyScalar((WATER - camera.position.y) / poked.y)
      .add(camera.position);
    return (
      world.patches.find(({ holds }) => holds(poked.x, poked.z, night.value)) ??
      null
    );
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
      leave();
      view.look(yaw, pitch);
    },
    zoom(factor: number) {
      leave();
      view.zoomBy(factor);
    },
    /** What the camera drives along with */
    riding: () => ride?.name ?? null,
    leave,
    /** Pokes a cloud or a kite. False when there is none. */
    pokeAir(x: number, y: number, drag = false) {
      const handle = handleAt(x, y, drag);
      handle?.poke();
      return !!handle;
    },
    /** Pokes the water or the beach. False when nothing happens there. */
    pokeGround(x: number, y: number) {
      const patch = patchAt(x, y);
      patch?.poke(poked.clone());
      return !!patch;
    },
    /** True where a poke would do something */
    isPlayful: (x: number, y: number) => !!handleAt(x, y) || !!patchAt(x, y),
    setFilter: world.setFilter,
    setBlueprint(on: boolean) {
      if (on === !!blueprint) return;
      blueprint?.dispose();
      blueprint = on ? createBlueprint(renderer, kit) : null;
    },
    /** What the picture costs right now */
    telemetry: () => ({
      calls: (blueprint?.drawn ?? renderer.info.render).calls,
      triangles: (blueprint?.drawn ?? renderer.info.render).triangles,
      geometries: renderer.info.memory.geometries,
    }),
    depart() {
      leave();
      view.depart();
    },
    arrive: view.arrive,
    startFrom: view.startFrom,
    expand: view.expand,
    goal: view.goal,
    glance: view.glance,
    pullBack: view.pullBack,

    /** Goes to a pin. Null goes back to the whole city. */
    visit(id: string | null) {
      leave();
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
    /** Where an object that has a name is right now */
    find(mesh: string) {
      const target = targets.find((item) => item.mesh === mesh);
      return target ? target.hover(point) : null;
    },
    sing,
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
      const vehicle = world.vehicles.get(target.mesh);
      if (vehicle && view.share() === 1 && !calm) {
        const leaving = ride === vehicle;
        board(vehicle);
        if (leaving) return null;
      }
      if (egg) {
        const found = run(egg.id, at);
        // Its own voice, unless the easter egg brings one along
        return found && { ...found, sound: found.sound ?? target.sound };
      }
      const says = answer(target.mesh, at);
      if (says) return { title: target.name, sound: target.sound, ...says };
      if (!target.fact) return null;
      fx.ring({
        at: at.setY(world.ground(at.x, at.z) + 0.06),
        color: "#f2b134",
        radius: 1 + target.reach,
        strength: 0.5,
      });
      hopUp(name);
      return {
        title: target.name,
        text: target.fact,
        sound: target.sound ?? "chime",
      };
    },
    /** Hears what the scene has to say while something goes on */
    hear: (listener: ((sound: SoundEffect) => void) | null) =>
      void (world.now.hear = listener),
    /** Confetti over a landmark, or over the whole city */
    cheer(name: string | null) {
      const target = targets.find((item) => item.name === name);
      const colors = ["#f2b134", "#ff6b57", "#2fb3a6", "#6f93ff", "#ffffff"];
      const at = target
        ? target.label(new Vector3())
        : view.focus.clone().setY(9);
      if (target) {
        hopUp(target.name);
        fx.ring({
          at: target.hover(new Vector3()).setY(at.y - 0.2),
          color: "#f2b134",
          radius: 1.6,
          strength: 0.6,
        });
      }
      fx.burst({
        at,
        count: target ? 70 : 260,
        colors,
        up: target ? 1.7 : 0.6,
        out: target ? 1.3 : 2.5,
        gravity: target ? 1.9 : 1.1,
        life: target ? 2.4 : 4,
        size: target ? 0.08 : 0.1,
        glow: true,
        over: target ? 0.15 : 2.5,
        spread: target ? 0.2 : 11,
        drift: 0.3,
      });
    },
    /** Goes to a landmark */
    pointOut(name: string) {
      const target = targets.find((item) => item.name === name);
      if (!target) return;
      leave();
      view.flyTo(target.hover(new Vector3()));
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
    isBusy: () => fx.isBusy() || world.isPlaying(),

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
      if (ride?.isGone?.()) leave();
      if (ride) {
        const { behind, up, ahead = 1, side = 0, seaward = 0 } = ride;
        view.follow({
          at: ride.locate(point),
          heading: ride.course(heading),
          behind,
          up,
          ahead,
          side,
          seaward,
        });
      }
      // Drifts on its own, and starts where the poster stands
      view.update(seconds, Math.sin((flying - POSTER_TIME) * 0.16) * 0.045);
      const ease = 1 - Math.exp(-seconds * 7);
      for (const { name, mesh, base, size } of monuments) {
        const up =
          (name && name === chosen ? 1 : 0) +
          (name === hop.name ? hop.height : 0);
        const lift = (up * 0.18 * size - (mesh.position.y - base)) * ease;
        mesh.position.y += lift;
        mesh.scale.setScalar(
          mesh.scale.x + (size * (1 + up * 0.05) - mesh.scale.x) * ease
        );
      }

      atmosphere.update(flying, seconds, calm, light.sky().haze);
      if (light.update(seconds)) renderer.shadowMap.needsUpdate = true;
      kit.lit.value = night.value * (1 - kit.hush.value);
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
      paint();
      // Moving shadows are too much for phones: only a new light redraws them
      if (phone) renderer.shadowMap.autoUpdate = false;
    },

    /** The picture of this moment, with nothing of the interface */
    snapshot(time: number) {
      paint();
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
      ...stage.telemetry(),
      riding: stage.riding(),
      blueprint: !!blueprint,
      weather: atmosphere.now,
      night: night.value,
    }),

    dispose() {
      stage.setBlueprint(false);
      airspace.dispose();
      disposeScene();
      const left = { ...renderer.info.memory };
      renderer.forceContextLoss();
      return left;
    },
  };
  return stage;
}

export type Stage = Awaited<ReturnType<typeof createStage>>;
