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

// ---------- world: Sparta, agora with stoa, speaker's platform, barber stall; drill field towards Mount Taygetus ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const dirtT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a878'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(120,90,50,.15)' : 'rgba(255,245,220,.22)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 8, 2 + R(i * 9) * 3); } return c; };
const grassT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#8aa65a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i + 3) > 0.5 ? 'rgba(60,90,30,.2)' : 'rgba(220,240,160,.2)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 3, 6); } return c; };
const blockT = (col = '#e8dcc4') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,90,60,.4)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 3; k++) { const x = ((k * 96 + (r % 2) * 48) % 256); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,250,230,.2)'; g.fillRect(R(i * 4) * 256, R(i * 6) * 256, 4, 2); } return c; };
const pavT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,90,60,.45)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(150,130,100,.15)'; g.fillRect(R(i) * 256, R(i + 9) * 256, 8, 3); } return c; };
const plasterT = (col = '#f4f0e6') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = R(i + 40) > 0.5 ? 'rgba(160,150,130,.12)' : 'rgba(255,255,255,.3)'; g.fillRect(R(i * 3 + 9) * 256, R(i * 7 + 4) * 256, 6 + R(i * 5) * 14, 3 + R(i * 9) * 5); } return c; };
const meander = () => { const [c, g] = cvs(512, 64); g.fillStyle = '#b83a2a'; g.fillRect(0, 0, 512, 64); g.strokeStyle = '#f0e4c8'; g.lineWidth = 6; for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x + 6, 52); g.lineTo(x + 6, 14); g.lineTo(x + 38, 14); g.lineTo(x + 38, 40); g.lineTo(x + 20, 40); g.lineTo(x + 20, 28); g.stroke(); } return c; };
ground(3000, 3000, grassT(), 6, [0, 0], -0.02);
ground(40, 30, pavT(), 2.5, [0, -2], 0.0);
ground(40, 26, dirtT(), 4, [0, 26], 0.0);
const stoneM = toon(0xffffff, texOf(blockT())), stoneD = toon(0xffffff, texOf(blockT('#d4c4a4'))), roofM = toon(0xc0583a), wood = toon(0x8a5a30), woodD = toon(0x5a3a20);
// stoa along the back of the agora
{ const z = -11; tbox(30, 5.4, 0.5, toon(0xffffff, texOf(plasterT('#e8d8b8'))), [0, 2.7, z - 3], scene, 3);
  for (let i = 0; i < 12; i++) { const x = -13.2 + i * 2.4; cyl(0.28, 0.32, 4.8, stoneM, [x, 2.4, z], scene, 12); tbox(0.8, 0.25, 0.8, stoneD, [x, 4.92, z], scene, 1); }
  tbox(30.6, 0.6, 4, stoneD, [0, 5.3, z - 1.5], scene, 2);
  add(new THREE.PlaneGeometry(30, 0.5), toon(0xffffff, texOf(meander())), [0, 5.3, z + 0.52], scene, { cast: false });
  const rf = tbox(31, 0.25, 4.6, roofM, [0, 6.0, z - 1.4], scene, 2); rf.rotation.x = 0.28;
  tbox(30, 0.3, 4, stoneD, [0, 0.15, z - 1.5], scene, 2);
}
// speaker's platform: three steps at the left of the agora
const DAIS = S.DAIS;
for (let k = 0; k < 3; k++) tbox(5.4 - k * 1.2, 0.32, 4.4 - k * 1.0, stoneD, [DAIS[0], 0.16 + k * 0.32, DAIS[2]], scene, 2);
// barber stall at the right: awning on poles, stool, water bowl on a stand
const BARB = S.BARB;
{ for (const [dx, dz] of [[-1.6, -1.2], [1.6, -1.2], [-1.6, 1.0], [1.6, 1.0]]) cyl(0.06, 0.07, 2.8, wood, [BARB[0] + dx, 1.4, BARB[2] + dz], scene, 6);
  const aw = tbox(3.8, 0.08, 2.8, toon(0xd8c890), [BARB[0], 2.85, BARB[2] - 0.1], scene, 1); aw.rotation.x = 0.12;
  cyl(0.35, 0.3, 0.12, toon(0xc8a060), [BARB[0] + 1.25, 1.02, BARB[2] - 0.9], scene, 14); cyl(0.06, 0.08, 0.96, woodD, [BARB[0] + 1.25, 0.48, BARB[2] - 0.9], scene, 6); }
