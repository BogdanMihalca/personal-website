/**
 * Lightweight, self-contained 2D heightfield + WebGL (WebGL2 with WebGL1
 * fallback) Mediterranean liquid-ripple engine for <InteractivePortrait />.
 *
 * Zero external dependencies. Sleeps at 0% CPU/GPU when wave energy settles
 * below IDLE_EPSILON (~1.2s after pointer interaction ends).
 */

const GW = 104;
const GH = 130;
const CELLS = GW * GH;
const FIXED_DT = 1 / 120;
const MAX_SUBSTEPS = 4;
const IDLE_EPSILON = 0.0005;

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2((a_pos.x + 1.0) * 0.5, 1.0 - (a_pos.y + 1.0) * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform sampler2D u_tex0;
uniform sampler2D u_tex1;
uniform sampler2D u_wave;
uniform vec2 u_uvScale0;
uniform vec2 u_uvOffset0;
uniform vec2 u_uvScale1;
uniform vec2 u_uvOffset1;
uniform float u_gradAmp;
uniform float u_hasAlt;

void main() {
  vec4 w = texture2D(u_wave, v_uv);
  // Byte 128 decodes to exact 0.0; scaled dynamically for sub-0.01px precision
  vec2 grad = (w.rg - (128.0 / 255.0)) * (255.0 / 127.0) * u_gradAmp;
  float slope = length(grad);

  // Liquid refraction with delicate micro-dispersion along active crests
  vec2 disp = -grad * 0.032;
  vec2 uv0R = clamp((v_uv + disp * 0.97) * u_uvScale0 + u_uvOffset0, 0.001, 0.999);
  vec2 uv0G = clamp((v_uv + disp) * u_uvScale0 + u_uvOffset0, 0.001, 0.999);
  vec2 uv0B = clamp((v_uv + disp * 1.03) * u_uvScale0 + u_uvOffset0, 0.001, 0.999);

  vec3 col = vec3(
    texture2D(u_tex0, uv0R).r,
    texture2D(u_tex0, uv0G).g,
    texture2D(u_tex0, uv0B).b
  );

  // Optional future-ready twin layer revealed inside active wave radius
  if (u_hasAlt > 0.5 && w.a > 0.004) {
    vec2 uv1 = clamp((v_uv + disp * 1.08) * u_uvScale1 + u_uvOffset1, 0.001, 0.999);
    vec3 altCol = texture2D(u_tex1, uv1).rgb;
    float reveal = smoothstep(0.05, 0.34, w.a);
    col = mix(col, altCol, reveal);
  }

  // Warm Mediterranean sunlight specular sheen & subtle volumetric shading.
  // Gated by active wave slope so resting pixels remain 100% identical to SSR Image.
  float active = smoothstep(0.0015, 0.045, slope);
  if (active > 0.0) {
    vec3 n = normalize(vec3(-grad * 2.6, 1.0));
    vec3 lightDir = normalize(vec3(-0.42, -0.58, 0.70));
    vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));

    float restDiff = 0.70014; // dot(vec3(0,0,1), lightDir)
    float diffDelta = (dot(n, lightDir) - restDiff) * 0.13 * active;

    float spec = pow(max(dot(n, halfVec), 0.0), 38.0);
    float restSpec = pow(max(halfVec.z, 0.0), 38.0);
    float sheen = max(0.0, spec - restSpec) * 0.38 * active;

    // Warm afternoon Barcelona gold-ivory sunlight highlight
    vec3 sunTint = vec3(1.0, 0.955, 0.855);
    col = clamp(col * (1.0 + diffDelta) + sunTint * sheen, 0.0, 1.0);
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

export interface PortraitRippleOptions {
  stage: HTMLElement;
  image: HTMLImageElement;
  altSrc?: string;
  onReady?: () => void;
  onFallback?: () => void;
}

export interface PortraitRippleHandle {
  setInViewport: (visible: boolean) => void;
  syncPrimaryImage: () => void;
  dispose: () => void;
}

function coverTransform(boxW: number, boxH: number, imgW: number, imgH: number) {
  if (!boxW || !boxH || !imgW || !imgH) {
    return { scale: [1, 1] as const, offset: [0, 0] as const };
  }
  const boxAspect = boxW / boxH;
  const imgAspect = imgW / imgH;
  if (boxAspect > imgAspect) {
    const sy = imgAspect / boxAspect;
    return { scale: [1, sy] as const, offset: [0, (1 - sy) * 0.5] as const };
  }
  const sx = boxAspect / imgAspect;
  return { scale: [sx, 1] as const, offset: [(1 - sx) * 0.5, 0] as const };
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function mountPortraitRipple({
  stage,
  image,
  altSrc,
  onReady,
  onFallback,
}: PortraitRippleOptions): PortraitRippleHandle | null {
  const canvas = document.createElement("canvas");
  canvas.className = "portrait-canvas";
  canvas.setAttribute("aria-hidden", "true");

  const ctxAttrs: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
    powerPreference: "low-power",
  };

  const gl =
    (canvas.getContext("webgl2", ctxAttrs) as WebGL2RenderingContext | null) ||
    (canvas.getContext("webgl", ctxAttrs) as WebGLRenderingContext | null);

  if (!gl) return null;

  stage.appendChild(canvas);

  // Heightfield ping-pong buffers (zero per-frame heap allocations)
  let curr = new Float32Array(CELLS);
  let prev = new Float32Array(CELLS);
  let next = new Float32Array(CELLS);
  const waveBytes = new Uint8Array(CELLS * 4);

  const resetWaveBytes = () => {
    for (let i = 0; i < waveBytes.length; i += 4) {
      waveBytes[i] = 128;
      waveBytes[i + 1] = 128;
      waveBytes[i + 2] = 128;
      waveBytes[i + 3] = 0;
    }
  };
  resetWaveBytes();

  let program: WebGLProgram | null = null;
  let vertShader: WebGLShader | null = null;
  let fragShader: WebGLShader | null = null;
  let quadBuf: WebGLBuffer | null = null;
  let tex0: WebGLTexture | null = null;
  let tex1: WebGLTexture | null = null;
  let waveTex: WebGLTexture | null = null;

  let uUvScale0: WebGLUniformLocation | null = null;
  let uUvOffset0: WebGLUniformLocation | null = null;
  let uUvScale1: WebGLUniformLocation | null = null;
  let uUvOffset1: WebGLUniformLocation | null = null;
  let uGradAmp: WebGLUniformLocation | null = null;
  let uHasAlt: WebGLUniformLocation | null = null;

  let altImg: HTMLImageElement | null = null;
  let hasAltLoaded = false;
  let primaryUploaded = false;
  let readyFired = false;
  let disposed = false;
  let inViewport = true;
  let rafId: number | null = null;
  let lastTime = 0;
  let accumulator = 0;
  let currentGradAmp = 0;

  let boxCssW = 0;
  let boxCssH = 0;
  let lastPointer: { u: number; v: number; t: number } | null = null;

  const destroyGlObjects = () => {
    if (gl.isContextLost()) return;
    if (tex0) gl.deleteTexture(tex0);
    if (tex1) gl.deleteTexture(tex1);
    if (waveTex) gl.deleteTexture(waveTex);
    if (quadBuf) gl.deleteBuffer(quadBuf);
    if (program) gl.deleteProgram(program);
    if (vertShader) gl.deleteShader(vertShader);
    if (fragShader) gl.deleteShader(fragShader);
    tex0 = tex1 = waveTex = null;
    quadBuf = null;
    program = null;
    vertShader = fragShader = null;
  };

  const createTexture = () => {
    const tex = gl.createTexture();
    if (!tex) return null;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  };

  const initGlPipeline = () => {
    vertShader = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vertShader || !fragShader) return false;

    program = gl.createProgram();
    if (!program) return false;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    gl.useProgram(program);

    // Fullscreen clip-space triangle
    quadBuf = gl.createBuffer();
    if (!quadBuf) return false;
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);

    tex0 = createTexture();
    tex1 = createTexture();
    waveTex = createTexture();
    if (!tex0 || !tex1 || !waveTex) return false;

    // 1x1 placeholder on tex1 until optional altSrc loads
    gl.bindTexture(gl.TEXTURE_2D, tex1);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );

    gl.bindTexture(gl.TEXTURE_2D, waveTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      GW,
      GH,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      waveBytes
    );

    gl.uniform1i(gl.getUniformLocation(program, "u_tex0"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "u_tex1"), 1);
    gl.uniform1i(gl.getUniformLocation(program, "u_wave"), 2);

    uUvScale0 = gl.getUniformLocation(program, "u_uvScale0");
    uUvOffset0 = gl.getUniformLocation(program, "u_uvOffset0");
    uUvScale1 = gl.getUniformLocation(program, "u_uvScale1");
    uUvOffset1 = gl.getUniformLocation(program, "u_uvOffset1");
    uGradAmp = gl.getUniformLocation(program, "u_gradAmp");
    uHasAlt = gl.getUniformLocation(program, "u_hasAlt");

    return true;
  };

  const syncUvUniforms = () => {
    if (!program || gl.isContextLost()) return;
    gl.useProgram(program);
    const c0 = coverTransform(
      boxCssW,
      boxCssH,
      image.naturalWidth,
      image.naturalHeight
    );
    gl.uniform2f(uUvScale0, c0.scale[0], c0.scale[1]);
    gl.uniform2f(uUvOffset0, c0.offset[0], c0.offset[1]);

    if (hasAltLoaded && altImg) {
      const c1 = coverTransform(
        boxCssW,
        boxCssH,
        altImg.naturalWidth,
        altImg.naturalHeight
      );
      gl.uniform2f(uUvScale1, c1.scale[0], c1.scale[1]);
      gl.uniform2f(uUvOffset1, c1.offset[0], c1.offset[1]);
      gl.uniform1f(uHasAlt, 1);
    } else {
      gl.uniform2f(uUvScale1, 1, 1);
      gl.uniform2f(uUvOffset1, 0, 0);
      gl.uniform1f(uHasAlt, 0);
    }
  };

  const drawFrame = () => {
    if (
      disposed ||
      !program ||
      !primaryUploaded ||
      !tex0 ||
      !tex1 ||
      !waveTex ||
      gl.isContextLost()
    ) {
      return;
    }

    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, hasAltLoaded ? tex1 : tex0);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, waveTex);
    gl.texSubImage2D(
      gl.TEXTURE_2D,
      0,
      0,
      0,
      GW,
      GH,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      waveBytes
    );

    gl.uniform1f(uGradAmp, currentGradAmp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resizeCanvas = () => {
    if (disposed || gl.isContextLost()) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    boxCssW = rect.width;
    boxCssH = rect.height;

    const isMobile = matchMedia("(pointer: coarse), (max-width: 767px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    const w = Math.max(1, Math.round(rect.width * dpr));
    const h = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    syncUvUniforms();
    drawFrame();
  };

  const uploadPrimaryTexture = () => {
    if (
      disposed ||
      !tex0 ||
      gl.isContextLost() ||
      !image.complete ||
      image.naturalWidth === 0
    ) {
      return false;
    }
    try {
      gl.bindTexture(gl.TEXTURE_2D, tex0);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image
      );
      primaryUploaded = true;
      syncUvUniforms();
      drawFrame();
      if (!readyFired) {
        readyFired = true;
        requestAnimationFrame(() => {
          if (!disposed) {
            canvas.dataset.ready = "true";
            onReady?.();
          }
        });
      }
      return true;
    } catch {
      return false;
    }
  };

  const uploadAltTexture = () => {
    if (
      disposed ||
      !altImg ||
      !tex1 ||
      gl.isContextLost() ||
      !altImg.complete ||
      altImg.naturalWidth === 0
    ) {
      return;
    }
    try {
      gl.bindTexture(gl.TEXTURE_2D, tex1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        altImg
      );
      hasAltLoaded = true;
      syncUvUniforms();
      drawFrame();
    } catch {
      hasAltLoaded = false;
    }
  };

  if (!initGlPipeline()) {
    destroyGlObjects();
    canvas.remove();
    return null;
  }

  resizeCanvas();
  uploadPrimaryTexture();

  if (altSrc) {
    altImg = new window.Image();
    altImg.crossOrigin = "anonymous";
    altImg.decoding = "async";
    altImg.onload = uploadAltTexture;
    altImg.src = altSrc;
  }

  /** Step isotropic 9-point damped 2D wave equation once (dt = 1/120s). */
  const stepWavePhysics = () => {
    for (let y = 1; y < GH - 1; y++) {
      const row = y * GW;
      const ey = y < GH - 1 - y ? y : GH - 1 - y;
      const spongeY = ey < 6 ? 0.915 + 0.085 * (ey / 6) : 1;

      for (let x = 1; x < GW - 1; x++) {
        const ex = x < GW - 1 - x ? x : GW - 1 - x;
        const sponge = spongeY * (ex < 6 ? 0.915 + 0.085 * (ex / 6) : 1);

        const i = row + x;
        const c = curr[i];
        const n = curr[i - GW];
        const s = curr[i + GW];
        const w = curr[i - 1];
        const e = curr[i + 1];
        const nw = curr[i - GW - 1];
        const ne = curr[i - GW + 1];
        const sw = curr[i + GW - 1];
        const se = curr[i + GW + 1];

        const lap = 0.2 * (n + s + w + e) + 0.05 * (nw + ne + sw + se) - c;
        const vel = (c - prev[i]) * 0.96;
        next[i] = (c + vel + 0.39 * lap) * 0.966 * sponge;
      }
    }

    const tmp = prev;
    prev = curr;
    curr = next;
    next = tmp;
  };

  /** Pack gradients & height into RGBA bytes and return total RMS + peak wave energy. */
  const packWaveField = () => {
    let maxGrad = 0;
    let maxH = 0;
    let energySum = 0;

    for (let y = 1; y < GH - 1; y++) {
      const row = y * GW;
      for (let x = 1; x < GW - 1; x++) {
        const i = row + x;
        const h = curr[i];
        const gx = (curr[i + 1] - curr[i - 1]) * 0.5;
        const gy = (curr[i + GW] - curr[i - GW]) * 0.5;

        const ax = Math.abs(gx);
        const ay = Math.abs(gy);
        const ah = Math.abs(h);
        if (ax > maxGrad) maxGrad = ax;
        if (ay > maxGrad) maxGrad = ay;
        if (ah > maxH) maxH = ah;
        energySum += h * h + gx * gx + gy * gy;
      }
    }

    const rmsEnergy = Math.sqrt(energySum / CELLS);
    const totalEnergy = Math.max(rmsEnergy, maxGrad * 0.45);

    if (totalEnergy < IDLE_EPSILON) {
      currentGradAmp = 0;
      resetWaveBytes();
      return 0;
    }

    currentGradAmp = maxGrad;
    const invGrad = maxGrad > 1e-6 ? 127 / maxGrad : 0;
    const invH = maxH > 1e-6 ? 127 / maxH : 0;

    for (let y = 1; y < GH - 1; y++) {
      const row = y * GW;
      for (let x = 1; x < GW - 1; x++) {
        const i = row + x;
        const o = i * 4;
        const h = curr[i];
        const gx = (curr[i + 1] - curr[i - 1]) * 0.5;
        const gy = (curr[i + GW] - curr[i - GW]) * 0.5;

        waveBytes[o] = Math.max(1, Math.min(255, Math.round(128 + gx * invGrad)));
        waveBytes[o + 1] = Math.max(
          1,
          Math.min(255, Math.round(128 + gy * invGrad))
        );
        waveBytes[o + 2] = Math.max(1, Math.min(255, Math.round(128 + h * invH)));
        const env = Math.min(1, Math.hypot(gx, gy) * 3.2 + Math.abs(h) * 0.55);
        waveBytes[o + 3] = Math.round(env * 255);
      }
    }

    return totalEnergy;
  };

  const stopLoop = (resetToCalm: boolean) => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastTime = 0;
    accumulator = 0;
    if (resetToCalm) {
      curr.fill(0);
      prev.fill(0);
      next.fill(0);
      currentGradAmp = 0;
      resetWaveBytes();
      drawFrame();
    }
  };

  const tick = (now: number) => {
    rafId = null;
    if (disposed || !inViewport || document.hidden) {
      stopLoop(true);
      return;
    }

    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : FIXED_DT;
    lastTime = now;
    accumulator += dt;

    let steps = 0;
    while (accumulator >= FIXED_DT && steps < MAX_SUBSTEPS) {
      stepWavePhysics();
      accumulator -= FIXED_DT;
      steps++;
    }
    if (steps === MAX_SUBSTEPS) accumulator = 0;

    const energy = packWaveField();
    drawFrame();

    if (energy >= IDLE_EPSILON) {
      rafId = requestAnimationFrame(tick);
    } else {
      // Settled back to glass-still: zero ongoing rAF / CPU / GPU cost
      curr.fill(0);
      prev.fill(0);
      next.fill(0);
      lastTime = 0;
      accumulator = 0;
    }
  };

  const wakeLoop = () => {
    if (disposed || !inViewport || document.hidden || !primaryUploaded) return;
    if (rafId === null) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  /** Soft Gaussian brush for continuous desktop cursor wake. */
  const addWakeBrush = (u: number, v: number, strength: number, radius: number) => {
    const cx = u * (GW - 1);
    const cy = v * (GH - 1);
    const rCeil = Math.ceil(radius * 2.3);
    const x0 = Math.max(2, Math.floor(cx - rCeil));
    const x1 = Math.min(GW - 3, Math.ceil(cx + rCeil));
    const y0 = Math.max(2, Math.floor(cy - rCeil));
    const y1 = Math.min(GH - 3, Math.ceil(cy + rCeil));
    const inv2s2 = 1 / (2 * radius * radius);

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * GW;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const q = (dx * dx + dy * dy) * inv2s2;
        if (q > 4) continue;
        curr[row + x] -= strength * Math.exp(-q);
      }
    }
  };

  /** Volume-conserving Mexican-hat pebble impulse for concentric click/tap ring. */
  const dropPebble = (u: number, v: number, strength: number, radius: number) => {
    const cx = u * (GW - 1);
    const cy = v * (GH - 1);
    const rCeil = Math.ceil(radius * 2.7);
    const x0 = Math.max(2, Math.floor(cx - rCeil));
    const x1 = Math.min(GW - 3, Math.ceil(cx + rCeil));
    const y0 = Math.max(2, Math.floor(cy - rCeil));
    const y1 = Math.min(GH - 3, Math.ceil(cy + rCeil));
    const inv2s2 = 1 / (2 * radius * radius);

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const row = y * GW;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const q = (dx * dx + dy * dy) * inv2s2;
        if (q > 4.6) continue;
        const wavelet = (1 - 0.85 * q) * Math.exp(-q);
        curr[row + x] -= strength * wavelet;
      }
    }
  };

  const pointerUv = (event: PointerEvent) => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const u = (event.clientX - rect.left) / rect.width;
    const v = (event.clientY - rect.top) / rect.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) return null;
    return { u, v };
  };

  const onPointerMove = (event: PointerEvent) => {
    // Continuous wake only on desktop fine mouse pointer; never hijack touch scroll
    if (event.pointerType !== "mouse") return;
    const pt = pointerUv(event);
    if (!pt) return;

    const now = performance.now();
    if (lastPointer && now - lastPointer.t < 110) {
      const du = pt.u - lastPointer.u;
      const dv = pt.v - lastPointer.v;
      const dist = Math.hypot(du, dv);
      if (dist > 0.002) {
        const strength = Math.min(0.36, 0.09 + dist * 2.1);
        const samples = Math.min(10, Math.max(1, Math.ceil(dist * 52)));
        for (let s = 1; s <= samples; s++) {
          const t = s / samples;
          addWakeBrush(
            lastPointer.u + du * t,
            lastPointer.v + dv * t,
            strength / Math.sqrt(samples),
            2.6
          );
        }
        wakeLoop();
      }
    }
    lastPointer = { u: pt.u, v: pt.v, t: now };
  };

  const onPointerLeave = () => {
    lastPointer = null;
  };

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const pt = pointerUv(event);
    if (!pt) return;
    dropPebble(pt.u, pt.v, 1.05, 3.1);
    if (event.pointerType === "mouse") {
      lastPointer = { u: pt.u, v: pt.v, t: performance.now() };
    }
    wakeLoop();
  };

  const onVisibilityChange = () => {
    if (document.hidden) {
      stopLoop(true);
    }
  };

  const onContextLost = (event: Event) => {
    event.preventDefault();
    stopLoop(false);
    primaryUploaded = false;
    delete canvas.dataset.ready;
    onFallback?.();
  };

  const onContextRestored = () => {
    if (disposed) return;
    if (initGlPipeline()) {
      resizeCanvas();
      uploadPrimaryTexture();
      if (altImg?.complete) uploadAltTexture();
    }
  };

  const resizeObserver = new ResizeObserver(resizeCanvas);
  resizeObserver.observe(stage);

  stage.addEventListener("pointermove", onPointerMove, { passive: true });
  stage.addEventListener("pointerleave", onPointerLeave, { passive: true });
  stage.addEventListener("pointerdown", onPointerDown, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  return {
    setInViewport(visible: boolean) {
      inViewport = visible;
      if (!visible) {
        stopLoop(true);
      }
    },
    syncPrimaryImage() {
      uploadPrimaryTexture();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stopLoop(false);
      resizeObserver.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      stage.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (altImg) {
        altImg.onload = null;
        altImg = null;
      }
      destroyGlObjects();
      if (!gl.isContextLost()) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
      canvas.remove();
    },
  };
}
