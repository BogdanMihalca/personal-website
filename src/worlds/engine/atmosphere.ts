import {
  FogExp2,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  InstancedMesh,
  Color,
  DoubleSide,
  MathUtils,
  Matrix4,
  Mesh,
  Object3D,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type Scene,
} from "three";
import type { Veil } from "../core/timeOfDay";
import type { Sky } from "../core/weatherService";
import { createRandom, paint } from "./clay";
import type { Kit } from "./materials";

/** The box over the city the weather happens in */
const BOX = { x: -5, y: 13, z: -3, width: 58, depth: 34 };
const CLOUDS = 13;
const SETTLE = 1.4; // seconds until new weather has arrived

/** Clouds, rain, snow, fog and lightning over a city. */
export function createAtmosphere(
  scene: Scene,
  kit: Kit,
  phone: boolean,
  veil: Veil
) {
  const { materials, wet, wind, night } = kit;
  const random = createRandom(5);
  const goal: Sky = {
    condition: "clear",
    cloud: 0.12,
    rain: 0,
    snow: 0,
    fog: 0,
    storm: false,
    wind: [0.15, 0.1],
  };
  const now: Sky = { ...goal, wind: [...goal.wind] };

  // Always there, or every shader would have to be built again
  const fog = new FogExp2(0xffffff, 0);
  scene.fog = fog;

  // ---- clouds
  const blob = new SphereGeometry(1, 16, 11);
  const cloud = paint(
    [
      [0, 0, 0, 1],
      [1, -0.12, 0.1, 0.72],
      [-1, -0.14, 0, 0.66],
      [0.35, 0.3, -0.2, 0.7],
      [1.75, -0.28, 0, 0.42],
      [-1.7, -0.3, 0.1, 0.4],
    ].map(([x, y, z, size]) => ({
      geometry: blob.clone(),
      color: "#ffffff",
      at: [x, y, z],
      size: [size, size * 0.6, size * 0.8],
    }))
  );
  blob.dispose();
  const most = phone ? 8 : CLOUDS;
  const clouds = new InstancedMesh(cloud, materials.cloud, most);
  clouds.name = "weather-clouds";
  clouds.frustumCulled = false;
  clouds.castShadow = false;
  scene.add(clouds);
  const flock = Array.from({ length: most }, (_, i) => ({
    x: ((i * 0.618) % 1) * BOX.width,
    // The first ones hang over the hills, more come forward as it clouds over
    z: i < 5 ? -13 + random() * 3 : -11 + random() * 9,
    y: (i < 5 ? 5.8 : 7.4) + random() * 1.4,
    size: 0.7 + random() * 0.45,
    turn: (random() - 0.5) * 0.5,
    /** 0 while it is a puff of vapour, then it grows back at the edge */
    whole: 1,
  }));
  /** Where each of them is, to be found by name and by a click */
  const marks = flock.map((_, i) => {
    const mark = new Object3D();
    mark.name = `cloud-clickable-${i}`;
    scene.add(mark);
    return mark;
  });

  // ---- rain and snow: thin quads that fall in the shader
  const DROPS = phone ? 900 : 2200;
  const drop = new InstancedBufferGeometry();
  const quad = new PlaneGeometry(1, 1);
  drop.index = quad.index;
  drop.setAttribute("position", quad.attributes.position);
  drop.setAttribute(
    "seed",
    new InstancedBufferAttribute(
      Float32Array.from({ length: DROPS * 3 }, () => random()),
      3
    )
  );
  drop.instanceCount = DROPS;
  const falling = {
    uTime: { value: 0 },
    uRain: { value: 0 },
    uSnow: { value: 0 },
    uNight: night,
    uWind: wind,
  };
  const rain = new Mesh(
    drop,
    new ShaderMaterial({
      uniforms: falling,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: `
        attribute vec3 seed;
        uniform float uTime; uniform float uRain; uniform float uSnow;
        uniform vec2 uWind;
        varying float vFade; varying vec2 vAt;
        void main() {
          float snow = step(uRain, uSnow);
          float fall = mix(19.0 + seed.y * 6.0, 1.5 + seed.y, snow);
          float high = ${BOX.y.toFixed(1)};
          float y = mod(seed.y * 91.0 * high - uTime * fall, high);
          vec3 drift = vec3(uWind.x * 0.42, -1.0, uWind.y * 0.42);
          vec3 at = vec3(
            ${BOX.x.toFixed(1)} + (seed.x - 0.5) * ${BOX.width.toFixed(1)},
            y,
            ${BOX.z.toFixed(1)} + (seed.z - 0.5) * ${BOX.depth.toFixed(1)});
          at.xz -= drift.xz * y;
          at.xz += snow * 0.35 * vec2(sin(uTime + seed.x * 40.0),
            cos(uTime * 0.8 + seed.z * 40.0));
          vec4 centre = viewMatrix * vec4(at, 1.0);
          vec3 down = normalize((viewMatrix * vec4(drift, 0.0)).xyz);
          vec3 side = normalize(cross(down, vec3(0.0, 0.0, 1.0)));
          float shown = step(seed.x * 0.999, max(uRain, uSnow));
          float wide = mix(0.018, 0.075, snow);
          float tall = mix(0.85 + seed.z * 0.5, 0.075, snow);
          centre.xyz += (side * position.x * wide + down * position.y * tall)
            * shown;
          vFade = shown * smoothstep(0.0, 0.6, y) * mix(0.4, 0.95, snow);
          vAt = position.xy;
          gl_Position = projectionMatrix * centre;
        }`,
      fragmentShader: `
        uniform float uNight; varying float vFade; varying vec2 vAt;
        void main() {
          float soft = 1.0 - smoothstep(0.2, 0.5, abs(vAt.y));
          gl_FragColor = vec4(mix(vec3(0.42, 0.52, 0.62), vec3(0.72, 0.82, 0.95),
            uNight), vFade * (0.35 + 0.65 * soft));
        }`,
    })
  );
  rain.name = "weather-rain";
  rain.frustumCulled = false;
  rain.visible = false;
  rain.renderOrder = 5;
  scene.add(rain);
  quad.dispose();

  // ---- mist: soft sheets close to the ground
  const vapour = {
    uTime: falling.uTime,
    uShare: { value: 0 },
    uColor: { value: new Color() },
    uWind: wind,
  };
  const sheet = new PlaneGeometry(64, 34).rotateX(-Math.PI / 2);
  const mistMaterial = new ShaderMaterial({
    uniforms: vapour,
    transparent: true,
    depthWrite: false,
    vertexShader: `varying vec3 vAt;
      void main() {
        vec4 at = modelMatrix * vec4(position, 1.0);
        vAt = at.xyz;
        gl_Position = projectionMatrix * viewMatrix * at;
      }`,
    fragmentShader: `uniform float uTime; uniform float uShare;
      uniform vec3 uColor; uniform vec2 uWind; varying vec3 vAt;
      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = smoothstep(0.0, 1.0, fract(p));
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
      }
      void main() {
        vec2 p = vAt.xz * 0.16 - uWind * uTime * 0.12 + vAt.y * 3.7;
        float thick = noise(p) * 0.65 + noise(p * 2.7 + 4.0) * 0.35;
        float edge = length((vAt.xz + vec2(5.0, 3.0)) / vec2(29.0, 15.0));
        float alpha = smoothstep(0.38, 0.78, thick)
          * (1.0 - smoothstep(0.6, 1.0, edge)) * uShare * 0.5;
        gl_FragColor = vec4(uColor, alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mist = [0.45, 0.95, 1.6].map((height, i) => {
    const plane = new Mesh(sheet, mistMaterial);
    plane.name = `weather-mist-${i}`;
    plane.position.set(BOX.x, height, BOX.z);
    plane.visible = false;
    plane.renderOrder = 4 + i * 0.1;
    scene.add(plane);
    return plane;
  });

  let nextFlash = Infinity;
  let struck = -Infinity;
  const at = new Vector3();
  const turn = new Quaternion();
  const up = new Vector3(0, 1, 0);
  const size = new Vector3();
  const place = new Matrix4();

  return {
    now,
    goal,
    clouds: marks,
    /** Sends a cloud back to where the wind brings new ones from */
    renew(i: number) {
      flock[i].x = now.wind[0] < 0 ? BOX.width - 0.01 : 0.01;
      flock[i].whole = 0;
    },
    set(sky: Sky) {
      Object.assign(goal, sky, { wind: [...sky.wind] });
    },
    /** `calm` leaves out what flashes and moves fast */
    update(time: number, seconds: number, calm: boolean, haze: Color) {
      const ease = 1 - Math.exp((-seconds * 3) / SETTLE);
      for (const key of ["cloud", "rain", "snow", "fog"] as const) {
        now[key] = MathUtils.lerp(now[key], goal[key], ease);
      }
      now.wind[0] = MathUtils.lerp(now.wind[0], goal.wind[0], ease);
      now.wind[1] = MathUtils.lerp(now.wind[1], goal.wind[1], ease);
      now.condition = goal.condition;
      now.storm = goal.storm;
      wind.value.set(...now.wind);
      const { value: gust } = kit.gust;
      if (gust) {
        const steady = wind.value.length() || 1;
        wind.value.multiplyScalar((steady + gust) / steady);
      }
      wet.value = MathUtils.clamp(now.rain * 1.4, 0, 1);
      veil.cloud = MathUtils.clamp((now.cloud - 0.25) / 0.75, 0, 1);
      veil.gloom = now.rain;

      // One soft flash now and then, never a strobe
      if (goal.storm && !calm) {
        if (nextFlash === Infinity) nextFlash = time + 2.5;
        if (time > nextFlash) {
          struck = time;
          nextFlash = time + 7 + Math.random() * 9;
        }
      } else nextFlash = Infinity;
      const since = time - struck;
      veil.flash = since < 0.7 ? Math.exp(-since * 7) : 0;

      fog.color.copy(haze);
      fog.density = now.fog ** 1.4 * 0.0135;

      falling.uTime.value = time;
      falling.uRain.value = now.rain;
      falling.uSnow.value = now.snow;
      rain.visible = Math.max(now.rain, now.snow) > 0.02;
      vapour.uShare.value = now.fog;
      vapour.uColor.value.copy(haze).lerp(WHITE, 0.45 * (1 - night.value));
      mist.forEach((plane) => (plane.visible = now.fog > 0.03));

      const count = Math.round(MathUtils.lerp(2, most, now.cloud));
      clouds.count = count;
      // Never quite still, and carried by the real wind
      const speed = now.wind[0] * 0.9 + (now.wind[0] < 0 ? -0.08 : 0.08);
      materials.cloud.color
        .setScalar(1 - veil.cloud * 0.12 - now.rain * 0.3)
        .multiplyScalar(1 - night.value * 0.55);
      flock.forEach((item, i) => {
        item.x += speed * Math.min(seconds, 0.1);
        item.x = ((item.x % BOX.width) + BOX.width) % BOX.width;
        const edge = Math.min(item.x, BOX.width - item.x) / 6;
        turn.setFromAxisAngle(up, item.turn);
        item.whole = Math.min(1, item.whole + Math.min(seconds, 0.1) / 4);
        const grown =
          item.size *
          (1 + now.cloud * 0.55) *
          MathUtils.clamp(edge, 0.001, 1) *
          Math.max(0.001, MathUtils.smoothstep(item.whole, 0, 1));
        marks[i].visible = i < count;
        marks[i].position.set(BOX.x - BOX.width / 2 + item.x, item.y, item.z);
        marks[i].scale.setScalar(grown);
        clouds.setMatrixAt(
          i,
          place.compose(at.copy(marks[i].position), turn, size.setScalar(grown))
        );
      });
      clouds.instanceMatrix.needsUpdate = true;
    },
  };
}

export type Atmosphere = ReturnType<typeof createAtmosphere>;

const WHITE = new Color(1, 1, 1);
