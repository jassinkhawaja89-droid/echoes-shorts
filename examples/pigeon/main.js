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

// ---------- world: sea + sky (missile, target raft at TGT), Skinner's lab (LAB), cutaway pigeon cockpit (NOSE), generals' office (OFFICE) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const seaTex = texOf(PT.sea(), [1500 / 14, 3000 / 14]);
{ const g = new THREE.PlaneGeometry(1500, 3000); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, seaTex), [-700, -0.05, 0], scene, { cast: false }); }
ground(1500, 3000, PT.grass(), 6, [800, 0], -0.02);
// far coast hills beyond the land edge
for (let i = 0; i < 8; i++) { const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a8a5a, 0x7a9462, 0x5a7a4e][i % 3]), [90 + i * 30, -6, -160 + R(i) * 300], scene, { cast: false }); h.scale.set(40 + R(i * 3) * 30, 18, 40); }
// low puffy clouds along the flight path (speed reference)
{ const cm = toon(0xf8f8f4); for (let i = 0; i < 26; i++) { const g = new THREE.Group(); g.position.set(-110 + i * 6 + R(i) * 4, 8 + R(i * 3) * 14, -26 - R(i * 5) * 30); scene.add(g);
  for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(1.4 + R(i + k) * 1.2, 10, 8), cm, [k * 1.6 - 2.4, R(i * 7 + k) * 0.8, R(k + i) * 1.2], g, { cast: false }); } }
// ---- missile: body along +x, nose cone at +x, hatch on top at x = 1.55, four tail fins on hinges ----
const missile = new THREE.Group(); scene.add(missile);
const fins = [];
{ const od = toon(0x6e7442), grey = toon(0xb8bcc0), blk = toon(0x26232a);
  const b = cyl(0.42, 0.42, 4.2, od, [-0.5, 0, 0], missile, 20); b.rotation.z = Math.PI / 2;
  const n = add(new THREE.ConeGeometry(0.42, 1.4, 20), grey, [2.3, 0, 0], missile); n.rotation.z = -Math.PI / 2;
  for (const x of [1.45, -1.6]) { const r = cyl(0.43, 0.43, 0.12, blk, [x, 0, 0], missile, 20); r.rotation.z = Math.PI / 2; }
  const tail = cyl(0.42, 0.25, 0.5, od, [-2.85, 0, 0], missile, 20); tail.rotation.z = Math.PI / 2;
  const hatch = add(new THREE.TorusGeometry(0.2, 0.05, 6, 18), blk, [1.55, 0.41, 0], missile); hatch.rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.19, 18), toon(0x1a1a1e), [1.55, 0.415, 0], missile, { cast: false }).rotation.x = -Math.PI / 2;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, hg = new THREE.Group(); hg.rotation.x = a; hg.position.set(-2.55, 0, 0); missile.add(hg);
    const pv = new THREE.Group(); pv.position.set(0, 0.42, 0); hg.add(pv); tbox(0.9, 0.55, 0.05, od, [-0.1, 0.27, 0], pv, 1); fins.push(pv); } }
// ---- target raft with a bullseye board (faces the incoming missile and the camera) ----
const board = new THREE.Group();
{ const g = new THREE.Group(); g.position.set(S.TGT[0], 0, S.TGT[2]); g.rotation.y = -Math.PI / 4; scene.add(g);
  tbox(3.2, 0.3, 2.2, toon(0xffffff, texOf(PT.planks('#9a6a3a', 6))), [0, 0.12, 0], g, 1);
  for (const x of [-1.4, 1.4]) { const b = cyl(0.25, 0.25, 2.3, toon(0x5a5a5a), [x, 0.05, 0], g, 10); b.rotation.x = Math.PI / 2; }
  board.position.set(0, 0.27, -0.6); g.add(board);
  const [cv, c] = PT.canvas(256, 256); c.fillStyle = '#f4efe2'; c.fillRect(0, 0, 256, 256);
  for (let r = 5; r >= 1; r--) { c.beginPath(); c.arc(128, 128, r * 24, 0, 7); c.fillStyle = r % 2 ? '#c8282e' : '#f4efe2'; c.fill(); }
  tbox(2.4, 2.4, 0.12, toon(0x6a4a2a), [0, 1.2, 0], board, 1);
  add(new THREE.PlaneGeometry(2.2, 2.2), toon(0xffffff, texOf(cv)), [0, 1.2, 0.07], board, { cast: false });
  for (const x of [-0.8, 0.8]) { const s = tbox(0.08, 1.6, 0.08, toon(0x6a4a2a), [x, 0.7, -0.5], board, 1); s.rotation.x = -0.6; } }
