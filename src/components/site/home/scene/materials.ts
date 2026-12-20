import {
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type BufferGeometry,
  type Material,
  type MeshStandardMaterialParameters,
  type Object3D,
  type WebGLProgramParametersWithUniforms,
} from "three";
import type { CityPack } from "@/scenes/types";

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
  uniforms?: Record<string, { value: unknown }>;
}

const NOISE = `
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = smoothstep(0.0, 1.0, fract(p));
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x),
      f.y
    );
  }`;

/** Clay materials. `page` is the colour behind the canvas. */
export function createMaterials(
  { palette, beach }: CityPack,
  accentColor: number,
  page: number
) {
  /** Shared by every shader: 0 by day, 1 at night, and the scene's clock */
  const night = { value: 0 };
  const clock = { value: 0 };
  // As the browser shows it, to mix after the conversion to screen colours
  const backdrop = { value: new Color(page).convertLinearToSRGB() };

  function dress<T extends Material>(material: T, look: Dress) {
    material.transparent = !!look.melts;
    material.customProgramCacheKey = () => JSON.stringify(look);
    material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, {
        uNight: night,
        uTime: clock,
        uPage: backdrop,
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
        `varying vec3 vPlace; uniform float uTime; ${look.vertexHead ?? ""}`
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
        ${NOISE} ${look.head ?? ""}`
      );
      insert("fragmentShader", "#include <color_fragment>", look.color);
      insert("fragmentShader", "#include <normal_fragment_maps>", look.bump);
      insert("fragmentShader", "#include <emissivemap_fragment>", look.light);
      if (look.melts) {
        // First the colour of the page, like haze, then nothing at all
        insert(
          "fragmentShader",
          "#include <colorspace_fragment>",
          `float edge = pow(
              pow(abs(vPlace.x + 4.5) / 32.0, 2.7)
                + pow(abs(vPlace.z + 4.0) / 14.0, 2.7),
              1.0 / 2.7
            ) + (noise(vPlace.xz * 0.35) - 0.5) * 0.12;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, uPage,
            smoothstep(0.62, 0.98, edge));
          gl_FragColor.a *= 1.0 - smoothstep(0.8, 1.0, edge);`
        );
      }
    };
    return material;
  }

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
        vertexHead: "attribute float shore; varying float vShore;",
        vertex: "vShore = shore;",
        head: `varying float vShore;
          uniform vec3 uGround; uniform vec3 uHill; uniform vec3 uSand;
          uniform vec2 uBeach;`,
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
          diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(-0.5, -0.1, vShore);`,
        uniforms: {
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
          float reach = -0.34 + 0.16 * sin(uTime * 0.55 + vPlace.x * 0.35)
            + (noise(vPlace.xz * 1.8) - 0.5) * 0.3;
          float foam = 1.0 - smoothstep(0.05, 0.2, abs(vShore - reach));
          float behind = 1.0 - smoothstep(0.02, 0.1, abs(vShore - reach - 0.55));
          foam = max(foam, behind * 0.45 * noise(vPlace.xz * 3.0));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), foam * 0.8);
          diffuseColor.a *= smoothstep(reach - 0.16, reach + 0.04, vShore);`,
        bump: `float step_ = 0.08;
          vec3 tilt = vec3(
            swell(vPlace.xz) - swell(vPlace.xz + vec2(step_, 0.0)), 1.1,
            swell(vPlace.xz) - swell(vPlace.xz + vec2(0.0, step_)));
          normal = normalize((viewMatrix * vec4(tilt, 0.0)).xyz);`,
        uniforms: { uShore: color(palette.shore), uDeep: color(palette.deep) },
      }
    ),
    street: clay(palette.street, {}, { melts: true }),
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
          varying vec2 vBlock;`,
        vertex: `vPart = part; vAlong = along; vRise = position.y;
          vBlock = origin.xz;`,
        head: `varying float vPart; varying float vAlong; varying float vRise;
          varying vec2 vBlock;
          uniform vec3 uWalls[4]; uniform vec3 uYard; float lit;`,
        color: `float shade = hash(vBlock) - 0.5;
          vec3 wall = uWalls[int(hash(vBlock * 1.7) * 3.99)] * (1.0 + shade * 0.1);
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
          float wind = sin(uTime * 1.3 + origin.x * 0.6 + origin.z) * 0.035;
          transformed.x += wind * position.y * position.y;`,
      }
    ),
    landmark: clay(0xffffff, { vertexColors: true }, painted),

    // Aircraft, the station and the launch pad
    stone: clay(palette.stone),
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
    palette,
    accentColor,
    night,
    clock,
    backdrop,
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
