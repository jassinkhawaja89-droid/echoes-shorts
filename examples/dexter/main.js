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
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunAmt: { value: 0 }, starAmt: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunAmt, starAmt; varying vec3 vD;
    void main(){ float y = max(vD.y, 0.); vec3 c = mix(hor, top, pow(smoothstep(0., .55, y), .7));
      float s = max(dot(normalize(vD), normalize(sunDir)), 0.); c += sunAmt * sunCol * (smoothstep(.9985, .9992, s) * 2.5 + pow(s, 60.) * .5);
      vec3 q = floor(normalize(vD) * 260.); float hs = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453); c += starAmt * step(.9965, hs) * smoothstep(.04, .3, y) * vec3(.95, .95, 1.);
      gl_FragColor = vec4(c, 1.); }`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; ND(sky, 'sky'); scene.add(sky);

// ---------- world: Boston winter pond (origin), sea + harbour quay (SEA; Martinique / Calcutta dressing), debtors' prison cell (PRISON) ----------
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const snowT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#eef4fa'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 140; i++) { g.fillStyle = i % 3 ? '#d4e0ec' : '#ffffff'; g.beginPath(); g.ellipse(R(i) * 256, R(i + 300) * 256, 2 + R(i + 9) * 10, 1 + R(i + 19) * 3, 0, 0, 6.3); g.fill(); } return c; };
const iceT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#cfe8f4'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3;
  for (let i = 0; i < 14; i++) { g.beginPath(); let x = R(i * 3) * 256, y = R(i * 5) * 256; g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (R(i * 7 + k) - 0.5) * 80; y += (R(i * 11 + k) - 0.5) * 80; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = 'rgba(90,140,170,.5)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } return c; };
const waterT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#2a7aa8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(220,245,255,.45)'; g.lineWidth = 3;
  for (let i = 0; i < 24; i++) { const x = R(i) * 256, y = R(i + 40) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return c; };
const sandT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#e0c898'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(150,110,60,.15)' : 'rgba(255,250,230,.25)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 8, 2 + R(i * 9) * 3); } return c; };
const stoneT = (col = '#b8b0a0') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 3; k++) { const x = ((k * 96 + (r % 2) * 48) % 256); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } } return c; };
const planksT = (col = '#8a6040') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(40,25,15,.45)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 43); g.lineTo(256, i * 43); g.stroke(); } return c; };
const iceM = toon(0xc4ecfc, null, { emissive: 0x204050 }), woodM = toon(0xffffff, texOf(planksT())), woodD = toon(0x5a3a20), white = toon(0xf4f0e6);
// ---- Boston pond ----
ground(220, 220, snowT(), 8, [0, 0], -0.02);
{ const pond = add(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), toon(0xffffff, texOf(iceT(), [4, 4])), [0, 0.01, -5], scene, { cast: false }); pond.scale.set(9, 1, 6); }
// cut channel of open water in the ice

// stacked ice blocks on the bank
for (let i = 0; i < 9; i++) { const b = tbox(0.62, 0.5, 0.62, woodM, [2.6 + (i % 3) * 0.66, 0.25 + Math.floor(i / 3) * 0.52, -0.6 - (i % 2) * 0.05], scene, 1); b.rotation.y = (R(i) - 0.5) * 0.15; }
// wooden ice house
{ const g = new THREE.Group(); g.position.set(-7, 0, -15); scene.add(g); tbox(8, 4.5, 5, woodM, [0, 2.25, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(8.6, 0.2, 3.2, toon(0x4a3a30), [0, 5.3, s * 1.25], g, 2); r.rotation.x = s * 0.6; }
  tbox(2, 2.8, 0.1, woodD, [0, 1.4, 2.52], g, 1); for (let i = 0; i < 3; i++) tbox(8.1, 0.25, 0.1, white, [0, 4.6 + i * 0.01, 2.55], g, 1); }
// bare trees and snow mounds
const bare = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); cyl(0.12, 0.2, 3, woodD, [0, 1.5, 0], g, 6);
  for (let i = 0; i < 4; i++) { const b = cyl(0.04, 0.07, 1.4, woodD, [0, 2.2 + i * 0.25, 0], g, 5); b.rotation.z = (i % 2 ? 1 : -1) * 0.7; b.rotation.y = i * 1.3; b.position.x = (i % 2 ? -0.4 : 0.4); } };
for (const [x, z, s] of [[8, -12, 1.2], [11, -6, 1], [-12, -6, 1.3], [-14, 3, 1], [6, -20, 1.4], [14, 2, 1.1]]) bare(x, z, s);
for (let i = 0; i < 14; i++) { const a = R(i + 60) * Math.PI * 2, r = 16 + R(i + 61) * 30; const m = add(new THREE.SphereGeometry(1, 10, 6), toon(0xf0f6fc), [Math.cos(a) * r, -0.3, Math.sin(a) * r - 8]); m.scale.set(2 + R(i) * 3, 0.8 + R(i + 3), 1.5 + R(i + 4) * 2); }
// Boston brick houses and a white steeple in the distance
for (let i = 0; i < 9; i++) { const x = -28 + i * 7, h = 6 + R(i) * 4; tbox(6, h, 5, toon([0xa84a3a, 0x9a5a44, 0xb8604a][i % 3]), [x, h / 2, -36], scene, 3); tbox(6.4, 0.6, 5.4, toon(0x3a3a44), [x, h + 0.3, -36], scene, 2); }
tbox(3, 9, 3, white, [4, 4.5, -33], scene, 2); add(new THREE.ConeGeometry(1.4, 6, 8), white, [4, 12, -33]);
// ---- sea + harbour quay (SEA) ----
const SEA = S.SEA;
ground(900, 900, waterT(), 10, [SEA[0], SEA[2] - 200], -0.4);
const quayM = toon(0xffffff, texOf(stoneT('#c8b898')));
tbox(40, 1.0, 22, quayM, [SEA[0], -0.5, SEA[2] + 11], scene, 3);
tbox(120, 1.0, 16, toon(0xffffff, texOf(sandT())), [SEA[0], -0.45, SEA[2] - 46], scene, 4);
ground(40, 22, sandT(), 4, [SEA[0], SEA[2] + 11], 0.005);
for (let i = 0; i < 6; i++) cyl(0.18, 0.2, 0.7, woodD, [SEA[0] - 12 + i * 5, 0.35, SEA[2] + 0.3], scene, 8);
const palm = (x, z, s = 1, parent = scene) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  for (let i = 0; i < 6; i++) { const seg = cyl(0.16 - i * 0.012, 0.18 - i * 0.012, 0.75, toon(0x8a6a44), [0.12 * i * i * 0.08, 0.37 + i * 0.72, 0], g, 7); seg.rotation.z = -0.05 * i; }
  for (let i = 0; i < 7; i++) { const l = add(new THREE.ConeGeometry(0.35, 2.6, 4), toon(i % 2 ? 0x3a8a3a : 0x4a9a44), [0.25, 4.4, 0], g); l.rotation.set(0, (i / 7) * Math.PI * 2, 1.9); l.translateY(1.1); } };
const MART = new THREE.Group(), CAL = new THREE.Group(); scene.add(MART); scene.add(CAL);
for (const [x, z, s] of [[-14, 6, 1.1], [-9, 14, 1], [12, 5, 1.15], [16, 13, 1], [-17, 18, 0.9]]) { palm(SEA[0] + x, SEA[2] + z, s, MART); palm(SEA[0] + x + 1, SEA[2] + z + 1, s * 0.95, CAL); }
// Martinique: green volcano and pastel houses
{ const v = add(new THREE.ConeGeometry(1, 1, 12), toon(0x5a8a4a), [SEA[0] - 60, -2, SEA[2] - 160], MART, { cast: false }); v.scale.set(90, 70, 60);
  const v2 = add(new THREE.ConeGeometry(1, 1, 10), toon(0x6a9a54), [SEA[0] + 80, -2, SEA[2] - 180], MART, { cast: false }); v2.scale.set(70, 40, 50);
  for (let i = 0; i < 9; i++) { const x = SEA[0] - 32 + i * 8, h = 3 + R(i) * 2.5; tbox(5, h, 4, toon([0xf0c060, 0xe88a6a, 0x8ac8b8, 0xf4e0a0, 0xc8a0d0][i % 5]), [x, h / 2, SEA[2] - 44], MART, 2); tbox(5.4, 0.4, 4.4, toon(0xb8583a), [x, h + 0.2, SEA[2] - 44], MART, 2); }
  for (let i = 0; i < 8; i++) palm(SEA[0] - 30 + i * 8.5 + 3, SEA[2] - 40, 1.3, MART); }
// Calcutta: domed white buildings and ghat steps
{ for (let i = 0; i < 6; i++) { const x = SEA[0] - 30 + i * 12, h = 5 + R(i + 9) * 3, Zb = SEA[2] - 44; tbox(7, h, 5, toon([0xf4ecd8, 0xe8c890, 0xf0d8b0, 0xe8e0d0][i % 4]), [x, h / 2, Zb], CAL, 2);
    cyl(1.6, 1.6, 0.6, toon(0xf4ecd8), [x, h + 0.3, Zb], CAL, 16); const d = add(new THREE.SphereGeometry(1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xf8f4ec), [x, h + 0.6, Zb], CAL); d.scale.y = 1.3;
    for (const s2 of [-1, 1]) { cyl(0.3, 0.35, h + 2, toon(0xf4ecd8), [x + s2 * 3.2, (h + 2) / 2, Zb + 2], CAL, 10); add(new THREE.ConeGeometry(0.4, 1, 10), toon(0xe8c040), [x + s2 * 3.2, h + 2.5, Zb + 2], CAL); } }
  for (let i = 0; i < 6; i++) palm(SEA[0] - 24 + i * 12, SEA[2] - 40, 1.2, CAL);
  for (let i = 0; i < 4; i++) tbox(36, 0.25, 0.8, quayM, [SEA[0], -0.15 - i * 0.25, SEA[2] - 0.3 - i * 0.7], CAL, 2); }
// molasses kettle (Caribbean) and coal heap (Newcastle) at PILE
const kettle = new THREE.Group(); kettle.position.set(...S.PILE); scene.add(kettle);
{ const iron = toon(0x2e2c30); const k = add(new THREE.SphereGeometry(0.62, 18, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), iron, [0, 0.72, 0], kettle); k.material.side = THREE.DoubleSide;
  cyl(0.6, 0.6, 0.06, toon(0x5a2e12), [0, 1.18, 0], kettle, 20); cyl(0.64, 0.64, 0.08, iron, [0, 1.2, 0], kettle, 20).scale.set(1, 1, 1);
  for (let i = 0; i < 3; i++) { const a2 = i * 2.1; cyl(0.05, 0.05, 0.5, iron, [Math.cos(a2) * 0.45, 0.2, Math.sin(a2) * 0.45], kettle, 6); }
  for (let i = 0; i < 5; i++) { const l = cyl(0.06, 0.06, 0.7, woodD, [(i - 2) * 0.16, 0.08, 0.1], kettle, 6); l.rotation.z = Math.PI / 2; l.rotation.y = i * 0.6; }
  add(new THREE.ConeGeometry(0.3, 0.5, 6), toon(0xf08a2a, null, { emissive: 0xa04010 }), [0, 0.25, 0], kettle); }
const coalHeap = new THREE.Group(); coalHeap.position.set(...S.PILE); scene.add(coalHeap);
for (let i = 0; i < 40; i++) { const r = 1.1 * Math.sqrt(R(i + 400)), a2 = R(i + 500) * 6.283; add(new THREE.DodecahedronGeometry(0.18 + 0.1 * R(i)), toon(0x26262c), [Math.cos(a2) * r, 0.12 + (1.1 - r) * 0.55, Math.sin(a2) * r * 0.8], coalHeap); }
const NCL = new THREE.Group(); scene.add(NCL);
for (let i = 0; i < 9; i++) { const x = SEA[0] - 32 + i * 8, h = 5 + R(i + 70) * 3; tbox(7.6, h, 5, toon([0x8a3a2e, 0x7a4234, 0x9a4a3a][i % 3]), [x, h / 2, SEA[2] - 44], NCL, 2); tbox(8, 0.5, 5.4, toon(0x3a3a44), [x, h + 0.25, SEA[2] - 44], NCL, 2);
  for (const dx of [-2, 2]) tbox(0.6, 1.4, 0.6, toon(0x6a3a2e), [x + dx, h + 1, SEA[2] - 44], NCL, 1); }
for (const x of [-20, 6, 22]) { cyl(1.0, 1.4, 22, toon(0x6a3a2e), [SEA[0] + x, 11, SEA[2] - 52], NCL, 12); }
for (let i = 0; i < 4; i++) tbox(1.0, 0.6, 0.8, woodM, [S.PILE[0] + 2.6, 0.3, S.PILE[2] - 0.6 + i * 0.05], NCL, 1);
// ---- the brig: hull along x (bow +x), deck y 1.2, two masts with square sails ----
const ship = new THREE.Group(); scene.add(ship); const shipCoal = new THREE.Group(); ship.add(shipCoal);
{ const sh = new THREE.Shape(); const L = 12, B = 3.4; sh.moveTo(-L / 2, -B / 2 * 0.9); sh.lineTo(L * 0.25, -B / 2); sh.quadraticCurveTo(L * 0.45, -B * 0.4, L / 2, 0); sh.quadraticCurveTo(L * 0.45, B * 0.4, L * 0.25, B / 2); sh.lineTo(-L / 2, B / 2 * 0.9); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -1.0, 0);
  add(g, [toon(0xffffff, texOf(planksT('#b8875a'), [0.3, 0.3])), toon(0x3a2a22)], [0, 0, 0], ship);
  tbox(12.2, 0.25, 0.1, toon(0xe8c040), [0, 0.9, 1.72], ship, 1); tbox(12.2, 0.25, 0.1, toon(0xe8c040), [0, 0.9, -1.72], ship, 1);
  const mast = toon(0x7a5232), sail = toon(0xf8f2e0);
  for (const [x, h] of [[2.2, 9], [-2.4, 8.4]]) { cyl(0.13, 0.17, h, mast, [x, 1.2 + h / 2, 0], ship, 8);
    for (const [y, w] of [[3.2, 3.6], [5.6, 3.0], [7.6, 2.3]]) { if (y > h) continue; tbox(0.08, 0.08, w + 0.4, mast, [x, y + 1.2, 0], ship, 1); const s = tbox(0.08, 1.9, w, sail, [x + 0.15, y + 0.2, 0], ship, 1); s.scale.x = 1.5; } }
  const bs = cyl(0.08, 0.1, 4, mast, [7.2, 1.8, 0], ship, 6); bs.rotation.z = Math.PI / 2 + 0.3;
  const jib = new THREE.Shape(); jib.moveTo(0, 0); jib.lineTo(3.6, 0); jib.lineTo(0, 5.6); jib.closePath(); add(new THREE.ShapeGeometry(jib), sail, [5.0, 1.5, 0], ship).material.side = THREE.DoubleSide;
  add(new THREE.PlaneGeometry(1.2, 0.7), toon(0xc8282e), [-2.4 - 0.6, 10.2, 0], ship).material.side = THREE.DoubleSide;
  for (let i = 0; i < 6; i++) tbox(0.7, 0.55, 0.7, woodM, [-1.0 + (i % 3) * 0.8 - 2.0, 1.48, -0.6 + Math.floor(i / 3) * 0.9], ship, 1);
  for (let i = 0; i < 14; i++) { const c = add(new THREE.DodecahedronGeometry(0.35), toon(0x26262c), [-3.0 + (i % 5) * 0.5, 1.45 + Math.floor(i / 5) * 0.25, -0.8 + ((i * 3) % 4) * 0.5], shipCoal); }
  tbox(2.2, 1.2, 2.6, woodM, [-4.6, 1.8, 0], ship, 1); }
// ---- debtors' prison cell (PRISON): bars at z = +1.2 facing the camera ----
const PR = S.PRISON;
{ const X = (x) => PR[0] + x, Z = (z) => PR[2] + z, wall = toon(0xffffff, texOf(stoneT('#8a8478')));
  tbox(8, 0.1, 8, toon(0xffffff, texOf(stoneT('#6a645a'))), [X(0), -0.05, Z(0)], scene, 2);
  tbox(8, 4, 0.3, wall, [X(0), 2, Z(-2.2)], scene, 2); for (const s of [-1, 1]) tbox(0.3, 4, 6, wall, [X(s * 2.4), 2, Z(0)], scene, 2);
  tbox(8, 0.3, 8, toon(0x4a443c), [X(0), 4, Z(0)], scene, 2);
  // small barred window with light
  tbox(1.0, 0.8, 0.05, toon(0xcfe4f4, null, { emissive: 0x8aa0b8 }), [X(0.8), 2.9, Z(-2.04)], scene, 1);
  for (let i = 0; i < 4; i++) cyl(0.03, 0.03, 0.8, toon(0x2a2a30), [X(0.8 - 0.36 + i * 0.24), 2.9, Z(-2.0)], scene, 6);
  // bench at the back wall
  tbox(1.8, 0.45, 0.55, woodM, [X(-0.6), 0.22, Z(-1.75)], scene, 1);
  // front bars
  for (let i = 0; i < 17; i++) cyl(0.035, 0.035, 3.8, toon(0x2a2a30), [X(-2.2 + i * 0.275), 1.9, Z(1.2)], scene, 6);
  for (const y of [0.15, 3.6]) tbox(4.6, 0.08, 0.08, toon(0x2a2a30), [X(0), y, Z(1.2)], scene, 1);
  // outside floor and wall
  tbox(20, 0.1, 10, toon(0xffffff, texOf(stoneT('#6a645a'))), [X(0), -0.06, Z(6)], scene, 2);
  ground(60, 60, snowT(), 8, [X(0), Z(0)], -0.2);
}
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 200 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
const updateWorld = (f) => {
  const ws = S.worldAt(f), sp = ws.ship;
  ship.visible = !!sp; if (sp) { ship.position.set(...sp.pos); ship.rotation.set(0.04 * Math.sin(f * 0.07), sp.ry || 0, 0.05 * Math.sin(f * 0.09)); }
  MART.visible = ws.zone === 'mart'; CAL.visible = false; NCL.visible = ws.zone === 'ncl';
  kettle.visible = ws.zone === 'mart'; coalHeap.visible = ws.zone === 'ncl'; shipCoal.visible = !!sp && sp.cargo === 'coal';
  return ws;
};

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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], paper: [400, 300, (p, t, a) => C.drawPaper(p, t, a)], sun: [240, 240, (p) => C.drawSunFx(p)], crown: [300, 240, (p) => C.drawCrownFx(p)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], drips: [200, 300, (p, t) => C.drawDrips(p, t)], sweat: [300, 200, (p, t) => C.drawSweat(p, t)], haha: [400, 200, (p, t) => C.drawHaha(p, t)], zzz: [300, 300, (p, t) => C.drawZzz(p, t)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, { ...a, o: { ...(a.o || {}), fs: 60 } })], coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], steam: [200, 300, (p, t) => C.drawSteam(p, t)], sold: [500, 220, (p, t) => C.drawStampT(p, t, { o: { text: 'SOLD OUT!', fs: 70 } })], stamp: [500, 220, (p, t, a) => C.drawStampT(p, t, a)], book: [600, 420, (p, t, a) => C.drawBook(p, t, a)], shaker: [300, 360, (p, t) => C.drawShaker(p, t)] };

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
  skyU.starAmt.value = L.stars || 0;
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
  const ws = updateWorld(f);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