// ---- rooms ----
const room = (B, wallCv, floorCv, T = 2) => { const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(10, 0.1, 9, toon(0xffffff, texOf(floorCv)), [X(0), -0.04, Z(1.5)], scene, T);
  const wall = toon(0xffffff, texOf(wallCv));
  tbox(10, 7, 0.2, wall, [X(0), 3.5, Z(-2.5)], scene, 2.5);
  tbox(0.2, 7, 9, wall, [X(-4.2), 3.5, Z(1.5)], scene, 2.5); tbox(0.2, 7, 9, wall, [X(4.2), 3.5, Z(1.5)], scene, 2.5);
  tbox(10, 0.18, 0.08, toon(0x5a3a22), [X(0), 0.09, Z(-2.38)], scene, 1); };
const label = (text, w, h, bg, fg, pos, parent = scene) => add(new THREE.PlaneGeometry(w, h), toon(0xffffff, texOf(PT.sign(text, bg, fg))), pos, parent, { cast: false });
// Skinner's lab: green walls, chalkboard with a pigeon sketch, desk at the left (pigeon on it), cages on a shelf, window
{ const X = (x) => S.LAB[0] + x, Z = (z) => S.LAB[2] + z;
  room(S.LAB, PT.plainWall('#cfe0d4'), PT.plainWall('#a88a68'));
  const [cv, g] = PT.canvas(512, 256); g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#f4f4ec'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.ellipse(170, 140, 70, 45, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(240, 90, 26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(264, 90); g.lineTo(296, 100); g.lineTo(264, 104); g.stroke();
  g.beginPath(); g.moveTo(320, 130); g.lineTo(440, 130); g.moveTo(420, 115); g.lineTo(440, 130); g.lineTo(420, 145); g.stroke();
  g.beginPath(); g.moveTo(450, 120); g.lineTo(480, 130); g.lineTo(450, 140); g.closePath(); g.stroke();
  tbox(2.7, 1.45, 0.06, toon(0x6a4226), [X(0.4), 1.95, Z(-2.42)], scene, 1);
  add(new THREE.PlaneGeometry(2.5, 1.25), toon(0xffffff, texOf(cv)), [X(0.4), 1.95, Z(-2.38)], scene, { cast: false });
  tbox(1.4, 0.08, 0.8, toon(0x7a4a2a), [X(-1.9), 0.78, Z(-0.9)], scene, 1); tbox(1.3, 0.74, 0.7, toon(0x5a3a22), [X(-1.9), 0.37, Z(-0.9)], scene, 1);
  for (let i = 0; i < 3; i++) tbox(0.3, 0.01, 0.22, toon(0xf4efe0), [X(-2.3 + i * 0.14), 0.83 + i * 0.01, Z(-1.0)], scene, 1).rotation.y = i * 0.3;
  tbox(2.2, 0.05, 0.4, toon(0x7a5a3a), [X(-2.6), 1.6, Z(-2.2)], scene, 1);
  for (const x of [-3.2, -2.6, -2.0]) { tbox(0.45, 0.4, 0.35, toon(0xd8c8a0), [X(x), 1.83, Z(-2.2)], scene, 1); for (let k = 0; k < 4; k++) cyl(0.01, 0.01, 0.38, toon(0x5a4a3a), [X(x - 0.15 + k * 0.1), 1.83, Z(-2.02)], scene, 4); }
  tbox(1.2, 1.3, 0.05, toon(0xcfe6f4), [X(2.7), 1.9, Z(-2.37)], scene, 1); tbox(1.3, 0.08, 0.12, toon(0xe8e0d0), [X(2.7), 1.22, Z(-2.33)], scene, 1);
  tbox(0.05, 1.3, 0.06, toon(0xe8e0d0), [X(2.7), 1.9, Z(-2.33)], scene, 1); }
