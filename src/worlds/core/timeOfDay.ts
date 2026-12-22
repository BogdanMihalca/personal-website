import {
  Color,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Vector3,
  type Scene,
} from "three";

export type Daytime = "dawn" | "day" | "golden" | "night";

interface Look {
  /** Where the light comes from. East is +x, the sea is +z. */
  from: Vector3;
  sun: Color;
  power: number;
  sky: Color;
  ground: Color;
  fill: number;
  night: number;
  /** The sky of the full-screen view: at the horizon, and overhead */
  haze: Color;
  zenith: Color;
}

const look = (
  from: [number, number, number],
  sun: number,
  power: number,
  sky: number,
  ground: number,
  fill: number,
  night: number,
  haze: number,
  zenith: number
): Look => ({
  from: new Vector3(...from),
  sun: new Color(sun),
  power,
  sky: new Color(sky),
  ground: new Color(ground),
  fill,
  night,
  haze: new Color(haze),
  zenith: new Color(zenith),
});

const looks: Record<Daytime, Look> = {
  dawn: look(
    [32, 11, 10],
    0xffc3a0,
    2.5,
    0xd5dcfa,
    0xb79fa6,
    1.45,
    0.12,
    0xf7e3da,
    0xa9bfe4
  ),
  day: look(
    [-18, 34, 18],
    0xfff3df,
    2.6,
    0xe6efff,
    0xd8c9b0,
    1.6,
    0,
    0xebf2f6,
    0x9cc8e4
  ),
  golden: look(
    [-34, 11, 8],
    0xffb87e,
    2.7,
    0xdfd9ee,
    0xb08f80,
    1.55,
    0.12,
    0xf8dfc4,
    0x9aaed6
  ),
  night: look(
    [16, 26, 10],
    0xa9bcff,
    1.1,
    0x6b7fb8,
    0x3a3550,
    1.5,
    1,
    0x0c2238,
    0x030b16
  ),
};

/** A mix of two looks: how the light changes while the sun climbs or sinks. */
export interface Light {
  from: Daytime;
  to: Daytime;
  mix: number;
}

export const still = (daytime: Daytime): Light => ({
  from: daytime,
  to: daytime,
  mix: 0,
});

/** The light for a sun this many degrees above the horizon. */
export function lightFor(altitude: number, morning: boolean): Light {
  const low = morning ? "dawn" : "golden";
  return altitude > 4
    ? { from: low, to: "day", mix: MathUtils.smoothstep(altitude, 6, 20) }
    : { from: "night", to: low, mix: MathUtils.smoothstep(altitude, -8, 1) };
}

const copyOf = (a: Look): Look => ({
  ...a,
  from: a.from.clone(),
  sun: a.sun.clone(),
  sky: a.sky.clone(),
  ground: a.ground.clone(),
  haze: a.haze.clone(),
  zenith: a.zenith.clone(),
});

function blend(into: Look, a: Look, b: Look, t: number) {
  into.from.lerpVectors(a.from, b.from, t);
  into.sun.lerpColors(a.sun, b.sun, t);
  into.sky.lerpColors(a.sky, b.sky, t);
  into.ground.lerpColors(a.ground, b.ground, t);
  into.haze.lerpColors(a.haze, b.haze, t);
  into.zenith.lerpColors(a.zenith, b.zenith, t);
  into.power = MathUtils.lerp(a.power, b.power, t);
  into.fill = MathUtils.lerp(a.fill, b.fill, t);
  into.night = MathUtils.lerp(a.night, b.night, t);
}

const SWEEP = 1.6; // seconds

/** The interface is light glass by day and dark glass once the city lights up. */
type Glass = "light" | "dark";
export const glassFor = (night: number): Glass =>
  night > 0.35 ? "dark" : "light";

/** What the weather does to the light: 0 to 1 each */
export interface Veil {
  cloud: number;
  /** Rain and storm darken the sky further */
  gloom: number;
  /** A flash of lightning */
  flash: number;
}

/** Sun and sky. A new light sweeps in instead of jumping. */
export function createLight(
  scene: Scene,
  phone: boolean,
  night: { value: number },
  veil: Veil
) {
  const sky = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, {
    left: -27,
    right: 27,
    top: 20,
    bottom: -20,
    near: 1,
    far: 110,
  });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  scene.add(sky, sun);

  const now = copyOf(looks.day);
  let old = copyOf(now);
  const goal = copyOf(now);
  let progress = 1;

  const haze = new Color();
  const zenith = new Color();
  const grey = new Color();
  /** Clouds take the colour out of the sky, rain also takes the light */
  function overcast(into: Color, from: Color, share: number) {
    const { r, g, b } = from;
    const tone = r * 0.3 + g * 0.55 + b * 0.15;
    grey.setRGB(tone * 0.93, tone * 0.98, tone * 1.05);
    into
      .copy(from)
      .lerp(grey, share)
      .multiplyScalar(1 - veil.gloom * 0.45)
      .addScalar(veil.flash * 0.35);
  }

  function apply() {
    sun.position.copy(now.from);
    sun.color.copy(now.sun);
    sun.intensity = now.power * (1 - veil.cloud * 0.55 - veil.gloom * 0.25);
    // Shadows get soft under clouds
    sun.shadow.radius = 4 + veil.cloud * 7;
    sky.color.copy(now.sky);
    sky.groundColor.copy(now.ground);
    sky.intensity =
      now.fill * (1 + veil.cloud * 0.08 - veil.gloom * 0.22) + veil.flash * 3;
    night.value = now.night;
    overcast(haze, now.haze, veil.cloud * 0.75);
    overcast(zenith, now.zenith, veil.cloud * 0.85);
  }

  return {
    set({ from, to, mix }: Light, instant = false) {
      old = copyOf(now);
      blend(goal, looks[from], looks[to], mix);
      progress = instant ? 1 : 0;
      if (instant) {
        blend(now, goal, goal, 0);
        apply();
      }
    },
    /** True while the light is still moving. */
    update(seconds: number) {
      if (progress === 1) {
        apply();
        return false;
      }
      progress = Math.min(1, progress + seconds / SWEEP);
      blend(now, old, goal, MathUtils.smootherstep(progress, 0, 1));
      apply();
      return true;
    },
    sun,
    sky: () => ({ haze, zenith }),
    dispose: () => {
      sun.dispose();
      sky.dispose();
    },
  };
}
