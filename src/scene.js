import * as THREE from 'three';

// A self-contained little world. All coordinates are in metres, with the road
// running left-to-right in front of the seated camera.
export function createScene(container, callbacks = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9e4ed);
  scene.fog = new THREE.Fog(0xcbe8e9, 42, 105);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.05, 180);
  camera.position.set(0, 1.48, 7.15);
  camera.rotation.order = 'YXZ';
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe5faff, 0x8eaa78, 2.1));
  const sun = new THREE.DirectionalLight(0xffedc4, 2.5);
  sun.position.set(-16, 25, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 35, bottom: -35, near: 1, far: 85 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const mat = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.84, ...options });
  const M = {
    grass: mat(0x9fc986), grass2: mat(0xb2d597), pavement: mat(0xd3cbb8), curb: mat(0xe8dfce),
    asphalt: mat(0x5d7073), line: mat(0xf6e7bf), dark: mat(0x334a4b), metal: mat(0x536e69),
    cream: mat(0xf5eddc), wood: mat(0xc68a5d), leaf: mat(0x6daa75), leaf2: mat(0x8bbf7d),
    trunk: mat(0x8e7155), glass: mat(0xbce8e7, { transparent: true, opacity: 0.32, roughness: 0.2, depthWrite: false }),
    tire: mat(0x303d3d), wheel: mat(0xd3d9c8), skin: mat(0xd99e78), yellow: mat(0xf2c66f),
    white: mat(0xfff8e9), coral: mat(0xd98772), blue: mat(0x779ead), teal: mat(0x568f88)
  };
  const geometries = new Set();
  const materials = new Set(Object.values(M));
  function mesh(geometry, material, parent = scene) {
    geometries.add(geometry);
    const o = new THREE.Mesh(geometry, material);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  function box(w, h, d, material, x, y, z, parent = scene) {
    const o = mesh(new THREE.BoxGeometry(w, h, d), material, parent);
    o.position.set(x, y, z);
    return o;
  }
  function sphere(r, material, x, y, z, parent = scene, detail = 1) {
    const o = mesh(new THREE.IcosahedronGeometry(r, detail), material, parent);
    o.position.set(x, y, z);
    return o;
  }
  function cylinder(rt, rb, h, material, x, y, z, parent = scene, sides = 8) {
    const o = mesh(new THREE.CylinderGeometry(rt, rb, h, sides), material, parent);
    o.position.set(x, y, z);
    return o;
  }
  function group(x = 0, y = 0, z = 0, parent = scene) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }

  // Ground, road markings, and layered sidewalks.
  box(220, 0.2, 170, M.grass, 0, -0.16, -24);
  box(180, 0.08, 7.2, M.asphalt, 0, -0.01, -5.8);
  box(180, 0.16, 3.2, M.pavement, 0, 0.02, 0.05);
  box(180, 0.16, 3.2, M.pavement, 0, 0.02, -11.2);
  box(180, 0.17, 0.18, M.curb, 0, 0.09, -1.6);
  box(180, 0.17, 0.18, M.curb, 0, 0.09, -9.45);
  for (let x = -90; x < 90; x += 6) box(2.8, 0.015, 0.1, M.line, x, 0.045, -5.8);
  for (let x = -78; x < 80; x += 3) {
    box(0.035, 0.012, 3, M.curb, x, 0.11, 0.05);
    box(0.035, 0.012, 3, M.curb, x, 0.11, -11.2);
  }

  // Shelter: slender framing, translucent glass and a warm timber bench.
  const shelter = group(0, 0, 5.7);
  for (const x of [-3.35, 3.35]) {
    for (const z of [-1.35, 2.05]) box(0.12, 3.55, 0.12, M.metal, x, 1.8, z, shelter);
  }
  box(7.0, 0.18, 3.8, M.metal, 0, 3.6, 0.35, shelter);
  box(7.15, 0.09, 3.9, M.cream, 0, 3.72, 0.35, shelter);
  box(6.6, 2.65, 0.055, M.glass, 0, 1.87, 2.05, shelter);
  box(0.055, 2.65, 3.15, M.glass, -3.35, 1.87, 0.35, shelter);
  box(0.055, 2.65, 3.15, M.glass, 3.35, 1.87, 0.35, shelter);
  box(6.6, 0.08, 0.09, M.metal, 0, 0.55, 2.05, shelter);
  box(6.6, 0.08, 0.09, M.metal, 0, 3.18, 2.05, shelter);
  for (const x of [-1.25, 1.25]) {
    box(0.1, 0.5, 0.55, M.metal, x, 0.34, 1.25, shelter);
  }
  for (const z of [0.98, 1.24, 1.5]) box(3.55, 0.1, 0.22, M.wood, 0, 0.62, z, shelter);
  for (const y of [0.93, 1.18]) box(3.55, 0.2, 0.08, M.wood, 0, y, 1.63, shelter);

  // A tactile stop sign at the edge of the view.
  cylinder(0.055, 0.055, 3.5, M.metal, -4.35, 1.75, 2.1);
  box(0.83, 0.92, 0.12, M.teal, -4.35, 3.15, 2.1);
  box(0.65, 0.55, 0.02, M.cream, -4.35, 3.2, 2.02);
  box(0.43, 0.23, 0.025, M.teal, -4.35, 3.22, 2.0);
  for (const x of [-4.48, -4.22]) sphere(0.045, M.dark, x, 3.06, 1.98, scene, 0);

  function tree(x, z, scale = 1) {
    const g = group(x, 0, z);
    g.scale.setScalar(scale);
    cylinder(0.17, 0.25, 2.3, M.trunk, 0, 1.15, 0, g, 7);
    sphere(1.05, M.leaf, 0, 2.75, 0, g, 1);
    sphere(0.8, M.leaf2, -0.65, 2.5, 0.12, g, 1);
    sphere(0.83, M.leaf, 0.6, 2.55, 0, g, 1);
    sphere(0.72, M.leaf2, 0.1, 3.35, 0.05, g, 1);
  }
  [[-13, 1, 1.2], [-20, -14, 1.1], [-30, -20, 1.4], [-10, -17, 1], [10, -16, 1.05], [21, -16, 1.25], [30, -21, 1.3], [14, 2, 1.05], [25, 3, 1.2], [-24, 5, 1.2], [36, 0, 1.5]].forEach(v => tree(...v));

  // A small pastel main street across the road.
  const buildingColors = [0xe8b5a0, 0xe9d2a7, 0xb7d2c2, 0xdbc0b0, 0xa8c6c2, 0xe8caaa];
  buildingColors.forEach(c => materials.add(mat(c)));
  const buildingMats = [...materials].slice(-buildingColors.length);
  for (let i = 0; i < 13; i++) {
    const x = (i - 6) * 7.1;
    const w = 6.4, h = 4.7 + (i % 3) * 1.05, z = -25 - (i % 2) * 1.5;
    const b = group(x, 0, z);
    box(w, h, 5.8, buildingMats[i % buildingMats.length], 0, h / 2, 0, b);
    box(w + 0.35, 0.18, 6.05, M.cream, 0, h + 0.08, 0, b);
    box(w + 0.15, 0.12, 0.35, M.cream, 0, 2.65, 3.05, b);
    for (const xx of [-1.9, 0, 1.9]) {
      box(1.15, 1.3, 0.06, M.cream, xx, h - 1.35, 2.94, b);
      box(0.98, 1.13, 0.07, M.blue, xx, h - 1.35, 2.99, b);
      box(0.055, 1.1, 0.08, M.cream, xx, h - 1.35, 3.04, b);
    }
    box(3.5, 1.8, 0.07, M.dark, -0.65, 1.15, 2.95, b);
    box(3.25, 1.58, 0.08, M.blue, -0.65, 1.15, 3.0, b);
    box(1.0, 2.15, 0.08, M.cream, 2.15, 1.13, 2.97, b);
    box(0.8, 1.9, 0.09, M.teal, 2.15, 1.14, 3.02, b);
    box(4.0, 0.18, 0.8, i % 2 ? M.coral : M.teal, -0.65, 2.42, 3.25, b);
  }

  // Clouds are deliberately chunky and quiet, like paper cut-outs.
  for (let i = 0; i < 7; i++) {
    const c = group(-45 + i * 15, 15 + (i % 3) * 2, -48 - (i % 2) * 9);
    c.scale.setScalar(1.2 + (i % 3) * 0.25);
    sphere(2.0, M.white, 0, 0, 0, c, 1).scale.set(1.3, 0.55, 0.45);
    sphere(1.5, M.white, -1.8, -0.2, 0, c, 1).scale.set(1.1, 0.5, 0.45);
    sphere(1.6, M.white, 1.6, -0.15, 0, c, 1).scale.set(1.15, 0.55, 0.45);
  }

  function wheel(x, z, parent, radius = 0.4) {
    const w = cylinder(radius, radius, 0.24, M.tire, x, radius, z, parent, 12);
    w.rotation.x = Math.PI / 2;
    const hub = cylinder(radius * 0.48, radius * 0.48, 0.255, M.wheel, x, radius, z, parent, 12);
    hub.rotation.x = Math.PI / 2;
  }
  function car(color, x, z, direction, speed) {
    const bodyMat = mat(color);
    materials.add(bodyMat);
    const g = group(x, 0.07, z);
    g.rotation.y = direction < 0 ? Math.PI : 0;
    box(3.2, 0.68, 1.35, bodyMat, 0, 0.78, 0, g);
    box(1.65, 0.55, 1.19, bodyMat, -0.2, 1.37, 0, g);
    for (const side of [-1, 1]) {
      box(1.42, 0.39, 0.03, M.blue, -0.2, 1.4, side * 0.61, g);
      wheel(-1.0, side * 0.7, g, 0.36);
      wheel(1.0, side * 0.7, g, 0.36);
    }
    box(0.04, 0.18, 0.3, M.white, 1.62, 0.8, 0.4, g);
    box(0.04, 0.18, 0.3, M.white, 1.62, 0.8, -0.4, g);
    return { g, direction, speed };
  }
  // Keep through traffic in the far lane so the stopping bus has a clear lane.
  const cars = [car(0xd58f7c, -20, -7.7, 1, 5), car(0xe5c67f, 8, -7.7, 1, 5), car(0x82a6a0, 37, -7.7, 1, 5)];

  // Mirror the body so its front faces left while its doors face the stop.
  const bus = group(50, 0.08, -3.9);
  bus.scale.x = -1;
  box(8.1, 2.25, 1.95, M.cream, 0, 1.55, -0.15, bus);
  for (const [width, x] of [[4.15, -1.975], [2.55, 2.775]]) {
    box(width, 2.25, 0.3, M.cream, x, 1.55, 0.975, bus);
    box(width, 0.58, 0.32, M.teal, x, 0.85, 0.98, bus);
    box(width, 0.14, 0.34, M.yellow, x, 1.18, 0.98, bus);
  }
  box(8.12, 0.58, 0.05, M.teal, 0, 0.85, -1.13, bus);
  box(8.15, 0.14, 0.05, M.yellow, 0, 1.18, -1.14, bus);
  box(8.2, 0.15, 2.3, M.cream, 0, 2.7, 0, bus);
  box(1.4, 2.08, 0.04, M.dark, 0.8, 1.48, 0.84, bus);
  box(1.4, 0.1, 0.3, M.metal, 0.8, 0.48, 1, bus);
  const leftDoor = group(0.1, 0, 1.15, bus);
  const rightDoor = group(1.5, 0, 1.15, bus);
  for (const [door, direction] of [[leftDoor, 1], [rightDoor, -1]]) {
    box(0.69, 2.08, 0.08, M.teal, direction * 0.35, 1.48, 0, door);
    box(0.53, 1.05, 0.025, M.blue, direction * 0.35, 1.86, 0.05, door);
    box(0.53, 0.12, 0.025, M.yellow, direction * 0.35, 1.18, 0.05, door);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = -3.25 + i * 1.28;
      if (side === 1 && (i === 3 || i === 4)) continue;
      box(1.02, 0.95, 0.035, M.blue, x, 2.05, side * 1.14, bus);
    }
    wheel(-2.6, side * 1.15, bus, 0.52);
    wheel(2.6, side * 1.15, bus, 0.52);
  }
  box(0.035, 0.95, 1.65, M.blue, 4.07, 2.05, 0, bus);
  bus.visible = false;

  const unlocked = group();
  unlocked.visible = false;
  function person(x, z, shirt, parent = scene, size = 1) {
    const g = group(x, 0.1, z, parent);
    g.scale.setScalar(size);
    const shirtMat = mat(shirt);
    materials.add(shirtMat);
    box(0.46, 0.65, 0.25, shirtMat, 0, 1.12, 0, g);
    sphere(0.19, M.skin, 0, 1.65, 0, g, 1);
    sphere(0.2, M.dark, 0, 1.74, -0.015, g, 1).scale.set(1, 0.5, 1);
    const leftLeg = group(-0.12, 0.8, 0, g);
    const rightLeg = group(0.12, 0.8, 0, g);
    box(0.15, 0.68, 0.17, M.dark, 0, -0.34, 0, leftLeg);
    box(0.15, 0.68, 0.17, M.dark, 0, -0.34, 0, rightLeg);
    const leftArm = group(-0.29, 1.37, 0, g);
    const rightArm = group(0.29, 1.37, 0, g);
    box(0.13, 0.52, 0.14, shirtMat, 0, -0.25, 0, leftArm);
    box(0.13, 0.52, 0.14, shirtMat, 0, -0.25, 0, rightArm);
    sphere(0.075, M.skin, 0, -0.53, 0, leftArm, 0);
    sphere(0.075, M.skin, 0, -0.53, 0, rightArm, 0);
    return { g, leftLeg, rightLeg, leftArm, rightArm, start: x };
  }
  const people = [person(-13, -12.7, 0xd7806d), person(10, -13.1, 0x6d9796, unlocked), person(-23, -12.4, 0xdcb96b, unlocked)];
  const waiters = [];
  const waiterColors = [0xc77f6d, 0x688f99, 0xcaa565, 0x8e9b77, 0xb58d99];
  function setPeople(count) {
    const amount = Number(count);
    const otherCount = Math.max(0, Math.floor(Number.isFinite(amount) ? amount : 1) - 1);
    while (waiters.length < otherCount) {
      const i = waiters.length;
      // Queue to either side of the shelter, leaving the view of the road clear.
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      const p = person(side * (4.7 + (row % 4) * 0.75), 2.4 + Math.floor(row / 4) * 0.65, waiterColors[i % waiterColors.length]);
      p.g.rotation.y = Math.PI / 2;
      waiters.push(p);
    }
    waiters.forEach((p, i) => { p.g.visible = i < otherCount; });
  }
  function dog(x, z, parent = scene) {
    const g = group(x, 0.1, z, parent);
    const body = sphere(0.37, M.wood, 0, 0.46, 0, g, 1);
    body.scale.set(1.5, 0.8, 0.75);
    sphere(0.27, M.wood, 0.52, 0.62, 0, g, 1);
    sphere(0.12, M.dark, 0.7, 0.59, 0.13, g, 0);
    for (const xx of [-0.32, 0.32]) for (const zz of [-0.18, 0.18]) box(0.11, 0.34, 0.11, M.wood, xx, 0.2, zz, g);
    const tail = box(0.42, 0.09, 0.09, M.wood, -0.65, 0.62, 0, g);
    tail.rotation.z = -0.6;
    return { g, tail, start: x };
  }
  const dogs = [dog(10, -0.2, unlocked), dog(-17, -13, unlocked)];
  function bird(x, z, parent = scene) {
    const g = group(x, 0.15, z, parent);
    sphere(0.14, M.blue, 0, 0.15, 0, g, 1).scale.set(1.3, 0.8, 0.85);
    sphere(0.09, M.blue, 0.15, 0.24, 0, g, 0);
    const beak = mesh(new THREE.ConeGeometry(0.04, 0.13, 4), M.yellow, g);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.25, 0.23, 0);
    return { g, start: x };
  }
  const birds = [bird(2.4, 1.4), bird(-6, -0.4, unlocked), bird(6.5, 1.4, unlocked)];

  // The seated player stays fixed in the world while the camera looks around.
  // This keeps the lap and phone in a consistent place instead of following the view.
  scene.add(camera);
  const seatedBody = group(0, camera.position.y, camera.position.z);
  const shirtMat = mat(0x78998a);
  const trousers = mat(0x526a70);
  const shoeMat = mat(0x34474a);
  materials.add(shirtMat); materials.add(trousers); materials.add(shoeMat);
  // A sloped shirt front and stomach sit close to the camera, but below its
  // normal forward view; they come into view naturally as the player looks down.
  const shirtFront = box(0.82, 0.24, 0.78, shirtMat, 0, -0.56, -0.25, seatedBody);
  shirtFront.rotation.x = -0.35;
  box(0.78, 0.28, 0.42, trousers, 0, -0.82, -0.18, seatedBody);
  for (const side of [-1, 1]) {
    const thigh = box(0.39, 0.38, 0.98, trousers, side * 0.22, -0.96, -0.72, seatedBody);
    thigh.rotation.x = -0.08;
    const shin = box(0.32, 0.56, 0.4, trousers, side * 0.22, -1.19, -1.22, seatedBody);
    shin.rotation.x = -0.18;
    box(0.37, 0.17, 0.55, shoeMat, side * 0.22, -1.4, -1.32, seatedBody);
  }
  const phone = group(0.22, -0.75, -0.92, seatedBody);
  phone.rotation.x = -Math.PI / 2;
  const phoneDark = mat(0x263e43, { roughness: 0.45 });
  const phoneRim = mat(0xd7b88c, { metalness: 0.35, roughness: 0.35 });
  materials.add(phoneDark); materials.add(phoneRim);
  box(0.35, 0.63, 0.045, phoneRim, 0, 0, 0, phone);
  const phoneHit = box(0.33, 0.61, 0.05, phoneDark, 0, 0, 0.009, phone);
  // Canvas texture avoids any external image or font dependencies.
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 256; screenCanvas.height = 480;
  const ctx = screenCanvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 256, 480);
  gradient.addColorStop(0, '#9ed3d3'); gradient.addColorStop(1, '#4d8c91');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 256, 480);
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.arc(205, 85, 67, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(30, 320, 125, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff9ed'; ctx.textAlign = 'center';
  ctx.font = '500 16px sans-serif'; ctx.fillText('A LITTLE TIME TO YOURSELF', 128, 84);
  ctx.font = '300 61px sans-serif'; ctx.fillText('08:42', 128, 158);
  ctx.font = '18px sans-serif'; ctx.fillText('A lovely day to wait', 128, 190);
  ctx.fillStyle = 'rgba(255,255,255,.25)';
  ctx.beginPath(); ctx.roundRect(24, 290, 208, 112, 16); ctx.fill();
  ctx.fillStyle = '#fffaf0'; ctx.font = '600 19px sans-serif'; ctx.fillText('YOUR PHONE', 128, 331);
  ctx.font = '16px sans-serif'; ctx.fillText('tap to open', 128, 361);
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.roundRect(91, 455, 74, 5, 3); ctx.fill();
  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  materials.add(screenMat);
  const screen = mesh(new THREE.PlaneGeometry(0.299, 0.555), screenMat, phone);
  screen.position.z = 0.036;
  const notch = box(0.1, 0.018, 0.005, phoneDark, 0, 0.278, 0.04, phone);
  notch.castShadow = false;
  // The phone rests screen-up on the player's thigh, rather than following the camera.
  phone.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.renderOrder = 2; } });

  let yaw = 0, pitch = -0.035;
  let requestedBus = false;
  let busStage = 'hidden';
  let doorProgress = 0;
  let doorsOpenTime = 0;
  let departureSpeed = 0;
  let previousTime = 0;
  let frame = 0;
  let disposed = false;
  const pointers = new Map();
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let gesture = null;
  const canvas = renderer.domElement;
  function pointOnPhone(e) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointerNdc.set((e.clientX - rect.left) / rect.width * 2 - 1, -(e.clientY - rect.top) / rect.height * 2 + 1);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(pointerNdc, camera);
    return raycaster.intersectObjects([phoneHit, screen], false).length > 0;
  }
  function center() {
    let x = 0, y = 0;
    pointers.forEach(p => { x += p.x; y += p.y; });
    return { x: x / pointers.size, y: y / pointers.size };
  }
  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) gesture = { startX: e.clientX, startY: e.clientY, phone: pointOnPhone(e), moved: false };
    else if (gesture) gesture.moved = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (!pointers.has(e.pointerId)) return;
    const before = center();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const after = center();
    if (gesture && Math.hypot(e.clientX - gesture.startX, e.clientY - gesture.startY) > 5) gesture.moved = true;
    // Rotate only after a real drag, so a phone tap doesn't nudge the view.
    if (gesture && gesture.moved) {
      yaw -= (after.x - before.x) * 0.004;
      pitch -= (after.y - before.y) * 0.004;
      yaw = THREE.MathUtils.clamp(yaw, -1.4, 1.4);
      pitch = THREE.MathUtils.clamp(pitch, -1.2, 0.45);
    }
  }
  function onPointerUp(e) {
    if (!pointers.has(e.pointerId)) return;
    if (e.type !== 'pointercancel' && pointers.size === 1 && gesture && gesture.phone && !gesture.moved && pointOnPhone(e)) callbacks.onPhone?.();
    pointers.delete(e.pointerId);
    if (!pointers.size) gesture = null;
  }
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  resizeObserver?.observe(container);
  window.addEventListener('resize', resize);
  resize();

  function animate(ms) {
    if (disposed) return;
    const dt = previousTime ? Math.min((ms - previousTime) / 1000, 0.05) : 0;
    previousTime = ms;
    const t = ms / 1000;
    camera.rotation.set(pitch + Math.sin(t * 0.6) * 0.002, yaw, 0);
    cars.forEach(({ g, direction, speed }) => {
      g.position.x += direction * speed * dt;
      if (g.position.x > 55) g.position.x = -55;
      if (g.position.x < -55) g.position.x = 55;
    });
    if (requestedBus && busStage === 'arriving') {
      bus.position.x = Math.max(0.5, bus.position.x - Math.max(1.4, (bus.position.x - 0.5) * 0.6) * dt);
      if (bus.position.x === 0.5) busStage = 'opening';
    } else if (requestedBus && busStage === 'opening') {
      doorProgress = Math.min(1, doorProgress + dt / 1.5);
      const angle = THREE.MathUtils.smoothstep(doorProgress, 0, 1) * Math.PI * 0.48;
      leftDoor.rotation.y = -angle;
      rightDoor.rotation.y = angle;
      if (doorProgress === 1) busStage = 'opened';
    } else if (requestedBus && busStage === 'opened') {
      // Give the player a moment to see the open doors before the choice appears.
      doorsOpenTime += dt;
      if (doorsOpenTime >= 0.65) {
        busStage = 'ready';
        callbacks.onBusReady?.();
      }
    } else if (requestedBus && busStage === 'closing') {
      doorProgress = Math.max(0, doorProgress - dt / 1.5);
      const angle = THREE.MathUtils.smoothstep(doorProgress, 0, 1) * Math.PI * 0.48;
      leftDoor.rotation.y = -angle;
      rightDoor.rotation.y = angle;
      if (doorProgress === 0) busStage = 'departing';
    } else if (requestedBus && busStage === 'departing') {
      departureSpeed = Math.min(12, departureSpeed + 4 * dt);
      bus.position.x -= departureSpeed * dt;
      if (bus.position.x <= -50) {
        busStage = 'departed';
        callbacks.onBusDeparted?.();
      }
    }
    people.forEach((p, i) => {
      p.g.position.x = ((p.start + t * (i % 2 ? -0.65 : 0.7) + 35) % 70 + 70) % 70 - 35;
      p.g.rotation.y = i % 2 ? Math.PI : 0;
      const swing = Math.sin(t * 5 + i) * 0.5;
      p.leftLeg.rotation.z = swing; p.rightLeg.rotation.z = -swing;
      p.leftArm.rotation.z = -swing * 0.65; p.rightArm.rotation.z = swing * 0.65;
    });
    dogs.forEach((d, i) => {
      d.g.position.x = d.start + Math.sin(t * 0.35 + i) * 2;
      d.g.rotation.y = Math.cos(t * 0.35 + i) < 0 ? Math.PI : 0;
      d.g.position.y = 0.1 + Math.abs(Math.sin(t * 7 + i)) * 0.035;
      d.tail.rotation.y = Math.sin(t * 9) * 0.45;
    });
    birds.forEach((b, i) => {
      b.g.position.x = b.start + Math.sin(t * 0.8 + i) * 0.3;
      b.g.position.y = 0.15 + Math.abs(Math.sin(t * 3 + i)) * 0.055;
      b.g.rotation.y = Math.cos(t * 0.8 + i) < 0 ? Math.PI : 0;
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }
  frame = requestAnimationFrame(animate);

  return {
    setUnlocked(value) { unlocked.visible = Boolean(value); },
    setPeople,
    showBus(value) {
      const show = Boolean(value);
      if (show === requestedBus) return;
      requestedBus = show;
      bus.visible = show;
      if (show) {
        busStage = 'arriving';
      } else {
        busStage = 'hidden';
        bus.position.x = 50;
        doorProgress = 0;
        doorsOpenTime = 0;
        departureSpeed = 0;
        leftDoor.rotation.y = 0;
        rightDoor.rotation.y = 0;
      }
    },
    departBus() {
      if (requestedBus && busStage === 'ready') busStage = 'closing';
    },
    resize,
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      screenTexture.dispose();
      renderer.dispose();
      canvas.remove();
    }
  };
}
