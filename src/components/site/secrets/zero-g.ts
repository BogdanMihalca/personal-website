/** Words that come loose: labels, tags, buttons and headings */
const LOOSE =
  "h1, h2, h3, .btn, .chip, .label, .meta, .text-link, ul[aria-label] li";
const MAX = 70;
const SECONDS = 20; // then gravity comes back by itself
const MAX_SPEED = 2200; // pixels a second

const tokens = [
  "--page",
  "--surface",
  "--line",
  "--ink",
  "--body",
  "--muted",
  "--accent",
  "--accent-soft",
  "--roof-ink",
];
const copied = [
  "color",
  "font-family",
  "font-size",
  "font-weight",
  "font-stretch",
  "font-style",
  "letter-spacing",
  "line-height",
  "text-transform",
  // Sections change these for their own buttons
  "display",
  "padding",
  "gap",
  "border-radius",
] as const;

interface Body {
  original: HTMLElement;
  piece: HTMLElement;
  visibility: string;
  width: number;
  height: number;
  /** Centre, speed, angle */
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  held: boolean;
}

let stop: (() => void) | undefined;
let flushFinish: (() => void) | undefined;

/** Lets the words on screen float. A second call, or Escape, puts them back. */
export function toggleZeroG() {
  if (stop) {
    stop();
    return;
  }
  flushFinish?.();
  stop = start();
}

/** A copy that looks the same outside its section. The original keeps its place. */
function copyOf(original: HTMLElement, { width, height }: DOMRect) {
  const piece = original.cloneNode(true) as HTMLElement;
  const style = getComputedStyle(original);
  for (const name of [...tokens, ...copied]) {
    piece.style.setProperty(name, style.getPropertyValue(name));
  }
  const parts = original.querySelectorAll("*");
  [...piece.querySelectorAll("*")].forEach((part, i) => {
    if (getComputedStyle(parts[i]).display === "none") part.remove();
  });
  Object.assign(piece.style, {
    position: "absolute",
    inset: "0 auto auto 0",
    boxSizing: "border-box",
    width: `${Math.ceil(width) + 1}px`,
    height: `${height}px`,
    margin: "0",
    transition: "none",
    cursor: "grab",
    pointerEvents: "auto",
    touchAction: "none",
    userSelect: "none",
    willChange: "transform",
  });
  for (const part of [piece, ...piece.querySelectorAll<HTMLElement>("*")]) {
    part.removeAttribute("id");
    part.removeAttribute("popovertarget");
    part.setAttribute("draggable", "false");
    if (part.matches("a, button")) part.tabIndex = -1;
  }
  return piece;
}

const draw = ({ piece, x, y, width, height, angle }: Body) => {
  piece.style.transform = `translate(${x - width / 2}px, ${y - height / 2}px) rotate(${angle}rad)`;
};

function start() {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const path = location.pathname;
  const previousFocus =
    document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
  const layer = document.createElement("div");
  layer.className = "zero-g";
  layer.dataset.lenisPrevent = "";
  const pieces = document.createElement("div");
  pieces.setAttribute("aria-hidden", "true");
  const restore = document.createElement("button");
  restore.type = "button";
  restore.className = "btn btn-primary";
  restore.textContent = "Restore gravity (Esc)";
  layer.append(pieces, restore);

  const bodies: Body[] = [];
  const random = (size: number) => (calm ? 0 : (Math.random() - 0.5) * size);
  for (const original of document.querySelectorAll<HTMLElement>(LOOSE)) {
    if (bodies.length === MAX) break;
    const box = original.getBoundingClientRect();
    const onScreen =
      box.width > 4 &&
      box.height > 4 &&
      box.width < innerWidth * 0.95 &&
      box.top > 0 &&
      box.bottom < innerHeight &&
      box.left >= 0 &&
      box.right <= innerWidth;
    if (
      !onScreen ||
      original.closest("dialog, [aria-hidden=true]") ||
      !(
        original.checkVisibility?.({
          opacityProperty: true,
          visibilityProperty: true,
        }) ?? true
      ) ||
      bodies.some((body) => body.original.contains(original))
    ) {
      continue;
    }
    const piece = copyOf(original, box);
    pieces.append(piece);
    bodies.push({
      original,
      piece,
      visibility: original.style.visibility,
      width: box.width,
      height: box.height,
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      vx: random(90),
      vy: random(90),
      angle: 0,
      spin: random(0.5),
      held: false,
    });
  }
  for (const { original } of bodies) original.style.visibility = "hidden";
  document.body.append(layer);
  restore.focus({ preventScroll: true });

  const events = new AbortController();
  const { signal } = events;
  for (const body of bodies) holdable(body, signal);
  layer.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.target === restore) stop?.();
    },
    { capture: true, signal }
  );
  addEventListener("station:navigate", () => stop?.(), { signal });
  addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        stop?.();
      }
    },
    { signal }
  );

  const landing = setTimeout(() => stop?.(), SECONDS * 1000);
  let last = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    if (location.pathname !== path) {
      stop?.();
      return;
    }
    const seconds = Math.min(0.032, (now - last) / 1000);
    last = now;
    move(bodies, seconds, calm);
    bodies.forEach(draw);
    frame = requestAnimationFrame(step);
  });

  return () => {
    stop = undefined;
    clearTimeout(landing);
    cancelAnimationFrame(frame);
    events.abort();
    restore.remove();
    let timer = 0;
    const finishEvents = new AbortController();
    const finish = () => {
      clearTimeout(timer);
      finishEvents.abort();
      if (flushFinish === finish) flushFinish = undefined;
      for (const { original, visibility } of bodies) {
        if (visibility) original.style.visibility = visibility;
        else original.style.removeProperty("visibility");
        if (!original.getAttribute("style")) original.removeAttribute("style");
      }
      layer.remove();
      if (
        location.pathname === path &&
        previousFocus?.isConnected &&
        (document.activeElement === document.body || !document.activeElement)
      ) {
        previousFocus.focus({ preventScroll: true });
      }
    };
    if (calm || location.pathname !== path) {
      finish();
      return;
    }
    flushFinish = finish;
    addEventListener("station:navigate", finish, {
      signal: finishEvents.signal,
    });
    // Everything glides home, wherever the page has been scrolled to
    for (const body of bodies) {
      const home = body.original.getBoundingClientRect();
      body.piece.style.transition =
        "transform 450ms cubic-bezier(0.34, 1.35, 0.64, 1)";
      draw({
        ...body,
        x: home.left + home.width / 2,
        y: home.top + home.height / 2,
        angle: Math.round(body.angle / (Math.PI * 2)) * Math.PI * 2,
      });
    }
    timer = window.setTimeout(finish, 470);
  };
}

