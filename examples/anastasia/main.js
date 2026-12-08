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

// ---------- world: hospital ward (WARD), courtroom (COURT), Virginia house (HOUSE), DNA lab (LAB), factory (FACT) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const tileTex = (a = '#e8ece8', b = '#cfd8d4', n = 8) => { const [cv, g] = PT.canvas(256, 256); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); }
  g.strokeStyle = 'rgba(80,90,90,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 256 / n, 0); g.lineTo(i * 256 / n, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 256 / n); g.lineTo(256, i * 256 / n); g.stroke(); } return cv; };
const room = (B, w, d, h, wallMat, floorMat) => {
  const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(w, 0.1, d + 2, floorMat, [X(0), -0.04, Z(1)], scene, 2);
  tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(-d / 2)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, h, d + 2, wallMat, [X(s * w / 2), h / 2, Z(1)], scene, 2);
  tbox(w, 0.2, d + 2, toon(0xe8e4dc), [X(0), h, Z(1)], scene, 2);
  return [X, Z];
};
const iron = toon(0x5a6a7a), white = toon(0xf0f0ec);
// ---- ward: pale tiled walls, two iron beds, tall window, door ----
{ const [X, Z] = room(S.WARD, 10, 8, 3.8, toon(0xffffff, texOf(tileTex('#dfe8e2', '#c8d6cc'), [1, 1])), toon(0xffffff, texOf(PT.planks('#9a7a5a', 8))));
  tbox(10, 1.2, 0.05, toon(0x7a9a8a), [X(0), 0.6, Z(-3.88)], scene, 2);
  for (const bx of [-3.2, 3.2]) { const g = new THREE.Group(); g.position.set(X(bx), 0, Z(-2.9)); scene.add(g);
    for (const [x, z, hh] of [[-0.5, -0.95, 1.1], [0.5, -0.95, 1.1], [-0.5, 0.95, 0.8], [0.5, 0.95, 0.8]]) cyl(0.04, 0.04, hh, iron, [x, hh / 2, z], g, 6);
    tbox(1.04, 0.05, 0.05, iron, [0, 1.08, -0.95], g, 1); tbox(1.04, 0.05, 0.05, iron, [0, 0.78, 0.95], g, 1);
    tbox(0.96, 0.18, 1.9, white, [0, 0.55, 0], g, 1); tbox(0.98, 0.06, 1.3, toon(0x8aa0c0), [0, 0.67, 0.28], g, 1); tbox(0.6, 0.12, 0.35, white, [0, 0.7, -0.7], g, 1); }
  tbox(1.6, 2.0, 0.06, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(0), 2.0, Z(-3.88)], scene, 1);
  for (const x of [-0.82, 0, 0.82]) tbox(0.08, 2.1, 0.1, toon(0xf4f4f0), [X(x), 2.0, Z(-3.85)], scene, 1);
  tbox(1.7, 0.08, 0.12, toon(0xf4f4f0), [X(0), 2.0, Z(-3.85)], scene, 1);
  tbox(0.06, 2.2, 1.1, toon(0x6a7a6a), [X(-4.88), 1.1, Z(1.5)], scene, 1);
  // small bedside cabinet between the beds and a chair at the wall
  tbox(0.5, 0.7, 0.4, toon(0xe8e4d8), [X(-2.2), 0.35, Z(-3.5)], scene, 1); }
