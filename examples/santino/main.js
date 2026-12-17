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

// ---------- world: Furuvik-style chimp island (radius 6, top y = 0.5) ringed by a moat; visitor path with a low rail on the +z bank ----------
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const grassT = (base = '#7fa356') => { const [c, g] = cvs(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 320; i++) { g.fillStyle = R(i + 3) > 0.5 ? 'rgba(50,80,30,.2)' : 'rgba(220,240,160,.2)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 3, 7); } return c; };
const rockT = (base = '#a8a294') => { const [c, g] = cvs(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(70,66,60,.45)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); let x = R(i * 5) * 256, y = R(i * 9) * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R(i * 13 + k) - 0.5) * 70; y += 20 + R(i * 7 + k) * 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 200; i++) { g.fillStyle = R(i + 7) > 0.5 ? 'rgba(80,76,66,.18)' : 'rgba(250,245,235,.2)'; g.fillRect(R(i * 3 + 5) * 256, R(i * 7 + 1) * 256, 4 + R(i) * 10, 3 + R(i * 2) * 6); } return c; };
const pathT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#d8ccb4'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = R(i + 9) > 0.5 ? 'rgba(120,100,70,.18)' : 'rgba(255,250,240,.25)'; g.beginPath(); g.arc(R(i * 3 + 2) * 256, R(i * 5 + 3) * 256, 1.5 + R(i) * 3, 0, 6.3); g.fill(); } return c; };
const waterT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#3f8fb8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(200,235,250,.55)'; g.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const x = R(i * 3) * 256, y = R(i * 7) * 256, w = 20 + R(i * 5) * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke(); } return c; };
const ISL = 6, TOP = 0.5, WY = -0.3, BANK = 11;
ground(3000, 3000, grassT('#86a85c'), 6, [0, 0], -2.0);
// outer bank: grass ring at y = TOP from r = BANK outward, rock wall down to the water
{ const g = new THREE.RingGeometry(BANK, 300, 64, 1); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, texOf(grassT('#8ab060'), [60, 60])), [0, TOP, 0], scene, { cast: false });
  const w = new THREE.CylinderGeometry(BANK, BANK, 2.4, 64, 1, true); add(w, toon(0xffffff, texOf(rockT('#9a958a'), [24, 1.5])), [0, TOP - 1.2, 0], scene, { cast: false }); }
// moat water (animated ripples)
const waterTex = texOf(waterT(), [10, 10]);
{ const g = new THREE.CircleGeometry(BANK + 0.05, 64); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, waterTex), [0, WY, 0], scene, { cast: false, recv: true }); }
// island: sloped rocky bank, grass top
{ const s = add(new THREE.CylinderGeometry(ISL, ISL + 1.0, 1.4, 48), toon(0xffffff, texOf(rockT('#b0a890'), [12, 1])), [0, TOP - 0.7, 0], scene, { cast: false });
  const g = new THREE.CircleGeometry(ISL + 0.02, 48); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, texOf(grassT(), [4, 4])), [0, TOP + 0.005, 0], scene, { cast: false });
  const d = new THREE.CircleGeometry(2.2, 24); d.rotateX(-Math.PI / 2); add(d, toon(0xffffff, texOf(pathT(), [1, 1])), [-0.6, TOP + 0.01, 3.3], scene, { cast: false }); }
const rockM = toon(0xffffff, texOf(rockT())), concM = toon(0xffffff, texOf(rockT('#c4c2bc'))), wood = toon(0x8a5a30), woodD = toon(0x5a3a20), metal = toon(0x4a5a4a), stoneMs = [toon(0x9a968c), toon(0x8a8478), toon(0xaaa69a)];
// big boulders on the island (away from the action strip near +z)
for (const [x, z, r] of [[-3.2, -1.5, 1.3], [-1.2, -3.6, 1.0], [3.4, -2.4, 1.2], [0.6, -1.0, 0.8]]) { const m = add(new THREE.DodecahedronGeometry(r, 0), rockM, [x, TOP + r * 0.45, z]); m.scale.set(1.2, 0.8, 1.0); m.rotation.set(R(x) * 3, R(z) * 3, 0); }
// concrete "rock" the chimp breaks pieces from
const CONC = S.CONC;
{ const m = add(new THREE.DodecahedronGeometry(0.75, 0), concM, [CONC[0], TOP + 0.45, CONC[2]]); m.scale.set(1.2, 0.85, 1.0); m.rotation.set(0.4, 0.7, 0.1);
  const m2 = add(new THREE.DodecahedronGeometry(0.45, 0), concM, [CONC[0] + 0.8, TOP + 0.25, CONC[2] - 0.5]); m2.rotation.set(1, 0.2, 0.5); }
