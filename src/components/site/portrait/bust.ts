/**
 * Turns the head of the clay bust. Every angle comes from one picture, which a
 * shader bends around the shape of the head, so the face never changes on the
 * way. Only the angry face is a second picture, on the same body.
 */

const SIZE = 768;
const PICTURES = ["center", "angry"] as const;

const vertex = `
attribute vec2 corner;
varying vec2 place;
void main() {
  place = vec2(corner.x, 1.0 - corner.y) * ${SIZE}.0;
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

// Everything is in pixels of the pictures, with y downwards
const fragment = `
precision highp float;
varying vec2 place;
uniform sampler2D center, angry;
uniform vec2 turn;  // -1 to 1; down is 1
uniform vec2 gaze;
uniform float lid, rage;

/* How far a point stands out from the axis of the head: 0 at its rim */
float depth(vec2 p) {
  vec2 e = (p - vec2(385.0, 278.0)) / vec2(128.0, 182.0);
  vec2 n = (p - vec2(383.0, 315.0)) / vec2(24.0, 34.0);
  return pow(max(0.0, 1.0 - dot(e, e)), 1.15) + 0.2 * exp(-dot(n, n));
}

/* The head moves, the neck gives way and the jacket stays */
float head(vec2 p) {
  float collar = smoothstep(388.0, 412.0, p.y) *
    smoothstep(64.0, 88.0, abs(p.x - 385.0));
  return (1.0 - smoothstep(428.0, 494.0, p.y)) * (1.0 - collar);
}

vec2 moved(vec2 p, vec2 by) {
  float d = depth(p);
  float nod = by.y > 0.0 ? 25.0 * d + 11.0 : 15.0 * d + 3.0;
  // The ears sit behind the axis, so they go the other way: the far one slips
  // behind the cheek and the near one opens up
  float side = (p.x - 385.0) / 128.0;
  float ear = smoothstep(0.72, 1.0, abs(side)) *
    (1.0 - smoothstep(60.0, 120.0, abs(p.y - 306.0)));
  float yaw = 31.0 * d - 6.0 * ear;
  return head(p) * vec2(yaw * by.x, nod * by.y + 2.5 * d * abs(by.x));
}

/* Lowers the lid and moves the iris of one eye */
vec2 look(vec2 p, vec2 eye) {
  float u = (p.x - eye.x) / 25.0;
  if (abs(u) >= 1.0) return p;
  float arch = 1.0 - u * u;
  float upper = eye.y + 5.0 - 12.0 * arch;
  float lower = eye.y + 5.0 + 5.0 * arch;
  float brow = upper - 9.0 * arch;
  float edge = mix(upper, lower, lid);
  if (p.y > brow && p.y < edge)
    p.y = brow + (p.y - brow) * (upper - brow) / max(edge - brow, 0.01);
  else if (p.y >= edge && p.y < lower + 3.0)
    p -= gaze * (1.0 - smoothstep(9.0, 18.0, length(p - eye - gaze)));
  return p;
}

vec4 picture(sampler2D from, vec2 p) {
  return texture2D(from, p / ${SIZE}.0);
}

