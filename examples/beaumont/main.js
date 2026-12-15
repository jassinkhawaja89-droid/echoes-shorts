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

// ---------- world: Mackinac Island 1822 (shore, trading post, canoes, fort) + the fort surgery ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 10, [0, 0], 0);
// sandy shore strip + the lake (Straits of Mackinac) behind it
ground(120, 5, PT.sand(), 4, [0, -6.5], 0.01);
const waterTex = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#2f86b0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(220,240,250,.5)'; g.lineWidth = 3;
  for (let i = 0; i < 18; i++) { const x = (i * 53) % 256, y = (i * 97) % 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return cv; };
ground(3000, 1500, waterTex(), 8, [0, -759], 0.02);
// distant blue islands across the strait
for (let i = 0; i < 6; i++) { const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x5a7a8a, 0x6a8a9a, 0x527484][i % 3]), [-260 + i * 110 + R(i) * 40, -4, -330 - R(i * 3) * 120], scene, { cast: false }); h.scale.set(90 + R(i) * 60, 22 + R(i * 2) * 16, 40); }
// birch-bark canoes pulled up on the sand
{
  const birch = toon(0xffffff, texOf((() => { const [cv, g] = PT.canvas(128, 64); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#3a3030'; for (let i = 0; i < 14; i++) g.fillRect((i * 37) % 128, (i * 23) % 64, 10 + (i % 3) * 6, 2); return cv; })()));
  const gun = toon(0x7a4a2a);
  const canoe = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const h = add(new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), birch, [0, 0.42, 0], g); h.scale.set(2.6, 0.42, 0.48);
    const r = add(new THREE.TorusGeometry(1, 0.05, 6, 24), gun, [0, 0.42, 0], g); r.rotation.x = Math.PI / 2; r.scale.set(2.6, 0.48, 1);
    for (const s of [-1, 1]) { const e = add(new THREE.ConeGeometry(0.12, 0.6, 6), birch, [s * 2.55, 0.62, 0], g); e.rotation.z = -s * 0.5; } };
  canoe(-3.5, -5.2, 0.15); canoe(2.2, -5.8, -0.1); canoe(6.5, -5.0, 0.3); canoe(-9, -5.6, -0.2);
}
// American Fur Company trading post (clapboard store, porch, sign) on the left
{
  const g = new THREE.Group(); g.position.set(-7, 0, -0.5); g.rotation.y = 0.55; scene.add(g);
  const wb = toon(0xffffff, texOf(PT.weatherboard('#e8dcc0'))), rf = toon(0xffffff, texOf(PT.planks('#5a4a40', 5, true)));
  tbox(7, 5, 5, wb, [0, 2.5, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(0.2, 3.6, 7.6, rf, [s * 1.5, 6.0, 0], g, 2); r.rotation.z = s * 1.0; r.rotation.y = Math.PI / 2; }
  { const r1 = tbox(7.6, 0.2, 3.2, rf, [0, 6.05, 1.3], g, 2); r1.rotation.x = 0.75; const r2 = tbox(7.6, 0.2, 3.2, rf, [0, 6.05, -1.3], g, 2); r2.rotation.x = -0.75; }
  const gab = new THREE.Shape(); gab.moveTo(-3.5, 0); gab.lineTo(3.5, 0); gab.lineTo(0, 2.1); gab.closePath();
  for (const x of [-3.5, 3.5]) { const m = add(new THREE.ShapeGeometry(gab), wb, [x, 5, 0], g); m.rotation.y = Math.PI / 2; m.material.side = THREE.DoubleSide; }
  tbox(1.2, 2.2, 0.1, toon(0x4a3a2e), [0.8, 1.1, 2.53], g, 1);
  for (const x of [-2.2, 2.4]) tbox(0.9, 1.0, 0.08, toon(0x2b3240), [x, 2.0, 2.53], g, 1);
  const sg = add(new THREE.PlaneGeometry(4.2, 0.8), toon(0xffffff, texOf(PT.sign('AMERICAN FUR CO.', '#2a3a5a', '#f4e8c8'))), [0, 3.7, 2.56], g, { cast: false });
  // fur bales and a barrel by the door
  for (let i = 0; i < 3; i++) tbox(0.8, 0.5, 0.6, toon(0x6a4a30), [2.6 + (i % 2) * 0.2, 0.25 + Math.floor(i / 2) * 0.5, 3.3], g, 1);
  cyl(0.35, 0.35, 0.9, toon(0xffffff, texOf(PT.planks('#8a5a34', 6, true))), [-2.4, 0.45, 3.2], g, 12);
}
// Fort Mackinac: whitewashed stone wall with a blockhouse up on the bluff (right) + the woodpile by its gate
{
  const st = toon(0xffffff, texOf(PT.stone('#e8e4da')));
  tbox(30, 4.5, 1.2, st, [24, 2.25, 0.5], scene, 2);
  const bh = new THREE.Group(); bh.position.set(14, 0, 0.5); scene.add(bh);
  tbox(3.6, 4.8, 3.6, st, [0, 2.4, 0], bh, 2); tbox(4.2, 2.2, 4.2, toon(0xffffff, texOf(PT.planks('#9a8a74', 6))), [0, 5.9, 0], bh, 2);
  add(new THREE.ConeGeometry(3.3, 1.6, 4), toon(0x5a4a40), [0, 7.8, 0], bh).rotation.y = Math.PI / 4;
  cyl(0.05, 0.05, 5, toon(0xd8d8d0), [0, 10.5, 0], bh, 5);
  const flag = add(new THREE.PlaneGeometry(1.6, 1.0), toon(0xffffff, texOf((() => { const [cv, g] = PT.canvas(96, 60); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f4f0e8' : '#b82a2a'; g.fillRect(0, i * 60 / 7, 96, 60 / 7 + 1); } g.fillStyle = '#2a3a7a'; g.fillRect(0, 0, 40, 30); return cv; })())), [0.85, 12.4, 0], bh, { cast: false });
  flag.material.side = THREE.DoubleSide;
  tbox(3, 3.2, 0.3, toon(0x5a3a22), [20, 1.6, 1.15], scene, 1); // gate
  // woodpile + chopping block in front of the wall
  const C = S.CHOP, lg = toon(0xffffff, texOf(PT.bark()));
  const lw = toon(0x8a5a34), le = toon(0xe8c890);
  for (let i = 0; i < 9; i++) { const row = i < 4 ? 0 : i < 7 ? 1 : 2, x = C[0] - 2.6, y = 0.17 + row * 0.3, z = C[2] - 1.7 + (i - [0, 4, 7][row]) * 0.34 + row * 0.17; const l = cyl(0.16, 0.16, 1.6, lw, [x, y, z], scene, 10); l.rotation.z = Math.PI / 2; for (const s of [-1, 1]) { const e = add(new THREE.CircleGeometry(0.15, 12), le, [x + s * 0.81, y, z], scene); e.rotation.y = s * Math.PI / 2; } }
  cyl(0.26, 0.28, 0.7, lw, [C[0] + 0.8, 0.35, C[2] + 0.8], scene, 12); { const top = add(new THREE.CircleGeometry(0.26, 16), le, [C[0] + 0.8, 0.702, C[2] + 0.8], scene); top.rotation.x = -Math.PI / 2; }
}
// old Alexis's log cabin in Quebec (far away, golden light)
{
  const g = new THREE.Group(); g.position.set(...S.CABIN); scene.add(g);
  const logs = toon(0xffffff, texOf(PT.planks('#8a5a34', 7))), roof = toon(0xffffff, texOf(PT.planks('#5a4030', 5, true)));
  tbox(6, 3, 4.5, logs, [0, 1.5, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(6.6, 0.2, 3.0, roof, [0, 3.65, s * 1.2], g, 2); r.rotation.x = s * 0.6; }
  const gab = new THREE.Shape(); gab.moveTo(-3, 0); gab.lineTo(3, 0); gab.lineTo(0, 1.6); gab.closePath();
  for (const z of [-2.25, 2.25]) add(new THREE.ShapeGeometry(gab), logs, [0, 3, z], g).material.side = THREE.DoubleSide;
  tbox(1.1, 2.0, 0.1, toon(0x5a3a22), [0.8, 1.0, 2.27], g, 1);
  tbox(0.9, 0.8, 0.08, toon(0xf0c060), [-1.6, 1.8, 2.27], g, 1);
  tbox(0.8, 2.2, 0.8, toon(0xffffff, texOf(PT.stone('#8a8478'))), [-2.4, 3.7, -0.8], g, 1);
}
// the surgery inside the fort: whitewashed walls, plank floor, window, shelf of bottles, side table
{
  const k = S.CLINIC, g = new THREE.Group(); g.position.set(k[0], 0, k[2]); scene.add(g);
  ground(9, 7, PT.planks('#9a7048', 6), 2, [k[0], k[2]], 0.02);
  const wall = toon(0xffffff, texOf(PT.plainWall('#ece6d6')));
  tbox(9, 4, 0.2, wall, [0, 2, -2.2], g, 2); tbox(0.2, 4, 6, wall, [-4.3, 2, 0.6], g, 2); tbox(0.2, 4, 6, wall, [4.3, 2, 0.6], g, 2);
  tbox(9, 0.25, 0.3, toon(0x6a4a2e), [0, 3.9, -2.05], g, 1);
  for (const x of [-3, -1, 1, 3]) tbox(0.25, 0.25, 6, toon(0x6a4a2e), [x, 3.85, 0.6], g, 1);
  // window with blue sky
  tbox(1.3, 1.2, 0.06, toon(0x9ad0f0), [-1.6, 2.3, -2.08], g, 1); tbox(1.45, 0.1, 0.1, toon(0x6a4a2e), [-1.6, 2.3, -2.04], g, 1); tbox(0.1, 1.3, 0.1, toon(0x6a4a2e), [-1.6, 2.3, -2.04], g, 1);
  tbox(1.5, 0.12, 0.2, toon(0x6a4a2e), [-1.6, 1.65, -2.0], g, 1);
  // shelf with bottles on the back wall (right)
  const wd = toon(0xffffff, texOf(PT.planks('#7a5232', 4)));
  for (const y of [1.6, 2.3]) tbox(2.0, 0.08, 0.35, wd, [2.2, y, -1.95], g, 1);
  for (let i = 0; i < 5; i++) for (const y of [1.6, 2.3]) cyl(0.07, 0.08, 0.3, toon([0x6a3a2a, 0x3a6a4a, 0x4a4a8a, 0x8a6a2a][(i + (y > 2 ? 1 : 0)) % 4]), [1.45 + i * 0.38, y + 0.19, -1.92], g, 8);
  // side table against the back wall with a candle, ink pot and papers
  tbox(1.6, 0.08, 0.7, wd, [0.4, 0.85, -1.75], g, 1); for (const x of [-0.3, 1.1]) for (const z of [-2.0, -1.5]) tbox(0.07, 0.85, 0.07, wd, [x, 0.42, z], g, 1);
  cyl(0.04, 0.04, 0.25, toon(0xf4f0e0), [0.0, 1.02, -1.75], g, 6); tbox(0.4, 0.02, 0.3, toon(0xf4efe0), [0.6, 0.9, -1.7], g, 1); cyl(0.06, 0.07, 0.1, toon(0x2a2a3a), [0.95, 0.94, -1.8], g, 8);
}
// pines
const pineMats = [toon(0x2f6a44), toon(0x3a7a4e), toon(0x2a5e3e)], trunk = toon(0x6a4a30);
const pine = (x, z, s = 1, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.25, 0.35, 3, trunk, [0, 1.5, 0], g, 7);
  for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(2.4 - k * 0.5, 2.8, 9), pineMats[(i + k) % 3], [0, 3 + k * 1.7, 0], g);
};
{
  const avoid = [[0, 2, 9], [-7, -0.5, 7], [12, 4, 9], [S.CABIN[0], S.CABIN[2] + 4, 9], [24, 0.5, 4]];
  let i = 0;
  for (let x = -70; x <= 70; x += 6) for (let z = -3; z <= 40; z += 6) {
    const jx = x + (R(x + z * 7) - 0.5) * 4, jz = z + (R(x * 3 - z) - 0.5) * 4;
    if (R(x * 1.7 + z * 0.3) < 0.72) continue;
    if (jz < -3) continue;
    if (avoid.some(([ax, az, r]) => (jx - ax) ** 2 + (jz - az) ** 2 < r * r)) continue;
    if (jz > 3 && jz < 30 && jx > -12 && jx < 22) continue; // open meadow where the cameras stand
    pine(jx, jz, 0.9 + 0.6 * R(i * 3), i++);
  }
  // pines behind the fort wall on the bluff
  for (let j = 0; j < 10; j++) pine(10 + j * 3.2 + R(j) * 1.5, -3.5 - R(j * 5) * 2.5, 1 + 0.4 * R(j * 2), j);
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
    c = { id, cv, g, tex, mesh, pen: C.newPen(g), key: '', blob: kind === 'fx' ? null : mkBlob() };
    cards.set(id, c);
  }
  return c;
};
const herdPool = [];
const q = (v, k = 100) => Math.round(v * k) / k;
const keyOf = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? q(v) : v));

const fxDraw = { smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], bang: [500, 500, (p, t) => C.drawBang(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], chip: [200, 200, (p, t, a) => C.drawChip(p, t, a)], hic: [400, 300, (p, t, a) => C.drawHic(p, t, a)], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], clock: [300, 300, (p, t, a) => C.drawClock(p, t, a)] };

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
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.col ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = true; placeCard(cc.mesh, a.pos, false, 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
      continue;
    }
    const cc = getCard(a.id, a.kind);
    const key = keyOf([a.who, a.opts]);
    if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, 600, 1000); C.drawPerson(cc.pen, OUTFIT[a.who], a.opts); cc.tex.needsUpdate = true; }
    const flip = a.flip !== undefined ? a.flip : false;
    const hs = hashId(a.id);
    const sway = 0.022 * Math.sin(FR * 0.09 + hs) + 0.008 * Math.sin(FR * 0.23 + hs * 2);
    cc.mesh.visible = true; placeCard(cc.mesh, a.pos, flip, a.scale || 1, (a.roll || 0) + sway, 0.012 * Math.sin(FR * 0.15 + hs));
    if (cc.blob) { cc.blob.visible = !a.noBlob; cc.blob.position.set(a.pos[0], a.pos[1] + 0.03, a.pos[2]); cc.blob.scale.setScalar((a.scale || 1) * 0.9); }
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
