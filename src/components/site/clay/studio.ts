import {
  Color,
  DirectionalLight,
  HemisphereLight,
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

/** The camera, the light and the clay that all the small models share */
export function createStudio(draw: () => void) {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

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
  scene.add(floor, sky, sun);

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

  theme();
  const stopTheme = onTheme(() => {
    theme();
    draw();
  });

  return {
    renderer,
    scene,
    camera,
    material,
    floor,
    sun,
    dispose() {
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
    },
  };
}