// Pigeon cockpit (cutaway nose cone): riveted metal wall, ribs, three bays with lit target screens
const screens = [];
{ const X = (x) => S.NOSE[0] + x, Z = (z) => S.NOSE[2] + z;
  const met = toon(0xffffff, texOf(PT.metal('#5a6470'))), rib = toon(0x3a424c), ylw = toon(0xd8b040);
  tbox(9, 0.1, 6, toon(0xffffff, texOf(PT.metal('#4a525c'))), [X(0), -0.04, Z(1)], scene, 1.5);
  const shell = add(new THREE.CylinderGeometry(3.2, 3.2, 9, 24, 1, true, Math.PI * 0.5, Math.PI), met, [X(0), 1.2, Z(0.2)]); shell.rotation.z = Math.PI / 2; shell.material.side = THREE.DoubleSide;
  for (let i = -4; i <= 4; i++) { const r = add(new THREE.TorusGeometry(3.15, 0.07, 6, 24, Math.PI), rib, [X(i * 0.95), 1.2, Z(0.2)]); r.rotation.y = Math.PI / 2; r.rotation.z = Math.PI / 2; }
  for (const y of [2.2, 2.6]) { const p = cyl(0.06, 0.06, 9, toon(0x8a6a3a), [X(0), y, Z(-1.6)], scene, 8); p.rotation.z = Math.PI / 2; }
  const [cv, c] = PT.canvas(256, 220); c.fillStyle = '#0e2a1e'; c.fillRect(0, 0, 256, 220);
  c.fillStyle = '#6af0a0'; c.beginPath(); c.moveTo(40, 130); c.lineTo(216, 130); c.lineTo(196, 158); c.lineTo(60, 158); c.closePath(); c.fill();
  c.fillRect(100, 100, 50, 30); c.fillRect(118, 78, 12, 24); c.fillRect(160, 112, 26, 18);
  c.strokeStyle = '#c8ffd8'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 20); c.lineTo(128, 200); c.moveTo(20, 120); c.lineTo(236, 120); c.stroke();
  c.beginPath(); c.arc(128, 120, 46, 0, 7); c.stroke();
  const scrTex = texOf(cv);
  for (const bx of S.BAYX) {
    tbox(1.0, 0.22, 0.75, toon(0x6a5a44), [X(bx), 0.11, Z(0)], scene, 1);
    tbox(0.9, 0.04, 0.7, toon(0xc8b088), [X(bx), 0.23, Z(0)], scene, 1);
    for (const s of [-1, 1]) tbox(0.05, 1.1, 0.5, met, [X(bx + s * 0.55), 0.6, Z(-0.2)], scene, 1);
    tbox(1.15, 0.06, 0.06, ylw, [X(bx), 1.17, Z(0.02)], scene, 1);
    const sc = new THREE.Group(); sc.position.set(X(bx + 0.14), 0.5, Z(0.04)); sc.rotation.y = -0.35; scene.add(sc);
    tbox(0.36, 0.32, 0.06, toon(0x2a2e34), [0, 0, -0.03], sc, 1);
    cyl(0.02, 0.02, 0.28, toon(0x2a2e34), [0, -0.3, -0.03], sc, 6);
    const scr = add(new THREE.PlaneGeometry(0.3, 0.26), new THREE.MeshBasicMaterial({ map: scrTex }), [0, 0, 0.005], sc, { cast: false }); screens.push(scr); } }