void main() {
  vec2 p = place;
  for (int i = 0; i < 7; i++) p = place - moved(p, turn);
  vec2 seen = look(look(p, vec2(337.0, 278.0)), vec2(430.0, 278.0));
  vec4 clay = mix(picture(center, seen), picture(angry, p), rage);
  // The light stays where it is while the head turns under it
  float side = clamp((p.x - 385.0) / 128.0, -1.0, 1.0);
  clay.rgb *= 1.0 - head(p) * (0.13 * turn.x * side + 0.07 * max(turn.y, 0.0));
  gl_FragColor = clay;
}`;

const load = async (name: string) => {
  const image = new Image(SIZE, SIZE);
  image.src = `/images/bust/${name}.webp`;
  await image.decode();
  return image;
};

export interface Bust {
  /** Where to look, -1 to 1 each way, with y downwards */
  look: (x: number, y: number) => void;
  rage: (angry: boolean) => void;
  dispose: () => void;
}

/** Adds its canvas to `host`. Rejects without WebGL, or without the pictures. */
export async function createBust(
  host: HTMLElement,
  onTurn: (x: number, y: number) => void,
  onLost: () => void
): Promise<Bust> {
  const images = await Promise.all(PICTURES.map(load));
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  canvas.className = "clay-frame";
  canvas.dataset.active = "";
  const gl = canvas.getContext("webgl", { powerPreference: "low-power" });
  if (!gl) throw new Error("No WebGL");

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program) ?? "The shader failed");
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  images.forEach((image, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ])
      gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  });
  const at = (name: string) => gl.getUniformLocation(program, name);
  const slots = {
    turn: at("turn"),
    gaze: at("gaze"),
    lid: at("lid"),
    rage: at("rage"),
  };
  gl.uniform1i(at("center"), 0);
  gl.uniform1i(at("angry"), 1);

  const goal = { x: 0, y: 0, rage: 0 };
  const now = { x: 0, y: 0, vx: 0, vy: 0, gx: 0, gy: 0, rage: 0 };
  const BLINK = 0.24;
  let blink = BLINK; // seconds since it began
  let frame = 0;
  let last = 0;

  const draw = () => {
    // The eyes get there first; once the head has followed, they look ahead
    const eyeX = now.gx - now.x * 0.75;
    const eyeY = now.gy - now.y * 0.55;
    const shut = blink < BLINK ? Math.sin((blink / BLINK) * Math.PI) : 0;
    gl.uniform2f(slots.turn, now.x, now.y);
    gl.uniform2f(slots.gaze, eyeX * 6, eyeY * 4);
    gl.uniform1f(
      slots.lid,
      Math.max(shut, Math.max(0, now.y) * 0.5, Math.max(0, eyeY) * 0.3)
    );
    gl.uniform1f(slots.rage, now.rage);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    onTurn(now.x, now.y);
  };

  const step = (time: number) => {
    const passed = Math.min(0.05, last ? (time - last) / 1000 : 1 / 60);
    last = time;
    blink = Math.min(BLINK, blink + passed);
    const quick = 1 - Math.exp(-16 * passed);
    now.gx += (goal.x - now.gx) * quick;
    now.gy += (goal.y - now.gy) * quick;
    now.rage += (goal.rage - now.rage) * quick;
    // A spring with a trace of overshoot, in small steps so it stays stable
    for (let i = 0; i < 4; i += 1) {
      const dt = passed / 4;
      now.vx += ((goal.x - now.x) * 70 - now.vx * 13) * dt;
      now.vy += ((goal.y - now.y) * 70 - now.vy * 13) * dt;
      now.x = Math.max(-1, Math.min(1, now.x + now.vx * dt));
      now.y = Math.max(-1, Math.min(1, now.y + now.vy * dt));
    }
    draw();
    const still =
      blink >= BLINK &&
      Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) < 0.002 &&
      Math.abs(now.vx) + Math.abs(now.vy) < 0.004 &&
      Math.abs(goal.rage - now.rage) < 0.004;
    frame = still ? 0 : requestAnimationFrame(step);
    if (still) last = 0;
  };
  const wake = () => {
    frame ||= requestAnimationFrame(step);
  };

  let timer: ReturnType<typeof setTimeout>;
  const blinkSoon = () => {
    timer = setTimeout(
      () => {
        if (!goal.rage) blink = 0;
        wake();
        blinkSoon();
      },
      2200 + Math.random() * 3600
    );
  };
  blinkSoon();
  draw();
  host.append(canvas);
  canvas.addEventListener("webglcontextlost", onLost);

  return {
    look(x, y) {
      goal.x = x;
      goal.y = y;
      wake();
    },
    rage(angry) {
      goal.rage = angry ? 1 : 0;
      wake();
    },
    dispose() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
