import * as THREE from "three";

export interface LostDishHandle {
  ping: () => void;
  nudge: (deltaYaw: number) => void;
  setTheme: (dark: boolean) => void;
  dispose: () => void;
}

interface Palette {
  hill: number;
  hillRim: number;
  tuft: number;
  clayLight: number;
  clayMid: number;
  clayDark: number;
  roof: number;
  accent: number;
  alert: number;
  gold: number;
  orbit: number;
  keyLight: number;
  fillLight: number;
  hemiSky: number;
  hemiGround: number;
}

const LIGHT: Palette = {
  hill: 0x7f9b72,
  hillRim: 0xc9b597,
  tuft: 0x627f57,
  clayLight: 0xf1f2ef,
  clayMid: 0xd4dbe0,
  clayDark: 0x7d8c97,
  roof: 0xc65d3b,
  accent: 0x2456e6,
  alert: 0xd43a2f,
  gold: 0xd9a441,
  orbit: 0x2456e6,
  keyLight: 0xfff8eb,
  fillLight: 0xaad4f0,
  hemiSky: 0xf4f8fc,
  hemiGround: 0x8e7c66,
};

const DARK: Palette = {
  hill: 0x274c45,
  hillRim: 0x1a303f,
  tuft: 0x35645b,
  clayLight: 0xdcd6c8,
  clayMid: 0xa9aeb0,
  clayDark: 0x5c6e7a,
  roof: 0xd9785a,
  accent: 0x6f93ff,
  alert: 0xf05246,
  gold: 0xe2b254,
  orbit: 0x6f93ff,
  keyLight: 0xdbe9ff,
  fillLight: 0x457599,
  hemiSky: 0x7aa4d6,
  hemiGround: 0x0b1c2a,
};

/**
 * Self-contained miniature clay ground station for the 404 page: a dish on a
 * small hill scanning for a drifting satellite. Drag to spin, click to ping.
 */