// ---- courtroom: wood panelling, raised judge's bench with papers, railing in front ----
{ const [X, Z] = room(S.COURT, 9, 7, 4.2, toon(0xffffff, texOf(PT.planks('#8a5a34', 8, true))), toon(0xffffff, texOf(PT.parquet())));
  tbox(3.4, 0.5, 2.2, toon(0x6a4020), [X(0), 0.25, Z(-2.4)], scene, 1);
  tbox(3.2, 1.5, 0.9, toon(0xffffff, texOf(PT.planks('#6a3a1e', 6, true))), [X(0), 0.75, Z(-1.55)], scene, 1);
  tbox(3.4, 0.1, 1.0, toon(0x4a2a14), [X(0), 1.55, Z(-1.55)], scene, 1);
  for (let i = 0; i < 4; i++) tbox(0.45, 0.06, 0.35, toon(0xf4efe0), [X(-1.1 + (i % 2) * 0.1), 1.63 + i * 0.06, Z(-1.55)], scene, 1);
  for (let i = 0; i < 6; i++) tbox(0.45, 0.06, 0.35, toon(0xf4efe0), [X(1.2), 1.63 + i * 0.06, Z(-1.5)], scene, 1);
  tbox(1.2, 1.2, 0.05, toon(0x2a3a6a), [X(0), 3.2, Z(-3.38)], scene, 1); add(new THREE.CircleGeometry(0.4, 24), toon(0xd8b84a), [X(0), 3.2, Z(-3.35)], scene, { cast: false });
}
// ---- Virginia house: white clapboard front with porch, columns, steps, trees, lawn ----
{ const X = (x) => S.HOUSE[0] + x, Z = (z) => S.HOUSE[2] + z;
  const clap = toon(0xffffff, texOf(PT.weatherboard('#f0ece4')));
  tbox(12, 5.5, 6, clap, [X(0), 2.75, Z(-6)], scene, 2);
  const rf = add(new THREE.CylinderGeometry(0.01, 8.8, 3.2, 4), toon(0x4a4a52), [X(0), 7.1, Z(-6)]); rf.rotation.y = Math.PI / 4; rf.scale.set(1.0, 1, 0.5);
  tbox(9, 0.35, 2.6, toon(0xffffff, texOf(PT.planks('#9a9a96', 6))), [X(0), 0.18, Z(-1.75)], scene, 2);
  for (const x of [-4.2, -1.4, 1.4, 4.2]) cyl(0.14, 0.14, 2.7, white, [X(x), 1.7, Z(-0.6)], scene, 12);
  tbox(9.4, 0.2, 3.0, toon(0x4a4a52), [X(0), 3.1, Z(-1.7)], scene, 2);
  for (const [x, w] of [[-3, 1.0], [3, 1.0]]) { tbox(w, 1.4, 0.06, toon(0x2a3a4a), [X(x), 1.8, Z(-2.98)], scene, 1); for (const s of [-1, 1]) tbox(0.3, 1.5, 0.06, toon(0x3a5a3a), [X(x + s * 0.68), 1.8, Z(-2.96)], scene, 1); }
  tbox(1.1, 2.1, 0.06, toon(0x7a2a2a), [X(0), 1.4, Z(-2.98)], scene, 1);
  for (let i = 0; i < 2; i++) tbox(2.0, 0.15, 0.4, toon(0xa8a8a4), [X(0), 0.08 + i * 0.13, Z(-0.25 + 0.0) - i * 0.35 + 0.0], scene, 1);
  const tree = (x, z, s) => { cyl(0.25, 0.35, 3 * s, toon(0x5a3a22), [X(x), 1.5 * s, Z(z)], scene, 8); const c = add(new THREE.SphereGeometry(1, 12, 10), toon(0x4a7a3a), [X(x), 3.6 * s, Z(z)]); c.scale.set(2 * s, 1.8 * s, 2 * s); };
  tree(-7.5, -2, 1.3); tree(7.8, -3, 1.4); tree(-12, -10, 1.6); tree(12, -12, 1.5);
  for (let i = 0; i < 8; i++) { const b = add(new THREE.SphereGeometry(0.6, 10, 8), toon(0x3a6a34), [X(-4.6 + i * 1.3 + (i > 3 ? 0.8 : 0)), 0.35, Z(-0.2)]); b.scale.set(1, 0.7, 0.7); if (Math.abs(-4.6 + i * 1.3 + (i > 3 ? 0.8 : 0)) < 1.4) b.visible = false; } }
