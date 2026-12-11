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

// ---------- world: desert road (origin), Persian palace hall (PALACE), private room (ROOM), Miletus (MILETUS) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const sandT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#e8c890'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(170,120,60,.13)' : 'rgba(255,245,220,.25)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 8, 2 + R(i * 9) * 3); } return c; };
const roadT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a070'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = R(i + 5) > 0.5 ? 'rgba(110,70,40,.18)' : 'rgba(255,240,210,.2)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 4 + R(i * 5) * 10, 2 + R(i * 9) * 3); } return c; };
const blockT = (col = '#d8b47a') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,70,30,.45)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 3; k++) { const x = ((k * 96 + (r % 2) * 48) % 256); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,240,210,.18)'; g.fillRect(R(i * 4) * 256, R(i * 6) * 256, 4, 2); } return c; };
const tileT = (a = '#c8503a', b2 = '#e8d4a8') => { const [c, g] = cvs(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? a : b2; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = 'rgba(60,30,20,.4)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } return c; };
const plasterT = (col = '#f4f0e6') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = R(i + 40) > 0.5 ? 'rgba(160,150,130,.12)' : 'rgba(255,255,255,.3)'; g.fillRect(R(i * 3 + 9) * 256, R(i * 7 + 4) * 256, 6 + R(i * 5) * 14, 3 + R(i * 9) * 5); } return c; };
// Persian frieze: blue glazed band with marching guards and rosettes
const friezeT = () => { const [c, g] = cvs(512, 128); g.fillStyle = '#2a5aa8'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e8c040'; g.fillRect(0, 0, 512, 12); g.fillRect(0, 116, 512, 12);
  for (let i = 0; i < 8; i++) { const x = 32 + i * 64; if (i % 2) { g.fillStyle = '#f4efe4'; for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * 14, 64 + Math.sin(a) * 14, 8, 8, 0, 0, 6.3); g.fill(); } g.fillStyle = '#e8c040'; g.beginPath(); g.arc(x, 64, 9, 0, 6.3); g.fill(); }
    else { g.fillStyle = '#e8c040'; g.fillRect(x - 9, 40, 18, 48); g.beginPath(); g.arc(x, 32, 10, 0, 6.3); g.fill(); g.fillStyle = '#f4efe4'; g.fillRect(x + 10, 22, 4, 80); } } return c; };