// white houses with tiled roofs around the agora
const house = (x, z, w, h, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(w, h, 5, toon(0xffffff, texOf(plasterT())), [0, h / 2, 0], g, 3);
  for (const s of [-1, 1]) { const r = tbox(w + 0.4, 0.2, 2.9, roofM, [0, h + 0.65, s * 1.3], g, 2); r.rotation.x = s * 0.45; }
  tbox(0.9, 1.7, 0.1, toon(0x3a5a8a), [0, 0.85, 2.52], g, 1); tbox(0.6, 0.6, 0.1, toon(0x3a3a4a), [w * 0.3, h * 0.65, 2.52], g, 1); };
for (let i = 0; i < 6; i++) { house(-22 + i * 9, -22 - R(i) * 4, 6 + R(i + 2) * 2, 3.5 + R(i + 4) * 1.5); }
for (let i = 0; i < 4; i++) { house(-24 - R(i) * 3, -6 + i * 7, 6, 3.6 + R(i) * 1.2, Math.PI / 2); house(24 + R(i) * 3, -6 + i * 7, 6, 3.4 + R(i + 1) * 1.4, -Math.PI / 2); }
// olive trees
const olive = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  const t = cyl(0.14, 0.22, 1.6, toon(0x7a6a50), [0, 0.8, 0], g, 7); t.rotation.z = 0.12;
  for (let k = 0; k < 4; k++) { const b = add(new THREE.SphereGeometry(0.8 + R(k + x) * 0.3, 10, 8), toon([0x7a8a4a, 0x6a7a44][k % 2]), [Math.cos(k * 1.7) * 0.6, 1.9 + R(k * 3 + z) * 0.4, Math.sin(k * 1.7) * 0.6], g); b.scale.y = 0.75; } };
for (const [x, z, s] of [[-15, -5, 1.1], [15, -4, 1.0], [-17, 8, 1.2], [17, 10, 0.9], [-9, 38, 1.1], [10, 40, 1.3], [-20, 22, 1.0], [21, 26, 1.1]]) olive(x, z, s);
// drill field fence
for (let i = 0; i < 18; i++) { const z = 14 + i * 1.6; for (const x of [-14, 14]) { cyl(0.05, 0.06, 1.1, woodD, [x, 0.55, z], scene, 5); } }
for (const x of [-14, 14]) for (const y of [0.5, 0.95]) tbox(0.06, 0.08, 28, wood, [x, y, 28], scene, 1);
// Mount Taygetus: snow-capped cones around the valley
for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 300 + R(i * 3) * 120, h = 90 + R(i * 7) * 110;
  const m = add(new THREE.ConeGeometry(h * 0.9, h, 7), toon([0x7a8a90, 0x6a7a84, 0x8a8a8a][i % 3]), [Math.cos(a) * r, h / 2 - 5, Math.sin(a) * r], scene, { cast: false }); m.rotation.y = R(i) * 3;
  const cap = add(new THREE.ConeGeometry(h * 0.9 * 0.3, h * 0.3, 7), toon(0xf4f4f8), [Math.cos(a) * r, h - 5 - h * 0.15 + 0.5, Math.sin(a) * r], scene, { cast: false }); cap.rotation.y = m.rotation.y; }
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, r = 150 + R(i * 3) * 60, s = 40 + R(i * 7) * 40;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x7a9a5a, 0x6a8a50][i % 2]), [Math.cos(a) * r, -s * 0.1, Math.sin(a) * r], scene, { cast: false }); h.scale.set(s, s * 0.28, s * 0.8); }
// ---- plinth for the statue in the agora ----
{ const P = S.PL; tbox(1.15, 1.0, 1.15, stoneD, [P[0], 0.5, P[2]], scene, 1); tbox(1.35, 0.14, 1.35, stoneM, [P[0], 1.0, P[2]], scene, 1); tbox(1.35, 0.14, 1.35, stoneM, [P[0], 0.07, P[2]], scene, 1); }
// ---- harbour at HARB: sea (z < -0.6), stone quay, a fishing boat ----
const HARB = S.HARB;
const seaTex = () => { const [c, g] = cvs(128, 128); g.fillStyle = '#2e6a8e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = R(i) * 128, y = R(i + 9) * 128; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } return c; };
const seaT = texOf(seaTex(), [60, 40]);
add(new THREE.PlaneGeometry(600, 400).rotateX(-Math.PI / 2), toon(0xffffff, seaT), [HARB[0], 0.05, HARB[2] - 200.6], scene, { cast: false });
tbox(40, 0.75, 14, stoneD, [HARB[0], 0.37, HARB[2] + 6.4], scene, 2);
for (let i = 0; i < 5; i++) house(HARB[0] - 16 + i * 8, HARB[2] + 18, 6, 3.6 + R(i) * 1.2);
// distant island cones
for (let i = 0; i < 5; i++) { const m = add(new THREE.ConeGeometry(30 + R(i) * 20, 18 + R(i + 3) * 14, 8), toon([0x6a8a5a, 0x7a9462][i % 2]), [HARB[0] - 150 + i * 70, 4, HARB[2] - 220 - R(i) * 60], scene, { cast: false }); m.scale.y = 0.6; }
const boat = new THREE.Group(); scene.add(boat);
{ const bw = toon(0x8a5a30), bd = toon(0x6a3e20);
  tbox(4.2, 0.12, 1.6, bd, [0, 0.0, 0], boat, 1);
  for (const s of [-1, 1]) { tbox(4.2, 0.7, 0.12, bw, [0, 0.3, s * 0.8], boat, 1); }
  tbox(0.12, 0.7, 1.6, bw, [-2.1, 0.3, 0], boat, 1);
  const bow = add(new THREE.ConeGeometry(0.85, 1.2, 4), bw, [2.6, 0.3, 0], boat); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, 0.9);
  cyl(0.05, 0.05, 2.6, bd, [0.4, 1.4, 0], boat, 6); }