// ---- DNA lab: white tiles, counter with microscope, tube racks, shelves ----
{ const [X, Z] = room(S.LAB, 8, 6, 3.4, toon(0xffffff, texOf(tileTex('#f2f4f6', '#dde4ea'), [1, 1])), toon(0xffffff, texOf(tileTex('#c8ccd0', '#b4bac0', 6))));
  tbox(6, 0.9, 0.8, toon(0xdde2e8), [X(0), 0.45, Z(-2.55)], scene, 1); tbox(6.1, 0.06, 0.9, toon(0x3a4a5a), [X(0), 0.93, Z(-2.55)], scene, 1);
  { const m = new THREE.Group(); m.position.set(X(-1.8), 0.96, Z(-2.55)); scene.add(m); tbox(0.4, 0.06, 0.3, toon(0x2a2a30), [0, 0.03, 0], m, 1); tbox(0.08, 0.55, 0.08, toon(0x2a2a30), [0, 0.3, -0.1], m, 1);
    const tb = cyl(0.06, 0.06, 0.4, toon(0x2a2a30), [0, 0.5, 0.02], m, 10); tb.rotation.x = 0.4; tbox(0.24, 0.03, 0.2, toon(0x8a8a90), [0, 0.22, 0.05], m, 1); }
  for (let i = 0; i < 6; i++) cyl(0.03, 0.03, 0.18, toon([0xd84a6a, 0x4a8ad8, 0xe8c040][i % 3]), [X(1.4 + i * 0.12), 1.06, Z(-2.5)], scene, 8);
  tbox(0.9, 0.06, 0.22, toon(0x8a8a90), [X(1.7), 1.0, Z(-2.5)], scene, 1);
  for (const y of [1.9, 2.5]) { tbox(3.4, 0.05, 0.3, toon(0xc8ccd0), [X(0.5), y, Z(-2.85)], scene, 1); for (let i = 0; i < 7; i++) cyl(0.08, 0.08, 0.28, toon([0x8ac8a8, 0xd8b84a, 0xa8b8e8][i % 3]), [X(-1 + i * 0.45), y + 0.17, Z(-2.85)], scene, 10); }
  tbox(1.2, 0.8, 0.05, toon(0x1e2a3a, null, { emissive: 0x0a2a3a }), [X(-0.4), 2.3, Z(-2.88)], scene, 1); }
// ---- factory: brick walls, two turning gears, a conveyor table with crates ----
const gears = [], crates = [];
{ const [X, Z] = room(S.FACT, 9, 6, 4.4, toon(0xffffff, texOf(PT.brick('#8a4a34'))), toon(0xffffff, texOf(PT.plainWall('#6a6460'))));
  const gear = (x, y, r, dir) => { const g = new THREE.Group(); g.position.set(X(x), y, Z(-2.75)); scene.add(g); const m = toon(0x6a6a70);
    const d = cyl(r, r, 0.2, m, [0, 0, 0], g, 24); d.rotation.x = Math.PI / 2; const hub = cyl(r * 0.25, r * 0.25, 0.3, toon(0x3a3a40), [0, 0, 0.05], g, 12); hub.rotation.x = Math.PI / 2;
    const n = Math.round(r * 14); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, t = tbox(0.2, r * 0.22, 0.2, m, [Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08, 0], g, 1); t.rotation.z = a - Math.PI / 2; }
    gears.push([g, dir / r]); };
  gear(-2.2, 2.8, 1.0, 1); gear(-0.37, 3.2, 0.62, -1); gear(2.6, 2.6, 0.8, 1);
  tbox(5.5, 0.12, 0.9, toon(0x2a2a2e), [X(0.4), 0.9, Z(-1.75)], scene, 1);
  for (const x of [-2.1, 2.9]) for (const z of [-2.1, -1.4]) tbox(0.1, 0.85, 0.1, toon(0x4a4a50), [X(x), 0.42, Z(z)], scene, 1);
  for (const x of [-2.25, 3.05]) { const r = cyl(0.12, 0.12, 0.9, toon(0x5a5a60), [X(x), 0.96, Z(-1.75)], scene, 10); r.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 5; i++) crates.push(tbox(0.5, 0.36, 0.5, toon(0xffffff, texOf(PT.planks('#c89a5a', 4))), [0, 1.14, Z(-1.75)], scene, 1));
  for (const x of [-3, 0.5, 3.5]) { cyl(0.02, 0.02, 1.0, toon(0x2a2a2a), [X(x), 3.9, Z(-0.5)], scene, 4); const sh = add(new THREE.ConeGeometry(0.4, 0.3, 14, 1, true), toon(0x3a5a4a), [X(x), 3.3, Z(-0.5)]); sh.material.side = THREE.DoubleSide;
    add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe0a0 }), [X(x), 3.2, Z(-0.5)], scene, { cast: false }); } }
const fxDraw = { speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], crown: [300, 220, (p) => C.drawCrownFx(p)],
  dna: [300, 600, (p, t) => C.drawDNA(p, t)], result: [360, 300, (p, t, a) => C.drawResult(p, t, a)], cat: [400, 400, (p, t, a) => C.drawCat(p, t, a)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  for (const [g, k] of gears) g.rotation.z = ws.gear * k;
  crates.forEach((c, i) => { const x = -2.0 + ((ws.belt + i * 1.0) % 5.0); c.position.x = S.FACT[0] + x; c.visible = x < 2.8; });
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