// climbing frame: dead tree trunks with ropes
{ const g = new THREE.Group(); g.position.set(-2.4, TOP, -2.4); scene.add(g);
  for (const [x, z, h, rx, rz] of [[0, 0, 4.2, 0.08, 0.05], [1.4, 0.6, 3.6, -0.1, 0.12], [-0.8, 1.0, 3.2, 0.12, -0.1]]) { const t = cyl(0.14, 0.2, h, wood, [x, h / 2, z], g, 8); t.rotation.set(rx, 0, rz); }
  const b = cyl(0.08, 0.08, 2.4, woodD, [0.7, 2.9, 0.3], g, 6); b.rotation.z = Math.PI / 2 - 0.1;
  for (const x of [0.2, 0.9]) cyl(0.025, 0.025, 1.6, toon(0xc8b080), [x, 2.1, 0.3], g, 5); }
// shrubs and a birch on the island
const leafM = [toon(0x4f7f3a), toon(0x5f9046), toon(0x6a9a4a)];
for (const [x, z, s] of [[4.4, 1.0, 1.0], [-4.6, 0.8, 0.9], [2.4, -4.4, 1.1], [-4.0, -3.6, 1.0]]) { const b = add(new THREE.SphereGeometry(0.8 * s, 10, 8), leafM[Math.abs(Math.round(x)) % 3], [x, TOP + 0.5 * s, z]); b.scale.y = 0.75; }
const birch = (x, z, s = 1, y = TOP) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); cyl(0.12, 0.16, 3.2, toon(0xf0ece0), [0, 1.6, 0], g, 8); for (let i = 0; i < 4; i++) tbox(0.26, 0.05, 0.05, toon(0x2a2a2a), [0, 0.5 + i * 0.7, 0.14], g, 1); const c = add(new THREE.SphereGeometry(1.1, 10, 8), leafM[1], [0, 3.6, 0], g); c.scale.y = 1.3; };
birch(3.6, -3.4, 1.0); birch(-1.0, -4.8, 0.9);
// stone piles (count grows with worldAt().pile); pile A left of the chimp spot, pile B right
const PILES = S.PILES, pileStones = [];
PILES.forEach((P, pi) => { for (let i = 0; i < 14; i++) { const layer = i < 7 ? 0 : i < 11 ? 1 : i < 13 ? 2 : 3, a = i * 2.4, r = [0.32, 0.2, 0.1, 0][layer];
  const m = add(new THREE.DodecahedronGeometry(0.075 + R(i + pi * 9) * 0.03, 0), stoneMs[i % 3], [P[0] + Math.cos(a) * r, TOP + 0.06 + layer * 0.1, P[2] + Math.sin(a) * r]); m.rotation.set(R(i) * 3, R(i + 2) * 3, 0); m.scale.y = 0.7; pileStones.push([m, pi, i]); } });
