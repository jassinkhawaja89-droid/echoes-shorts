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

// ---------- world: Joseon courtyard (YARD at origin), lady's room (ROOM), throne hall (PAL) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const earth = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#d8c49a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(120,90,50,.12)' : 'rgba(255,250,230,.18)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 6, 2 + R(i * 9) * 4); } return c; };
const giwa = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#4a4e58'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = '#5c616c'; g.fillRect(x + 4, 0, 18, 256); g.fillStyle = '#2e3138'; g.fillRect(x + 24, 0, 6, 256); } for (let y = 0; y < 256; y += 42) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, y, 256, 4); } return c; };
const hanokWall = (col = '#f2ede0') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#6a4228'; g.fillRect(0, 0, 14, 256); g.fillRect(242, 0, 14, 256); g.fillRect(0, 0, 256, 14); g.fillRect(0, 196, 256, 12);
  g.fillStyle = '#8a5a34'; g.fillRect(70, 40, 116, 130); g.fillStyle = '#f8f2de'; g.fillRect(78, 48, 100, 114);
  g.strokeStyle = '#8a5a34'; g.lineWidth = 3; for (let x = 78; x <= 178; x += 20) { g.beginPath(); g.moveTo(x, 48); g.lineTo(x, 162); g.stroke(); } for (let y = 48; y <= 162; y += 19) { g.beginPath(); g.moveTo(78, y); g.lineTo(178, y); g.stroke(); }
  g.fillStyle = '#9a9284'; g.fillRect(0, 208, 256, 48); g.fillStyle = 'rgba(0,0,0,.15)'; for (let x = 0; x < 256; x += 40) g.fillRect(x, 208, 3, 48); return c; };
const lattice = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#f8f2de'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#7a4a2a'; g.lineWidth = 5; for (let x = 0; x <= 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y <= 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.lineWidth = 12; g.strokeRect(0, 0, 256, 256); return c; };
const ondol = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#e0b468'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(150,100,40,.35)'; g.lineWidth = 2; for (let x = 0; x <= 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let y = 0; y <= 256; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,230,170,.25)'; g.fillRect(R(i) * 256, R(i * 3) * 256, 20, 3); } return c; };
const sunMoon = () => { const [c, g] = cvs(512, 256); g.fillStyle = '#2a4a8a'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#c8282e'; g.beginPath(); g.arc(120, 70, 34, 0, 7); g.fill(); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(392, 70, 34, 0, 7); g.fill();
  const peaks = [[60, 200], [150, 120], [256, 90], [362, 120], [452, 200]]; g.fillStyle = '#3a8a5a'; g.strokeStyle = '#1e3a2a'; g.lineWidth = 5;
  for (const [x, y] of peaks) { g.beginPath(); g.moveTo(x - 70, 236); g.quadraticCurveTo(x, y - 30, x + 70, 236); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = '#5ab0d0'; g.fillRect(0, 226, 512, 30); g.strokeStyle = '#f4f0e6'; g.lineWidth = 4; for (let x = 0; x < 512; x += 40) { g.beginPath(); g.arc(x + 20, 240, 14, Math.PI, 0); g.stroke(); }
  g.strokeStyle = '#d8b050'; g.lineWidth = 12; g.strokeRect(0, 0, 512, 256); return c; };
const notice = () => { const [c, g] = cvs(512, 340); g.fillStyle = '#f4ecd4'; g.fillRect(0, 0, 512, 340); g.strokeStyle = '#6a4228'; g.lineWidth = 16; g.strokeRect(0, 0, 512, 340);
  g.fillStyle = '#1e1a24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('NO WIGS', 256, 66);
  g.fillStyle = '#1e1a24'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(256, 250 - i * 34, 90 - i * 14, 22, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#c8282e'; g.lineWidth = 18; g.beginPath(); g.moveTo(150, 130); g.lineTo(362, 300); g.moveTo(362, 130); g.lineTo(150, 300); g.stroke(); return c; };

ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
ground(40, 26, earth(), 3, [0, 2], 0.004);
const roofMat = toon(0xffffff, texOf(giwa())), wood = toon(0x6a4228), woodL = toon(0x8a5a34);
const wallMats = ['#f2ede0', '#efe6d4', '#f4efe6'].map((c) => toon(0xffffff, texOf(hanokWall(c))));
/** hanok house: plastered walls, posts, a stone base and a dark tiled hip roof with upturned eave corners */
const hanok = (x, z, ry, w = 8, d = 5, h = 3.2, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(w + 0.4, 0.5, d + 0.4, toon(0xffffff, texOf(PT.stone('#a8a090'))), [0, 0.25, 0], g, 1.5);
  tbox(w, h, d, wallMats[i % 3], [0, 0.5 + h / 2, 0], g, 3.2);
  for (const xx of [-w / 2, -w / 6, w / 6, w / 2]) cyl(0.14, 0.16, h, wood, [xx, 0.5 + h / 2, d / 2 + 0.05], g, 10);
  tbox(w + 0.3, 0.3, 0.3, woodL, [0, 0.5 + h, d / 2 + 0.05], g, 1);
  const rh = 1.7, ov = 1.3, top = 0.5 + h;
  for (const s of [-1, 1]) { const r = tbox(w + 2 * ov, 0.22, d / 2 + ov + 0.4, roofMat, [0, top + rh / 2, s * (d / 4 + ov / 2)], g, 2); r.rotation.x = s * 0.62; }
  for (const s of [-1, 1]) { const r = tbox(0.22, 1.6, d * 0.7, roofMat, [s * (w / 2 + ov * 0.4), top + 0.75, 0], g, 2); r.rotation.z = -s * 0.75; }
  tbox(w * 0.85, 0.36, 0.5, toon(0x3a3d46), [0, top + rh + 0.05, 0], g, 1);
  for (const s of [-1, 1]) { const e = tbox(0.5, 0.3, 0.5, toon(0x3a3d46), [s * (w * 0.425 + 0.1), top + rh + 0.2, 0], g, 1); e.rotation.z = -s * 0.5; }
  // upturned eave tips
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const t = tbox(1.0, 0.2, 0.6, roofMat, [sx * (w / 2 + ov - 0.2), top + 0.25, sz * (d / 2 + ov - 0.2)], g, 1); t.rotation.z = sx * 0.35; }
  return g;
};
hanok(-1.0, -6.2, 0, 9, 5, 3.0, 0);
hanok(9.5, -4.5, -0.5, 7, 5, 3.0, 1);
hanok(-10.5, -4.5, 0.5, 7, 5, 3.0, 2);
hanok(0, 14, Math.PI, 12, 5, 3.0, 1);
// low stone-and-tile wall closing the yard on the sides
for (const s of [-1, 1]) { tbox(0.5, 1.6, 10, toon(0xffffff, texOf(PT.stone('#b0a898'))), [s * 7.5, 0.8, 4], scene, 1.5); tbox(0.9, 0.2, 10.2, roofMat, [s * 7.5, 1.7, 4], scene, 2); }
// persimmon trees + big clay jars (jangdok) far back
const leaf = [toon(0x4a7a3e), toon(0x5a8a44)], trunk = toon(0x5a3a24);
const tree = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.18, 0.28, 2.6, trunk, [0, 1.3, 0], g, 7); add(new THREE.SphereGeometry(1.5, 12, 9), leaf[i % 2], [0, 3.2, 0], g);
  for (let k = 0; k < 6; k++) add(new THREE.SphereGeometry(0.13, 8, 6), toon(0xf07a2a), [Math.cos(k * 1.1) * 1.3, 2.9 + R(k + i) * 0.8, Math.sin(k * 1.1) * 1.3], g); };
