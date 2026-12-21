import {
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  ShaderChunk,
  Vector2,
  Vector3,
  Vector4,
  type BufferGeometry,
  type Material,
  type MeshStandardMaterialParameters,
  type Object3D,
  type WebGLProgramParametersWithUniforms,
} from "three";
import type { CityScene } from "../core/types";
import { EDGE_FADE, edgeOf, NOISE } from "./edge";

interface Dress {
  /** Melts into the page towards the edges of the model */
  melts?: boolean;
  /** Extra shader code and what it needs */
  vertexHead?: string;
  vertex?: string;
  head?: string;
  /** Changes diffuseColor */
  color?: string;
  /** Changes normal */
  bump?: string;
  /** Adds to totalEmissiveRadiance */
  light?: string;
  /** Gets slick in the rain, with the lights of the city in the puddles */
  wets?: boolean;
  uniforms?: Record<string, { value: unknown }>;
}

/**
 * three.js turns its few shadow samples by a noise that is fixed to the screen,
 * so soft edges crawl whenever the camera drifts. Here they are more, and they
 * stay where they are.
 */
const STILL_SHADOWS = ShaderChunk.shadowmap_pars_fragment
  .replaceAll(/interleavedGradientNoise\( gl_FragCoord\.xy \)/g, "0.13")
  .replace(
    /shadow = \(\s*(?:texture\( shadowMap, vec3\( shadowCoord\.xy \+ vogelDiskSample\( \d, 5, phi \) \* radius, shadowCoord\.z \) \)[\s+]*){5}\) \* 0\.2;/,
    `shadow = 0.0;
    for (int i = 0; i < 12; i ++) {
      shadow += texture(shadowMap, vec3(shadowCoord.xy
        + vogelDiskSample(i, 12, phi) * radius, shadowCoord.z));
    }
    shadow /= 12.0;`
  );

