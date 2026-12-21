import {
  Camera,
  Color,
  DoubleSide,
  HalfFloatType,
  Mesh,
  NearestFilter,
  NoBlending,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type Material,
  type Object3D,
  type WebGLRenderer,
} from "three";
import { EDGE_SHARE, NOISE } from "./edge";
import type { Kit } from "./materials";

/** Further away than anything in the scene */
const NOWHERE = 300;

/**
 * The city as a technical drawing. One pass writes the normals and distances of
 * everything, a second one draws a line wherever they jump. The materials and
 * lights of the city are never touched, so turning it off is just that.
 */
export function createBlueprint(renderer: WebGLRenderer, kit: Kit) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const target = new WebGLRenderTarget(size.x, size.y, {
    type: HalfFloatType,
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    samples: 4,
  });
  target.texture.name = "blueprint";

  const survey = new ShaderMaterial({
    name: "blueprint-survey",
    side: DoubleSide,
    blending: NoBlending,
    uniforms: { uFrame: kit.frame },
    vertexShader: `varying vec3 vPlace; varying vec3 vFacing; varying float vAway;
      void main() {
        mat4 own = modelMatrix;
        #ifdef USE_INSTANCING
          own = own * instanceMatrix;
        #endif
        vec4 placed = own * vec4(position, 1.0);
        vPlace = placed.xyz;
        vec3 stretch = vec3(dot(own[0].xyz, own[0].xyz),
          dot(own[1].xyz, own[1].xyz), dot(own[2].xyz, own[2].xyz));
        vFacing = mat3(viewMatrix) * mat3(own) * (normal / max(stretch, 1e-6));
        vec4 seen = viewMatrix * placed;
        vAway = -seen.z;
        gl_Position = projectionMatrix * seen;
      }`,
    fragmentShader: `varying vec3 vPlace; varying vec3 vFacing; varying float vAway;
      uniform vec4 uFrame;
      ${NOISE}
      float line(float at, float wide) {
        float soft = max(fwidth(at), 1e-5);
        float off = abs(fract(at - 0.5) - 0.5) / soft;
        // Lines that would run into each other fade out instead
        return (1.0 - smoothstep(wide, wide + 1.0, off)) * (1.0 - smoothstep(0.16, 0.42, soft));
      }
      void main() {
        ${EDGE_SHARE}
        float here = 1.0 - smoothstep(0.6, 0.98, edge);
        if (here <= 0.0) discard;
        float low = 1.0 - smoothstep(0.02, 0.12, abs(vPlace.y));
        float heights = line(vPlace.y / 0.36, 0.4) * (1.0 - low);
        float plan = max(line(vPlace.x / 2.0, 0.4), line(vPlace.z / 2.0, 0.4)) * low;
        vec3 facing = normalize(vFacing + vec3(0.0, 0.0, 1e-5));
        gl_FragColor = vec4(facing.xy * here, max(heights * 0.6, plan * 0.75) * here,
          mix(${NOWHERE.toFixed(1)}, vAway, here));
      }`,
  });

  const drawing = new ShaderMaterial({
    name: "blueprint-drawing",
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uSurvey: { value: target.texture },
      uTexel: { value: new Vector2(1 / size.x, 1 / size.y) },
      uGrid: { value: 48 },
    },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D uSurvey; uniform vec2 uTexel;
      uniform float uGrid;
      void main() {
        vec4 here = texture2D(uSurvey, vUv);
        vec4 a = texture2D(uSurvey, vUv + vec2(uTexel.x, 0.0));
        vec4 b = texture2D(uSurvey, vUv - vec2(uTexel.x, 0.0));
        vec4 c = texture2D(uSurvey, vUv + vec2(0.0, uTexel.y));
        vec4 d = texture2D(uSurvey, vUv - vec2(0.0, uTexel.y));
        float turns = length(a.xy - b.xy) + length(c.xy - d.xy);
        // The second difference, so a plane seen from the side stays empty
        float jumps = (abs(a.w + b.w - 2.0 * here.w) + abs(c.w + d.w - 2.0 * here.w))
          / max(here.w, 1.0);
        float edge = smoothstep(0.25, 1.1, turns) * 0.62;
        edge = max(edge, smoothstep(0.004, 0.022, jumps));
        vec2 paper = gl_FragCoord.xy / uGrid;
        vec2 near = abs(fract(paper) - 0.5) * uGrid;
        vec2 far_ = abs(fract(paper / 5.0) - 0.5) * uGrid * 5.0;
        float grid = max(step(uGrid * 0.5 - 0.6, max(near.x, near.y)) * 0.045,
          step(uGrid * 2.5 - 0.8, max(far_.x, far_.y)) * 0.075);
        vec3 navy = mix(vec3(0.022, 0.075, 0.17), vec3(0.035, 0.125, 0.26), vUv.y);
        float solid = 1.0 - smoothstep(120.0, 280.0, here.w);
        vec3 color = navy + vec3(0.02, 0.06, 0.1) * (0.5 + here.y) * solid;
        color += vec3(0.35, 0.8, 1.0) * grid * (1.0 - solid * 0.7);
        color = mix(color, vec3(0.2, 0.62, 0.86), here.z * 0.42);
        color = mix(color, vec3(0.5, 0.93, 1.0), edge * 0.92);
        gl_FragColor = vec4(color, 1.0);
      }`,
  });
  const sheet = new Mesh(new PlaneGeometry(2, 2), drawing);
  sheet.name = "blueprint-sheet";
  sheet.frustumCulled = false;
  const paper = new Scene();
  paper.add(sheet);
  const flat = new Camera();
  const oldColor = new Color();

  const drawn = { calls: 0, triangles: 0 };

  return {
    /** What the city itself took to draw, without the sheet on top */
    drawn,
    render(scene: Scene, camera: Camera) {
      renderer.getDrawingBufferSize(size);
      if (target.width !== size.x || target.height !== size.y) {
        target.setSize(size.x, size.y);
        drawing.uniforms.uTexel.value.set(1 / size.x, 1 / size.y);
      }
      drawing.uniforms.uGrid.value = 48 * renderer.getPixelRatio();
      // Rain, wakes and beams of light have no edges to draw
      const hidden: Object3D[] = [];
      scene.traverse((object) => {
        const { material } = object as Mesh;
        if (!object.visible || !material) return;
        const isAir = [material]
          .flat()
          .some((one: Material) => !one.depthWrite);
        if (isAir) hidden.push(object);
      });
      hidden.forEach((object) => (object.visible = false));

      const { shadowMap } = renderer;
      const shadows = shadowMap.autoUpdate;
      const alpha = renderer.getClearAlpha();
      renderer.getClearColor(oldColor);
      shadowMap.autoUpdate = false;
      scene.overrideMaterial = survey;
      renderer.setClearColor(0x000000, NOWHERE);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      drawn.calls = renderer.info.render.calls;
      drawn.triangles = renderer.info.render.triangles;
      renderer.setRenderTarget(null);
      renderer.setClearColor(oldColor, alpha);
      scene.overrideMaterial = null;
      shadowMap.autoUpdate = shadows;
      hidden.forEach((object) => (object.visible = true));
      renderer.render(paper, flat);
    },
    dispose() {
      target.dispose();
      survey.dispose();
      drawing.dispose();
      sheet.geometry.dispose();
    },
  };
}

export type Blueprint = ReturnType<typeof createBlueprint>;