// ---- dry field at CROP: wilting stalks, cracked earth ----
const CROP = S.CROP;
const crackT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a070'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(90,60,30,.6)'; g.lineWidth = 3; for (let i = 0; i < 26; i++) { let x = R(i) * 256, y = R(i + 5) * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R(i * 7 + k) - 0.5) * 60; y += (R(i * 9 + k) - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } return c; };
ground(30, 18, crackT(), 4, [CROP[0], CROP[2] + 2], 0.015);
{ const st = toon(0xa8864a), hd = toon(0x8a6a3a);
  for (let i = 0; i < 90; i++) { const x = CROP[0] - 12 + (i % 15) * 1.7 + R(i) * 0.5, z = CROP[2] - 2 + Math.floor(i / 15) * 1.4 + R(i + 4) * 0.4; if (Math.abs(x - CROP[0]) < 2.2 && z > CROP[2] + 3) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = R(i + 9) * 6; scene.add(g);
    const s1 = cyl(0.03, 0.04, 1.0, st, [0, 0.5, 0], g, 5); const s2 = cyl(0.025, 0.03, 0.5, st, [0.18, 1.08, 0], g, 5); s2.rotation.z = -1.0;
    add(new THREE.SphereGeometry(0.09, 6, 5), hd, [0.4, 0.98, 0], g).scale.set(1, 1.8, 1); } }
// ---- tripod with a smoking bowl for the oracle, in front of the stoa ----
const TRI = S.TRI;
{ const br = toon(0xb8863a); for (let k = 0; k < 3; k++) { const a = k * 2.094, l = cyl(0.03, 0.03, 1.3, br, [TRI[0] + Math.cos(a) * 0.22, 0.62, TRI[2] + Math.sin(a) * 0.22], scene, 5); l.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); }
  const bowl = add(new THREE.SphereGeometry(0.36, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2), br, [TRI[0], 1.42, TRI[2]], scene); bowl.scale.y = 0.6; }

// ---- Alexandria touches: Pharos lighthouse on an island, palms on the quay ----
{ const lm = toon(0xf0ead8), lmD = toon(0xd8ccb0), fire = toon(0xf8b030);
  const bx = HARB[0] - 38, bz = HARB[2] - 60;
  add(new THREE.SphereGeometry(1, 16, 8), toon(0xc8b080), [bx, -3, bz], scene, { cast: false }).scale.set(14, 5, 10);
  tbox(9, 14, 9, lm, [bx, 7, bz], scene, 3); tbox(6.5, 9, 6.5, lmD, [bx, 18.5, bz], scene, 3); cyl(2.2, 2.6, 6, lm, [bx, 26, bz], scene, 12);
  add(new THREE.SphereGeometry(1.6, 10, 8), fire, [bx, 30, bz]); }