// visitor path on the +z bank: paving ring segment, low rail at r = BANK + 0.3
{ const g = new THREE.RingGeometry(BANK + 0.05, BANK + 3.2, 48, 1, Math.PI * 1.15, Math.PI * 0.7); g.rotateX(-Math.PI / 2); add(g, toon(0xffffff, texOf(pathT(), [12, 12])), [0, TOP + 0.01, 0], scene, { cast: false });
  const RR = BANK + 0.3, H0 = 0.85;
  for (let i = 0; i <= 26; i++) { const a = Math.PI * 0.18 + (Math.PI * 0.64) * i / 26, x = Math.cos(a) * RR, z = Math.sin(a) * RR; cyl(0.03, 0.03, H0, metal, [x, TOP + H0 / 2, z], scene, 6); }
  for (const y of [H0, H0 * 0.5]) { const t = new THREE.TorusGeometry(RR, 0.025, 6, 80, Math.PI * 0.64); t.rotateX(Math.PI / 2); t.rotateY(-Math.PI * 0.18); add(t, metal, [0, TOP + y, 0]); }
  // benches and lamp posts behind the path
  for (const [a, k] of [[0.32, 0], [0.5, 1], [0.68, 2]]) { const an = Math.PI * a, x = Math.cos(an) * (BANK + 4.4), z = Math.sin(an) * (BANK + 4.4);
    const b = new THREE.Group(); b.position.set(x, TOP, z); b.rotation.y = -an + Math.PI / 2 + Math.PI; scene.add(b); tbox(1.6, 0.08, 0.45, wood, [0, 0.45, 0], b, 1); tbox(1.6, 0.4, 0.06, wood, [0, 0.75, -0.2], b, 1); for (const s of [-0.7, 0.7]) tbox(0.08, 0.45, 0.4, woodD, [s, 0.22, 0], b, 1);
    if (k !== 1) { cyl(0.05, 0.06, 3.2, metal, [x + 1.4, TOP + 1.6, z], scene, 6); add(new THREE.SphereGeometry(0.18, 10, 8), toon(0xfff2c0), [x + 1.4, TOP + 3.3, z]); } }
}
// pines and birches around the enclosure, a red Swedish wooden house and far hills
const pineM = [toon(0x2f5a3a), toon(0x3a6a44)];
const pine = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, TOP, z); g.scale.setScalar(s); scene.add(g); cyl(0.15, 0.2, 1.4, woodD, [0, 0.7, 0], g, 6); for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(1.4 - k * 0.35, 1.8, 9), pineM[(i + k) % 2], [0, 1.6 + k * 1.0, 0], g); };
for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2 + R(i) * 0.1, r = 17 + R(i * 3) * 10; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > 9 && Math.abs(x) < 9) continue; if (i % 4 === 0) birch(x, z, 1.1 + R(i) * 0.4); else pine(x, z, 1.2 + R(i * 5) * 0.8, i); }
{ const g = new THREE.Group(); g.position.set(-14, TOP, 20); g.rotation.y = 0.5; scene.add(g);
  tbox(6, 3, 4.5, toon(0xffffff, texOf(PT.planks('#a8322a', 8, true))), [0, 1.5, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(6.6, 0.18, 2.8, toon(0x3a3a3a), [0, 3.55, s * 1.2], g, 2); r.rotation.x = s * 0.55; }
  for (const x of [-1.8, 1.8]) tbox(0.9, 0.9, 0.1, toon(0xf4f0e4), [x, 1.7, 2.27], g, 1); tbox(1.0, 1.9, 0.1, toon(0xf4f0e4), [0, 0.95, 2.27], g, 1); }
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, r = 260 + R(i * 3) * 80, s = 50 + R(i * 7) * 50;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x5a7a4a, 0x4a6a44][i % 2]), [Math.cos(a) * r, -s * 0.12, Math.sin(a) * r], scene, { cast: false }); h.scale.set(s, s * 0.3, s * 0.8); }
// zoo signboard posts on the visitor bank
for (const x of [-4.45, -2.75]) cyl(0.07, 0.08, 2.2, woodD, [x, TOP + 1.1, 13.25], scene, 6);
const worldUpdate = (f, ws) => {
  waterTex.offset.set(0.0006 * f, 0.0004 * f);
  for (const [m, pi, i] of pileStones) m.visible = i < Math.round((ws.pile ?? 1) * 14) * (pi === 0 ? 1 : (ws.pileB ?? 1));
};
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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], splash: [800, 800, (p, t) => C.fxSplash(p, t)], chimp: [400, 500, (p, t, a) => C.drawChimp(p, t, a)], stone: [120, 120, (p, t, a) => C.drawStone(p, t, a)], plan: [500, 400, (p, t, a) => C.drawPlan(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], sun: [240, 240, (p) => C.drawSun(p)], drip: [200, 200, (p, t) => C.drawDrips(p, t)], zzz: [300, 300, (p, t) => C.drawZzz(p, t)] };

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
  const ws = S.worldAt(f);
  worldUpdate(f, ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; cc.mesh.castShadow = !!a.cast; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
      if (a.blob) { if (!cc.blob) cc.blob = mkBlob(); cc.blob.visible = true; cc.blob.position.set(a.blob[0], a.blob[1] + 0.03, a.blob[2]); cc.blob.scale.setScalar(a.blobS || 0.8); } else if (cc.blob) cc.blob.visible = false;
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
