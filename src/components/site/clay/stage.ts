import {
  Color,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
} from "three";
import { isDark, onTheme } from "../theme";
import { createModel, type ModelName } from "./models";

/** Puts a small clay model into `host`. Returns the way to take it down. */
export function mountClay(host: HTMLElement, name: ModelName) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 30);
  camera.position.set(0, 2.15, 6.6);
  camera.lookAt(0, 1.14, 0);
  const glow = { value: 0 };
  const material = new MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.78,
  });
  // The lamps in the models shine after dark
  material.onBeforeCompile = (shader) => {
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
  const { group, pose } = createModel(name, material);
  const floor = new Mesh(new PlaneGeometry(8, 8), new ShadowMaterial());
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const sky = new HemisphereLight();
  const sun = new DirectionalLight();
  sun.position.set(-2.6, 5, 3.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, {
    left: -2.4,
    right: 2.4,
    top: 3,
    bottom: -2,
    far: 12,
  });
  scene.add(group, floor, sky, sun);

  const theme = () => {
    const dark = isDark();
    sky.color = new Color(dark ? "#8fb2dc" : "#ffffff");
    sky.groundColor = new Color(dark ? "#26313d" : "#cdb99a");
    sky.intensity = dark ? 2 : 2.1;
    sun.color = new Color(dark ? "#cfe0ff" : "#fff3dc");
    sun.intensity = dark ? 2.1 : 2.4;
    floor.material.opacity = dark ? 0.4 : 0.2;
    glow.value = dark ? 0.9 : 0.12;
  };

  const goal = { x: 0, y: 0 };
  let time = 0;
  let clicked = -Infinity;
  let frame = 0;
  let last = 0;
  let visible = false;
  const draw = () => {
    pose(time, time - clicked);
    renderer.render(scene, camera);
  };
  const step = (now: number) => {
    const passed = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += passed;
    const near = 1 - Math.exp(-5 * passed);
    group.rotation.y = MathUtils.lerp(group.rotation.y, goal.x * 0.55, near);
    group.rotation.x = MathUtils.lerp(group.rotation.x, goal.y * 0.12, near);
    draw();
    frame = requestAnimationFrame(step);
  };
  /** Runs only while somebody can see it */
  const run = () => {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden || calm) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    draw();
  });
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  const events = new AbortController();
  const { signal } = events;
  document.addEventListener("visibilitychange", run, { signal });
  window.addEventListener(
    "pointermove",
    (event) => {
      const { left, top, width, height } = host.getBoundingClientRect();
      const part = (offset: number) => MathUtils.clamp(offset / 700, -1, 1);
      goal.x = part(event.clientX - left - width / 2);
      goal.y = part(event.clientY - top - height / 2);
    },
    { signal, passive: true }
  );
  host.addEventListener(
    "click",
    () => {
      // Not again while it is busy
      if (!calm && time - clicked > 5) clicked = time;
    },
    { signal }
  );
  const stopTheme = onTheme(() => {
    theme();
    draw();
  });
  theme();
  resize.observe(host);
  seen.observe(host);

  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    resize.disconnect();
    seen.disconnect();
    stopTheme();
    scene.traverse((item) => {
      if (item instanceof Mesh) item.geometry.dispose();
    });
    material.dispose();
    floor.material.dispose();
    sun.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