/** Clay materials. `page` is the colour behind the canvas. */
export function createMaterials(
  pack: CityScene,
  accentColor: number,
  page: number
) {
  const { palette, beach, terraces = 0 } = pack;
  /** Shared by every shader: 0 by day, 1 at night, and the scene's clock */
  const night = { value: 0 };
  /** How much of it the lamps show, and what puts them out for a while */
  const lit = { value: 0 };
  const hush = { value: 0 };
  const clock = { value: 0 };
  /** Set by the weather: how wet the ground is, and the wind over the city */
  const wet = { value: 0 };
  const wind = { value: new Vector2() };
  /** A gust on top of it, for a moment */
  const gust = { value: 0 };
  /** Where the sunlight comes from */
  const sun = { value: new Vector3(0, 1, 0) };
  const { at, size } = edgeOf(pack);
  const frame = { value: new Vector4(...at, ...size) };
  // As the browser shows it, to mix after the conversion to screen colours
  const backdrop = { value: new Color(page).convertLinearToSRGB() };

  function dress<T extends Material>(material: T, look: Dress) {
    material.transparent = !!look.melts;
    // Without the uniforms: their values change, the program does not
    const key = JSON.stringify({ ...look, uniforms: undefined });
    material.customProgramCacheKey = () => key;
    material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, {
        uNight: lit,
        uTime: clock,
        uPage: backdrop,
        uWet: wet,
        uWind: wind,
        uSun: sun,
        uFrame: frame,
        ...look.uniforms,
      });
      const insert = (
        kind: "vertexShader" | "fragmentShader",
        after: string,
        code = ""
      ) => {
        shader[kind] = shader[kind].replace(after, `${after}\n${code}`);
      };
      insert(
        "vertexShader",
        "#include <common>",
        `varying vec3 vPlace; uniform float uTime; uniform vec2 uWind;
        ${look.vertexHead ?? ""}`
      );
      insert(
        "vertexShader",
        "#include <begin_vertex>",
        `#ifdef USE_INSTANCING
          vec3 origin = instanceMatrix[3].xyz;
        #else
          vec3 origin = vec3(0.0);
        #endif
        ${look.vertex ?? ""}`
      );
      insert(
        "vertexShader",
        "#include <project_vertex>",
        `vec4 placed = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          placed = instanceMatrix * placed;
        #endif
        vPlace = (modelMatrix * placed).xyz;`
      );
      insert(
        "fragmentShader",
        "#include <common>",
        `varying vec3 vPlace;
        uniform float uNight; uniform float uTime; uniform vec3 uPage;
        uniform float uWet; uniform vec2 uWind; uniform vec3 uSun;
        uniform vec4 uFrame;
        ${NOISE} ${look.head ?? ""}`
      );
      insert("fragmentShader", "#include <color_fragment>", look.color);
      insert("fragmentShader", "#include <normal_fragment_maps>", look.bump);
      insert(
        "fragmentShader",
        "#include <emissivemap_fragment>",
        look.light && `{ ${look.light} }`
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <shadowmap_pars_fragment>",
        STILL_SHADOWS
      );
      if (look.wets) {
        // Puddles where the ground is flat: darker, slick, and full of lights
        insert(
          "fragmentShader",
          "#include <roughnessmap_fragment>",
          `float flatness = smoothstep(0.8, 0.98,
              normalize(cross(dFdx(vPlace), dFdy(vPlace))).y);
          float puddle = uWet * flatness
            * smoothstep(0.25, 0.7, noise(vPlace.xz * 2.1));
          diffuseColor.rgb *= 1.0 - 0.3 * uWet;
          roughnessFactor = mix(roughnessFactor, 0.16, max(puddle, uWet * 0.35));`
        );
        insert(
          "fragmentShader",
          "#include <emissivemap_fragment>",
          `{ float column = noise(vec2(vPlace.x * 3.4, vPlace.z * 0.7));
            float ripple = 0.7 + 0.3 * sin(vPlace.z * 26.0 + uTime * 3.0
              + noise(vPlace.xz * 6.0) * 6.0);
            vec3 hue = 0.55 + 0.45 * cos(6.283 * (floor(column * 7.0) / 7.0
              + vec3(0.0, 0.36, 0.62)));
            totalEmissiveRadiance += mix(vec3(1.0, 0.68, 0.34), hue, ${NEON})
              * puddle * ripple * uNight * smoothstep(0.35, 0.75, column) * ${LIGHTS}
              // Hills have no windows to mirror
              * (1.0 - smoothstep(0.15, 0.5, vPlace.y));
          }`
        );
      }
      if (look.melts) {
        insert("fragmentShader", "#include <colorspace_fragment>", EDGE_FADE);
      }
    };
    return material;
  }

  /** How much the water shows of the city lights at night */
  const GLOW = (palette.glow ?? 0.35).toFixed(2);
  /** And how much of them a wet street mirrors */
  const LIGHTS = (0.55 * Math.min(1, (palette.glow ?? 0.35) / 0.35)).toFixed(2);
  const NEON = (palette.neon ?? 0.15).toFixed(2);

  const clay = (
    color: number | string,
    options: MeshStandardMaterialParameters = {},
    look: Dress = {}
  ) =>
    dress(
      new MeshStandardMaterial({
        color,
        roughness: 0.92,
        metalness: 0.04,
        ...options,
      }),
      look
    );

  const own: Material[] = [];
  /** The rice terraces shine: turned up by an easter egg */
  const gleam = { value: 0 };
  const color = (hex: string) => ({ value: new Color(hex) });

  /** Painted parts bring their colours and lamps along, see paint() */
  const painted: Dress = {
    vertexHead: "attribute float lamp; varying float vLamp;",
    vertex: "vLamp = lamp;",
    head: "varying float vLamp;",
    light: "totalEmissiveRadiance += diffuseColor.rgb * uNight * vLamp;",
  };

  const materials = {
    // Sand, streets and grass on one soft surface
    land: clay(
      0xffffff,
      {},
      {
        melts: true,
        wets: true,
        vertexHead: `attribute float shore; varying float vShore;
          ${terraces ? "attribute vec2 rung; varying vec2 vRung;" : ""}`,
        vertex: `vShore = shore; ${terraces ? "vRung = rung;" : ""}`,
        head: `varying float vShore; ${terraces ? "varying vec2 vRung;" : ""}
          uniform vec3 uGround; uniform vec3 uHill; uniform vec3 uSand;
          uniform vec3 uCliff; uniform vec2 uBeach; uniform float uGleam; float paddy = 0.0;`,
        color: `float patches = noise(vPlace.xz * 0.9) - 0.5;
          vec3 grass = uHill * (0.94 + 0.16 * smoothstep(0.2, 3.2, vPlace.y)
            + patches * 0.12);
          diffuseColor.rgb = mix(uGround, grass,
            smoothstep(0.02, 0.34, vPlace.y + patches * 0.1));
          float beach = smoothstep(-1.35, -1.15, vShore + patches * 0.12)
            * (1.0 - smoothstep(0.1, 0.4, vPlace.y))
            * smoothstep(uBeach.x, uBeach.x + 0.8, vPlace.x)
            * (1.0 - smoothstep(uBeach.y - 0.8, uBeach.y, vPlace.x));
          diffuseColor.rgb = mix(diffuseColor.rgb, uSand, beach);
          diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(-0.5, -0.1, vShore);
          vec3 up_ = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
          ${
            terraces
              ? `// Flooded fields between low walls of earth, step by step
          float onHill = smoothstep(0.85, 1.1, vRung.x) * smoothstep(0.35, 0.65,
            vRung.y + patches * 0.35);
          float share = fract(vRung.x);
          float soft = fwidth(vRung.x) * 0.7 + 0.01;
          float level_ = smoothstep(0.0, soft, share)
            * (1.0 - smoothstep(0.68 - soft, 0.68 + soft, share));
          float bund = level_ * smoothstep(0.56 - soft, 0.56 + soft, share);
          float story = floor(vRung.x);
          float field = noise(vec2(story * 7.3,
            floor(vPlace.x * 0.45 + sin(vPlace.z) * 0.5)));
          paddy = onHill * level_ * (1.0 - bund) * step(0.4, field);
          vec3 rice = mix(vec3(0.33, 0.62, 0.16), vec3(0.56, 0.75, 0.2),
            hash(vec2(story, 3.0)));
          rice *= 0.92 + 0.14 * sin(vPlace.x * 34.0) * sin(vPlace.z * 34.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, rice, onHill * level_);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.26, 0.42, 0.14),
            onHill * (1.0 - level_));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.62, 0.6),
            paddy * 0.8);
          // Young plants stand in the water
          diffuseColor.rgb = mix(diffuseColor.rgb, rice, paddy
            * smoothstep(0.5, 0.9, sin(vPlace.x * 30.0) * sin(vPlace.z * 30.0)));
          // Jungle ends below the bare rim of the volcano
          float bare = smoothstep(4.5, 5.3, vPlace.y + patches * 0.9);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.36, 0.31, 0.27),
            vec3(0.55, 0.47, 0.4), noise(vec2(vPlace.x * 5.0, vPlace.y * 2.0))), bare);`
              : ""
          }
          ${
            palette.cliff
              ? `float steep = (1.0 - smoothstep(0.45, 0.72, up_.y))
            * smoothstep(-0.7, -0.35, vShore);
          diffuseColor.rgb = mix(diffuseColor.rgb, uCliff
            * (0.84 + 0.26 * noise(vec2(vPlace.x * 2.0, vPlace.y * 7.0))), steep);`
              : ""
          }`,
        light: terraces
          ? `// The sky in the water, and gold when the sun is low
            float low = 1.0 - smoothstep(0.25, 0.6, normalize(uSun).y);
            float gleam = noise(vPlace.xz * 1.4 + uTime * 0.12);
            totalEmissiveRadiance += paddy * (1.0 - uNight * 0.85)
              * mix(vec3(0.1, 0.16, 0.2), vec3(0.85, 0.5, 0.2), low + uGleam)
              * (0.35 + 0.5 * gleam + uGleam * 1.4
                * smoothstep(0.4, 1.0, sin(vPlace.x * 0.9 - uTime * 3.0)));`
          : undefined,
        uniforms: {
          uGleam: gleam,
          uCliff: color(palette.cliff ?? palette.stone),
          uGround: color(palette.ground),
          uHill: color(palette.hill),
          uSand: color(palette.sand),
          uBeach: { value: beach },
        },
      }
    ),
    // Turquoise over sand, deeper further out, with foam that comes and goes
    sea: clay(
      0xffffff,
      { roughness: 0.42, metalness: 0 },
      {
        melts: true,
        vertexHead: "attribute float shore; varying float vShore;",
        vertex: "vShore = shore;",
        head: `varying float vShore; uniform vec3 uShore; uniform vec3 uDeep;
          float swell(vec2 p) {
            return noise(p * vec2(0.7, 1.9) + vec2(uTime * 0.16, -uTime * 0.22))
              + 0.5 * noise(p * vec2(1.7, 4.1) - vec2(uTime * 0.2, uTime * 0.3));
          }`,
        color: `float swellHere = swell(vPlace.xz);
          diffuseColor.rgb = mix(uShore, uDeep,
            smoothstep(-0.3, 4.2, vShore + (swellHere - 0.75) * 0.7));
          float chop = length(uWind);
          float reach = -0.34 + 0.16 * sin(uTime * 0.55 + vPlace.x * 0.35)
            + (noise(vPlace.xz * 1.8) - 0.5) * 0.3;
          float foam = 1.0 - smoothstep(0.05, 0.2, abs(vShore - reach));
          float behind = 1.0 - smoothstep(0.02, 0.1, abs(vShore - reach - 0.55));
          foam = max(foam, behind * 0.45 * noise(vPlace.xz * 3.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), foam * 0.8);
          foam = smoothstep(0.86, 1.05, swellHere * (0.72 + chop * 0.35))
            * smoothstep(1.2, 2.4, vShore) * min(1.0, chop);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), foam * 0.5);
          diffuseColor.a *= smoothstep(reach - 0.16, reach + 0.04, vShore);`,
        light: `// The lights of the shore, long and shaky on the water
          float lane = noise(vec2(vPlace.x * 2.6, vPlace.z * 0.25));
          float shake = noise(vec2(vPlace.x * 3.0, vPlace.z * 9.0 - uTime * 1.6));
          totalEmissiveRadiance += vec3(1.0, 0.62, 0.26) * uNight * ${GLOW}
            * smoothstep(0.55, 0.85, lane) * smoothstep(0.35, 0.8, shake)
            * (1.0 - smoothstep(0.4, 3.4, vShore));`,
        bump: `float step_ = 0.08;
          vec3 tilt = vec3(
            swell(vPlace.xz) - swell(vPlace.xz + vec2(step_, 0.0)), 1.1,
            swell(vPlace.xz) - swell(vPlace.xz + vec2(0.0, step_)));
          normal = normalize((viewMatrix * vec4(tilt, 0.0)).xyz);`,
        uniforms: { uShore: color(palette.shore), uDeep: color(palette.deep) },
      }
    ),
    street: clay(palette.street, {}, { melts: true, wets: true }),
    quay: clay(palette.stone, {}, { melts: true }),
    // The colour of an instance is its roof. Walls, windows and the courtyard
    // come from the position on the block.
    block: clay(
      0xffffff,
      {},
      {
        melts: true,
        vertexHead: `attribute float part; attribute float along;
          varying float vPart; varying float vAlong; varying float vRise;
          // The same for the whole house: a hash of it must not differ by a hair
          flat varying vec2 vBlock;`,
        vertex: `vPart = part; vAlong = along; vRise = position.y;
          vBlock = origin.xz;`,
        head: `varying float vPart; varying float vAlong; varying float vRise;
          flat varying vec2 vBlock;
          uniform vec3 uWalls[${palette.walls.length}]; uniform vec3 uYard; float lit;`,
        color: `float shade = hash(vBlock) - 0.5;
          vec3 wall = uWalls[int(hash(vBlock * 1.7) * ${(palette.walls.length - 0.01).toFixed(2)})] * (1.0 + shade * 0.1);
          // Windows, until they get too small to draw
          vec2 cell = vec2(vAlong / 0.155, (vPlace.y - 0.07) / 0.165);
          vec2 size = fwidth(cell) * 0.8 + 0.02;
          vec2 from = abs(fract(cell) - 0.5);
          float pane = (1.0 - smoothstep(0.24 - size.x, 0.24 + size.x, from.x))
            * (1.0 - smoothstep(0.28 - size.y, 0.28 + size.y, from.y));
          pane = mix(pane, 0.27, smoothstep(0.35, 0.9, max(size.x, size.y)));
          float isWall = 1.0 - smoothstep(0.0, 0.35, vPart);
          pane *= isWall * step(0.07, vPlace.y);
          lit = pane * step(0.52, hash(floor(cell) + vBlock * 3.1));
          wall = mix(wall, vec3(0.16, 0.22, 0.28), pane * 0.62);
          // Balconies under the windows, a cornice and a row of shops
          float rail = 1.0 - smoothstep(0.03, 0.09 + size.y,
            abs(fract(cell.y) - 0.12));
          wall *= 1.0 - 0.16 * rail * isWall;
          wall = mix(wall, vec3(0.97, 0.94, 0.88),
            smoothstep(0.86, 0.89, vRise) * 0.75);
          wall *= 1.0 - 0.3 * (1.0 - smoothstep(0.1, 0.13, vPlace.y));
          vec3 roof = diffuseColor.rgb * (0.94 + 0.12 * noise(vPlace.xz * 9.0));
          roof = mix(vec3(0.9, 0.8, 0.68), roof,
            smoothstep(1.0, 1.12, vPart));
          diffuseColor.rgb = mix(wall, roof, smoothstep(0.3, 0.9, vPart));
          diffuseColor.rgb = mix(diffuseColor.rgb, uYard,
            smoothstep(1.4, 1.6, vPart));
          // Less light reaches the foot of a wall
          diffuseColor.rgb *= 0.74 + 0.26 * smoothstep(0.0, 0.4, vPlace.y);
          diffuseColor.rgb *= 1.0 - 0.32 * uNight;`,
        light: `totalEmissiveRadiance += vec3(1.0, 0.66, 0.3) * lit
          * smoothstep(0.1, 0.8, uNight) * 1.5;`,
        uniforms: {
          uWalls: { value: palette.walls.map((hex) => new Color(hex)) },
          uYard: color(palette.courtyard),
        },
      }
    ),
    /** Trees and everything that lives in the city */
    life: clay(0xffffff, { vertexColors: true }, { ...painted, melts: true }),
    tree: clay(
      0xffffff,
      { vertexColors: true },
      {
        ...painted,
        melts: true,
        vertex: `vLamp = lamp;
          float gust = 0.6 + 0.4 * sin(uTime * 1.9 + origin.x * 0.6 + origin.z);
          vec2 bend = uWind * (0.12 + 0.1 * gust)
            + vec2(sin(uTime * 1.3 + origin.x * 0.6 + origin.z) * 0.03, 0.0);
          transformed.xz += bend * position.y * position.y;`,
      }
    ),
    landmark: clay(0xffffff, { vertexColors: true }, painted),
    /** Lamps and signs that also shine a little by day */
    neon: clay(
      0xffffff,
      { vertexColors: true, roughness: 0.5 },
      {
        ...painted,
        melts: true,
        light: `totalEmissiveRadiance += diffuseColor.rgb
          * (0.12 + uNight * vLamp);`,
      }
    ),

    // Aircraft and the station
    stone: clay(palette.stone),
    /** Wires, masts and rails that run out of the model */
    iron: clay(0x2a3340, { roughness: 0.6 }, { melts: true }),
    white: clay(0xf6f5f1, { side: DoubleSide }),
    trim: clay(0xc65d3b, { side: DoubleSide }),
    navy: clay(0x2b3a55, { roughness: 0.4 }),
    dark: clay(0x2a3340, { roughness: 0.6 }),
    panel: clay(
      0x2456e6,
      { roughness: 0.5, metalness: 0.2 },
      { light: "totalEmissiveRadiance += diffuseColor.rgb * uNight * 0.5;" }
    ),
    beacon: new MeshBasicMaterial({ color: 0xff3b30, transparent: true }),
    /** Headlights on the street */
    glow: dress(
      new MeshBasicMaterial({
        color: 0xffd795,
        vertexColors: true,
        depthWrite: false,
      }),
      {
        melts: true,
        color: `diffuseColor.a *= 0.32 * smoothstep(0.15, 0.8, uNight);`,
      }
    ),
    wake: dress(
      new MeshBasicMaterial({ vertexColors: true, depthWrite: false }),
      {
        melts: true,
        color: "diffuseColor.a *= 0.4 * (1.0 - uNight * 0.6);",
      }
    ),
    cloud: clay(
      0xffffff,
      { emissive: 0x8fa0b4, emissiveIntensity: 0.25 },
      { melts: true }
    ),
    blur: new MeshBasicMaterial({
      color: 0x6f7680,
      transparent: true,
      opacity: 0.16,
      side: DoubleSide,
      depthWrite: false,
    }),
  };

  return {
    materials,
    /**
     * A material for one landmark with a light show of its own. `code` is GLSL
     * that adds to totalEmissiveRadiance. It knows vPlace, vLamp, uTime, uNight
     * and what `uniforms` brings along.
     */
    showpiece(
      code: string,
      uniforms: Record<string, { value: unknown }>,
      options: MeshStandardMaterialParameters = {}
    ) {
      const types = Object.entries(uniforms).map(([name, { value }]) => {
        const type =
          value instanceof Color || value instanceof Vector3 ? "vec3" : "float";
        return `uniform ${type} ${name};`;
      });
      const material = clay(
        0xffffff,
        { vertexColors: true, ...options },
        {
          ...painted,
          head: `${painted.head} ${types.join(" ")}`,
          light: `${painted.light} ${code}`,
          uniforms,
        }
      );
      own.push(material);
      return material;
    },
    /** Materials beyond the shared ones, to be freed with them */
    own,
    dress,
    wet,
    wind,
    gust,
    sun,
    gleam,
    palette,
    accentColor,
    night,
    lit,
    hush,
    clock,
    backdrop,
    frame,
    /** Adds one piece to a parent. */
    add(
      parent: Object3D,
      geometry: BufferGeometry,
      material: Material | Material[],
      [x, y, z]: [number, number, number] = [0, 0, 0],
      shadow = true
    ) {
      const mesh = new Mesh(geometry, material);
      mesh.position.set(x, y, z);
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      parent.add(mesh);
      return mesh;
    },
  };
}

export type Kit = ReturnType<typeof createMaterials>;
