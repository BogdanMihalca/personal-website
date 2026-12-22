import {
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Material,
} from "three";
import { playIfEnabled } from "../sound/foley";
import { createRocket } from "./models";
import { isDark } from "../theme";
import { createStudio } from "./studio";

const { clamp, damp, smoothstep } = MathUtils;

/** The ship's canvas reaches past the square of the pad, for its flame */
const ABOVE = 0.25;
const TALL = 1.75;
/** Units of the model that fit into the square, and the width of the fins */
const UNITS = 3.08;
const FINS = 0.95;
const IGNITION = 0.8; // seconds
const REST = 0.36; // where the ship stands on the pad
/** Below this there is no margin to fly in: the ship waits on the nearest pad */
const NARROW = 1180;

type Phase = "parked" | "ignition" | "climb" | "cruise" | "landing";

/**
 * The rocket of /work. It stands on its pad until the page scrolls, lifts off,
 * comes down the right margin next to what one reads, and lands on the pad at
 * the end of the page. Back at the top it lands where it started. There is one
 * ship: the pad it is not on stands empty. On narrow screens and without motion
 * it does not fly, and stands on whichever pad is in view.
 *
 * One renderer draws two pictures: the pad, which is part of the page, and the
 * ship, a small canvas over the page that only ever moves by transform. Both
 * use the same camera, so nothing jumps when the ship leaves the pad.
 */