ground(3000, 3000, sandT(), 5, [0, 0], -0.02);
const stoneM = toon(0xffffff, texOf(blockT())), stoneD = toon(0xffffff, texOf(blockT('#c89e64'))), trunk = toon(0x7a5a34), frond = [toon(0x3a8a44), toon(0x2f7a3a)], wood = toon(0x8a5a30), woodD = toon(0x5a3a20);
const palm = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  for (let k = 0; k < 6; k++) { const seg = cyl(0.16 - k * 0.01, 0.18 - k * 0.01, 0.75, trunk, [0.05 * k * k * 0.15, 0.38 + k * 0.72, 0], g, 7); seg.rotation.z = -0.04 * k; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + i, f = add(new THREE.ConeGeometry(0.28, 2.4, 4), frond[k % 2], [0.3 + Math.cos(a) * 0.9, 4.2, Math.sin(a) * 0.9], g); f.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); f.scale.set(1, 1, 0.3); } };
for (let i = 0; i < 14; i++) { const a = Math.PI * 0.02 + (i / 13) * Math.PI * 0.96, r = 260 + R(i * 3) * 120, s = 50 + R(i * 7) * 60;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0xe0b878, 0xd8ac6a, 0xe8c48a][i % 3]), [Math.cos(a) * r, -s * 0.2, -Math.sin(a) * r * 0.7 - 40], scene, { cast: false }); h.scale.set(s, s * 0.32, s * 0.8); }
// ---- road with guard post at the origin ----
ground(80, 2.6, roadT(), 3, [0, 0.4], 0.0);
for (let i = 0; i < 8; i++) palm(-22 + i * 6 + R(i) * 2, -8 - R(i * 3) * 6, 0.9 + R(i * 5) * 0.4, i);
for (let i = 0; i < 14; i++) { const r = add(new THREE.DodecahedronGeometry(0.2 + R(i) * 0.3), toon(0xb89060), [-8 + i * 1.3, 0.05, -2.2 - R(i * 2) * 2]); r.scale.y = 0.5; }
{ // mud-brick watch tower + barrier (raised) at x 1.8
  tbox(2.0, 3.6, 2.0, stoneD, [3.4, 1.8, -2.6], scene, 2); for (const dx of [-0.7, 0, 0.7]) tbox(0.45, 0.45, 2.0, stoneD, [3.4 + dx, 3.82, -2.6], scene, 1);
  tbox(0.7, 1.3, 0.12, woodD, [3.4, 0.65, -1.56], scene, 1);
  cyl(0.09, 0.1, 1.5, wood, [1.9, 0.75, -0.7], scene, 8); const bar = new THREE.Group(); bar.position.set(1.9, 1.35, -0.7); scene.add(bar);
  const bm = tbox(3.4, 0.12, 0.12, toon(0xc83a2e), [1.6, 0, 0], bar, 1); bar.rotation.z = 1.2;
  for (let i = 0; i < 3; i++) tbox(0.36, 0.13, 0.13, toon(0xf4efe4), [0.6 + i * 1.0, 0, 0], bar, 1);
}
// ---- PALACE: throne hall with columns, glazed frieze, dais + throne ----
{ const X = (x) => S.PALACE[0] + x, Z = (z) => S.PALACE[2] + z;
  ground(16, 12, tileT('#b8a07a', '#e8d8b4'), 2, [X(0), Z(0)], 0.005);
  tbox(16, 6, 0.4, stoneM, [X(0), 3, Z(-3.6)], scene, 2.5);
  add(new THREE.PlaneGeometry(14, 1.2), toon(0xffffff, texOf(friezeT())), [X(0), 4.2, Z(-3.38)], scene, { cast: false });
  add(new THREE.PlaneGeometry(14, 0.9), toon(0xffffff, texOf(friezeT())), [X(0), 1.2, Z(-3.38)], scene, { cast: false });
  for (const x of [-4.2, -2.8, 2.8, 4.2]) { cyl(0.26, 0.3, 5.0, stoneD, [X(x), 2.5, Z(-2.2)], scene, 12); tbox(0.9, 0.35, 0.9, toon(0x5a3a20), [X(x), 5.1, Z(-2.2)], scene, 1); for (const s2 of [-1, 1]) { const b2 = add(new THREE.SphereGeometry(0.22, 10, 8), toon(0xe8c040), [X(x + s2 * 0.32), 5.0, Z(-2.2)]); b2.scale.set(1, 0.8, 1.2); } }
  tbox(3.6, 0.3, 1.6, stoneD, [X(0), 0.15, Z(-2.7)], scene, 1);
  tbox(1.3, 0.55, 0.9, toon(0xb8902a), [X(0), 0.58, Z(-2.75)], scene, 1); tbox(1.3, 1.8, 0.22, toon(0xc8a032), [X(0), 1.2, Z(-3.15)], scene, 1);
  add(new THREE.PlaneGeometry(1.8, 6), toon(0xb8282e), [X(0), 0.012, Z(-0.6)], scene, { cast: false }).rotation.x = -Math.PI / 2;
}
// ---- ROOM: plastered room with window, lamp niche, rug ----
{ const X = (x) => S.ROOM[0] + x, Z = (z) => S.ROOM[2] + z;
  ground(10, 8, tileT('#c8503a', '#e8d4a8'), 2, [X(0), Z(0)], 0.005);
  const pl = toon(0xffffff, texOf(plasterT('#f0e2c4')));
  tbox(10, 4, 0.3, pl, [X(0), 2, Z(-2.6)], scene, 3); tbox(0.3, 4, 8, pl, [X(-3.6), 2, Z(0.6)], scene, 3); tbox(0.3, 4, 8, pl, [X(3.6), 2, Z(0.6)], scene, 3);
  add(new THREE.PlaneGeometry(9.6, 0.5), toon(0xffffff, texOf(friezeT())), [X(0), 3.3, Z(-2.43)], scene, { cast: false });
  add(new THREE.PlaneGeometry(1.4, 1.2), toon(0x7ab8e8), [X(1.8), 2.0, Z(-2.44)], scene, { cast: false });
  tbox(1.6, 0.12, 0.12, wood, [X(1.8), 2.65, Z(-2.4)], scene, 1); tbox(1.6, 0.12, 0.2, wood, [X(1.8), 1.36, Z(-2.38)], scene, 1);
  for (const dx of [-0.75, 0.75]) tbox(0.12, 1.4, 0.12, wood, [X(1.8 + dx), 2.0, Z(-2.4)], scene, 1);
  tbox(0.7, 0.08, 0.3, wood, [X(-1.8), 1.6, Z(-2.32)], scene, 1); const lamp = add(new THREE.SphereGeometry(0.12, 10, 8), toon(0xc87a3a), [X(-1.8), 1.72, Z(-2.3)]); lamp.scale.set(1.4, 0.7, 1);
  add(new THREE.ConeGeometry(0.05, 0.16, 6), new THREE.MeshBasicMaterial({ color: 0xffb030 }), [X(-1.68), 1.84, Z(-2.3)], scene, { cast: false });
  const rug = add(new THREE.PlaneGeometry(3.4, 2.2), toon(0xffffff, texOf(friezeT())), [X(0), 0.012, Z(0.2)], scene, { cast: false }); rug.rotation.x = -Math.PI / 2;
  for (const s2 of [-1, 1]) { const pot = add(new THREE.SphereGeometry(0.35, 12, 10), toon(0xb8643a), [X(s2 * 2.9), 0.35, Z(-1.9)]); pot.scale.y = 1.2; }
}
// ---- MILETUS: white houses with blue doors, harbour sea, colonnade ----
{ const X = (x) => S.MILETUS[0] + x, Z = (z) => S.MILETUS[2] + z;
  ground(30, 14, blockT('#e8dcc0'), 2, [X(0), Z(0)], 0.005);
  const wh = toon(0xffffff, texOf(plasterT('#f8f4ea')));
  const house = (x, z, w, h, d, door) => { tbox(w, h, d, wh, [X(x), h / 2, Z(z)], scene, 3); tbox(w + 0.2, 0.18, d + 0.2, toon(0xd8c8a8), [X(x), h + 0.09, Z(z)], scene, 1);
    if (door) tbox(0.8, 1.6, 0.06, toon(0x2a6ac8), [X(x + door), 0.8, Z(z + d / 2 + 0.03)], scene, 1);
    tbox(0.6, 0.6, 0.06, toon(0x2a6ac8), [X(x - w * 0.25), h * 0.65, Z(z + d / 2 + 0.03)], scene, 1); };
  house(-3.6, -3.2, 3.2, 3.2, 2.4, 0.6); house(0.2, -4.0, 3.6, 4.2, 2.4, -0.6); house(4.0, -3.0, 3.0, 2.8, 2.4, 0.5); house(-8, -4, 3.4, 3.6, 2.6, 0.4); house(8.2, -4.2, 3.6, 3.8, 2.6, 0);
  for (const x of [-1.6, 1.6]) cyl(0.18, 0.2, 3.0, toon(0xf4efe4), [X(x), 1.5, Z(-2.3)], scene, 12);
  tbox(4.0, 0.3, 0.6, toon(0xf4efe4), [X(0), 3.15, Z(-2.3)], scene, 1);
  ground(400, 60, (() => { const [c, g] = cvs(128, 128); g.fillStyle = '#2a8ac8'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(R(i) * 128, R(i * 3) * 128, 18, 2); } return c; })(), 8, [X(0), Z(-40)], 0.01);
  for (const px of [-6.5, -4.2, 4.2, 6.5]) add(new THREE.CylinderGeometry(0.25, 0.18, 0.5, 10), toon(0xb8643a), [X(px), 0.25, Z(-1.6)]);
  for (let i = 0; i < 4; i++) { const h = add(new THREE.SphereGeometry(1, 16, 10), toon(0x8aa860), [X(-30 + i * 20), -6, Z(-70)], scene, { cast: false }); h.scale.set(22, 14, 10); }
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

const fxDraw = { sun: [240, 240, (p) => C.drawSun(p)], moon: [240, 240, (p) => C.drawMoon(p)], cat: [320, 300, (p, t, a) => C.drawCat(p, t, a)], banner: [300, 600, (p, t, a) => C.drawBanner(p, t, a)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], heart: [200, 200, (p, t) => C.drawHeart(p, t)], zzz: [300, 300, (p, t) => C.drawZzz(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };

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
