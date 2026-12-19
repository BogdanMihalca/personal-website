// Ground Station hero: folded-paper Barcelona diorama.
// Landmarks, a launch pad with rockets, paper planes on loops, ISS on its orbit.
import * as THREE from 'three';

const root = document.getElementById('scene');
const canvas = root.querySelector('canvas');
const labelsEl = root.querySelector('.labels');
const Q = new URLSearchParams(location.search);
const SHOT = Q.has('t');               // deterministic still for screenshots
const T0 = parseFloat(Q.get('t') || '0');
const dark = document.documentElement.dataset.theme === 'dark';
const mobile = root.clientWidth < 760;

const C = dark ? {
  slab: 0x1b1f25, side: 0x15181d, land: 0x20252c, block: 0x2b313a, mark: 0x3a414c, sea: 0x172248,
  accent: 0x6f86ff, paper: 0xe9ebef, hemiSky: 0x9aa6c8, hemiGround: 0x0d0f12, hemi: 0.9, sun: 1.6,
  window: 0x9fb0ff, plume: 0xc9d2ff,
} : {
  slab: 0xefefec, side: 0xe2e3e0, land: 0xf4f4f2, block: 0xffffff, mark: 0xffffff, sea: 0xe6eafb,
  accent: 0x2346ff, paper: 0xffffff, hemiSky: 0xffffff, hemiGround: 0xc9ccd2, hemi: 1.25, sun: 1.9,
  window: 0x2346ff, plume: 0xffffff,
};

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: SHOT });
renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(mobile ? 30 : 26, 1, 0.1, 400);
const target = new THREE.Vector3(mobile ? 4 : -3.5, mobile ? 3.5 : 3.2, -4);
let az = mobile ? -0.2 : -0.16, el = mobile ? 0.6 : 0.52, dist = mobile ? 44 : 62;

scene.add(new THREE.HemisphereLight(C.hemiSky, C.hemiGround, C.hemi));
const sun = new THREE.DirectionalLight(0xffffff, C.sun);
sun.position.set(-18, 30, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 18, bottom: -18, near: 1, far: 90 });
sun.shadow.bias = -0.0006; sun.shadow.radius = 4;
scene.add(sun);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, flatShading: true, ...o });
const M = {
  slab: mat(C.slab), side: mat(C.side), land: mat(C.land), block: mat(C.block), mark: mat(C.mark),
  sea: mat(C.sea, { roughness: 0.6 }), paper: mat(C.paper, { side: THREE.DoubleSide }),
  accent: new THREE.MeshBasicMaterial({ color: C.accent }),
};
const add = (geo, m, x = 0, y = 0, z = 0, shadow = true) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z);
  mesh.castShadow = shadow; mesh.receiveShadow = true; scene.add(mesh); return mesh;
};

// ---------- the slab: land behind, sea in front (camera looks from the Mediterranean) ----------
const W = 44, D = 28, H = 1.2;
const coast = x => 1.6 + Math.sin(x * 0.12) * 0.8 + (x < -9 ? (-9 - x) * 0.18 : 0);
const landShape = new THREE.Shape();
landShape.moveTo(-W / 2, -D / 2);
landShape.lineTo(W / 2, -D / 2);
for (let x = W / 2; x >= -W / 2; x -= 1) landShape.lineTo(x, coast(x));
landShape.lineTo(-W / 2, -D / 2);
const landGeo = new THREE.ExtrudeGeometry(landShape, { depth: H, bevelEnabled: false });
landGeo.rotateX(Math.PI / 2); landGeo.translate(0, 0, 0);
// ExtrudeGeometry after rotateX maps shape y -> -z; mirror so shape y == world z
// (no mirror needed: rotateX(+90deg) maps shape y to world z)
const land = add(landGeo, [M.land, M.side], 0, 0, 0, false);
land.geometry.computeVertexNormals();
const sea = add(new THREE.BoxGeometry(W, H * 0.8, 7), [M.side, M.side, M.sea, M.side, M.side, M.side], 0, -H * 0.6, 4.5, false);
sea.receiveShadow = true;

