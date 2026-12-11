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

// ---------- world: Paris salon (origin), Martinique sugar plantation (PLANT), cathedral (CHURCH) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const grassT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#6aa848'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(40,90,30,.18)' : 'rgba(200,240,140,.2)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 2 + R(i * 5) * 4, 4 + R(i * 9) * 8); } return c; };
const parquetT = () => { const [c, g] = cvs(256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#a8703a' : '#c08a4a'; g.fillRect(i * 32, j * 64 + (i % 2) * 32, 32, 64); } g.strokeStyle = 'rgba(60,30,10,.4)'; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.stroke(); } return c; };
const stoneT = (col = '#cfc6b4') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(90,80,60,.4)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 2; k++) { const x = (k * 128 + (r % 2) * 64) % 256; g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } } return c; };
const wallT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#a8c8d8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; for (let x = 16; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(232,196,64,.5)'; g.beginPath(); g.arc(48 + (i % 4) * 64, 20 + Math.floor(i / 4) * 34, 4, 0, 6.3); g.fill(); } return c; };
const paintingT = (k) => { const [c, g] = cvs(256, 200); g.fillStyle = k ? '#8ac0e8' : '#f0c890'; g.fillRect(0, 0, 256, 200); g.fillStyle = k ? '#5a9a4a' : '#c87a4a'; g.beginPath(); g.moveTo(0, 140); g.quadraticCurveTo(80, 90, 140, 130); g.quadraticCurveTo(200, 160, 256, 120); g.lineTo(256, 200); g.lineTo(0, 200); g.fill(); g.fillStyle = '#f8f0d0'; g.beginPath(); g.arc(190, 60, 22, 0, 6.3); g.fill(); g.strokeStyle = '#c8a030'; g.lineWidth = 18; g.strokeRect(0, 0, 256, 200); return c; };
const windowT = () => { const [c, g] = cvs(128, 256); g.fillStyle = '#3a3a5a'; g.fillRect(0, 0, 128, 256); const cols = ['#3a6ac8', '#c8402e', '#e8c040', '#2a8a6a'];
  for (let i = 0; i < 40; i++) { g.fillStyle = cols[i % 4]; g.fillRect(10 + (i % 4) * 27, 60 + Math.floor(i / 4) * 19, 24, 16); } g.fillStyle = '#c8402e'; g.beginPath(); g.arc(64, 50, 34, 0, 6.3); g.fill(); g.fillStyle = '#e8c040'; g.beginPath(); g.arc(64, 50, 14, 0, 6.3); g.fill(); return c; };
