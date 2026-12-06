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

// ---------- world: hills of Zappolino (FIELD at origin), Bologna walls + well (GATE), poet's study (STUDY), Modena town hall (MUSE) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const road = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a878'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(110,80,40,.14)' : 'rgba(255,245,220,.2)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 7, 2 + R(i * 9) * 4); } return c; };
const fresco = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#d89a6a'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c8885a'; g.fillRect(0, 180, 256, 76); g.strokeStyle = '#8a4a2a'; g.lineWidth = 6; g.strokeRect(20, 24, 216, 140); g.fillStyle = '#e8c890'; g.fillRect(26, 30, 204, 128); g.fillStyle = '#6a9a6a'; g.beginPath(); g.moveTo(26, 158); g.quadraticCurveTo(120, 80, 230, 158); g.fill(); g.fillStyle = '#7ab0d8'; g.fillRect(26, 30, 204, 40); g.fillStyle = '#8a4a2a'; g.fillRect(0, 176, 256, 6); return c; };
const bookTex = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#5a3a24'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) { let x = 6; while (x < 250) { const w = 10 + R(x + r * 31) * 16, h = 40 + R(x * 3 + r) * 16; g.fillStyle = ['#8a2a2a', '#2a4a7a', '#3a6a3a', '#a8843a', '#6a3a6a'][Math.floor(R(x + r) * 5)]; g.fillRect(x, r * 64 + 60 - h, w, h); g.fillStyle = 'rgba(255,230,160,.5)'; g.fillRect(x + 2, r * 64 + 60 - h + 8, w - 4, 3); x += w + 2; } g.fillStyle = '#3a2416'; g.fillRect(0, r * 64 + 58, 256, 6); } return c; };

ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
// FIELD: rolling hills, cypresses and oaks
const cyp = [toon(0x2f5a3a), toon(0x3a6a44)], oak = [toon(0x5a8a44), toon(0x4a7a3e)], trunk = toon(0x5a3a24);
const cypress = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); cyl(0.12, 0.16, 0.8, trunk, [0, 0.4, 0], g, 6); const c = add(new THREE.SphereGeometry(0.7, 10, 8), cyp[i % 2], [0, 2.6, 0], g); c.scale.set(1, 3.0, 1); };
const oakT = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); cyl(0.2, 0.3, 2.4, trunk, [0, 1.2, 0], g, 7); add(new THREE.SphereGeometry(1.6, 12, 9), oak[i % 2], [0, 3.1, 0], g); add(new THREE.SphereGeometry(1.1, 10, 8), oak[(i + 1) % 2], [1.0, 2.8, 0.3], g); };
for (let i = 0; i < 14; i++) cypress(-14 + i * 2.3 + (R(i) - 0.5), -9 - R(i * 3) * 4, 0.9 + R(i * 5) * 0.5, i);
for (let i = 0; i < 5; i++) oakT(-12 + i * 6.5, -15 - R(i) * 4, 1.2, i);
for (let i = 0; i < 12; i++) { const a = Math.PI * 0.05 + (i / 11) * Math.PI * 0.9, r = 260 + R(i * 3) * 120, s = 60 + R(i * 7) * 60;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x7a9a5a, 0x8aa462, 0x6a8a4e][i % 3]), [Math.cos(a) * r, -s * 0.15, -Math.sin(a) * r * 0.7 - 40], scene, { cast: false }); h.scale.set(s, s * 0.45, s * 0.8); }
// ---- GATE: Bologna's brick walls, gate tower and a stone well outside ----
const GATE = S.GATE;
{ const X = (x) => GATE[0] + x, Z = (z) => GATE[2] + z;
  ground(60, 16, road(), 3, [X(0), Z(1)], 0.004);
  const brick = toon(0xffffff, texOf(PT.brick('#b05a3a'))), brickD = toon(0xffffff, texOf(PT.brick('#9a4a30')));
  tbox(60, 6, 1.2, brick, [X(0), 3, Z(-9)], scene, 2);
  for (let x = -29; x <= 29; x += 1.6) tbox(0.9, 0.9, 1.3, brick, [X(x), 6.45, Z(-9)], scene, 1);
  // gate tower with an arch
  const gt = new THREE.Group(); gt.position.set(X(5.5), 0, Z(-8.4)); scene.add(gt);
  tbox(2.2, 10, 2.4, brickD, [-2.6, 5, 0], gt, 2); tbox(2.2, 10, 2.4, brickD, [2.6, 5, 0], gt, 2); tbox(7.4, 3.5, 2.4, brickD, [0, 8.25, 0], gt, 2);
  for (let x = -3.3; x <= 3.3; x += 1.1) tbox(0.7, 0.9, 2.5, brickD, [x, 10.45, 0], gt, 1);
  tbox(3.0, 6.5, 0.2, toon(0x4a3020), [0, 3.25, 0.9], gt, 1);
  for (let i = 0; i < 5; i++) tbox(0.08, 6.4, 0.1, toon(0x2a1c14), [-1.2 + i * 0.6, 3.25, 1.02], gt, 1);
  // tall towers inside the city
  for (const [x, h] of [[-8, 16], [-3, 22], [12, 18]]) tbox(2.2, h, 2.2, brickD, [X(x), h / 2, Z(-16)], scene, 2);
  // the well: stone ring, two posts, crossbar, rope
  const W = S.WELL, st = toon(0xffffff, texOf(PT.stone('#a8a090')));
  const ring = add(new THREE.CylinderGeometry(0.48, 0.52, 0.8, 18, 1, true), st, [W[0], 0.4, W[2]]); ring.material.side = THREE.DoubleSide;
  cyl(0.46, 0.46, 0.05, toon(0x1a2030), [W[0], 0.72, W[2]], scene, 18);
  const lip = add(new THREE.TorusGeometry(0.5, 0.06, 6, 24), st, [W[0], 0.8, W[2]]); lip.rotation.x = Math.PI / 2;
  const wd = toon(0x6a4a2a);
  for (const s of [-1, 1]) tbox(0.1, 1.9, 0.1, wd, [W[0] + s * 0.55, 0.95, W[2] - 0.15], scene, 1);
  tbox(1.25, 0.1, 0.1, wd, [W[0], 1.85, W[2] - 0.15], scene, 1);
  cyl(0.01, 0.01, 0.8, toon(0xc8b080), [W[0], 1.45, W[2] - 0.15], scene, 4);
  for (let i = 0; i < 6; i++) cypress(X(-12 + i * 5 + R(i) * 2), Z(-6.5 - R(i * 7)), 0.8, i);
}
// ---- STUDY: 1600s poet's study ----
const STUDY = S.STUDY;
{ const X = (x) => STUDY[0] + x, Z = (z) => STUDY[2] + z;
  tbox(10, 0.1, 10, toon(0xffffff, texOf(PT.planks('#8a5a34', 6))), [X(0), -0.04, Z(2)], scene, 2);
  const wall = toon(0xffffff, texOf(PT.plainWall('#e8d4b0')));
  tbox(10, 3.6, 0.2, wall, [X(0), 1.8, Z(-2.4)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, 3.6, 10, wall, [X(s * 3.8), 1.8, Z(2)], scene, 2);
  tbox(10, 0.2, 10, toon(0xb89870), [X(0), 3.6, Z(2)], scene, 2);
  tbox(2.6, 2.6, 0.4, toon(0xffffff, texOf(bookTex())), [X(-2.1), 1.3, Z(-2.15)], scene, 2.6);
  tbox(1.2, 1.4, 0.06, toon(0xbfe0f4, null, { emissive: 0x7a9ab0 }), [X(1.6), 2.0, Z(-2.28)], scene, 1);
  for (const dx of [-0.62, 0.62]) tbox(0.1, 1.5, 0.1, toon(0x5a3a24), [X(1.6 + dx), 2.0, Z(-2.25)], scene, 1);
  // writing lectern to the poet's right, behind him
  const L = new THREE.Group(); L.position.set(X(0.85), 0, Z(-0.85)); scene.add(L);
  const lw = toon(0x6a4228); tbox(0.12, 0.95, 0.12, lw, [0, 0.47, 0], L, 1); tbox(0.6, 0.06, 0.45, lw, [0, 0.02, 0], L, 1);
  const top = tbox(0.7, 0.05, 0.5, lw, [0, 1.0, 0], L, 1); top.rotation.x = 0.35;
  const pg = tbox(0.55, 0.02, 0.38, toon(0xf4efe0), [0, 1.04, 0.01], L, 1); pg.rotation.x = 0.35;
  cyl(0.04, 0.04, 0.16, toon(0xf4f0e0), [X(-1.4), 1.0, Z(-2.0)], scene, 8);
  tbox(0.5, 0.95, 0.4, lw, [X(-1.4), 0.47, Z(-2.0)], scene, 1);
  add(new THREE.ConeGeometry(0.04, 0.1, 7), new THREE.MeshBasicMaterial({ color: 0xffc040 }), [X(-1.4), 1.14, Z(-2.0)], scene, { cast: false });
}
// ---- MUSE: Modena town hall room with the bucket on show ----
const MUSE = S.MUSE;
{ const X = (x) => MUSE[0] + x, Z = (z) => MUSE[2] + z;
  const marble = (() => { const [c, g] = cvs(256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#b8a890' : '#efe6d6'; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = '#8a7a64'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); return c; })();
  ground(12, 10, marble, 1.6, [X(0), Z(0.5)], 0.004);
  const fw = toon(0xffffff, texOf(fresco()));
  tbox(12, 5, 0.3, fw, [X(0), 2.5, Z(-3.4)], scene, 3);
  for (const s of [-1, 1]) tbox(0.3, 5, 10, fw, [X(s * 5), 2.5, Z(0.5)], scene, 3);
  tbox(12.6, 0.3, 10.6, toon(0x8a5a3a), [X(0), 5.1, Z(0.5)], scene, 2);
  const gold = toon(0xd8b050), mar = toon(0xf0e8da);
  // pedestal + slim display frame
  const PD = [X(-0.05), Z(-0.6)];
  tbox(0.7, 0.12, 0.7, mar, [PD[0], 0.06, PD[1]], scene, 1); cyl(0.24, 0.28, 0.96, mar, [PD[0], 0.6, PD[1]], scene, 16); tbox(0.62, 0.1, 0.62, mar, [PD[0], 1.1, PD[1]], scene, 1);
  for (const [dx, dz] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) tbox(0.025, 0.62, 0.025, gold, [PD[0] + dx, 1.46, PD[1] + dz], scene, 1);
  tbox(0.64, 0.03, 0.64, gold, [PD[0], 1.78, PD[1]], scene, 1);
  add(new THREE.PlaneGeometry(0.4, 0.14), toon(0xffffff, texOf(PT.sign('1325', '#d8b050', '#2a1e18', 256, 90))), [PD[0], 0.8, PD[1] + 0.29], scene, { cast: false });
  // rope barrier posts in front
  for (const dx of [-0.9, 0.9]) { cyl(0.04, 0.06, 0.9, gold, [PD[0] + dx, 0.45, PD[1] + 0.9], scene, 8); add(new THREE.SphereGeometry(0.07, 8, 6), gold, [PD[0] + dx, 0.93, PD[1] + 0.9]); }
  tbox(1.8, 0.05, 0.05, toon(0xa82a2a), [PD[0], 0.84, PD[1] + 0.9], scene, 1);
  // banners of Modena on the back wall
  for (const dx of [-2.6, 2.6]) { tbox(0.9, 2.2, 0.04, toon(0xf0c030), [X(dx), 3.0, Z(-3.2)], scene, 1); tbox(0.9, 1.1, 0.05, toon(0x2a4a9a), [X(dx), 2.45, Z(-3.18)], scene, 1); }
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

const fxDraw = { bucket: [300, 300, (p) => C.drawBucket(p)], banner: [300, 600, (p, t, a) => C.drawBanner(p, t, a)], icon: [300, 300, (p, t, a) => C.drawIcon(p, t, a)], thought: [500, 400, (p, t, a) => C.drawThought(p, t, a)], stampx: [300, 300, (p, t) => C.drawStampX(p, t)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };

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