// ---------- Eixample: chamfered blocks on a grid, with Diagonal cutting through ----------
const blockShape = new THREE.Shape();
const s = 0.42, c = 0.12;
blockShape.moveTo(-s + c, -s); blockShape.lineTo(s - c, -s); blockShape.lineTo(s, -s + c); blockShape.lineTo(s, s - c);
blockShape.lineTo(s - c, s); blockShape.lineTo(-s + c, s); blockShape.lineTo(-s, s - c); blockShape.lineTo(-s, -s + c);
const blockGeo = new THREE.ExtrudeGeometry(blockShape, { depth: 1, bevelEnabled: false });
blockGeo.rotateX(-Math.PI / 2);
const step = 1.05, rnd = mulberry(7);
const cells = [];
for (let gx = -13; gx <= 12; gx++) for (let gz = -11; gz <= 0; gz++) {
  const x = gx * step, z = gz * step - 0.6;
  if (z > coast(x) - 1.4) continue;                       // keep off the beach
  if (Math.abs((z + 2) - (x - 2) * 0.34) < 0.55) continue; // Avinguda Diagonal
  if (Math.hypot(x - 2.1, z + 6.3) < 1.2) continue;        // Sagrada Família square
  if (Math.hypot(x - 8.4, z + 3.6) < 0.9) continue;        // Glòries
  if (Math.hypot(x + 15, z + 1.5) < 4.6) continue;         // Montjuïc
  if (x < -9 && z > -4) continue;
  if (mobile && rnd() < 0.15) continue;
  cells.push([x, z]);
}
const blocks = new THREE.InstancedMesh(blockGeo, M.block, cells.length);
blocks.castShadow = blocks.receiveShadow = true;
const m4 = new THREE.Matrix4();
cells.forEach(([x, z], i) => {
  const h = 0.32 + rnd() * 0.28 + (Math.abs(z + 6) < 3 ? 0.1 : 0);
  m4.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(1, h, 1));
  blocks.setMatrixAt(i, m4);
});
scene.add(blocks);

// Old town and Barceloneta: denser, smaller, irregular
for (let i = 0; i < (mobile ? 40 : 70); i++) {
  const x = -9.5 + rnd() * 7, z = -3.6 + rnd() * 3.2;
  if (z > coast(x) - 0.9) continue;
  const b = add(new THREE.BoxGeometry(0.35 + rnd() * 0.4, 0.25 + rnd() * 0.35, 0.35 + rnd() * 0.4), M.block, x, 0.2, z);
  b.rotation.y = rnd() * 0.6 - 0.3;
}

// ---------- landmarks ----------
const labels = [];
const landmarks = [];
const label = (text, pos, opts = {}) => labels.push({ text, pos: new THREE.Vector3(...pos), ...opts, hit: opts.hit && new THREE.Vector3(...opts.hit) });