tree(-5.6, -2.8, 1, 0); tree(5.8, -2.2, 0.9, 1);
for (let i = 0; i < 5; i++) { const j = add(new THREE.SphereGeometry(0.42, 14, 10), toon(0x6a3a24), [-6.2 + i * 0.75, 0.42, 1.8 + (i % 2) * 0.6]); j.scale.set(1, 1.15, 1); cyl(0.26, 0.26, 0.08, toon(0x4a2a18), [-6.2 + i * 0.75, 0.9, 1.8 + (i % 2) * 0.6], scene, 12); }
// notice board (kept shot): stands right of centre
{ const g = new THREE.Group(); g.position.set(2.0, 0, -1.9); scene.add(g);
  for (const s of [-1, 1]) tbox(0.12, 2.6, 0.12, wood, [s * 0.75, 1.3, 0], g, 1);
  tbox(1.8, 0.14, 0.3, roofMat, [0, 2.68, 0], g, 1);
  add(new THREE.PlaneGeometry(1.4, 0.93), toon(0xffffff, texOf(notice())), [0, 1.95, 0.07], g, { cast: false }); }
// mountains behind
for (let i = 0; i < 10; i++) { const a = Math.PI * 0.05 + (i / 9) * Math.PI * 0.9, r = 380 + R(i * 3) * 80, s = 80 + R(i * 7) * 60;
  const h = add(new THREE.ConeGeometry(1, 1, 7), toon([0x6a8a6a, 0x7a9472, 0x5a7a5e][i % 3]), [Math.cos(a) * r, s * 0.35, -Math.sin(a) * r * 0.6 - 60], scene, { cast: false }); h.scale.set(s, s * 0.7, s * 0.7); }