const archShape = (w, h) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h * 0.7); sh.quadraticCurveTo(w / 2, h * 0.9, 0, h); sh.quadraticCurveTo(-w / 2, h * 0.9, -w / 2, h * 0.7); sh.lineTo(-w / 2, 0); return sh; };
ground(3000, 3000, grassT(), 5, [0, 0], -0.02);
const wood = toon(0x8a5a30), woodD = toon(0x5a3a20), gold = toon(0xe8c040), white = toon(0xf4f0e6), trunk = toon(0x7a5a34), frond = [toon(0x3a8a44), toon(0x2f7a3a)];
const palm = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  for (let k = 0; k < 6; k++) { const seg = cyl(0.16 - k * 0.01, 0.18 - k * 0.01, 0.75, trunk, [0.05 * k * k * 0.15, 0.38 + k * 0.72, 0], g, 7); seg.rotation.z = -0.04 * k; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i, f = add(new THREE.ConeGeometry(0.28, 2.4, 4), frond[k % 2], [0.3 + Math.cos(a) * 0.9, 4.2, Math.sin(a) * 0.9], g); f.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); f.scale.set(1, 1, 0.3); } };
// ---- SALON ----
{ ground(14, 10, parquetT(), 2, [0, 0], 0.005);
  const wm = toon(0xffffff, texOf(wallT()));
  tbox(14, 4.6, 0.3, wm, [0, 2.3, -3.2], scene, 3); tbox(0.3, 4.6, 9, wm, [-4.6, 2.3, 1.0], scene, 3); tbox(0.3, 4.6, 9, wm, [4.6, 2.3, 1.0], scene, 3);
  tbox(14, 0.9, 0.36, white, [0, 0.45, -3.15], scene, 2); tbox(14, 0.25, 0.4, gold, [0, 4.5, -3.1], scene, 2);
  for (const [x, k] of [[-2.2, 0], [2.4, 1]]) { add(new THREE.PlaneGeometry(1.4, 1.1), toon(0xffffff, texOf(paintingT(k))), [x, 2.4, -3.03], scene, { cast: false }); }
  // window with red curtains at the centre
  add(new THREE.PlaneGeometry(1.2, 2.0), toon(0x9ad0f0), [0, 2.3, -3.03], scene, { cast: false }); tbox(1.4, 0.12, 0.12, white, [0, 3.35, -3.0], scene, 1); tbox(1.4, 0.12, 0.16, white, [0, 1.25, -2.98], scene, 1);
  for (const s2 of [-1, 1]) { const cu = tbox(0.45, 2.6, 0.12, toon(0xb8282e), [s2 * 0.85, 2.2, -2.95], scene, 1); }
  // chandelier
  cyl(0.02, 0.02, 1.2, gold, [0, 4.0, -0.8], scene, 6); cyl(0.5, 0.2, 0.25, gold, [0, 3.35, -0.8], scene, 12);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; add(new THREE.ConeGeometry(0.04, 0.12, 6), new THREE.MeshBasicMaterial({ color: 0xffd060 }), [Math.cos(a) * 0.48, 3.56, -0.8 + Math.sin(a) * 0.48], scene, { cast: false }); }
  // sofa at the far left, empty cradle at the right
  tbox(1.8, 0.45, 0.7, toon(0xd85a7a), [-3.4, 0.35, -2.5], scene, 1); tbox(1.8, 0.7, 0.2, toon(0xd85a7a), [-3.4, 0.8, -2.85], scene, 1);
  const cr = new THREE.Group(); cr.position.set(1.75, 0, -1.9); scene.add(cr);
  tbox(1.0, 0.5, 0.6, wood, [0, 0.55, 0], cr, 1); tbox(1.04, 0.08, 0.64, toon(0xf4f0e8), [0, 0.82, 0], cr, 1); tbox(0.12, 0.55, 0.64, wood, [-0.5, 0.85, 0], cr, 1);
  for (const s2 of [-1, 1]) { const rk = add(new THREE.TorusGeometry(0.6, 0.04, 6, 16, Math.PI * 0.5), woodD, [0, 0.8, s2 * 0.26], cr); rk.rotation.z = Math.PI * 1.25; }
}
// ---- PLANT: Martinique sugar plantation ----
{ const X = (x) => S.PLANT[0] + x, Z = (z) => S.PLANT[2] + z;
  ground(40, 3, (() => { const [c, g] = cvs(128, 128); g.fillStyle = '#c8a070'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(110,70,40,.2)'; g.fillRect(R(i + 3) * 128, R(i * 3 + 1) * 128, 6, 2); } return c; })(), 3, [X(0), Z(0.6)], 0.004);
  const caneM = [toon(0x9ab848), toon(0x7aa040), toon(0xb8c860)], leafM = [toon(0x4a9a3a), toon(0x3a8a34)];
  let ci = 0;
  for (let row = 0; row < 6; row++) for (let i = 0; i < 26; i++) { const x = X(-13 + i * 1.0 + R(row * 31 + i) * 0.5), z = Z(-1.6 - row * 1.1 - R(i * 7 + row) * 0.3);
    if (Math.abs(x - X(4)) < 4 && z < Z(-5)) continue;
    for (let k = 0; k < 3; k++) { const h = 2.0 + R(ci * 3.3) * 0.8, st = cyl(0.03, 0.04, h, caneM[ci % 3], [x + (k - 1) * 0.12, h / 2, z + R(ci) * 0.1], scene, 5); st.rotation.z = (k - 1) * 0.08; ci++;
      const lf = add(new THREE.ConeGeometry(0.06, 1.0, 3), leafM[ci % 2], [x + (k - 1) * 0.3, h + 0.1, z]); lf.rotation.z = (k - 1) * 0.9; lf.scale.z = 0.3; } }
  // plantation house
  tbox(6, 3, 4, white, [X(4), 1.5, Z(-9)], scene, 3); const roof = add(new THREE.ConeGeometry(4.8, 2.2, 4), toon(0xb8402e), [X(4), 4.1, Z(-9)]); roof.rotation.y = Math.PI / 4; roof.scale.set(1.0, 1, 0.75);
  for (let i = 0; i < 6; i++) cyl(0.08, 0.08, 2.6, white, [X(1.4 + i * 1.04), 1.3, Z(-6.7)], scene, 8);
  tbox(6.6, 0.12, 1.2, toon(0xb8402e), [X(4), 2.66, Z(-6.6)], scene, 1);
  for (let i = 0; i < 4; i++) tbox(0.6, 1.0, 0.06, toon(0x3a7a5a), [X(2.2 + i * 1.2), 1.2, Z(-6.98)], scene, 1);
  for (let i = 0; i < 6; i++) palm(X(-12 + i * 4.6 + R(i) * 2), Z(-12 - R(i * 3) * 4), 1.0 + R(i * 5) * 0.3, i);
  palm(X(-3.2), Z(-1.2), 0.9, 2);
  ground(500, 80, (() => { const [c, g] = cvs(128, 128); g.fillStyle = '#2a9ad0'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(R(i) * 128, R(i * 3) * 128, 18, 2); } return c; })(), 8, [X(0), Z(-70)], 0.01);
  for (let i = 0; i < 5; i++) { const h = add(new THREE.SphereGeometry(1, 16, 10), toon([0x4a8a3a, 0x5a9a44][i % 2]), [X(-60 + i * 30), -4, Z(-35 - R(i) * 10)], scene, { cast: false }); h.scale.set(18, 12, 8); }
  add(new THREE.ConeGeometry(40, 50, 18), toon(0x5a7a4a), [X(-40), 10, Z(-140)], scene, { cast: false });
}
// ---- CHURCH: cathedral nave, coronation ----
{ const X = (x) => S.CHURCH[0] + x, Z = (z) => S.CHURCH[2] + z;
  const st = toon(0xffffff, texOf(stoneT())), stD = toon(0xffffff, texOf(stoneT('#b8ae98')));
  ground(16, 14, stoneT('#d8d0bc'), 2, [X(0), Z(0)], 0.005);
  tbox(16, 9, 0.4, st, [X(0), 4.5, Z(-5)], scene, 3); tbox(0.4, 9, 14, st, [X(-6), 4.5, Z(1)], scene, 3); tbox(0.4, 9, 14, st, [X(6), 4.5, Z(1)], scene, 3);
  for (const x of [-2.4, 0, 2.4]) { const m = add(new THREE.ShapeGeometry(archShape(1.3, 4.2)), toon(0xffffff, texOf(windowT())), [X(x), 2.6, Z(-4.78)], scene, { cast: false });
    const uv = m.geometry.attributes.uv, pos = m.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 1.3 + 0.5, pos.getY(i) / 4.2); uv.needsUpdate = true; }
  for (const x of [-3.6, 3.6]) for (const z of [-3.2, -0.4, 2.4]) { cyl(0.32, 0.36, 8, stD, [X(x), 4, Z(z)], scene, 12); tbox(0.9, 0.3, 0.9, stD, [X(x), 0.15, Z(z)], scene, 1); }
  tbox(2.6, 0.3, 1.6, stD, [X(0), 0.15, Z(-3.6)], scene, 1); tbox(1.6, 1.0, 0.8, toon(0xf4f0e6), [X(0), 0.8, Z(-3.9)], scene, 1); tbox(1.7, 0.08, 0.9, gold, [X(0), 1.33, Z(-3.9)], scene, 1);
  for (const s2 of [-1, 1]) { cyl(0.05, 0.08, 0.7, gold, [X(s2 * 0.6), 1.7, Z(-3.9)], scene, 8); add(new THREE.ConeGeometry(0.05, 0.14, 6), new THREE.MeshBasicMaterial({ color: 0xffb030 }), [X(s2 * 0.6), 2.12, Z(-3.9)], scene, { cast: false }); }
  const cp = add(new THREE.PlaneGeometry(2.0, 9), toon(0xb8282e), [X(0), 0.012, Z(1.0)], scene, { cast: false }); cp.rotation.x = -Math.PI / 2;
  for (const s2 of [-1, 1]) tbox(1.2, 3.2, 0.1, toon(0x2a3a8a), [X(s2 * 2.4), 5.8, Z(-4.75)], scene, 1);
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

const fxDraw = { crown: [300, 240, (p) => C.drawCrownFx(p)], cat: [320, 300, (p, t, a) => C.drawCat(p, t, a)], banner: [300, 600, (p, t, a) => C.drawBanner(p, t, a)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], heart: [200, 200, (p, t) => C.drawHeart(p, t)], zzz: [300, 300, (p, t) => C.drawZzz(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };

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
