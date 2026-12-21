import { MathUtils } from "three";
import { createModel, type ModelName } from "./models";
import { createStudio } from "./studio";

/** Puts a small clay model into `host`. Returns the way to take it down. */
export function mountClay(
  host: HTMLElement,
  name: Exclude<ModelName, "rocket">
) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const studio = createStudio(() => draw());
  const { renderer, scene, camera, material } = studio;
  host.append(renderer.domElement);
  const { group, pose } = createModel(name, material);
  scene.add(group);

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
    // It also turns away as the page scrolls past
    const turn = goal.x * 0.55 + MathUtils.clamp(scrollY / 420, 0, 1.4);
    group.rotation.y = MathUtils.lerp(group.rotation.y, turn, near);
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
  resize.observe(host);
  seen.observe(host);

  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    resize.disconnect();
    seen.disconnect();
    studio.dispose();
  };
}
