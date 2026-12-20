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
} from "three";
import type { CityPack } from "@/scenes/types";

interface Dress {
  /** How much of its own colour it gives off at night, as if lit from below */
  glow?: number;
  /** Fades out towards the edges of the model, so it melts into the page */
  fade?: boolean;
  /** How much of the tint of each instance it takes on */
  tint?: number;
}

/** Matte model materials. The page theme only decides the accent colour. */
export function createMaterials(
  palette: CityPack["palette"],
  accentColor: number
) {
  /** Shared by every shader: 0 by day, 1 at night, and the scene's clock */
  const night = { value: 0 };
  const clock = { value: 0 };

  function dress(
    material: MeshStandardMaterial,
    { glow = 0, fade, tint = 1 }: Dress
  ) {
    material.transparent = !!fade;
    material.customProgramCacheKey = () =>
      `${glow}${fade}${tint}${material.name}`;
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { uNight: night, uTime: clock });
      const insert = (
        kind: "vertexShader" | "fragmentShader",
        after: string,
        code: string
      ) => {
        shader[kind] = shader[kind].replace(after, `${after}\n${code}`);
      };
      insert("vertexShader", "#include <common>", "varying vec3 vPlace;");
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
        "varying vec3 vPlace; uniform float uNight; uniform float uTime;"
      );
      if (tint < 1) {
        insert(
          "fragmentShader",
          "#include <color_fragment>",
          `diffuseColor.rgb = mix(diffuse, diffuseColor.rgb, ${tint.toFixed(2)});`
        );
      }
      if (glow) {
        insert(
          "fragmentShader",
          "#include <emissivemap_fragment>",
          `totalEmissiveRadiance += diffuseColor.rgb * uNight * ${glow.toFixed(2)};`
        );
      }
      if (fade) {
        insert(
          "fragmentShader",
          "#include <color_fragment>",
          `diffuseColor.a *= (1.0 - smoothstep(14.0, 23.0, abs(vPlace.x)))
            * (1.0 - smoothstep(4.6, 9.6, vPlace.z))
            * smoothstep(-19.0, -14.5, vPlace.z);`
        );
      }
    };
    return material;
  }

  const matte = (
    color: number | string,
    options: MeshStandardMaterialParameters = {},
    look: Dress = {}
  ) =>
    dress(
      new MeshStandardMaterial({
        color,
        roughness: 0.9,
        flatShading: true,
        ...options,
      }),
      look
    );

  const sea = matte(0xffffff, { name: "sea", roughness: 0.35 }, { fade: true });
  const compile = sea.onBeforeCompile;
  sea.onBeforeCompile = (shader, renderer) => {
    compile.call(sea, shader, renderer);
    Object.assign(shader.uniforms, {
      uShore: { value: new Color(palette.shore) },
      uDeep: { value: new Color(palette.deep) },
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        "varying vec3 vPlace;",
        "varying vec3 vPlace; attribute float depth; varying float vDepth;"
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvDepth = depth;"
      );
    // Turquoise over sand, cobalt further out, a line of foam and some glitter
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "varying vec3 vPlace;",
        `varying vec3 vPlace; varying float vDepth;
        uniform vec3 uShore; uniform vec3 uDeep;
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
        }`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb = mix(uShore, uDeep, smoothstep(0.1, 4.6, vDepth));
        vec2 swell = vPlace.xz * vec2(0.8, 2.6);
        float ripple = noise(swell + vec2(uTime * 0.25, -uTime * 0.18))
          * noise(swell * 2.3 - vec2(uTime * 0.2, uTime * 0.35));
        float foam = 1.0 - smoothstep(0.0, 0.16,
          abs(vDepth - 0.34 - 0.12 * sin(uTime * 0.8 + vPlace.x * 1.1)));
        diffuseColor.rgb += (smoothstep(0.42, 0.75, ripple) * 0.4 + foam * 0.5)
          * (1.0 - uNight * 0.75);`
      );
  };

  const materials = {
    ground: matte(palette.ground, {}, { fade: true }),
    sand: matte(palette.sand, {}, { fade: true }),
    sea,
    wall: matte(palette.wall, {}, { fade: true, glow: 0.05, tint: 0.25 }),
    // White, because every block brings its own tint
    roof: matte(0xffffff, {}, { fade: true, glow: 0.04 }),
    courtyard: matte(palette.courtyard, {}, { fade: true }),
    hill: matte(0xffffff, {}, { fade: true }),
    tree: matte(palette.tree, {}, { fade: true }),
    stone: matte(palette.stone, {}, { glow: 0.22 }),
    // Coloured panes, set per vertex
    glazed: matte(
      0xffffff,
      { vertexColors: true, roughness: 0.35 },
      { glow: 0.9 }
    ),
    silver: matte(0xe3e9ec, { roughness: 0.35, metalness: 0.1 }, { glow: 0.3 }),
    white: matte(0xf6f5f1, { side: DoubleSide }, { glow: 0.12 }),
    trim: matte(0xc4622d, { side: DoubleSide }, { glow: 0.12 }),
    navy: matte(0x2b3a55, { roughness: 0.4 }),
    dark: matte(0x23272e, { roughness: 0.5 }),
    panel: matte(0x2346ff, { roughness: 0.5, metalness: 0.2 }, { glow: 0.5 }),
    accent: new MeshBasicMaterial({ color: accentColor }),
    window: new MeshBasicMaterial({
      color: 0xffd795,
      transparent: true,
      depthWrite: false,
    }),
    beacon: new MeshBasicMaterial({ color: 0xff3b30, transparent: true }),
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