const palm = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0.75, z); g.scale.setScalar(s); scene.add(g);
  const tr = cyl(0.12, 0.18, 3.2, toon(0x8a6a44), [0, 1.6, 0], g, 7); tr.rotation.z = 0.08;
  for (let i = 0; i < 7; i++) { const l = add(new THREE.ConeGeometry(0.22, 1.9, 4), toon(i % 2 ? 0x4a8a3a : 0x3a7a34), [Math.cos(i * 0.9) * 0.7, 3.1, Math.sin(i * 0.9) * 0.7], g); l.rotation.set(Math.sin(i * 0.9) * 1.2, 0, -Math.cos(i * 0.9) * 1.2); } };
for (const [x, z, s] of [[-7, -693, 1.1], [6.5, -692.5, 1.0], [-12, -690, 1.2], [12, -689.5, 1.15]]) palm(HARB[0] + x, z, s);
// ---- fishing rod + line (3D), driven by worldAt().rod ----
const rodM = toon(0x6a4424), lineM = new THREE.MeshBasicMaterial({ color: 0xf0f0f0 });
const rodMesh = add(new THREE.CylinderGeometry(0.012, 0.028, 1, 6).translate(0, 0.5, 0), rodM, [0, 0, 0], scene, { cast: false });
const lineMesh = add(new THREE.CylinderGeometry(0.006, 0.006, 1, 4).translate(0, 0.5, 0), lineM, [0, 0, 0], scene, { cast: false, nd: 'hide' });
const segTo = (mesh, a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); mesh.position.copy(A); mesh.scale.set(1, L, 1); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
const applyRod = (w) => { const r = w.rod; rodMesh.visible = lineMesh.visible = !!r; if (!r) return;
  const s = r.flip ? -1 : 1, hand = [r.pos[0] + camRight.x * r.hx * s, r.pos[1] + r.hy, r.pos[2] + camRight.z * r.hx * s];
  segTo(rodMesh, hand, r.tip); segTo(lineMesh, r.tip, r.hook); };
const applyWorld = (w) => { seaT.offset.set(w.f * 0.0006, w.f * 0.001); boat.visible = !!w.boat; if (w.boat) { boat.position.set(...w.boat); boat.rotation.z = 0.03 * Math.sin(w.f * 0.08); boat.rotation.x = 0.02 * Math.sin(w.f * 0.06); } };
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 200 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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

const fxDraw = { fish: [200, 360, (p, t, a) => C.drawFish(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], heart: [200, 200, (p, t) => C.drawHeart(p, t)], q: [240, 300, (p, t) => C.drawQ(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], sign: [600, 320, (p, t, a) => C.drawSign2(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech2(p, t, a)],
  splash: [300, 240, (p, t, a) => C.drawSplash(p, t, a)], net: [600, 600, (p) => C.drawNet(p)], rays: [600, 600, (p, t) => C.drawRays(p, t)], whap: [400, 240, (p, t, a) => C.drawWhap(p, t, a)], moon: [240, 240, (p) => C.drawMoon(p)], sun: [240, 240, (p) => C.drawSun(p)], stalks: [300, 400, (p) => C.drawStalks(p)] };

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
  const ws = S.worldAt(f); applyWorld(ws); applyRod(ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0, a.txt ?? '', a.tail ?? '']);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
      continue;
    }
    const cc = getCard(a.id, a.kind);
    const key = keyOf([a.who || 'pig', a.opts]);
    if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, 600, 1000); C.drawPerson(cc.pen, OUTFIT[a.who], a.opts); cc.tex.needsUpdate = true; }
    const flip = a.flip !== undefined ? a.flip : false;
    const hs = hashId(a.id);
    const sway = a.rigid ? 0 : 0.022 * Math.sin(FR * 0.09 + hs) + 0.008 * Math.sin(FR * 0.23 + hs * 2);
    cc.mesh.visible = true; placeCard(cc.mesh, a.pos, flip, a.scale || 1, (a.roll || 0) + sway, a.rigid ? 0 : 0.012 * Math.sin(FR * 0.15 + hs));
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
