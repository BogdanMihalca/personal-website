import {
  BackSide,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  DirectionalLight,
  Fog,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { createAirliner } from "@/components/site/route/airliner";
import { createRandom } from "./clay";

const { clamp, lerp, smoothstep } = MathUtils;

/** The colours of a city's sky, as the stage tells them */
export interface SkyTone {
  zenith: string;
  haze: string;
  /** 0 by day, 1 at night */
  night: number;
}

interface Place {
  lat: number;
  lng: number;
}

export interface FlightOptions {
  from: Place;
  to: Place;
  phone: boolean;
  sky: SkyTone;
}

/** Seconds: up through the clouds, at least this long above them, and down */
const RISE = 0.95;
const CRUISE = 1.15;
const DESCENT = 1.05;
/** Without a city to land in after this long, the flight comes down anyway */
const GIVE_UP = 12;

/** Heights: the cloud deck, the airliner, and the camera above and below */
const DECK = 1.1;
const CRUISING = 4.3;
const ABOVE = 5.2;
const BELOW = -3.4;
/** Camera inside the deck: the picture is all cloud */
const INSIDE_LOW = -0.9;
const INSIDE_HIGH = 2.1;
const SPEED = 3.6; // how fast the clouds pass below

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** The first heading of the shortest way, in radians clockwise from north */
function bearing(from: Place, to: Place) {
  const [a, b] = [radians(from.lat), radians(to.lat)];
  const turn = radians(to.lng - from.lng);
  return Math.atan2(
    Math.sin(turn) * Math.cos(b),
    Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(turn)
  );
}

/**
 * The way from one city to the next, above the clouds, on a canvas of its own
 * on top of the city. The camera climbs out of the old city into the clouds, an
 * airliner crosses the sky on the real heading, and the camera comes down
 * through the clouds into the next city. Everything goes when it lands.
 */
export function createFlight(host: HTMLElement, options: FlightOptions) {
  const { phone } = options;
  const renderer = new WebGLRenderer({
    antialias: !phone,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "flight-sky";
  canvas.setAttribute("aria-hidden", "true");
  host.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(48, 1, 0.1, 120);
  const fog = new Fog(0xffffff, 14, 46);
  scene.fog = fog;

  // ---- light: soft from all around, and a sun from behind the camera
  const hemisphere = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.position.set(-7, 6, 2);
  scene.add(hemisphere, sun);

  // ---- the sky: a dome from the zenith down to the haze at the horizon
  const dome = new ShaderMaterial({
    side: BackSide,
    transparent: true,
    depthWrite: false,
    fog: false,
    uniforms: {
      zenith: { value: new Color() },
      haze: { value: new Color() },
      opacity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vWorld = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 zenith;
      uniform vec3 haze;
      uniform float opacity;
      varying vec3 vWorld;
      void main() {
        float up = smoothstep(-0.12, 0.6, vWorld.y);
        gl_FragColor = vec4(mix(haze, zenith, up), opacity);
      }`,
  });
  const sky = new Mesh(new SphereGeometry(100, 24, 12), dome);
  sky.renderOrder = -1;
  scene.add(sky);

  // ---- the cloud deck: puffs that wrap around as the airliner moves on
  const random = createRandom(7);
  const COUNT = phone ? 110 : 190;
  const WIDE = 26; // half of the field, across and along
  const puffs = new InstancedMesh(
    new IcosahedronGeometry(1, 2),
    new MeshStandardMaterial({ color: 0xffffff, roughness: 1 }),
    COUNT
  );
  const seeds = Array.from({ length: COUNT }, () => ({
    x: (random() * 2 - 1) * WIDE,
    z: (random() * 2 - 1) * WIDE,
    y: DECK - 1.3 + random() * 1.25,
    size: 1.1 + random() * 1.9,
    flat: 0.45 + random() * 0.25,
  }));
  scene.add(puffs);

  // ---- inside the deck it is white, or grey at night, all around. The
  // clouds close in from the edges first, in wisps.
  const mist = new ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      color: { value: new Color() },
      thick: { value: 0 },
      time: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform float thick;
      uniform float time;
      varying vec2 vAt;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      void main() {
        float edge = length(vAt * vec2(1.0, 1.25));
        float wisp = noise(vAt * 5.0 + vec2(0.0, time * 1.5)) * 0.6
          + noise(vAt * 11.0 - vec2(time, time * 2.0)) * 0.4;
        float alpha = thick * 1.7 - (1.0 - edge) * 0.55 - wisp * 0.35 + 0.1;
        gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
      }`,
  });
  const veil = new Mesh(new PlaneGeometry(1, 1), mist);
  veil.position.z = -0.5;
  veil.renderOrder = 10;
  camera.add(veil);
  scene.add(camera);

  // ---- the airliner, on the heading from one city to the other
  const clay = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
  const glow = { value: 0 };
  clay.onBeforeCompile = (shader) => {
    shader.uniforms.glow = glow;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float lamp;\nvarying float vLamp;"
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvLamp = lamp;"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform float glow;\nvarying float vLamp;"
      )
      .replace(
        "#include <emissivemap_fragment>",
        "totalEmissiveRadiance += diffuseColor.rgb * vLamp * glow;"
      );
  };
  const airliner = createAirliner(clay);
  airliner.pose(0, 0, 1);
  const plane = airliner.group;
  scene.add(plane);
  // Thin trails behind the engines, that fade out behind it
  const LONG = 7;
  const trail = new CylinderGeometry(0.05, 0.012, LONG, 8, 6, true)
    .rotateX(Math.PI / 2)
    .translate(0, 0, -LONG / 2 - 0.3);
  const fade: number[] = [];
  const { position: ring } = trail.attributes;
  for (let i = 0; i < ring.count; i += 1) {
    const behind = -(ring.getZ(i) + 0.3) / LONG;
    fade.push(0.55 * (1 - behind) ** 1.8 * Math.min(1, behind * 10));
  }
  trail.setAttribute("fade", new Float32BufferAttribute(fade, 1));
  const steam = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { color: { value: new Color() } },
    vertexShader: /* glsl */ `
      attribute float fade;
      varying float vFade;
      void main() {
        vFade = fade;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      varying float vFade;
      void main() {
        gl_FragColor = vec4(color, vFade);
      }`,
  });
  for (const side of [-1, 1]) {
    const mesh = new Mesh(trail, steam);
    mesh.position.set(side * 0.62, 0.25, 0);
    plane.add(mesh);
  }
  // Seen from the south, looking north: east is to the right. A heading
  // straight north or south still crosses the picture, a little.
  const heading = bearing(options.from, options.to);
  const across = Math.sin(heading);
  const way = new Vector3(
    Math.sign(across || 1) * Math.max(Math.abs(across), 0.8),
    0,
    -Math.cos(heading) * 0.55
  ).normalize();
  plane.rotation.y = Math.atan2(way.x, way.z);

  // ---- the colours go from the old city's sky to the new one's
  const tone = (sky: SkyTone) => ({
    // A little lighter up high, as seen from above the haze
    zenith: new Color(sky.zenith).lerp(new Color(sky.haze), 0.3),
    haze: new Color(sky.haze),
    night: sky.night,
  });
  const before = tone(options.sky);
  let after = before;
  const white = new Color("#ffffff");
  const dusk = new Color("#4d5d78");
  const cloud = new Color();

  function colour(share: number) {
    const night = lerp(before.night, after.night, share);
    dome.uniforms.zenith.value.lerpColors(before.zenith, after.zenith, share);
    dome.uniforms.haze.value.lerpColors(before.haze, after.haze, share);
    fog.color.copy(dome.uniforms.haze.value);
    cloud.lerpColors(white, dusk, night);
    steam.uniforms.color.value.copy(white).lerp(cloud, 0.4);
    puffs.material.color.copy(cloud);
    mist.uniforms.color.value.copy(cloud).lerp(dome.uniforms.haze.value, 0.2);
    hemisphere.color.set(night > 0.5 ? "#9fb6e0" : "#ffffff");
    hemisphere.groundColor
      .copy(dome.uniforms.zenith.value)
      .lerp(dusk, 0.5)
      .multiplyScalar(0.8);
    hemisphere.intensity = lerp(1.5, 0.9, night);
    sun.color.set(night > 0.5 ? "#c9d8ff" : "#fff1d6");
    sun.intensity = lerp(2.4, 0.8, night);
    glow.value = lerp(0.15, 1.2, night);
  }

  // ---- time
  const dummy = new Object3D();
  let clock = 0;
  let last = performance.now();
  let frame = 0;
  /** Where the airliner is along its way, from -1 (out left) to 1 */
  let along = -1.15;
  let drift = 0;
  let landing: { at: number; onBreak: () => void; broke: boolean } | null =
    null;
  let ready = false;
  /** When the next city's sky became known */
  let toldAt = 0;
  let ended = false;
  let resolveCovered = () => {};
  let resolveLanded = () => {};
  const covered = new Promise<void>((resolve) => (resolveCovered = resolve));
  const landed = new Promise<void>((resolve) => (resolveLanded = resolve));
  let isCovered = false;

  function size() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (canvas.width === 0 || camera.userData.w !== width + height * 1e5) {
      camera.userData.w = width + height * 1e5;
      renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.25 : 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      // A little larger than the picture, half a unit in front of the camera
      const high = Math.tan(radians(camera.fov / 2)) * 0.5 * 2.2;
      veil.scale.set(high * camera.aspect, high, 1);
      // The airliner fills a share of the width, whatever the screen
      plane.scale.setScalar(clamp(camera.aspect * 0.42, 0.34, 0.66));
    }
  }

  function step(now: number) {
    frame = requestAnimationFrame(step);
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += seconds;
    size();

    // Up, along, then down once the next city is there
    if (!landing && ready && clock >= RISE + CRUISE)
      landing = { at: clock, onBreak: pending, broke: false };
    if (!landing && clock > GIVE_UP)
      landing = { at: clock, onBreak: () => {}, broke: false };
    const up = ease(clamp(clock / RISE, 0, 1));
    const down = landing
      ? ease(clamp((clock - landing.at) / DESCENT, 0, 1))
      : 0;
    const height = lerp(BELOW, ABOVE, up) - (ABOVE - BELOW) * down;

    // Inside the deck nothing but cloud. The sky only shows above it.
    const inside =
      smoothstep(height, BELOW + 0.4, INSIDE_LOW) *
      (1 - smoothstep(height, INSIDE_HIGH, ABOVE - 0.6));
    mist.uniforms.thick.value = inside;
    mist.uniforms.time.value = clock;
    const aboveDeck = height > (INSIDE_LOW + INSIDE_HIGH) / 2;
    dome.uniforms.opacity.value = aboveDeck ? 1 : 0;
    fog.near = aboveDeck ? 14 : 1000;
    fog.far = aboveDeck ? 46 : 1001;

    if (!isCovered && up > 0.3 && inside > 0.98) {
      isCovered = true;
      resolveCovered();
    }
    if (landing && !landing.broke && down > 0.3 && inside > 0.98) {
      landing.broke = true;
      landing.onBreak();
    }

    // The airliner crosses the picture, slower while it waits for the city
    const waiting = !landing && clock > RISE + CRUISE && along > 0.2;
    const pace = waiting ? 0.12 : 0.85;
    along += seconds * pace;
    drift += seconds * SPEED * (1 + (0.85 - pace));
    const reach =
      (Math.tan(radians(camera.fov / 2)) * 9 * camera.aspect + 1.4) * 1;
    plane.position.set(
      way.x * along * reach,
      CRUISING,
      0.6 + way.z * along * 3
    );
    plane.position.y += Math.sin(clock * 1.7) * 0.06;
    plane.rotation.z = Math.sin(clock * 1.1) * 0.05 * Math.sign(way.x);
    plane.rotation.x = -0.04 + Math.sin(clock * 1.3) * 0.02;
    airliner.pose(clock, 0, 1);
    plane.visible = height > 1.4;

    colour(ready ? smoothstep(clock - toldAt, 0, 0.9) : 0);

    // The clouds pass the other way, wrapping around
    seeds.forEach(({ x, y, z, size, flat }, i) => {
      const wrap = (value: number) =>
        MathUtils.euclideanModulo(value + WIDE, WIDE * 2) - WIDE;
      dummy.position.set(wrap(x - way.x * drift), y, wrap(z - way.z * drift));
      dummy.scale.set(size, size * flat, size);
      dummy.updateMatrix();
      puffs.setMatrixAt(i, dummy.matrix);
    });
    puffs.instanceMatrix.needsUpdate = true;

    // The camera looks down while it climbs, out over the deck above it
    camera.position.set(0, height, 9);
    const look = lerp(-0.55, -0.13, smoothstep(height, BELOW, ABOVE));
    camera.rotation.set(look, 0, 0);
    renderer.render(scene, camera);

    if (landing && down >= 1 && !ended) {
      ended = true;
      resolveLanded();
    }
  }
  let pending = () => {};
  colour(0);
  frame = requestAnimationFrame(step);

  return {
    /** Resolves once the old city is out of sight */
    covered,
    /**
     * The next city is built. The flight comes down through the clouds, and
     * `onBreak` runs while they hide everything, for the city to take over.
     * Resolves once the clouds are gone.
     */
    land(sky: SkyTone, onBreak: () => void) {
      after = tone(sky);
      pending = onBreak;
      ready = true;
      toldAt = clock;
      return landed;
    },
    dispose() {
      cancelAnimationFrame(frame);
      scene.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        object.geometry.dispose();
        [object.material].flat().forEach((material) => material.dispose());
      });
      puffs.dispose();
      sun.dispose();
      hemisphere.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export type Flight = ReturnType<typeof createFlight>;
