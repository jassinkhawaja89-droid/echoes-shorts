// Engine: toon world + cartoon cards + ink + grade + lens blur. window.renderFrame(f) draws one frame.
import * as THREE from './three.module.js';
import * as S from './story.js';
import * as C from './cast.js';
import * as PT from './paint.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xc4dcf0, 40, 420);
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 2500);

// ---------- toon materials ----------
const grad = new THREE.DataTexture(new Uint8Array([120, 120, 255, 255]), 4, 1, THREE.RedFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const texOf = (cv, rep = [1, 1]) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; return t; };
const toon = (col, map = null, extra = {}) => new THREE.MeshToonMaterial({ color: col, map, gradientMap: grad, ...extra });
const ND = (m, kind = 'world') => { m.userData.nd = kind; return m; };
const add = (geo, mat, pos = [0, 0, 0], parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos);
  m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; ND(m, opts.nd ?? 'world');
  parent.add(m); return m;
};
/** box with constant texel density: T metres per texture repeat */
const tbox = (w, h, d, mat, pos, parent = scene, T = 2, opts) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const sz = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * sz[f][0] / T, uv.getY(k) * sz[f][1] / T); }
  return add(g, mat, pos, parent, opts);
};
const cyl = (r0, r1, h, mat, pos, parent = scene, seg = 14, opts) => add(new THREE.CylinderGeometry(r0, r1, h, seg), mat, pos, parent, opts);
const R = (s) => { const x = Math.sin(s * 127.1 + 0.7) * 43758.5453; return x - Math.floor(x); };

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xbcd4f0, 0xa98c5a, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 200 });
scene.add(sun); scene.add(sun.target);

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunAmt: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunAmt; varying vec3 vD;
    void main(){ float y = max(vD.y, 0.); vec3 c = mix(hor, top, pow(smoothstep(0., .55, y), .7));
      float s = max(dot(normalize(vD), normalize(sunDir)), 0.); c += sunAmt * sunCol * (smoothstep(.9985, .9992, s) * 2.5 + pow(s, 60.) * .5);
      gl_FragColor = vec4(c, 1.); }`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; ND(sky, 'sky'); scene.add(sky);

// ---------- world: Dutch polder (windmill, canal, tulip rows), drop field + heap at DZ, flower message at MSG, snowy town at TOWN, airfield at AIR ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const DZ_X = (x) => S.DZ[0] + x, DZ_Z = (z) => S.DZ[2] + z;
const stripes = (cols, n = 8) => { const [cv, c] = PT.canvas(256, 256); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(0, (i * 256) / n, 256, 256 / n); c.fillStyle = 'rgba(40,90,40,.55)'; c.fillRect(0, (i * 256) / n + 256 / n * 0.8, 256, 256 / n * 0.2); }
  for (let k = 0; k < 500; k++) { c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect((k * 53) % 256, (k * 97) % 256, 3, 3); } return cv; };
const tul = stripes(['#e8323a', '#f2c230', '#e86aa0', '#f4f0e8', '#f07a2a', '#c8282e'], 12);
for (const [x, z, w, d] of [[-40, -30, 40, 18], [10, -34, 36, 14], [-70, 20, 30, 30], [80, 5, 30, 40], [-20, 160, 60, 30], [-110, 120, 36, 40], [-10, 85, 50, 14]]) ground(w, d, tul, 18, [x, z], 0.01);
// canal along x at z = -14 and a ditch toward the drop field
{ const w = toon(0xffffff, texOf(PT.sea(), [60, 1])); for (const [x, z, l, r] of [[0, -14, 400, 0], [70, 60, 160, Math.PI / 2]]) { const g = new THREE.PlaneGeometry(l, 3); g.rotateX(-Math.PI / 2); const m = add(g, w, [x, 0.02, z], scene, { cast: false }); m.rotation.y = r; } }
// poplar rows, farmhouses, hills on the horizon
const pop = (x, z, s = 1) => { cyl(0.2, 0.3, 2, toon(0x6a4a30), [x, 1, z], scene, 6); const t = add(new THREE.SphereGeometry(1, 10, 8), toon([0x3a7a4e, 0x2f6a44][Math.floor(Math.abs(x)) % 2]), [x, 4.5 * s, z]); t.scale.set(1.2 * s, 3.2 * s, 1.2 * s); };
for (let i = 0; i < 40; i++) pop(-150 + i * 8, -28 - R(i) * 3, 1 + R(i * 3) * 0.3);
for (let i = 0; i < 20; i++) pop(110 + R(i) * 4, -20 + i * 9, 1 + R(i * 5) * 0.3);
const farm = (x, z, col, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(7, 3.2, 5, toon(0xffffff, texOf(PT.brick(col))), [0, 1.6, 0], g, 2);
  const r = add(new THREE.CylinderGeometry(0.01, 4.6, 3.6, 4), toon(0x8a3a2a), [0, 5, 0], g); r.rotation.y = Math.PI / 4; r.scale.set(1.08, 1, 0.78);
  for (const dx of [-1.8, 1.8]) tbox(0.9, 1.0, 0.05, toon(0xf4efe0), [dx, 1.8, 2.53], g, 1); tbox(1.0, 2.0, 0.05, toon(0x2a5a3a), [0, 1.0, 2.53], g, 1); };
farm(-40, -50, '#9a4a36'); farm(55, -45, '#8a3a2a', 0.3); farm(95, 70, '#9a4a36', -0.6); farm(-90, 90, '#8a4a36', 0.4); farm(DZ_X(-26), DZ_Z(-30), '#9a4a36', 0.2);
for (let i = 0; i < 10; i++) { const a = Math.PI * 0.05 + (i / 9) * Math.PI * 0.9, r = 480 + R(i * 3) * 80, s = 60 + R(i * 7) * 40;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a8a5a, 0x7a9462, 0x5a7a4e][i % 3]), [Math.cos(a) * r, -s * 0.1, -Math.sin(a) * r * 0.6 - 60], scene, { cast: false }); h.scale.set(s, s * 0.22, s * 0.7); }
// windmill (sails turn) at (-22, 0, -8), facing +z
const sails = new THREE.Group();
{ const g = new THREE.Group(); g.position.set(-22, 0, -8); scene.add(g);
  add(new THREE.CylinderGeometry(2.0, 3.2, 9, 8), toon(0x5a4a3a), [0, 4.5, 0], g);
  add(new THREE.ConeGeometry(2.6, 2.6, 8), toon(0x3a3a3a), [0, 10.3, 0], g);
  tbox(4.6, 0.3, 4.6, toon(0x7a5a3a), [0, 3.2, 0], g, 1);
  tbox(1.2, 2.0, 0.1, toon(0x2a4a3a), [0, 1.0, 2.85], g, 1);
  sails.position.set(0, 9.2, 2.6); g.add(sails); add(new THREE.SphereGeometry(0.35, 8, 6), toon(0x3a3a3a), [0, 0, 0], sails);
  const sc = toon(0xf0e8d4), lat = toon(0x6a4a2a);
  for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI / 2; sails.add(a); tbox(0.25, 7.2, 0.2, lat, [0, 3.6, 0], a, 1); tbox(1.3, 5.6, 0.08, sc, [0.75, 4.2, 0.05], a, 1); } }
// ---- drop field (DZ): heap of sacks that grows ----
const heap = [];
{ const sk = [toon(0xd8b878), toon(0xe8dcc0), toon(0xc8a464)]; let n = 0;
  for (let layer = 0; layer < 5; layer++) { const w = 6 - layer; for (let i = 0; i < w; i++) for (let j = 0; j < Math.max(1, 3 - Math.floor(layer / 2)); j++) {
    const m = tbox(0.9, 0.45, 0.55, sk[n % 3], [DZ_X(-((w - 1) * 0.85) / 2 + i * 0.85), 0.24 + layer * 0.42, DZ_Z(-1.6 - j * 0.6 + layer * 0.1)], scene, 1);
    m.rotation.y = (R(n) - 0.5) * 0.5; m.rotation.z = (R(n + 9) - 0.5) * 0.2; m.visible = false; heap.push(m); n++; } } }
// ---- flower message field at MSG: MANY / THANKS spelled in red + yellow flowers on green, reads from the south (+z) ----
{ const [cv, c] = PT.canvas(1024, 640); c.fillStyle = '#4a8a3a'; c.fillRect(0, 0, 1024, 640);
  const [mv, m] = PT.canvas(1024, 640); m.fillStyle = '#000'; m.fillRect(0, 0, 1024, 640); m.fillStyle = '#fff'; m.textAlign = 'center'; m.textBaseline = 'middle';
  m.font = '900 230px "Arial Black", Arial, sans-serif'; m.fillText('MANY', 512, 175); m.font = '900 200px "Arial Black", Arial, sans-serif'; m.fillText('THANKS', 512, 460);
  const px = m.getImageData(0, 0, 1024, 640).data;
  for (let y = 6; y < 640; y += 12) for (let x = 6; x < 1024; x += 12) { const on = px[(y * 1024 + x) * 4] > 128, jx = (R(x * 3 + y) - 0.5) * 4, jy = (R(x + y * 7) - 0.5) * 4;
    c.beginPath(); c.arc(x + jx, y + jy, on ? 6 : 3.5, 0, 7); c.fillStyle = on ? (((x + y) / 12) % 3 < 1 ? '#f2c230' : '#e8323a') : ['#3a7a2e', '#5a9a44', '#46863a'][(x + y) % 3]; c.fill(); }
  const g = new THREE.PlaneGeometry(26, 16.25); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, texOf(cv)), [S.MSG[0], 0.03, S.MSG[2]], scene, { cast: false });
  ground(30, 3, PT.dirt(), 3, [S.MSG[0], S.MSG[2] + 9.6], 0.025); ground(30, 3, PT.dirt(), 3, [S.MSG[0], S.MSG[2] - 9.6], 0.025); }
// ---- snowy town street at TOWN: snow ground, stepped-gable brick houses with lit windows, lamp post ----
{ const X = (x) => S.TOWN[0] + x, Z = (z) => S.TOWN[2] + z;
  const [sv, s] = PT.canvas(256, 256); s.fillStyle = '#eef2f6'; s.fillRect(0, 0, 256, 256); for (let k = 0; k < 300; k++) { s.fillStyle = 'rgba(150,170,200,.25)'; s.fillRect((k * 61) % 256, (k * 37) % 256, 4, 2); }
  ground(60, 40, sv, 4, [X(0), Z(0)], 0.01);
  const brick = [toon(0xffffff, texOf(PT.brick('#8a3a2a'))), toon(0xffffff, texOf(PT.brick('#6a3a2a')))], win = toon(0xffd88a, null, { emissive: 0x6a4a10 });
  for (let i = 0; i < 6; i++) { const x = X(-7.5 + i * 3.1), g = new THREE.Group(); g.position.set(x, 0, Z(-2.6)); scene.add(g);
    tbox(3.0, 5.5, 3, brick[i % 2], [0, 2.75, -1.5], g, 2);
    for (let k = 0; k < 4; k++) tbox(3.0 - k * 0.7, 0.7, 0.3, brick[i % 2], [0, 5.85 + k * 0.7, -0.15], g, 1);
    for (let k = 0; k < 4; k++) tbox(3.0 - k * 0.7 + 0.08, 0.12, 0.36, toon(0xf4f6fa), [0, 6.25 + k * 0.7, -0.12], g, 1);
    for (const dx of [-0.75, 0.75]) for (const y of [2.0, 3.9]) { tbox(0.7, 0.9, 0.05, (i + (y > 3 ? 1 : 0)) % 3 === 0 ? win : toon(0x3a4a5a), [dx, y, 0.02], g, 1); tbox(0.8, 0.1, 0.12, toon(0xf4f6fa), [dx, y - 0.5, 0.05], g, 1); }
    if (i % 2 === 0) tbox(0.9, 1.9, 0.06, toon(0x2a4a3a), [0, 0.95, 0.03], g, 1); }
  cyl(0.07, 0.09, 3.2, toon(0x2a2a2a), [X(2.2), 1.6, Z(-1.2)], scene, 8); add(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), [X(2.2), 3.3, Z(-1.2)], scene, { cast: false });
  for (let i = 0; i < 6; i++) { const m = add(new THREE.SphereGeometry(0.6, 10, 6), toon(0xf4f6fa), [X(-6 + i * 2.6), 0.0, Z(-1.0 + R(i) * 0.4)], scene); m.scale.set(1.4, 0.35, 0.8); } }
// ---- airfield at AIR: concrete apron, hangar, stacked sacks ----
{ const X = (x) => S.AIR[0] + x, Z = (z) => S.AIR[2] + z;
  ground(80, 60, PT.plainWall('#b8b4a8'), 3, [X(0), Z(0)], 0.01);
  const hg = new THREE.Group(); hg.position.set(X(4), 0, Z(-26)); scene.add(hg);
  const hc = add(new THREE.CylinderGeometry(10, 10, 30, 20, 1, true, -Math.PI / 2, Math.PI), toon(0x7a8278), [0, 0, 0], hg); hc.rotation.z = Math.PI / 2; hc.rotation.y = Math.PI / 2; hc.material.side = THREE.DoubleSide;
  const sk = [toon(0xd8b878), toon(0xe8dcc0), toon(0xc8a464)]; let n = 0;
  for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 4 - layer; i++) { const m = tbox(0.9, 0.45, 0.55, sk[n % 3], [X(4.6 + i * 0.9 + layer * 0.45), 0.24 + layer * 0.44, Z(1.6)], scene, 1); m.rotation.y = (R(n) - 0.5) * 0.4; n++; }
  tbox(1.4, 0.8, 1.0, toon(0x6a7a5a), [X(12.6), 0.4, Z(0.6)], scene, 1); }
// ---- bombers (x forward): fuselage, nose, open-frame cockpit, wings, four engines with props, twin-fin tail, bay doors, landing gear ----
const mkBomber = () => {
  const g = new THREE.Group(); scene.add(g);
  const top = toon(0x4e5a3a), brn = toon(0x6a5a3a), blk = toon(0x26232a), frame = toon(0x2a2a2a);
  const f = cyl(1.0, 1.0, 17, top, [-0.5, 0, 0], g, 16); f.rotation.z = Math.PI / 2;
  const tl = cyl(1.0, 0.45, 3, top, [-10.5, 0.2, 0], g, 16); tl.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(1.0, 16, 12), top, [8, 0, 0], g).scale.set(1.6, 1, 1);
  tbox(17, 0.5, 1.6, blk, [-0.5, -0.8, 0], g, 2);
  // open cockpit frame
  tbox(2.4, 0.08, 0.08, frame, [7.3, 1.75, -0.65], g, 1);
  for (const x of [6.2, 8.4]) tbox(0.08, 0.85, 0.08, frame, [x, 1.35, -0.65], g, 1);
  for (const x of [6.2, 8.4]) tbox(0.08, 0.08, 1.3, frame, [x, 1.75, 0], g, 1);
  const canopy = tbox(2.4, 0.75, 1.3, toon(0x9ac8e0, null, { emissive: 0x203040 }), [7.3, 1.35, 0], g, 1);
  // wings, engines, props
  tbox(4.5, 0.45, 31, top, [1.5, -0.2, 0], g, 3); tbox(4.6, 0.12, 31.1, brn, [1.5, 0.06, 0], g, 3).scale.set(0.5, 1, 1);
  const props = [];
  for (const z of [-8.5, -4, 4, 8.5]) { const n = cyl(0.6, 0.5, 3.2, top, [3.8, -0.15, z], g, 12); n.rotation.z = Math.PI / 2;
    const p = new THREE.Group(); p.position.set(5.5, -0.15, z); g.add(p); props.push(p); add(new THREE.SphereGeometry(0.32, 10, 8), blk, [0, 0, 0], p);
    for (let k = 0; k < 3; k++) { const a = new THREE.Group(); a.rotation.x = k * 2.094; p.add(a); tbox(0.08, 1.8, 0.25, blk, [0, 0.9, 0], a, 1); } }
  tbox(2.2, 0.25, 10, top, [-11, 0.5, 0], g, 2);
  for (const z of [-5, 5]) tbox(2.2, 3.4, 0.2, top, [-11.2, 1.4, z], g, 1);
  // bay doors hinge along the belly
  const doors = [];
  for (const s of [-1, 1]) { const d = new THREE.Group(); d.position.set(0.5, -1.05, s * 0.8); g.add(d); tbox(9, 0.06, 0.8, blk, [0, 0, -s * 0.4], d, 2); doors.push([d, s]); }
  add(new THREE.PlaneGeometry(9, 1.6), toon(0x14121a), [0.5, -0.95, 0], g, { cast: false }).rotation.x = Math.PI / 2;
  // landing gear (parked only)
  const gear = new THREE.Group(); g.add(gear);
  for (const z of [-4, 4]) { cyl(0.12, 0.12, 2.4, frame, [3.5, -1.6, z], gear, 6); const w = cyl(0.9, 0.9, 0.5, blk, [3.5, -2.3, z], gear, 16); w.rotation.x = Math.PI / 2; }
  { const w = cyl(0.35, 0.35, 0.25, blk, [-10.5, -0.9, 0], gear, 12); w.rotation.x = Math.PI / 2; }
  return { g, props, doors, gear, canopy };
};
const bombers = [mkBomber(), mkBomber(), mkBomber()];
const fxDraw = { sack: [220, 240, (p, t, a) => C.drawSack(p, t, a)], snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)],
  stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  ws.b.forEach((b, i) => { const B = bombers[i]; B.g.visible = !!b.on; if (!b.on) return;
    B.g.position.set(b.x, b.y, b.z); B.g.rotation.order = 'YZX'; B.g.rotation.set(b.roll, b.yaw || 0, b.pitch); B.canopy.visible = ws.shot !== 'msg';
    for (const p of B.props) p.rotation.x = b.prop; for (const [d, s] of B.doors) d.rotation.x = s * 1.25 * b.bay; B.gear.visible = b.y < 6; });
  sails.rotation.z = -ws.sails;
  const n = Math.round(ws.heap * heap.length); heap.forEach((m, i) => { m.visible = i < n; });
  return ws;
};

const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 160 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
// ---------- cards ----------
const SCALE = 0.00225; // metres per design unit (600 x 1000 design canvas, soles at y = 975)
const CARD_RES = 1.6;
const cardGeo = new THREE.PlaneGeometry(600 * SCALE, 1000 * SCALE); cardGeo.translate(0, (1000 / 2 - 975) * SCALE + 1000 * SCALE * 0, 0); // centre then lift
cardGeo.translate(0, 0, 0);
const cards = new Map();
const OUTFIT = C.OUTFITS;
const blobGeo = new THREE.CircleGeometry(0.42, 20); blobGeo.rotateX(-Math.PI / 2);
const blobMat = new THREE.MeshBasicMaterial({ color: 0x2a1e18, transparent: true, opacity: 0.32, depthWrite: false, fog: true });
const mkBlob = () => { const b = new THREE.Mesh(blobGeo, blobMat); b.renderOrder = 1; ND(b, 'hide'); scene.add(b); return b; };
const cardMat = (tex) => {
  const m = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, fog: true });
  return m;
};
const depthMat = (tex) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
const geoFor = (w, h, base) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - base, 0); return g; };
const personGeo = geoFor(600 * SCALE, 1000 * SCALE, 25 * SCALE);
const getCard = (id, kind, cw = 600, ch = 1000, sizeM = null) => {
  let c = cards.get(id);
  if (!c) {
    const cv = document.createElement('canvas'); cv.width = Math.round(cw * CARD_RES); cv.height = Math.round(ch * CARD_RES);
    const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const geo = sizeM ? geoFor(sizeM, sizeM * ch / cw, sizeM * ch / cw / 2) : personGeo;
    const mesh = new THREE.Mesh(geo, cardMat(tex)); mesh.customDepthMaterial = depthMat(tex);
    mesh.castShadow = kind !== 'fx'; ND(mesh, 'mask'); scene.add(mesh);
    c = { id, cv, g, tex, mesh, pen: C.newPen(g), key: '', blob: kind === 'fx' ? null : mkBlob(), size0: sizeM };
    cards.set(id, c);
  }
  return c;
};
const herdPool = [];
const q = (v, k = 100) => Math.round(v * k) / k;
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? q(v) : v));


// ---------- normal / depth pass ----------
const ndVert = `#include <common>
  varying vec3 vN; varying float vDepth; varying vec2 vUv;
  void main(){
    #include <beginnormal_vertex>
    #include <defaultnormal_vertex>
    #include <begin_vertex>
    #include <project_vertex>
    vN = normalize(transformedNormal); vDepth = -mvPosition.z; vUv = uv;
  }`;
const ndWorld = new THREE.ShaderMaterial({ vertexShader: ndVert, side: THREE.DoubleSide,
  fragmentShader: `varying vec3 vN; varying float vDepth; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vDepth); }` });
const maskCache = new Map(), worldACache = new Map();
const ndWorldA = (map) => { if (!worldACache.has(map.uuid)) worldACache.set(map.uuid, new THREE.ShaderMaterial({ vertexShader: ndVert, side: THREE.DoubleSide, uniforms: { map: { value: map }, mapM: { value: (map.updateMatrix(), map.matrix) } },
  fragmentShader: `uniform sampler2D map; uniform mat3 mapM; varying vec3 vN; varying float vDepth; varying vec2 vUv; void main(){ if(texture2D(map, (mapM * vec3(vUv, 1.)).xy).a < .5) discard; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vDepth); }` })); return worldACache.get(map.uuid); };
const ndMask = (map) => {
  const k = map ? map.uuid : 'none';
  if (!maskCache.has(k)) maskCache.set(k, new THREE.ShaderMaterial({ vertexShader: ndVert, side: THREE.DoubleSide, uniforms: { map: { value: map } },
    fragmentShader: `uniform sampler2D map; varying float vDepth; varying vec2 vUv; void main(){ ${map ? 'if(texture2D(map, vUv).a < .5) discard;' : ''} gl_FragColor = vec4(0.,0.,0., vDepth); }` }));
  return maskCache.get(k);
};
const ndSky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: `void main(){ gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `void main(){ gl_FragColor = vec4(0.,0.,0.,10000.); }` });
const rtOpts = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
const rtColor = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, samples: 4 });
const rtND = new THREE.WebGLRenderTarget(W, H, { ...rtOpts, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, rtOpts);
const swapped = [];
const renderND = () => {
  scene.traverse((m) => {
    if (!m.isMesh) return;
    const k = m.userData.nd || 'world';
    swapped.push([m, m.material, m.visible]);
    if (k === 'hide') m.visible = false;
    else if (k === 'sky') m.material = ndSky;
    else if (k === 'mask') m.material = ndMask(m.material.map);
    else if (m.material.alphaTest > 0 && m.material.map) m.material = ndWorldA(m.material.map);
    else m.material = ndWorld;
  });
  const fog = scene.fog; scene.fog = null;
  renderer.setRenderTarget(rtND); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  scene.fog = fog;
  for (const [m, mat, v] of swapped) { m.material = mat; m.visible = v; }
  swapped.length = 0;
};

// ---------- post ----------
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const quad = (frag, uniforms) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`, fragmentShader: frag, depthTest: false, depthWrite: false })); const s = new THREE.Scene(); s.add(m); return { s, u: uniforms }; };
const inkPass = quad(`
  uniform sampler2D tColor, tND; uniform vec2 uRes; uniform float uInkR, uSat, uGain, uVig, uFlash; uniform vec3 uLift, uInk;
  varying vec2 vUv;
  bool isWorld(vec4 n){ return dot(n.rgb, n.rgb) > 0.01; }
  void main(){
    vec3 col = texture2D(tColor, vUv).rgb;
    vec4 c = texture2D(tND, vUv);
    float ink = 0.;
    if (isWorld(c)) {
      vec3 nc = c.rgb * 2. - 1.;
      for (int i = 0; i < 4; i++) {
        float a = float(i) * 0.785398;
        vec2 o = vec2(cos(a), sin(a)) * uInkR / uRes;
        vec4 n1 = texture2D(tND, vUv + o), n2 = texture2D(tND, vUv - o);
        bool w1 = isWorld(n1), w2 = isWorld(n2), s1 = !w1 && n1.a > 5000., s2 = !w2 && n2.a > 5000.;
        if ((w1 || s1) && (w2 || s2)) {
          float L = (1./n1.a + 1./n2.a - 2./c.a) * c.a;
          float far = max(n1.a, n2.a);
          if (abs(L) > 0.05 && c.a < far * 0.985) ink = 1.;
        } else {
          // one neighbour is a card: only test the other side for a depth jump
          vec4 n = (w1 || s1) ? n1 : n2;
          if ((w1 || s1 || w2 || s2) && (n.a - c.a) / c.a > 0.08) ink = 1.;
        }
        if (w1 && dot(nc, n1.rgb * 2. - 1.) < 0.82) ink = max(ink, 0.9);
      }
      ink *= 1. - smoothstep(140., 520., c.a);
    }
    col = mix(col, uInk, ink);
    float l = dot(col, vec3(.2126, .7152, .0722));
    col = mix(vec3(l), col, uSat) * uGain + uLift;
    vec2 d = vUv - .5; d.x *= .75;
    col *= 1. - uVig * smoothstep(.25, .75, length(d));
    col = mix(col, vec3(1.), uFlash);
    gl_FragColor = vec4(max(col, 0.), 1.);
  }`, { tColor: { value: rtColor.texture }, tND: { value: rtND.texture }, uRes: { value: new THREE.Vector2(W, H) }, uInkR: { value: 2.6 }, uSat: { value: 1.08 }, uGain: { value: 1 },
  uVig: { value: 0.22 }, uFlash: { value: 0 }, uLift: { value: new THREE.Vector3(0.004, 0.005, 0.01) }, uInk: { value: new THREE.Vector3(0.0034, 0.003, 0.0037) } });
const dofPass = quad(`
  uniform sampler2D tImg, tND; uniform vec2 uRes; uniform float uC, uFocus;
  varying vec2 vUv;
  float coc(float d){ return uC * clamp(abs(d - uFocus) / d, 0., 1.); }
  vec3 enc(vec3 c){ c = clamp(c, 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1./2.4)) - .055, step(.0031308, c)); }
  void main(){
    vec3 col = texture2D(tImg, vUv).rgb;
    if (uC > 0.5) {
      float c0 = coc(texture2D(tND, vUv).a);
      vec3 acc = col; float wsum = 1.;
      float R = max(c0, 0.);
      for (int i = 0; i < 48; i++) {
        float fi = float(i) + .5, r = sqrt(fi / 48.), a = fi * 2.39996;
        vec2 o = vec2(cos(a), sin(a)) * r * uC;
        vec2 uv = vUv + o / uRes;
        float cs = coc(texture2D(tND, uv).a), dist = r * uC;
        float w = smoothstep(dist - 1.5, dist, cs) * (cs >= c0 - 1. || dist <= c0 ? 1. : 0.);
        w *= step(dist, max(cs, c0) + 1.);
        acc += texture2D(tImg, uv).rgb * w; wsum += w;
      }
      col = acc / wsum;
    }
    gl_FragColor = vec4(enc(col), 1.);
  }`, { tImg: { value: rtInk.texture }, tND: { value: rtND.texture }, uRes: { value: new THREE.Vector2(W, H) }, uC: { value: 0 }, uFocus: { value: 10 } });

// ---------- per-frame ----------
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const camRight = new THREE.Vector3();
const applyLight = (f) => {
  const L = S.lightFor(f), shot = S.shotAt(f);
  const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180, dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const fc = S.focusAt(f);
  sun.target.position.set(...fc); sun.position.copy(v3(fc).addScaledVector(dir, 80));
  sun.color.setRGB(...L.sun); sun.intensity = L.sunI;
  hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGnd); hemi.intensity = L.hemiI;
  skyU.top.value.set(L.sky); skyU.hor.value.set(L.hor); skyU.sunDir.value.copy(dir); skyU.sunCol.value.setRGB(...L.sun); skyU.sunAmt.value = L.sunDisc;
  scene.fog.color.set(L.hor); scene.fog.near = L.fog[0]; scene.fog.far = L.fog[1];
  const tint = new THREE.Color().setRGB(...L.card);
  for (const c of cards.values()) c.mesh.material.color.copy(tint);
  blobMat.opacity = 0.3;
  inkPass.u.uSat.value = L.sat; inkPass.u.uGain.value = L.gain;
};
const placeCard = (mesh, pos, flip, scale = 1, roll = 0, breathe = 0) => {
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.rotation.set(0, Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]), roll);
  mesh.scale.set(flip ? -scale : scale, scale * (1 + breathe), scale);
};
let FR = 0;
const hashId = (id) => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) % 997; return h; };
const clockCache = {}; let clockKey = '';

window.renderFrame = (f) => {
  FR = f;
  const cm = S.camAt(f);
  camera.position.set(...cm.pos); camera.fov = cm.fov; camera.up.set(0, 1, 0); camera.lookAt(...cm.look);
  camera.rotateZ((cm.roll * Math.PI) / 180); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
  applyLight(f);
  for (const c of clouds) c.lookAt(camera.position);
  updateWorld(f);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
      continue;
    }
    const cc = getCard(a.id, a.kind);
    const key = keyOf([a.who || 'pig', a.opts]);
    if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, 600, 1000); C.drawPerson(cc.pen, OUTFIT[a.who], a.opts); cc.tex.needsUpdate = true; }
    const flip = a.flip !== undefined ? a.flip : false;
    const hs = hashId(a.id);
    const sway = 0.022 * Math.sin(FR * 0.09 + hs) + 0.008 * Math.sin(FR * 0.23 + hs * 2);
    cc.mesh.visible = true; placeCard(cc.mesh, a.pos, flip, a.scale || 1, (a.roll || 0) + sway, 0.012 * Math.sin(FR * 0.15 + hs));
    if (cc.blob) { cc.blob.visible = !a.noBlob; cc.blob.position.set(a.pos[0], a.pos[1] + 0.03, a.pos[2]); cc.blob.scale.setScalar((a.scale || 1) * (a.kind === 'pig' ? 1.3 : 0.9)); }
  }
  for (const cc of cards.values()) if (!seen.has(cc.id)) { cc.mesh.visible = false; if (cc.blob) cc.blob.visible = false; }
  // passes
  renderer.shadowMap.needsUpdate = true;
  renderer.setRenderTarget(rtColor); renderer.render(scene, camera);
  renderND();
  inkPass.u.uFlash.value = S.flashAt(f);
  renderer.setRenderTarget(rtInk); renderer.render(inkPass.s, quadCam);
  const [cInf, focus] = S.dofAt(f);
  dofPass.u.uC.value = cInf; dofPass.u.uFocus.value = focus;
  renderer.setRenderTarget(null); renderer.render(dofPass.s, quadCam);
  return true;
};
window.ready = true;
