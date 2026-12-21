import {
  AdditiveBlending,
  Color,
  ConeGeometry,
  DoubleSide,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  RingGeometry,
  SphereGeometry,
  Vector3,
  type Object3D,
} from "three";

export interface Burst {
  at: Vector3;
  count: number;
  colors: string[];
  /** Upwards and sideways, in units a second */
  up?: number;
  out?: number;
  /** Pulls back down. Negative lets things float up. */
  gravity?: number;
  life?: number;
  size?: number;
  /** Shines by itself, like embers. Otherwise it is lit, like steam. */
  glow?: boolean;
  /** Seconds over which they set off, instead of all at once */
  over?: number;
  /** Around `at` */
  spread?: number;
  /** Carried by the wind, 0 to 1 */
  drift?: number;
}

interface Particle extends Required<Omit<Burst, "count" | "colors">> {
  start: number;
  speed: Vector3;
  color: Color;
  phase: number;
}

const MOST = 420;

/** Short things that happen after a click: steam, sparks, rings and beams. */
export function createEffects(scene: Object3D, wind: { x: number; y: number }) {
  let now = 0;
  const ball = new SphereGeometry(1, 8, 6);
  const pools = [false, true].map((glow) => {
    const mesh = new InstancedMesh(
      ball,
      glow
        ? new MeshBasicMaterial({ color: 0xffffff, fog: false })
        : new MeshStandardMaterial({
            color: 0xffffff,
            roughness: 1,
            emissive: 0x8fa0b4,
            emissiveIntensity: 0.3,
          }),
      MOST
    );
    mesh.name = glow ? "fx-sparks" : "fx-steam";
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.setColorAt(0, new Color());
    scene.add(mesh);
    return { mesh, living: [] as Particle[] };
  });

  interface Task {
    start: number;
    seconds: number;
    step: (share: number, time: number) => void;
    end?: () => void;
  }
  let tasks: Task[] = [];
  /** Calls `step` every frame with 0 to 1, and always once with 1 */
  function during(
    seconds: number,
    step: Task["step"],
    { delay = 0, end }: { delay?: number; end?: () => void } = {}
  ) {
    tasks.push({ start: now + delay, seconds, step, end });
  }

  function burst(options: Burst) {
    const { count, colors, ...rest } = options;
    const full = {
      up: 1,
      out: 0.4,
      gravity: 0,
      life: 2,
      size: 0.08,
      glow: false,
      over: 0,
      spread: 0.1,
      drift: 0,
      ...rest,
    };
    const { living } = pools[Number(full.glow)];
    for (let i = 0; i < count && living.length < MOST; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const out = full.out * Math.sqrt(Math.random());
      living.push({
        ...full,
        at: full.at
          .clone()
          .add(
            new Vector3(
              (Math.random() - 0.5) * 2 * full.spread,
              0,
              (Math.random() - 0.5) * 2 * full.spread
            )
          ),
        start: now + (i / count) * full.over,
        life: full.life * (0.7 + Math.random() * 0.6),
        size: full.size * (0.6 + Math.random() * 0.8),
        speed: new Vector3(
          Math.cos(angle) * out,
          full.up * (0.7 + Math.random() * 0.6),
          Math.sin(angle) * out
        ),
        color: new Color(colors[i % colors.length]),
        phase: Math.random() * 7,
      });
    }
  }

  const circle = new RingGeometry(0.93, 1, 56).rotateX(-Math.PI / 2);
  /** Rings that widen on the ground, on the water or in the air */
  function ring({
    at,
    color = "#ffffff",
    radius = 2,
    life = 2.2,
    count = 2,
    strength = 0.7,
  }: {
    at: Vector3;
    color?: string;
    radius?: number;
    life?: number;
    count?: number;
    strength?: number;
  }) {
    for (let i = 0; i < count; i += 1) {
      const wave = new Mesh(
        circle,
        new MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: DoubleSide,
        })
      );
      wave.name = "fx-ring";
      wave.position.copy(at);
      scene.add(wave);
      during(
        life,
        (share) => {
          wave.scale.setScalar(0.05 + radius * (1 - (1 - share) ** 2));
          wave.material.opacity = share ? strength * (1 - share) : 0;
        },
        {
          delay: i * 0.45,
          end: () => {
            scene.remove(wave);
            wave.material.dispose();
          },
        }
      );
    }
  }

  const cone = new ConeGeometry(1, 1, 24, 1, true)
    .rotateX(Math.PI)
    .translate(0, 0.5, 0);
  /** A searchlight into the sky */
  function beam({
    at,
    color = "#ffd795",
    height = 7,
    width = 0.7,
    life = 5,
    sway = 0.35,
    phase = 0,
    strength = 0.3,
  }: {
    at: Vector3;
    color?: string;
    height?: number;
    width?: number;
    life?: number;
    sway?: number;
    phase?: number;
    strength?: number;
  }) {
    const light = new Mesh(
      cone,
      new MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        fog: false,
      })
    );
    light.name = "fx-beam";
    light.position.copy(at);
    light.scale.set(width, height, width);
    scene.add(light);
    during(
      life,
      (share, time) => {
        light.rotation.set(
          Math.sin(time * 0.9 + phase) * sway,
          0,
          Math.cos(time * 0.7 + phase) * sway
        );
        light.material.opacity =
          strength * Math.min(1, share * 8, (1 - share) * 5);
      },
      {
        end: () => {
          scene.remove(light);
          light.material.dispose();
        },
      }
    );
  }

  const place = new Matrix4();
  const at = new Vector3();
  const size = new Vector3();
  const upright = new Quaternion();
  return {
    burst,
    ring,
    beam,
    during,
    isBusy: () =>
      tasks.length > 0 || pools.some(({ living }) => living.length > 0),
    update(time: number) {
      now = time;
      const due = tasks;
      tasks = [];
      for (const task of due) {
        if (time < task.start) {
          tasks.push(task);
          continue;
        }
        const share = MathUtils.clamp((time - task.start) / task.seconds, 0, 1);
        task.step(share, time);
        if (share < 1) tasks.push(task);
        else task.end?.();
      }
      for (const pool of pools) {
        const { mesh } = pool;
        if (!pool.living.length && !mesh.count) continue;
        pool.living = pool.living.filter(
          ({ start, life }) => time < start + life
        );
        let shown = 0;
        for (const bit of pool.living) {
          const age = time - bit.start;
          if (age < 0) continue;
          const share = age / bit.life;
          at.copy(bit.at).addScaledVector(bit.speed, age);
          at.y -= 0.5 * bit.gravity * age * age;
          at.x +=
            Math.sin(age * 2.4 + bit.phase) * 0.06 + wind.x * bit.drift * age;
          at.z += wind.y * bit.drift * age;
          const grown = bit.glow
            ? 1 - share ** 3
            : Math.sin(Math.min(1, share * 1.02 + 0.06) * Math.PI);
          size.setScalar(Math.max(0.0001, bit.size * grown));
          mesh.setMatrixAt(shown, place.compose(at, upright, size));
          mesh.setColorAt(shown, bit.color);
          shown += 1;
        }
        mesh.count = shown;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
      }
    },
    dispose() {
      tasks.forEach(({ end }) => end?.());
      tasks = [];
      circle.dispose();
      cone.dispose();
      for (const { mesh } of pools) mesh.dispose();
    },
  };
}

export type Effects = ReturnType<typeof createEffects>;