/** Pick up, drag and throw. */
function holdable(body: Body, signal: AbortSignal) {
  const { piece } = body;
  let last = { x: 0, y: 0, time: 0 };
  piece.addEventListener(
    "pointerdown",
    (event) => {
      event.preventDefault();
      piece.setPointerCapture(event.pointerId);
      body.held = true;
      body.vx = body.vy = 0;
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    },
    { signal }
  );
  piece.addEventListener(
    "pointermove",
    (event) => {
      if (!body.held) return;
      const seconds = Math.max(0.004, (event.timeStamp - last.time) / 1000);
      const dx = event.clientX - last.x;
      const dy = event.clientY - last.y;
      body.x += dx;
      body.y += dy;
      // Smoothed, so one shaky sample does not decide the throw
      body.vx = body.vx * 0.5 + (dx / seconds) * 0.5;
      body.vy = body.vy * 0.5 + (dy / seconds) * 0.5;
      last = { x: event.clientX, y: event.clientY, time: event.timeStamp };
    },
    { signal }
  );
  const release = () => {
    if (!body.held) return;
    body.held = false;
    body.spin += body.vx / 900;
  };
  piece.addEventListener("pointerup", release, { signal });
  piece.addEventListener("pointercancel", release, { signal });
}

function move(bodies: Body[], seconds: number, calm: boolean) {
  for (const body of bodies) {
    if (body.held) continue;
    if (calm) {
      const friction = Math.exp(-4 * seconds);
      body.vx *= friction;
      body.vy *= friction;
      body.spin *= friction;
    }
    const speed = Math.hypot(body.vx, body.vy);
    const limit = speed > MAX_SPEED ? MAX_SPEED / speed : 1;
    body.vx *= limit;
    body.vy *= limit;
    body.x += body.vx * seconds;
    body.y += body.vy * seconds;
    body.angle += body.spin * seconds;

    const halfWidth = body.width / 2;
    const halfHeight = body.height / 2;
    if (body.x < halfWidth) body.vx = Math.abs(body.vx) * 0.85;
    if (body.x > innerWidth - halfWidth) body.vx = -Math.abs(body.vx) * 0.85;
    if (body.y < halfHeight) body.vy = Math.abs(body.vy) * 0.85;
    if (body.y > innerHeight - halfHeight) body.vy = -Math.abs(body.vy) * 0.85;
    body.x = Math.min(Math.max(body.x, halfWidth), innerWidth - halfWidth);
    body.y = Math.min(Math.max(body.y, halfHeight), innerHeight - halfHeight);
  }
  for (let i = 0; i < bodies.length; i += 1) {
    for (let j = i + 1; j < bodies.length; j += 1) bounce(bodies[i], bodies[j]);
  }
}

/** Two boxes push apart and swap speed along the side where they touch. */
function bounce(a: Body, b: Body) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const overlapX = (a.width + b.width) / 2 - Math.abs(dx);
  const overlapY = (a.height + b.height) / 2 - Math.abs(dy);
  if (overlapX <= 0 || overlapY <= 0) return;

  const massA = a.held ? Infinity : a.width * a.height;
  const massB = b.held ? Infinity : b.width * b.height;
  const shareA = a.held ? 0 : b.held ? 1 : massB / (massA + massB);
  const shareB = a.held || !b.held ? 1 - shareA : 0;
  const sideways = overlapX < overlapY;
  const [place, speed] = sideways
    ? (["x", "vx"] as const)
    : (["y", "vy"] as const);
  const direction = Math.sign(sideways ? dx : dy) || 1;
  const push = Math.min(sideways ? overlapX : overlapY, 6) * direction;
  a[place] -= push * shareA;
  b[place] += push * shareB;

  const closing = (a[speed] - b[speed]) * direction;
  if (closing <= 0) return;
  const impulse = closing * 1.85 * direction;
  if (!a.held) {
    a[speed] -= impulse * shareA;
    a.spin += (a[speed] / 900) * direction * 0.3;
  }
  if (!b.held) {
    b[speed] += impulse * shareB;
    b.spin -= (b[speed] / 900) * direction * 0.3;
  }
}
