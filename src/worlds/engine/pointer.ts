import type { Stage } from "./stage";

interface Options {
  surface: HTMLCanvasElement;
  scene: Stage;
  signal: AbortSignal;
  /** True while the scene fills the screen */
  isWorld: () => boolean;
  onMove: () => void;
  /** A mouse over the scene. Null when it leaves. */
  onPoint: (event: PointerEvent | null) => void;
  onTap: (event: PointerEvent) => void;
  /** Every move of a drag */
  onDrag: (event: PointerEvent) => void;
}

/**
 * Drag to look around. On the page a finger only turns the city sideways, so it
 * can still scroll. In full screen it moves both ways, and two fingers or the
 * wheel zoom.
 */
export function followPointer(options: Options) {
  const { surface, scene, signal, isWorld, onMove, onPoint, onTap, onDrag } =
    options;
  const fingers = new Map<number, { x: number; y: number }>();
  let spread = 0;
  let pinched = false;
  let drag: {
    fromX: number;
    fromY: number;
    yaw: number;
    pitch: number;
    active: boolean;
  } | null = null;

  const distance = () => {
    const [a, b] = [...fingers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void
  ) => surface.addEventListener(type, listener, { signal });

  on("pointerdown", (event) => {
    if (event.button !== 0) return;
    const { clientX: x, clientY: y, pointerId } = event;
    fingers.set(pointerId, { x, y });
    if (isWorld()) surface.setPointerCapture(pointerId);
    if (fingers.size === 2) {
      spread = distance();
      pinched = true;
      drag = null;
      return;
    }
    const isTouch = event.pointerType === "touch";
    drag = {
      fromX: x,
      fromY: y,
      yaw: scene.goal.yaw,
      pitch: scene.goal.pitch,
      active: !isTouch || isWorld(),
    };
    if (!isTouch) surface.setPointerCapture(pointerId);
  });

  on("pointermove", (event) => {
    const { clientX: x, clientY: y, pointerId } = event;
    if (fingers.has(pointerId)) fingers.set(pointerId, { x, y });
    if (fingers.size === 2 && isWorld()) {
      const now = distance();
      if (spread > 0) scene.zoom(now / spread);
      spread = now;
      onMove();
    } else if (drag) {
      const dx = x - drag.fromX;
      const dy = y - drag.fromY;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          drag = null;
          return;
        }
        drag.active = true;
        surface.setPointerCapture(pointerId);
      }
      if (scene.riding()) {
        // A tap may tremble. A real drag takes over from the ride, right here.
        if (Math.hypot(dx, dy) < 6) return;
        scene.leave();
        const { yaw, pitch } = scene.goal;
        Object.assign(drag, { fromX: x, fromY: y, yaw, pitch });
        return onMove();
      }
      onDrag(event);
      scene.look(drag.yaw - dx * 0.005, drag.pitch + dy * 0.003);
      onMove();
    } else if (event.pointerType === "mouse") {
      const box = surface.getBoundingClientRect();
      scene.glance(
        1 - ((x - box.left) / box.width) * 2,
        ((y - box.top) / box.height) * 2 - 1
      );
      onPoint(event);
    }
  });

  const lift = (event: PointerEvent) => {
    fingers.delete(event.pointerId);
    if (fingers.size === 0) pinched = false;
  };
  on("pointerup", (event) => {
    const tapped =
      drag &&
      !pinched &&
      Math.hypot(event.clientX - drag.fromX, event.clientY - drag.fromY) < 6;
    drag = null;
    lift(event);
    if (tapped) onTap(event);
  });
  // The browser takes the pointer over when a finger scrolls the page
  on("pointercancel", (event) => {
    drag = null;
    lift(event);
  });
  on("pointerleave", (event) => {
    if (drag || event.pointerType !== "mouse") return;
    scene.glance(0, 0);
    onPoint(null);
  });
  surface.addEventListener(
    "wheel",
    (event) => {
      if (!isWorld()) return;
      event.preventDefault();
      scene.zoom(Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0016)));
      onMove();
    },
    { signal, passive: false }
  );
}