// Sagrada Família: 4 facade spires, Jesus tower, Mary tower
{
  const g = new THREE.Group(); g.position.set(2.1, 0, -6.3); g.scale.setScalar(1.25); scene.add(g);
  const nave = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 1.1), M.mark); nave.position.y = 0.5; g.add(nave);
  const spire = (x, z, h, r) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.25, r, h, 10), M.mark); m.position.set(x, h / 2, z); g.add(m);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 0.35, 8, 6), M.mark); tip.position.set(x, h, z); g.add(tip);
  };
  [-0.75, -0.25, 0.25, 0.75].forEach((x, i) => { spire(x, 0.6, 3.0 + (i % 3 ? 0.35 : 0), 0.17); spire(x, -0.6, 2.8 + (i % 3 ? 0.3 : 0), 0.16); });
  spire(0, 0, 4.6, 0.34); spire(0.55, -0.1, 3.7, 0.24);
  g.children.forEach(m => { m.castShadow = m.receiveShadow = true; });
  label('Sagrada Família', [2.1, 6.1, -6.3], { hover: true, hit: [2.1, 2.5, -6.3] });
}
// Torre Glòries: a bullet
{
  const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(0.62 * Math.sqrt(Math.max(0, 1 - Math.pow(t, 3.2))) + 0.001, t * 3.9)); }
  const m = add(new THREE.LatheGeometry(pts, 20), M.mark, 8.4, 0, -3.6);
  label('Torre Glòries', [8.4, 4.2, -3.6], { hover: true, hit: [8.4, 1.8, -3.6] });
}
// W Hotel: the sail at the end of Barceloneta
{
  // a tall sail: straight mast edge, bellied leading edge, sitting on the breakwater at the harbour mouth
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.5, 0); sh.bezierCurveTo(1.55, 1.6, 0.9, 3.0, 0.08, 3.9); sh.lineTo(0, 3.9); sh.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: false, curveSegments: 16 }); g.translate(-0.75, 0, -0.21);
  const wx = -8.2, wz = coast(-8.2) + 0.2;
  add(new THREE.BoxGeometry(2.6, 0.3, 1.4), M.mark, wx, 0.15, wz);            // the breakwater plinth
  const m = add(g, M.mark, wx, 0.3, wz); m.rotation.y = -0.55;
  landmarks.push(m);
  label('Hotel W', [wx, 4.4, wz], { hover: true, hit: [wx, 1.8, wz] });
}
// Montjuïc + castle, Columbus column at the port
{
  const hill = add(new THREE.IcosahedronGeometry(1, 1), M.land, -15, -0.2, -1.5);
  hill.scale.set(4.8, 1.9, 3.6);
  add(new THREE.BoxGeometry(1.0, 0.45, 1.0), M.mark, -15.3, 1.85, -1.6);
  add(new THREE.CylinderGeometry(0.06, 0.09, 1.8, 8), M.mark, -10.2, 0.9, coast(-10.2) - 0.6);
  add(new THREE.SphereGeometry(0.12, 8, 6), M.mark, -10.2, 1.85, coast(-10.2) - 0.6);
  label("Montjuïc", [-15, 2.4, -1.5], { hover: true, hit: [-15, 1.2, -1.5] });
}
// Collserola ridge, Tibidabo temple and the Collserola tower
{
  for (let i = 0; i < 7; i++) {
    const h = add(new THREE.IcosahedronGeometry(1, 1), M.land, -19 + i * 6.4, -0.3, -12.6);
    h.scale.set(4.6 + (i % 3), 1.8 + (i % 2) * 0.7 + (i === 2 ? 0.9 : 0), 2.0); h.rotation.y = i;
  }
  add(new THREE.BoxGeometry(0.6, 0.9, 0.6), M.mark, -4.2, 2.6, -12.6);
  add(new THREE.ConeGeometry(0.22, 0.9, 8), M.mark, -4.2, 3.5, -12.6);
  add(new THREE.CylinderGeometry(0.03, 0.07, 4.2, 6), M.mark, -9.6, 4.0, -12.6);
  add(new THREE.CylinderGeometry(0.45, 0.45, 0.12, 12), M.mark, -9.6, 4.5, -12.6);
  label("Tibidabo", [-4.2, 4.2, -12.6], { hover: true, hit: [-4.2, 2.8, -12.6] });
}

// ---------- launch complex LC-01 on the Fòrum waterfront ----------
const PAD = new THREE.Vector3(mobile ? 9.5 : 13.2, 0, coast(mobile ? 9.5 : 13.2) - 1.5);
add(new THREE.CylinderGeometry(1.1, 1.25, 0.25, 16), M.mark, PAD.x, 0.12, PAD.z);
add(new THREE.BoxGeometry(0.22, 2.6, 0.22), M.mark, PAD.x - 0.75, 1.3, PAD.z);
add(new THREE.BoxGeometry(0.6, 0.06, 0.06), M.mark, PAD.x - 0.45, 2.2, PAD.z);
label(mobile ? 'LC-01 · tap' : 'LC-01 · tap to launch', [PAD.x, 0.6, PAD.z], { pad: true, below: true });