export function mountLostDish(
  container: HTMLElement,
  {
    dark,
    reducedMotion,
    onReady,
    onPing,
  }: {
    dark: boolean;
    reducedMotion: boolean;
    onReady: () => void;
    onPing: (locked: boolean) => void;
  }
): LostDishHandle {
  const palette = () => (isDark ? DARK : LIGHT);
  let isDark = dark;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = "lost-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 2.35, 6.4);
  camera.lookAt(0, 0.52, 0);

  // Lighting: soft sunlit clay by day, cool moonlit clay at night
  const hemi = new THREE.HemisphereLight(
    palette().hemiSky,
    palette().hemiGround,
    isDark ? 0.95 : 1.15
  );
  scene.add(hemi);

  const key = new THREE.DirectionalLight(
    palette().keyLight,
    isDark ? 1.55 : 1.9
  );
  key.position.set(-3.6, 5.8, 4.4);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 16;
  key.shadow.camera.left = -2.6;
  key.shadow.camera.right = 2.6;
  key.shadow.camera.top = 2.6;
  key.shadow.camera.bottom = -2.6;
  key.shadow.bias = -0.0015;
  key.shadow.radius = 4;
  scene.add(key);

  const fill = new THREE.DirectionalLight(
    palette().fillLight,
    isDark ? 0.8 : 0.65
  );
  fill.position.set(4.2, 2.2, -3.2);
  scene.add(fill);

  // Shared matte clay materials (updated in place on theme switches)
  const clay = (color: number, roughness = 0.82, metalness = 0.04) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const matHill = clay(palette().hill, 0.92, 0.02);
  const matHillRim = clay(palette().hillRim, 0.9, 0.02);
  const matTuft = clay(palette().tuft, 0.9, 0.02);
  const matClayLight = clay(palette().clayLight, 0.72, 0.05);
  const matClayMid = clay(palette().clayMid, 0.78, 0.06);
  const matClayDark = clay(palette().clayDark, 0.8, 0.08);
  const matRoof = clay(palette().roof, 0.68, 0.05);
  const matGold = clay(palette().gold, 0.45, 0.35);
  const matLamp = new THREE.MeshStandardMaterial({
    color: palette().alert,
    emissive: palette().alert,
    emissiveIntensity: 1.2,
    roughness: 0.35,
  });

  // Root stage that the user can spin smoothly
  const stage = new THREE.Group();
  stage.position.y = -0.58;
  scene.add(stage);

  // ---- Mini floating clay hill
  const island = new THREE.Group();
  stage.add(island);

  // Upper grassy dome
  const hillGeo = new THREE.SphereGeometry(
    1.55,
    36,
    20,
    0,
    Math.PI * 2,
    0,
    Math.PI * 0.48
  );
  hillGeo.scale(1, 0.42, 1);
  const hill = new THREE.Mesh(hillGeo, matHill);
  hill.receiveShadow = true;
  island.add(hill);

  // Rounded clay underside rim so the floating hill feels like a physical diorama
  const rimGeo = new THREE.CylinderGeometry(1.52, 1.18, 0.24, 36);
  const rim = new THREE.Mesh(rimGeo, matHillRim);
  rim.position.y = -0.11;
  rim.receiveShadow = true;
  island.add(rim);

  const bellyGeo = new THREE.SphereGeometry(
    1.18,
    28,
    12,
    0,
    Math.PI * 2,
    Math.PI * 0.5,
    Math.PI * 0.5
  );
  bellyGeo.scale(1, 0.25, 1);
  const belly = new THREE.Mesh(bellyGeo, matHillRim);
  belly.position.y = -0.22;
  island.add(belly);

  // Little tactile shrubs and pebbles on the hill
  const shrubGeo = new THREE.SphereGeometry(0.14, 14, 10);
  const shrubs: [number, number, number, number][] = [
    [-0.86, 0.42, 0.44, 1.15],
    [-0.68, 0.48, 0.58, 0.8],
    [0.84, 0.44, -0.34, 1.0],
    [0.98, 0.38, -0.16, 0.72],
    [-0.52, 0.47, -0.78, 0.85],
  ];
  for (const [x, y, z, scale] of shrubs) {
    const bush = new THREE.Mesh(shrubGeo, matTuft);
    bush.position.set(x, y, z);
    bush.scale.set(scale, scale * 0.82, scale);
    bush.castShadow = true;
    bush.receiveShadow = true;
    island.add(bush);
  }

  const pebbleGeo = new THREE.DodecahedronGeometry(0.08, 1);
  for (const [x, y, z, s] of [
    [0.64, 0.51, 0.55, 1.0],
    [0.76, 0.48, 0.44, 0.7],
    [-0.92, 0.43, -0.18, 0.8],
  ] as const) {
    const pebble = new THREE.Mesh(pebbleGeo, matClayMid);
    pebble.position.set(x, y, z);
    pebble.scale.set(s, s * 0.65, s * 0.9);
    pebble.castShadow = true;
    island.add(pebble);
  }

  // ---- Ground station antenna pedestal
  const tower = new THREE.Group();
  tower.position.set(0, 0.58, 0);
  stage.add(tower);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.54, 0.16, 28),
    matClayDark
  );
  plinth.position.y = 0.08;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  tower.add(plinth);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.42, 0.12, 24),
    matClayMid
  );
  collar.position.y = 0.21;
  collar.castShadow = true;
  tower.add(collar);

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.22, 0.58, 22),
    matClayLight
  );
  pillar.position.y = 0.54;
  pillar.castShadow = true;
  tower.add(pillar);

  // Base status lamp
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 10), matLamp);
  lamp.position.set(0.35, 0.17, 0.26);
  tower.add(lamp);

  // ---- Articulated dish head (yaw + pitch pivots)
  const dishYaw = new THREE.Group();
  dishYaw.position.y = 0.88;
  tower.add(dishYaw);

  const joint = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 18, 14),
    matClayDark
  );
  joint.castShadow = true;
  dishYaw.add(joint);

  const dishPitch = new THREE.Group();
  dishYaw.add(dishPitch);

  // Parabolic clay bowl with thick rounded rim via LatheGeometry
  const bowlProfile: THREE.Vector2[] = [];
  const R = 0.86;
  const depth = 0.32;
  const thickness = 0.075;
  // Outer curve from center back to rim
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const r = t * R;
    const y = depth * t * t;
    bowlProfile.push(new THREE.Vector2(r, y));
  }
  // Rounded rim lip
  bowlProfile.push(new THREE.Vector2(R + 0.02, depth + 0.035));
  bowlProfile.push(new THREE.Vector2(R - 0.02, depth + thickness));
  // Inner dish surface back to center
  for (let i = 13; i >= 0; i -= 1) {
    const t = i / 14;
    const r = t * (R - 0.03);
    const y = depth * t * t + thickness;
    bowlProfile.push(new THREE.Vector2(r, y));
  }
  const bowlGeo = new THREE.LatheGeometry(bowlProfile, 36);
  const bowl = new THREE.Mesh(bowlGeo, matClayLight);
  bowl.position.y = 0.05;
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  dishPitch.add(bowl);

  // Subtle recessed inner ring
  const innerDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, 0.05, 20),
    matClayMid
  );
  innerDisc.position.y = 0.13;
  dishPitch.add(innerDisc);

  // Feed-horn central mast + 3 delicate tripod struts + terracotta receiver tip
  const feedHeight = 0.72;
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.036, feedHeight - 0.12, 12),
    matClayDark
  );
  mast.position.y = 0.12 + (feedHeight - 0.12) / 2;
  mast.castShadow = true;
  dishPitch.add(mast);

  const strutGeo = new THREE.CylinderGeometry(0.015, 0.015, 1, 8);
  const tipPos = new THREE.Vector3(0, feedHeight - 0.03, 0);
  for (let i = 0; i < 3; i += 1) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const base = new THREE.Vector3(
      Math.cos(a) * (R * 0.76),
      depth * 0.76 * 0.76 + thickness + 0.04,
      Math.sin(a) * (R * 0.76)
    );
    const dir = tipPos.clone().sub(base);
    const strut = new THREE.Mesh(strutGeo, matClayDark);
    strut.scale.set(1, dir.length(), 1);
    strut.position.copy(base).addScaledVector(dir, 0.5);
    strut.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    dishPitch.add(strut);
  }

  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), matRoof);
  tip.position.y = feedHeight;
  tip.castShadow = true;
  dishPitch.add(tip);

  // ---- Pulsing signal rings radiating from the feed tip
  const wavesGroup = new THREE.Group();
  wavesGroup.position.y = feedHeight + 0.06;
  dishPitch.add(wavesGroup);

  const waveMaterials: THREE.MeshBasicMaterial[] = [];
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i += 1) {
    // Segmented torus arc reads as broken/searching signal
    const mat = new THREE.MeshBasicMaterial({
      color: palette().accent,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    waveMaterials.push(mat);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.016, 8, 28, Math.PI * 1.45),
      mat
    );
    ring.rotation.x = Math.PI / 2;
    ring.rotation.z = i * 2.1;
    wavesGroup.add(ring);
    waves.push(ring);
  }

  // ---- Tilted orbit ring + tiny clay ISS satellite drifting overhead
  const orbitTilt = new THREE.Group();
  orbitTilt.position.set(0, 1.45, 0);
  orbitTilt.rotation.set(0.32, 0.2, -0.26);
  stage.add(orbitTilt);

  const orbitRadius = 1.92;
  const orbitPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    orbitPts.push(
      new THREE.Vector3(Math.cos(a) * orbitRadius, 0, Math.sin(a) * orbitRadius)
    );
  }
  const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPts);
  const matOrbit = new THREE.LineDashedMaterial({
    color: palette().orbit,
    dashSize: 0.12,
    gapSize: 0.14,
    transparent: true,
    opacity: isDark ? 0.4 : 0.32,
  });
  const orbitLine = new THREE.Line(orbitGeo, matOrbit);
  orbitLine.computeLineDistances();
  orbitTilt.add(orbitLine);

  const iss = new THREE.Group();
  orbitTilt.add(iss);

  // ISS clay module + golden solar wings
  const truss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8),
    matClayDark
  );
  truss.rotation.z = Math.PI / 2;
  iss.add(truss);

  const hull = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.042, 0.14, 8, 12),
    matClayLight
  );
  hull.rotation.x = Math.PI / 2;
  iss.add(hull);

  const panelGeo = new THREE.BoxGeometry(0.072, 0.008, 0.22);
  for (const x of [-0.21, -0.12, 0.12, 0.21]) {
    const panel = new THREE.Mesh(panelGeo, matGold);
    panel.position.x = x;
    iss.add(panel);
  }

  // Subtle stars in dark mode
  const starPositions = new Float32Array(28 * 3);
  for (let i = 0; i < 28; i += 1) {
    const theta = (i * 2.39996) % (Math.PI * 2);
    const r = 2.4 + (i % 5) * 0.35;
    starPositions[i * 3] = Math.cos(theta) * r;
    starPositions[i * 3 + 1] = 0.2 + ((i * 37) % 24) * 0.12;
    starPositions[i * 3 + 2] = -2.0 - (i % 4) * 0.5;
  }
  const starsGeo = new THREE.BufferGeometry();
  starsGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(starPositions, 3)
  );
  const matStars = new THREE.PointsMaterial({
    color: 0xeae7de,
    size: 0.055,
    transparent: true,
    opacity: isDark ? 0.55 : 0,
    sizeAttenuation: true,
  });
  const stars = new THREE.Points(starsGeo, matStars);
  scene.add(stars);

  // ---- Interaction & animation state
  let targetYaw = -0.35;
  let currentYaw = targetYaw;
  let targetTilt = 0.06;
  let currentTilt = targetTilt;
  let pointerAim: { x: number; y: number } | null = null;
  let dragging = false;
  let draggedDistance = 0;
  let lastPointer = { x: 0, y: 0 };
  let pingEnergy = 0;
  let pingLocked = false;
  let orbitAngle = 0.85;
  let elapsed = 0;
  let lastFrame = performance.now();
  let frame = 0;
  let onScreen = true;
  let disposed = false;

  const resize = () => {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (reducedMotion) renderOnce();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !reducedMotion) startLoop();
  });
  intersectionObserver.observe(container);

  const triggerPing = () => {
    pingEnergy = 1;
    // Check whether the dish's beam roughly faces the satellite right now
    const issWorld = new THREE.Vector3();
    iss.getWorldPosition(issWorld);
    const dishWorld = new THREE.Vector3();
    dishPitch.getWorldPosition(dishWorld);
    const toIss = issWorld.sub(dishWorld).normalize();
    const beamDir = new THREE.Vector3(0, 1, 0)
      .applyQuaternion(dishPitch.getWorldQuaternion(new THREE.Quaternion()))
      .normalize();
    pingLocked = beamDir.dot(toIss) > 0.35;
    onPing(pingLocked);
    if (reducedMotion) renderOnce();
  };

  // Pointer drag to spin, hover to gently aim, tap/click to ping
  const events = new AbortController();
  const { signal } = events;
  const el = renderer.domElement;

  el.addEventListener(
    "pointerdown",
    (event) => {
      dragging = true;
      draggedDistance = 0;
      lastPointer = { x: event.clientX, y: event.clientY };
      el.setPointerCapture(event.pointerId);
      container.dataset.dragging = "";
    },
    { signal }
  );

  el.addEventListener(
    "pointermove",
    (event) => {
      if (dragging) {
        const dx = event.clientX - lastPointer.x;
        const dy = event.clientY - lastPointer.y;
        draggedDistance += Math.hypot(dx, dy);
        targetYaw += dx * 0.012;
        targetTilt = THREE.MathUtils.clamp(
          targetTilt + dy * 0.005,
          -0.22,
          0.34
        );
        lastPointer = { x: event.clientX, y: event.clientY };
        if (reducedMotion) renderOnce();
        return;
      }
      if (event.pointerType === "mouse") {
        const box = el.getBoundingClientRect();
        pointerAim = {
          x: ((event.clientX - box.left) / box.width) * 2 - 1,
          y: ((event.clientY - box.top) / box.height) * 2 - 1,
        };
      }
    },
    { signal }
  );

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    delete container.dataset.dragging;
    if (draggedDistance < 6) triggerPing();
  };

  el.addEventListener("pointerup", endDrag, { signal });
  el.addEventListener("pointercancel", endDrag, { signal });
  el.addEventListener(
    "pointerleave",
    () => {
      pointerAim = null;
    },
    { signal }
  );

  const applyTheme = (nextDark: boolean) => {
    isDark = nextDark;
    const p = palette();
    matHill.color.setHex(p.hill);
    matHillRim.color.setHex(p.hillRim);
    matTuft.color.setHex(p.tuft);
    matClayLight.color.setHex(p.clayLight);
    matClayMid.color.setHex(p.clayMid);
    matClayDark.color.setHex(p.clayDark);
    matRoof.color.setHex(p.roof);
    matGold.color.setHex(p.gold);
    matOrbit.color.setHex(p.orbit);
    matOrbit.opacity = isDark ? 0.4 : 0.32;
    matStars.opacity = isDark ? 0.55 : 0;
    hemi.color.setHex(p.hemiSky);
    hemi.groundColor.setHex(p.hemiGround);
    hemi.intensity = isDark ? 0.95 : 1.15;
    key.color.setHex(p.keyLight);
    key.intensity = isDark ? 1.55 : 1.9;
    fill.color.setHex(p.fillLight);
    fill.intensity = isDark ? 0.8 : 0.65;
    for (const mat of waveMaterials) mat.color.setHex(p.accent);
    if (reducedMotion) renderOnce();
  };

  const updatePose = (dt: number) => {
    elapsed += dt;
    if (!reducedMotion) {
      orbitAngle += dt * 0.52;
      if (!dragging) targetYaw += dt * 0.08;
    }

    // Springy stage rotation
    const damp = reducedMotion ? 1 : 1 - Math.exp(-9 * dt);
    currentYaw += (targetYaw - currentYaw) * damp;
    currentTilt += (targetTilt - currentTilt) * damp;
    stage.rotation.y = currentYaw;
    stage.rotation.x = currentTilt;
    stage.position.y =
      -0.58 + (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.045);

    // ISS along its tilted orbit
    iss.position.set(
      Math.cos(orbitAngle) * orbitRadius,
      0,
      Math.sin(orbitAngle) * orbitRadius
    );
    iss.rotation.y = -orbitAngle + Math.PI / 2;
    iss.rotation.z = Math.sin(elapsed * 1.6) * 0.14;

    // Dish scanning / pointer tracking / ping sweep
    const scanYaw = pointerAim
      ? pointerAim.x * 0.95
      : Math.sin(elapsed * 0.95) * 0.85;
    const scanPitch = pointerAim
      ? THREE.MathUtils.clamp(-0.55 - pointerAim.y * 0.35, -0.92, -0.18)
      : -0.52 + Math.sin(elapsed * 1.4 + 0.6) * 0.2;

    if (pingEnergy > 0) {
      pingEnergy = Math.max(0, pingEnergy - dt * 0.72);
    }

    const headDamp = reducedMotion ? 1 : 1 - Math.exp(-6 * dt);
    // Point +X (dish beam direction) toward the ISS in stage-local space
    const issYaw = -orbitAngle;
    const rawTarget = pingEnergy > 0.25 ? issYaw : scanYaw;
    // Shortest angular delta so the dish never spins the long way around
    const deltaYaw =
      ((((rawTarget - dishYaw.rotation.y) % (Math.PI * 2)) + Math.PI * 3) %
        (Math.PI * 2)) -
      Math.PI;
    const goalPitch = pingEnergy > 0.25 ? -0.45 : scanPitch;
    dishYaw.rotation.y += deltaYaw * headDamp;
    dishPitch.rotation.z += (goalPitch - dishPitch.rotation.z) * headDamp;

    // Lamp blinks alert while searching, steady accent blue during ping
    const p = palette();
    if (pingEnergy > 0.05) {
      matLamp.color.setHex(p.accent);
      matLamp.emissive.setHex(p.accent);
      matLamp.emissiveIntensity = 1.6 + pingEnergy * 1.4;
    } else {
      const pulse = reducedMotion ? 0.9 : 0.45 + 0.55 * Math.sin(elapsed * 3.4);
      matLamp.color.setHex(p.alert);
      matLamp.emissive.setHex(p.alert);
      matLamp.emissiveIntensity = 0.5 + pulse * 1.1;
    }

    // Expanding broken search rings (faster & brighter during a ping)
    const speed = pingEnergy > 0.05 ? 1.55 : 0.52;
    waves.forEach((ring, i) => {
      const cycle = (elapsed * speed + i / 3) % 1;
      const s = 0.6 + cycle * 2.5;
      ring.scale.setScalar(s);
      ring.position.y = cycle * 0.78;
      ring.rotation.z += dt * (i % 2 === 0 ? 0.6 : -0.5);
      const peak = pingEnergy > 0.05 ? 0.85 : 0.36;
      waveMaterials[i].opacity = reducedMotion
        ? i === 1
          ? 0.28
          : 0
        : Math.sin(cycle * Math.PI) * peak;
    });
  };

  const renderOnce = () => {
    if (disposed) return;
    updatePose(0);
    renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    frame = 0;
    if (disposed || !onScreen || document.hidden) return;
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    updatePose(dt);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (disposed || frame || reducedMotion || document.hidden || !onScreen)
      return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  };

  document.addEventListener(
    "visibilitychange",
    () => {
      if (!document.hidden && onScreen && !reducedMotion) startLoop();
    },
    { signal }
  );

  // Draw the first frame synchronously so crossfade happens cleanly
  renderOnce();
  onReady();
  startLoop();

  return {
    ping: triggerPing,
    nudge: (deltaYaw: number) => {
      targetYaw += deltaYaw;
      if (reducedMotion) renderOnce();
    },
    setTheme: applyTheme,
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      events.abort();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.Points
        ) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