// ---- lady's room at ROOM ----
const ROOM = S.ROOM;
{ const X = (x) => ROOM[0] + x, Z = (z) => ROOM[2] + z;
  tbox(10, 0.1, 10, toon(0xffffff, texOf(ondol())), [X(0), -0.04, Z(2)], scene, 2);
  const lat = toon(0xffffff, texOf(lattice()));
  tbox(10, 3.4, 0.2, lat, [X(0), 1.7, Z(-2.6)], scene, 1.7);
  for (const s of [-1, 1]) tbox(0.2, 3.4, 10, lat, [X(s * 3.8), 1.7, Z(2)], scene, 1.7);
  tbox(10, 0.2, 10, toon(0xc8a878), [X(0), 3.4, Z(2)], scene, 2);
  for (const x of [-2.4, 0, 2.4]) tbox(0.2, 0.24, 10, wood, [X(x), 3.25, Z(2)], scene, 1);
  for (const x of [-3.6, 3.6]) tbox(0.2, 3.4, 0.2, wood, [X(x), 1.7, Z(-2.45)], scene, 1);
  // folding screen behind (peonies), lacquered chest on the right, mirror stand on the left
  const scr = new THREE.Group(); scr.position.set(X(0), 0, Z(-2.2)); scene.add(scr);
  const pe = (() => { const [c, g] = cvs(256, 256); g.fillStyle = '#f0e2c0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#3a7a4a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(60 + R(i) * 140, 150 + R(i * 3) * 80, 26, 12, R(i) * 3, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#e05a7a' : '#f08aa0'; g.beginPath(); g.arc(60 + R(i * 5) * 140, 70 + R(i * 7) * 90, 26, 0, 7); g.fill(); } g.strokeStyle = '#5a3a24'; g.lineWidth = 10; g.strokeRect(0, 0, 256, 256); return c; })();
  for (let i = 0; i < 6; i++) { const pnl = tbox(0.72, 1.9, 0.05, toon(0xffffff, texOf(pe)), [(-2.5 + i) * 0.72, 0.95, (i % 2) * 0.12], scr, 0.75); pnl.rotation.y = (i % 2 ? -1 : 1) * 0.2; }
  const lac = toon(0x7a2a24); tbox(1.4, 1.0, 0.6, lac, [X(2.9), 0.5, Z(-1.9)], scene, 1);
  for (const dx of [-0.35, 0.35]) tbox(0.3, 0.3, 0.04, toon(0xd8b050), [X(2.9 + dx), 0.6, Z(-1.58)], scene, 1);
}
// ---- throne hall at PAL ----
const PAL = S.PAL;
{ const X = (x) => PAL[0] + x, Z = (z) => PAL[2] + z;
  ground(14, 11, PT.stone('#c8c0b0'), 1.4, [X(0), Z(0.5)], 0.004);
  const red = toon(0xb8282a), green = toon(0x2a8a6a), blue = toon(0x2a5a9a), gold = toon(0xd8b050);
  tbox(14, 6.5, 0.3, toon(0xffffff, texOf(lattice())), [X(0), 3.25, Z(-4.4)], scene, 2.2);
  for (const s of [-1, 1]) tbox(0.3, 6.5, 11, toon(0xffffff, texOf(lattice())), [X(s * 6.5), 3.25, Z(0.5)], scene, 2.2);
  tbox(14.6, 0.4, 11.6, toon(0x3a6a5a), [X(0), 6.6, Z(0.5)], scene, 2);
  for (const x of [-4.6, -2.6, 2.6, 4.6]) for (const z of [-3.8]) { cyl(0.3, 0.32, 6.2, red, [X(x), 3.1, Z(z)], scene, 16); tbox(0.8, 0.3, 0.8, green, [X(x), 6.2, Z(z)], scene, 1); }
  tbox(10.6, 0.5, 0.4, green, [X(0), 5.9, Z(-3.8)], scene, 1); tbox(10.6, 0.16, 0.42, blue, [X(0), 5.62, Z(-3.8)], scene, 1);
  // throne dais + sun-moon-five-peaks screen
  tbox(3.2, 0.35, 1.6, red, [X(0), 0.17, Z(-3.0)], scene, 1);
  tbox(2.4, 0.3, 1.2, red, [X(0), 0.5, Z(-3.1)], scene, 1);
  tbox(1.1, 0.5, 0.7, gold, [X(0), 0.9, Z(-3.2)], scene, 1); tbox(1.1, 1.3, 0.14, gold, [X(0), 1.6, Z(-3.5)], scene, 1);
  add(new THREE.PlaneGeometry(4.6, 2.3), toon(0xffffff, texOf(sunMoon())), [X(0), 2.75, Z(-4.22)], scene, { cast: false });
  ground(2.2, 6, PT.carpet(), 2.2, [X(0), Z(0.2)], 0.01);
  for (const x of [-3.3, 3.3]) { cyl(0.05, 0.07, 1.6, gold, [X(x), 0.8, Z(-2.6)], scene, 8); add(new THREE.SphereGeometry(0.22, 10, 8), toon(0xf4e8c8, null, { emissive: 0x6a5a30 }), [X(x), 1.75, Z(-2.6)]); }
}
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

const fxDraw = { speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], decree: [400, 300, (p, t, a) => C.drawDecree(p, t, a)], coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], braid: [300, 160, (p) => C.drawBraid(p)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };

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
  const ws = S.worldAt(f);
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