function makeRocket() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 1.5, 14), M.paper); body.position.y = 0.75;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.55, 14), M.paper); nose.position.y = 1.77;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.1, 14), M.accent); band.position.y = 1.25;
  g.add(body, nose, band);
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.4, 0.3), M.paper);
    f.position.set(Math.cos(i * 2.09) * 0.2, 0.2, Math.sin(i * 2.09) * 0.2); f.rotation.y = -i * 2.09; g.add(f);
  }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.9, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: C.plume, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  flame.rotation.x = Math.PI; flame.position.y = -0.45; g.add(flame); g.userData.flame = flame;
  g.traverse(o => { if (o.isMesh && o !== flame) o.castShadow = true; });
  return g;
}
const rockets = [];
function launch(t) {
  const r = makeRocket(); r.scale.setScalar(1.5); scene.add(r);
  const curve = new THREE.CatmullRomCurve3([
    PAD.clone().setY(0.25), PAD.clone().setY(4), PAD.clone().add(new THREE.Vector3(0.8, 10, 2.5)),
    PAD.clone().add(new THREE.Vector3(3.5, 18, 9)), PAD.clone().add(new THREE.Vector3(8, 26, 18)),
  ]);
  const pts = curve.getPoints(160);
  const trailGeo = new THREE.BufferGeometry().setFromPoints(pts);
  const trail = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: 0.9 }));
  trailGeo.setDrawRange(0, 0); scene.add(trail);
  // exhaust puffs at the pad
  const puffs = [];
  for (let i = 0; i < 9; i++) {
    const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.35 + (i % 3) * 0.15, 0), mat(C.paper, { transparent: true, opacity: 0.9 }));
    const a = i / 9 * Math.PI * 2; p.userData.dir = new THREE.Vector3(Math.cos(a), 0.15, Math.sin(a));
    p.position.copy(PAD).setY(0.4); scene.add(p); puffs.push(p);
  }
  rockets.push({ r, curve, trail, puffs, t0: t, dur: 6.5 });
}
function updateRockets(t) {
  for (const k of rockets) {
    const p = Math.min(1, (t - k.t0) / k.dur), e = p * p * (0.6 + 0.4 * p);
    const pos = k.curve.getPointAt(Math.min(e, 0.999)), tan = k.curve.getTangentAt(Math.min(e, 0.999));
    k.r.position.copy(pos); k.r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    k.r.userData.flame.scale.set(1, 1 + Math.sin(t * 40) * 0.15 + e * 1.4, 1);
    k.trail.geometry.setDrawRange(0, Math.floor(e * 160));
    k.trail.material.opacity = p > 0.85 ? (1 - p) / 0.15 * 0.9 : 0.9;
    k.puffs.forEach((pf, i) => {
      const q = Math.min(1, (t - k.t0) / 3.5); pf.position.copy(PAD).addScaledVector(pf.userData.dir, 0.3 + q * 2.2).setY(0.4 + q * 0.5 + (i % 2) * 0.2);
      pf.scale.setScalar(0.4 + q); pf.material.opacity = 0.9 * (1 - q);
    });
    k.r.visible = p < 1;
  }
  for (let i = rockets.length - 1; i >= 0; i--) if (t - rockets[i].t0 > rockets[i].dur + 0.2) {
    const k = rockets[i]; scene.remove(k.r, k.trail, ...k.puffs); rockets.splice(i, 1);
  }
}