// Generals' office: wood panelling, map board, desk with a labelled folder, filing cabinet, window
{ const X = (x) => S.OFFICE[0] + x, Z = (z) => S.OFFICE[2] + z;
  room(S.OFFICE, PT.planks('#8a5e3a', 8, true), PT.carpet());
  tbox(2.2, 0.08, 0.8, toon(0x6a4226), [X(0), 0.78, Z(0)], scene, 1); tbox(2.0, 0.74, 0.7, toon(0x5a3820), [X(0), 0.37, Z(0)], scene, 1);
  const fold = new THREE.Group(); fold.position.set(X(0), 0.83, Z(0.12)); scene.add(fold);
  tbox(0.62, 0.02, 0.44, toon(0xd8b878), [0, 0, 0], fold, 1);
  const lb = label('PROJECT PIGEON', 0.5, 0.14, '#f4efe0', '#2a2a2a', [0, 0.012, -0.08], fold); lb.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 3; i++) tbox(0.36, 0.005, 0.012, toon(0x8a8a96), [0, 0.012, 0.05 + i * 0.05], fold, 1);
  cyl(0.06, 0.07, 0.1, toon(0x3a3a40), [X(0.8), 0.88, Z(-0.15)], scene, 10);
  tbox(0.18, 0.12, 0.12, toon(0x7a4a2a), [X(-0.75), 0.89, Z(0.1)], scene, 1);
  const [cv, c] = PT.canvas(512, 320); c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, 512, 320); c.fillStyle = '#8ab0c8'; c.fillRect(0, 0, 512, 320);
  c.fillStyle = '#c8b878'; for (const [x, y, w, h] of [[30, 40, 160, 120], [240, 80, 200, 150], [120, 200, 120, 90]]) { c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0.3, 0, 7); c.fill(); }
  c.strokeStyle = '#c8282e'; c.lineWidth = 6; c.setLineDash([16, 10]); c.beginPath(); c.moveTo(110, 100); c.quadraticCurveTo(260, 40, 360, 150); c.stroke();
  tbox(2.6, 1.7, 0.06, toon(0x4a3a2a), [X(0), 2.1, Z(-2.42)], scene, 1);
  add(new THREE.PlaneGeometry(2.4, 1.5), toon(0xffffff, texOf(cv)), [X(0), 2.1, Z(-2.38)], scene, { cast: false });
  tbox(0.7, 1.4, 0.6, toon(0x6a7a6a), [X(3.2), 0.7, Z(-2.0)], scene, 1); for (const y of [0.35, 0.75, 1.15]) tbox(0.3, 0.04, 0.02, toon(0xd8d8d0), [X(3.2), y, Z(-1.69)], scene, 1);
  tbox(1.2, 1.3, 0.05, toon(0xcfe6f4), [X(-2.8), 1.9, Z(-2.37)], scene, 1); for (let i = 0; i < 7; i++) tbox(1.2, 0.05, 0.03, toon(0xe8e0cc), [X(-2.8), 1.35 + i * 0.16, Z(-2.33)], scene, 1); }
const fxDraw = { pigeon: [300, 260, (p, t, a) => C.drawPigeon(p, t, a)], vote: [300, 240, (p, t, a) => C.drawVote(p, t, a)], cancel: [500, 200, (p, t) => C.drawCancel(p, t)],
  feather: [200, 200, (p, t, a) => C.drawFeather(p, t, a)], splash: [800, 800, (p, t) => C.fxSplash(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f), m = ws.m;
  missile.visible = !!m.on; missile.position.set(m.x, m.y, m.z); missile.rotation.set(m.roll, 0, -m.pitch);
  fins.forEach((pv, i) => { pv.rotation.y = (i % 2 ? -1 : 1) * m.fin; });
  board.rotation.x = -1.4 * ws.board;
  seaTex.offset.set(f * 0.0008, f * 0.0018);
  for (const s of screens) s.material.color.setScalar(0.85 + 0.15 * Math.sin(f * 0.5));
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