export function mountLaunch(host: HTMLElement) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pads = [host];
  const last = document.querySelector<HTMLElement>("[data-landing]");
  if (last) {
    pads.push(last);
    last.dataset.ready = "true"; // shows it, and makes room for it
  }

  const studio = createStudio(() => draw());
  const { renderer, scene, camera, material, floor } = studio;
  const rocket = createRocket(material);
  const { group, ship, flame, tower, target, pad, arm } = rocket;
  scene.add(group);
  const fire = new MeshBasicMaterial({
    vertexColors: true,
    // The bright core, drawn last, shows through the outer flame
    depthWrite: false,
  });
  flame.material = fire;
  // Up in the air it still throws its shadow on the pad
  const shadow = new MeshStandardMaterial({
    colorWrite: false,
    depthWrite: false,
  });
  const skin = new Map<Mesh, Material>();
  ship.traverse((item) => {
    if (item instanceof Mesh) skin.set(item, item.material as Material);
  });

  const picture = (name: string) => {
    const canvas = document.createElement("canvas");
    canvas.className = name;
    canvas.setAttribute("aria-hidden", "true");
    return { canvas, context: canvas.getContext("2d")! };
  };
  const ground = picture("pad-view");
  const flight = picture("ship-view");
  host.append(ground.canvas);
  if (!calm) document.body.append(flight.canvas);

  let size = 0; // the square of the pad, in pixels
  let phase: Phase = "parked";
  let home = 0; // the pad it stands on, left last or is about to land on
  let shown = -1; // the pad that is drawn
  let since = 0; // seconds in this phase
  let time = 0;
  let puff = Infinity; // seconds since the pad was last hit by the flame
  let throttle = 0;
  let tilt = 0;
  let scale = 1;
  let grounded = calm; // no flights with the scroll
  let lane = { x: 0, room: 0, scale: 0 };
  /** Where the projects end on the page. Above it the ship keeps to its lane. */
  let worksEnd = 0;
  let frame = 0;
  let before = 0;
  let quiet = 0; // frames in a row with nothing to see
  // The middle of the ship on the page, not on the screen
  const at = { x: 0, y: 0, vx: 0, vy: 0 };
  const pointer = { x: 0, y: 0 };

  const middle = (index: number) => {
    const { left, top } = pads[index].getBoundingClientRect();
    return { x: left + scrollX + size / 2, y: top + scrollY + size / 2 };
  };

  /** The free strip beside the work, and how large the ship may be in it */
  const measure = () => {
    const width = document.documentElement.clientWidth;
    grounded = calm || width < NARROW;
    const items = [
      ...document.querySelectorAll(".work-list > article > *"),
    ].map((item) => item.getBoundingClientRect());
    const edge = Math.max(0, ...items.map(({ right }) => right));
    worksEnd = scrollY + Math.max(0, ...items.map(({ bottom }) => bottom));
    const room = width - edge;
    const fins = (FINS / UNITS) * size;
    const fit = clamp((room - 16) / fins, 0, 0.8);
    lane = {
      x: edge + Math.min(room / 2, 120),
      room: clamp((Math.min(room, 240) - fins * fit) / 2 - 8, 0, 34),
      scale: grounded || fit < 0.34 ? 0 : fit,
    };
  };

  /** Behind the ship: a soft trail, and after dark the light of the flame */
  const trail = (side: number, share: number) => {
    const { context } = flight;
    const push = clamp(throttle, 0, 1) * share;
    if (push < 0.05) return;
    const dark = isDark();
    // The nozzle, seen from the front
    const x = side / 2;
    const y = (ABOVE + 0.855) * side;
    const long = (0.3 + 0.42 * push) * side;
    context.save();
    context.globalCompositeOperation = "destination-over";
    const smoke = context.createLinearGradient(0, y, 0, y + long);
    const tint = dark ? "255 190 130" : "255 255 255";
    smoke.addColorStop(0, `rgb(${tint} / ${(dark ? 0.3 : 0.75) * push})`);
    smoke.addColorStop(1, `rgb(${tint} / 0)`);
    context.fillStyle = smoke;
    context.beginPath();
    context.moveTo(x - side * 0.03, y);
    context.quadraticCurveTo(x - side * 0.1, y + long / 2, x - side * 0.05, y + long);
    context.lineTo(x + side * 0.05, y + long);
    context.quadraticCurveTo(x + side * 0.1, y + long / 2, x + side * 0.03, y);
    context.fill();
    if (dark) {
      const far = side * 0.42;
      const middleY = y + side * 0.12;
      const glow = context.createRadialGradient(x, middleY, 0, x, middleY, far);
      glow.addColorStop(0, `rgb(255 158 74 / ${0.42 * push})`);
      glow.addColorStop(0.45, `rgb(255 140 66 / ${0.14 * push})`);
      glow.addColorStop(1, "rgb(255 130 60 / 0)");
      context.fillStyle = glow;
      context.fillRect(0, middleY - far, side, far * 2);
    }
    context.restore();
  };

  const draw = () => {
    if (!size) return;
    const ratio = renderer.getPixelRatio();
    const side = size * ratio;
    const flying = phase !== "parked" && phase !== "ignition";
    const put = (view: typeof ground, from: number, height: number) => {
      renderer.render(scene, camera);
      view.context.clearRect(0, 0, side, height);
      view.context.drawImage(
        renderer.domElement,
        ...([0, from, side, height, 0, 0, side, height] as const)
      );
    };

    // The pad, with the ship as long as it stands there
    const box = pads[shown].getBoundingClientRect();
    if (box.bottom > 0 && box.top < innerHeight) {
      const base = middle(shown);
      const unit = size / UNITS;
      const up = flying ? (base.y - at.y) / unit : 0;
      const aside = flying ? (at.x - base.x) / unit : 0;
      for (const part of [pad, floor]) part.visible = true;
      tower.visible = shown === 0;
      target.visible = shown === 1;
      ship.visible = home === shown && up < 5;
      ship.position.set(aside, REST + Math.max(0, up), 0);
      skin.forEach((own, mesh) => (mesh.material = flying ? shadow : own));
      flame.visible = !flying && throttle > 0.02;
      rocket.smoke(puff, 2.6);
      rocket.gas(Infinity, 1);
      put(ground, ABOVE * side, side);
    }
    flight.canvas.hidden = !flying;
    if (!flying) return;

    // The ship alone. Its place on the screen is up to the browser.
    for (const part of [pad, floor, tower, target]) part.visible = false;
    rocket.smoke(Infinity, 1);
    ship.visible = true;
    ship.position.set(0, REST, 0);
    skin.forEach((own, mesh) => (mesh.material = own));
    flame.visible = true;
    // Close over the pad the gas would come out below it
    const below = middle(home).y - at.y;
    const clear = below < 0 || below > size * 0.62;
    rocket.gas(clear && throttle > 0.3 ? time % 0.9 : Infinity, 0.9);
    put(flight, 0, TALL * side);
    trail(side, clear ? 1 : clamp(below / (size * 0.62), 0, 1));
    flight.canvas.style.transform = `translate3d(${(at.x - scrollX - size / 2).toFixed(1)}px, ${(at.y - scrollY - size * (0.5 + ABOVE)).toFixed(1)}px, 0) rotate(${tilt.toFixed(3)}rad) scale(${scale.toFixed(3)})`;
  };

  const enter = (next: Phase) => {
    phase = next;
    since = 0;
  };

  /** The pad to be on at this point of the page, if any */
  const wanted = () => {
    if (scrollY < (home === 0 && phase === "parked" ? 90 : 50)) return 0;
    if (pads.length < 2) return null;
    const { top, bottom } = pads[1].getBoundingClientRect();
    return top + size * 0.75 < innerHeight && bottom > 0 ? 1 : null;
  };

  /** The pad one is closer to */
  const nearest = () =>
    pads.length > 1 &&
    scrollY + innerHeight / 2 > (middle(0).y + middle(1).y) / 2
      ? 1
      : 0;
  /** Where it does not fly, it simply stands on the pad in view */
  const settle = () => {
    home = shown = nearest();
    phase = "parked";
    throttle = 0;
    Object.assign(at, middle(home), { vx: 0, vy: 0 });
    pads[shown].append(ground.canvas);
    draw();
  };

  const fly = (passed: number) => {
    if (
      grounded &&
      (phase === "parked" || phase === "cruise") &&
      nearest() !== home
    )
      settle();
    // A tap still sends it up, and then it comes back to the same pad
    const goal = grounded ? home : wanted();
    const view = innerHeight;
    const strength = size / 288;
    since += passed;
    puff += passed;
    const old = { vx: at.vx, vy: at.vy };

    if (phase === "parked") {
      Object.assign(at, middle(home), { vx: 0, vy: 0 });
      throttle = damp(throttle, 0, 9, passed);
      tilt = 0;
      scale = 1;
      if (goal !== home) {
        const { top, bottom } = pads[home].getBoundingClientRect();
        if (bottom > size * 0.3 && top < view - size * 0.3) enter("ignition");
        else {
          // Nobody saw it go: it comes in from the edge
          at.y = scrollY + (home === 0 ? -size : view + size);
          enter("cruise");
        }
      }
    } else if (phase === "ignition") {
      if (puff > 2) puff = 0;
      Object.assign(at, middle(home), { vx: 0, vy: 0 });
      // The engine catches, holds it down for a moment, and lets go
      throttle = smoothstep(since, 0.1, IGNITION) * 0.9;
      if (since > IGNITION) enter("climb");
    } else if (phase === "climb") {
      // Heavy at first: the push grows as the fuel burns off
      const push = (90 + 1150 * smoothstep(since, 0, 1.3)) * strength;
      at.vy -= push * passed;
      at.vx += (home === 0 ? 34 : -34) * since * strength * passed;
      throttle = damp(throttle, 1.15, 5, passed);
      if (
        at.y - scrollY < -size * 0.9 ||
        since > 3 ||
        (home === 1 && at.y < middle(1).y - size * 0.3)
      )
        enter("cruise");
    } else {
      if (phase === "cruise" && goal !== null) {
        home = goal;
        enter("landing");
      } else if (phase === "landing" && goal === null) enter("cruise");
      const end = middle(home);
      const landing = phase === "landing";
      let x = lane.x + Math.sin(scrollY / 430 + time * 0.4) * lane.room;
      let y =
        scrollY +
        (lane.scale
          ? view * (0.34 + 0.2 * clamp(scrollY / 4000, 0, 1)) +
            Math.sin(time * 1.3) * 5
          : -size);
      // It never crosses the projects: beside them it goes up or down its lane,
      // and it changes sides above the page or below the last project
      const offLane = Math.abs(lane.x - at.x) > lane.room + 30;
      if (!landing && offLane && lane.scale)
        y = at.y > worksEnd ? worksEnd + size : scrollY - size;
      const low = Math.min(worksEnd + size * 0.8, end.y - size * 0.4);
      if (landing && (home === 0 || at.y > low)) {
        // First over the pad, then straight down
        x = end.x;
        const above = size * (home === 0 ? 0.7 : 0.34);
        y = end.y - clamp((Math.abs(x - at.x) - 6) * 1.1, 0, above);
      } else if (landing) {
        x = lane.x;
        y = end.y - size * 0.35;
      }
      const far = Math.hypot(x - at.x, y - at.y);
      // After a jump on the page it does not cross everything in between
      if (far > view * 1.6) {
        at.y = scrollY + (y > at.y ? -size : view + size * 0.6);
        if (!landing && lane.scale) at.x = lane.x;
      }
      const speed = landing
        ? clamp((y - at.y) * 1.9, -620, 560)
        : clamp((y - at.y) * 3.4, -1700, 1700);
      // The last bit at a steady walk, so it touches down and never hovers
      const sink =
        landing && y === end.y && y > at.y ? Math.max(speed, 26) : speed;
      at.vx = damp(at.vx, clamp((x - at.x) * 2.4, -520, 520), 4.5, passed);
      at.vy = damp(at.vy, sink, 6, passed);
      const near = landing ? 1 - smoothstep(far, size * 0.25, size * 1.5) : 0;
      scale = damp(
        scale,
        MathUtils.lerp(lane.scale || 0.6, 1, near),
        landing ? 6 : 2.2,
        passed
      );
      // Falling costs no fuel. Braking and hovering do.
      const pull = (at.vy - old.vy) / Math.max(passed, 0.001);
      throttle = damp(
        throttle,
        clamp(0.42 - pull / 1500 - at.vy / 2600 + near * 0.2, 0.06, 1.15),
        8,
        passed
      );
      if (landing && end.y - at.y < size * 0.4 && Math.abs(x - at.x) < 20)
        if (puff > 2.4) puff = 0;
      if (landing && end.y - at.y < 0.8 && Math.abs(end.x - at.x) < 2)
        enter("parked");
    }

    if (phase !== "parked" && phase !== "ignition") {
      at.x += at.vx * passed;
      at.y += at.vy * passed;
      if (phase === "landing" && Math.abs(middle(home).x - at.x) < 4)
        at.y = Math.min(at.y, middle(home).y);
      // It leans into where it goes, as the engine only pushes along the ship
      const push = (at.vx - old.vx) / Math.max(passed, 0.001);
      tilt = damp(
        tilt,
        clamp(push / 1500 + at.vx / 1300, -0.42, 0.42),
        5,
        passed
      );
    }
  };

  const step = (now: number) => {
    frame = requestAnimationFrame(step);
    // Hovering beside somebody who reads, half the frames will do
    const idle = phase === "cruise" && Math.hypot(at.vx, at.vy) < 14;
    quiet = idle ? quiet + 1 : 0;
    if (quiet > 60 && quiet % 2) return;
    const passed = Math.min(0.05, (now - before) / 1000);
    before = now;
    time += passed;
    fly(passed);

    const near = phase === "cruise" ? nearest() : home;
    if (near !== shown) {
      shown = near;
      pads[shown].append(ground.canvas);
    }
    group.rotation.y = damp(group.rotation.y, pointer.x * 0.55, 5, passed);
    group.rotation.x = damp(group.rotation.x, pointer.y * 0.1, 5, passed);
    if (phase !== "parked") ship.rotation.y += passed * 0.5;
    const out = phase === "parked" && home === 0 ? 0 : 1.45;
    arm.rotation.y = damp(arm.rotation.y, out, 4, passed);
    const flicker = 1 + Math.sin(time * 47) * 0.07 + Math.sin(time * 83) * 0.05;
    // Close to the pad there is only room for a short flame
    const base = middle(home);
    const over =
      Math.abs(base.x - at.x) < size * 0.3 ? base.y - at.y : Infinity;
    const space =
      0.03 + Math.max(0, over < -size ? Infinity : over) / (size / UNITS);
    flame.scale.set(
      0.75 + throttle * 0.35,
      Math.min(space, (0.12 + throttle * 0.95) * flicker),
      0.75 + throttle * 0.35
    );
    // Shakes as long as it is held down
    ship.rotation.z =
      phase === "ignition" ? Math.sin(time * 70) * 0.006 * throttle : 0;
    draw();
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (document.hidden || calm) return;
    before = performance.now();
    frame = requestAnimationFrame(step);
  };

  const resize = () => {
    const width = host.clientWidth;
    if (width && width !== size) {
      size = width;
      const height = TALL * size;
      renderer.setSize(size, height, false);
      camera.setViewOffset(size, size, 0, -ABOVE * size, size, height);
      const ratio = renderer.getPixelRatio();
      ground.canvas.width = ground.canvas.height = size * ratio;
      flight.canvas.width = size * ratio;
      flight.canvas.height = height * ratio;
      flight.canvas.style.width = `${size}px`;
      flight.canvas.style.height = `${height}px`;
      flight.canvas.style.transformOrigin = `50% ${(100 * (0.5 + ABOVE)) / TALL}%`;
    }
    measure();
    if (calm) settle();
    else draw();
  };
  shown = 0;
  const watch = new ResizeObserver(resize);
  watch.observe(host);
  watch.observe(document.body);

  const events = new AbortController();
  const { signal } = events;
  document.addEventListener("visibilitychange", run, { signal });
  if (calm)
    window.addEventListener(
      "scroll",
      () => nearest() !== home && settle(),
      { signal, passive: true }
    );
  window.addEventListener(
    "pointermove",
    (event) => {
      const { left, top } = pads[home].getBoundingClientRect();
      const part = (offset: number) => clamp(offset / 700, -1, 1);
      pointer.x = part(event.clientX - left - size / 2);
      pointer.y = part(event.clientY - top - size / 2);
    },
    { signal, passive: true }
  );
  for (const item of pads)
    item.addEventListener(
      "click",
      () => {
        if (calm || phase !== "parked") return;
        playIfEnabled("launch");
        enter("ignition");
      },
      { signal }
    );
  run();

  return () => {
    cancelAnimationFrame(frame);
    events.abort();
    watch.disconnect();
    // The stage only knows what is in the scene now
    skin.forEach((own, mesh) => (mesh.material = own));
    fire.dispose();
    shadow.dispose();
    ground.canvas.remove();
    flight.canvas.remove();
    delete last?.dataset.ready;
    studio.dispose();
  };
}