// ---------- paper planes on slow loops, with dashed contrails ----------
const planeGeo = new THREE.BufferGeometry();
planeGeo.setAttribute('position', new THREE.Float32BufferAttribute([
  0, 0, 1, 0, 0, -0.55, -0.62, 0.06, -0.62,   0, 0, 1, 0.62, 0.06, -0.62, 0, 0, -0.55,
  0, 0, 1, 0, -0.22, -0.55, 0, 0, -0.55,
], 3));
planeGeo.computeVertexNormals();
const planes = [
  { cx: -3, cz: -4, rx: 13, rz: 6, y: 5.2, sp: 0.16, ph: 0.2 },
  { cx: 4, cz: -2, rx: 9, rz: 5, y: 7.4, sp: -0.2, ph: 2.1 },
  { cx: -8, cz: 0, rx: 6, rz: 4, y: 4.0, sp: 0.26, ph: 4.0 },
  { cx: 6, cz: -6, rx: 7, rz: 3.5, y: 9.2, sp: 0.13, ph: 5.1 },
].slice(0, mobile ? 3 : 4).map(p => {
  const m = new THREE.Mesh(planeGeo, M.paper); m.scale.setScalar(1.6); m.castShadow = true; scene.add(m);
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(planeGeo), new THREE.LineBasicMaterial({ color: dark ? 0xffffff : 0x111214, transparent: true, opacity: dark ? 0.5 : 0.7 })));
  const n = 70, trailGeo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: n }, () => new THREE.Vector3()));
  const trail = new THREE.Line(trailGeo, new THREE.LineDashedMaterial({ color: C.accent, dashSize: 0.25, gapSize: 0.22, transparent: true, opacity: 0.55 }));
  scene.add(trail);
  return { ...p, m, trail, n };
});
const planePos = (p, t) => {
  const a = p.ph + t * p.sp;
  return new THREE.Vector3(p.cx + Math.cos(a) * p.rx, p.y + Math.sin(a * 2) * 0.6, p.cz + Math.sin(a) * p.rz);
};
function updatePlanes(t) {
  for (const p of planes) {
    const pos = planePos(p, t), next = planePos(p, t + 0.05 * Math.sign(p.sp));
    p.m.position.copy(pos); p.m.lookAt(next);
    const dir = next.clone().sub(pos);
    p.m.rotateZ(-Math.sign(p.sp) * 0.35 - dir.y * 2);
    const arr = p.trail.geometry.attributes.position;
    for (let i = 0; i < p.n; i++) { const q = planePos(p, t - i * 0.045 * Math.sign(p.sp)); arr.setXYZ(i, q.x, q.y, q.z); }
    arr.needsUpdate = true; p.trail.computeLineDistances();
  }
}

// ---------- ISS on a tilted orbit across the sky ----------
const ORBIT_R = 70, orbit = new THREE.Group();
orbit.position.set(0, mobile ? -61 : -58, -20); orbit.rotation.set(0.1, 0, -0.16); scene.add(orbit);
const ringPts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; ringPts.push(new THREE.Vector3(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0)); }
const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts),
  new THREE.LineDashedMaterial({ color: C.accent, dashSize: 0.7, gapSize: 0.9, transparent: true, opacity: 0.32 }));
ring.computeLineDistances(); orbit.add(ring);
const iss = new THREE.Group();
{
  const truss = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 0.12), M.paper); iss.add(truss);
  const mod = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.8, 10), M.paper); mod.rotation.x = Math.PI / 2; iss.add(mod);
  const panelMat = new THREE.MeshStandardMaterial({ color: C.accent, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide });
  for (const x of [-1.9, -1.35, 1.35, 1.9]) for (const z of [-0.85, 0.85]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 1.3), panelMat); p.position.set(x, 0, z); iss.add(p);
  }
}
iss.scale.setScalar(0.9); orbit.add(iss);
label(mobile ? 'ISS · live' : 'ISS · 418 km · live', [0, 0, 0], { follow: iss, accent: true });
const issAngle = t => Math.PI / 2 + (mobile ? 0.36 : 0.16) - t * 0.018;   // drifts right to left, about a pass a minute
function updateIss(t) {
  const a = issAngle(t);
  iss.position.set(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0);
  iss.rotation.set(0.3, 0, a);
}

// ---------- Obsidian: rim light and fine edges keep the paper model crisp on dim screens ----------
if (dark) {
  const rim = new THREE.DirectionalLight(0xaab6ff, 1.1); rim.position.set(14, 10, -30); scene.add(rim);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x5b6577, transparent: true, opacity: 0.75 });
  const be = new THREE.EdgesGeometry(blockGeo, 30), bp = be.attributes.position, pos = [], tmp = new THREE.Vector3(), mi = new THREE.Matrix4();
  for (let i = 0; i < cells.length; i++) {
    blocks.getMatrixAt(i, mi);
    for (let k = 0; k < bp.count; k++) { tmp.fromBufferAttribute(bp, k).applyMatrix4(mi); pos.push(tmp.x, tmp.y + 0.002, tmp.z); }
  }
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  scene.add(new THREE.LineSegments(eg, edgeMat));
  scene.traverse(o => {
    if (o.isMesh && !o.isInstancedMesh && (o.material === M.mark || o.material === M.land)) {
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, o.material === M.land ? 40 : 30), edgeMat);
      o.add(l);
    }
  });
}

// ---------- tiny lit windows on Obsidian ----------
if (dark) {
  const n = mobile ? 70 : 140, lit = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), new THREE.MeshBasicMaterial({ color: C.window }), n);
  for (let i = 0; i < n; i++) { const [x, z] = cells[Math.floor(rnd() * cells.length)]; m4.makeTranslation(x + (rnd() - 0.5) * 0.6, 0.62 + rnd() * 0.05, z + (rnd() - 0.5) * 0.6); lit.setMatrixAt(i, m4); }
  scene.add(lit);
}

// ---------- labels (HTML, so they stay crisp and readable) ----------
labels.forEach(l => {
  const el = document.createElement('div'); el.className = 'lbl m' + (l.accent ? ' a' : '') + (l.below ? ' b' : '') + (l.pad ? ' pad' : '');
  el.innerHTML = '<i></i><span>' + l.text + '</span>'; labelsEl.appendChild(el); l.el = el;
  if (l.pad) el.addEventListener('click', () => launch(now()));
});
const v = new THREE.Vector3();
function placeLabels() {
  const w = root.clientWidth, h = root.clientHeight;
  for (const l of labels) {
    if (l.follow) l.follow.getWorldPosition(v); else v.copy(l.pos);
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    l.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    const onScreen = !(x < 40 || x > w - 40 || y < 0 || y > h);
    l.el.style.opacity = onScreen && (!l.hover || l === shown) ? 1 : 0;
    if (l.hit) { v.copy(l.hit).project(camera); l.hx = (v.x * 0.5 + 0.5) * w; l.hy = (-v.y * 0.5 + 0.5) * h; }
  }
}

// ---------- camera, drag to orbit, parallax ----------
function placeCamera() {
  camera.position.set(target.x + Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, target.z + Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(target);
}
function resize() {
  const w = root.clientWidth, h = root.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
let drag = null;
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az, el }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => {
  if (!drag) return;
  az = THREE.MathUtils.clamp(drag.az - (e.clientX - drag.x) * 0.005, -0.9, 0.9);
  el = THREE.MathUtils.clamp(drag.el + (e.clientY - drag.y) * 0.003, 0.25, 0.95);
});
// landmark labels stay hidden until hover (desktop) or tap (touch), so planes and pills never pile up
let shown = null;
const nearest = (e, r) => {
  const b = canvas.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
  let best = null, bd = r;
  for (const l of labels) if (l.hover && l.hx !== undefined) { const d = Math.hypot(l.hx - px, l.hy - py); if (d < bd) { bd = d; best = l; } }
  return best;
};
canvas.addEventListener('pointermove', e => { if (!drag && e.pointerType === 'mouse') shown = nearest(e, 60); });
canvas.addEventListener('pointerleave', () => { if (!drag) shown = null; });
canvas.addEventListener('pointerup', e => {
  const tap = drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6;
  drag = null;
  if (tap && e.pointerType !== 'mouse') { const n = nearest(e, 70); shown = n === shown ? null : n; }
});
canvas.style.touchAction = 'pan-y';   // vertical swipes still scroll the page on phones

const clock = new THREE.Clock();
const now = () => T0 + clock.getElapsedTime();
let nextAuto = 3;            // one launch shortly after load, then every 40 s; tapping LC-01 launches any time
function frame() {
  const t = now();
  if (t > nextAuto) { launch(t); nextAuto = t + 40; }
  updateRockets(t); updatePlanes(t); updateIss(t);
  placeCamera(); renderer.render(scene, camera); placeLabels();
}
resize(); addEventListener('resize', resize);
if (SHOT) {
  if (Q.get('hover')) shown = labels.find(l => l.text.startsWith(Q.get('hover')));
  launch(T0 - 2.6);         // a rocket a third of the way up
  const still = () => { resize(); updateRockets(T0); updatePlanes(T0); updateIss(T0); placeCamera(); renderer.render(scene, camera); placeLabels(); };
  still(); addEventListener('resize', still); setTimeout(still, 300);
  document.body.dataset.ready = '1';
} else {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) frame(); else renderer.setAnimationLoop(frame);
}

function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
