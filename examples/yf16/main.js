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

// ---------- world: desert air base 1974 (runway along x at z = 0), dry lake bed, hangar, tower, Joshua trees, mesas ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const sandTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#d8b884'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 160; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(150,110,60,.18)' : 'rgba(255,240,210,.25)'; g.fillRect(R(i + 3) * 128, R(i + 40) * 128, 3 + R(i + 7) * 5, 2); } return c; };
const lakeTex = () => { const [c, g] = PT.canvas(256, 256); g.fillStyle = '#ece0c8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(160,130,90,.35)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) { let x = R(i) * 256, y = R(i + 9) * 256; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R(i * 7 + k) - 0.5) * 60; y += (R(i * 5 + k) - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } return c; };
const runwayTex = () => { const [c, g] = PT.canvas(256, 256); g.fillStyle = '#5e5e62'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(30,30,34,.25)' : 'rgba(200,200,200,.12)'; g.fillRect(R(i + 1) * 256, R(i + 2) * 256, 3, 2); }
  g.fillStyle = '#f4f0e0'; g.fillRect(0, 122, 150, 12); return c; };
ground(3000, 3000, sandTex(), 6, [0, 0], 0.0);
add(new THREE.CircleGeometry(400, 40).rotateX(-Math.PI / 2), toon(0xffffff, texOf(lakeTex(), [40, 40])), [0, 0.01, -420], scene, { cast: false });
ground(900, 24, runwayTex(), 24, [100, 0], 0.03);
for (const z of [-11.6, 11.6]) tbox(900, 0.02, 0.4, toon(0xf4f0e0), [100, 0.04, z], scene, 2, { cast: false });
// threshold stripes
for (let i = -4; i <= 4; i++) tbox(14, 0.02, 1.2, toon(0xf4f0e0), [-330, 0.045, i * 2.4], scene, 2, { cast: false });
// mesas and hills far away
const mesaM = [toon(0xc07a4a), toon(0xb06a3e), toon(0xa88060)];
for (let i = 0; i < 14; i++) { const a = -0.3 + (i / 14) * 6.0, r = 520 + R(i) * 300; const w = 60 + R(i + 3) * 90, h = 30 + R(i + 5) * 45;
  const m = cyl(w * 0.8, w, h, mesaM[i % 3], [Math.cos(a) * r, h / 2 - 2, Math.sin(a) * r], scene, 9, { cast: false }); m.rotation.y = R(i) * 3; }
for (let i = 0; i < 10; i++) { const s = 80 + R(i * 7) * 70; const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0xc89a6a, 0xbf905e, 0xd0a476][i % 3]), [-500 + i * 120, -s * 0.1, 380 + R(i * 3) * 120], scene, { cast: false }); h.scale.set(s, s * 0.35, s * 0.6); }
// Joshua trees
const jtTrunk = toon(0x8a7050), jtLeaf = toon(0x6a8a4a);
const joshua = (x, z, s = 1, seed = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = R(seed) * 6.28; g.scale.setScalar(s); scene.add(g);
  cyl(0.22, 0.3, 2.4, jtTrunk, [0, 1.2, 0], g, 7);
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + R(seed + k), b = new THREE.Group(); b.position.set(0, 2.2, 0); b.rotation.set(0, a, 0.7); g.add(b);
    cyl(0.14, 0.18, 1.5, jtTrunk, [0, 0.7, 0], b, 6); const t = add(new THREE.SphereGeometry(0.45, 8, 6), jtLeaf, [0, 1.55, 0], b); t.scale.set(1, 1.3, 1); } };
for (let i = 0; i < 40; i++) joshua(-300 + i * 22 + R(i) * 10, 30 + R(i + 1) * 60, 1 + R(i + 2) * 0.6, i);
for (let i = 0; i < 30; i++) joshua(-300 + i * 30 + R(i + 5) * 12, -26 - R(i + 6) * 50, 1 + R(i + 7) * 0.5, i + 50);
for (let i = 0; i < 30; i++) { const b = add(new THREE.SphereGeometry(0.6, 8, 6), toon(0x8a9a5a), [-300 + R(i) * 700, 0.2, 16 + R(i + 9) * 40]); b.scale.set(1.3, 0.6, 1.1); }
// hangar + control tower behind the runway (z < 0)
{ const hg = new THREE.Group(); hg.position.set(-20, 0, -95); scene.add(hg);
  tbox(30, 9, 24, toon(0xffffff, texOf(PT.corrugated('#d8d0c0'))), [0, 4.5, 0], hg, 3);
  { const r = add(new THREE.CylinderGeometry(0.01, 1, 1, 4), toon(0x8a8a90), [0, 10.2, 0], hg); r.rotation.y = Math.PI / 4; r.scale.set(22, 2.4, 18); }
  tbox(16, 7, 0.2, toon(0x3a3a40), [0, 3.5, 12.05], hg, 2);
  const tw = new THREE.Group(); tw.position.set(30, 0, -60); scene.add(tw);
  tbox(4, 12, 4, toon(0xf0e8dc), [0, 6, 0], tw, 2); tbox(6, 2.6, 6, toon(0x8ac0d8, null, { emissive: 0x203848 }), [0, 13.3, 0], tw, 2); tbox(6.6, 0.4, 6.6, toon(0xd84a3a), [0, 14.8, 0], tw, 2);
  cyl(0.08, 0.08, 4, toon(0x3a3a40), [0, 17, 0], tw, 6);
  // wind sock
  cyl(0.07, 0.07, 5, toon(0x8a8a90), [60, 2.5, -16], scene, 6); const ws = add(new THREE.CylinderGeometry(0.45, 0.2, 2.2, 10, 1, true), toon(0xf08a2a), [61.1, 4.8, -16], scene); ws.rotation.z = Math.PI / 2; ws.material.side = THREE.DoubleSide;
  // fuel truck + barrels near the apron
  tbox(6, 2.2, 2.4, toon(0xe8c04a), [70, 1.3, -26], scene, 2); tbox(2.2, 2.6, 2.4, toon(0xe8c04a), [74.2, 1.5, -26], scene, 2);
  for (const x of [69, 72]) { const w = cyl(0.55, 0.55, 2.6, toon(0x26232a), [x, 0.55, -26], scene, 12); w.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 5; i++) cyl(0.35, 0.35, 0.95, toon([0x2a6ab8, 0xc8382e][i % 2]), [80 + i * 0.8, 0.48, -24], scene, 10); }
// ---------- the jet: single-engine lightweight fighter (x forward), white with red/blue trim, no insignia ----------
const mkJet = () => {
  const g = new THREE.Group(); scene.add(g);
  const wh = toon(0xf4f2ec), red = toon(0xd8342e), blu = toon(0x2a4ea8), gry = toon(0x8a9098), blk = toon(0x26232a), frame = toon(0x3a3a40);
  const fu = cyl(0.7, 0.68, 11.5, wh, [-0.6, 0, 0], g, 18); fu.rotation.z = Math.PI / 2;
  const nose = cyl(0.01, 0.7, 3.4, wh, [6.85, 0, 0], g, 18); nose.rotation.z = -Math.PI / 2;
  const tip = cyl(0.01, 0.2, 0.9, gry, [8.3, 0, 0], g, 12); tip.rotation.z = -Math.PI / 2;
  // trim stripes
  tbox(9.5, 0.14, 1.44, red, [-0.6, 0.12, 0], g, 2).scale.set(1, 1, 1);
  const band = cyl(0.715, 0.715, 0.5, blu, [5.0, 0, 0], g, 18); band.rotation.z = Math.PI / 2;
  // spine
  tbox(7, 0.4, 0.7, wh, [-1.5, 0.62, 0], g, 2);
  // bubble canopy (see-through) + frame
  const can = add(new THREE.SphereGeometry(0.62, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: 0x9fd4f0, emissive: 0x18303c, gradientMap: grad, transparent: true, opacity: 0.42, depthWrite: false }), [3.9, 0.55, 0], g, { cast: false, nd: 'hide' });
  can.scale.set(2.6, 1.05, 1);
  { const hl = add(new THREE.SphereGeometry(0.62, 12, 6, Math.PI * 0.15, Math.PI * 0.35, Math.PI * 0.12, Math.PI * 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }), [3.9, 0.56, 0], g, { cast: false, nd: 'hide' }); hl.scale.set(2.64, 1.08, 1.03); }
  { const rim = add(new THREE.TorusGeometry(0.62, 0.035, 6, 32), toon(0x3a3a40), [3.9, 0.56, 0], g, { cast: false }); rim.rotation.x = Math.PI / 2; rim.scale.set(2.6, 1, 1); }
  tbox(3.0, 0.06, 0.06, frame, [3.9, 0.58, 0.6], g, 1); tbox(3.0, 0.06, 0.06, frame, [3.9, 0.58, -0.6], g, 1);
  // chin intake
  tbox(2.6, 0.7, 1.1, wh, [2.0, -0.8, 0], g, 1); tbox(0.1, 0.55, 0.9, blk, [3.32, -0.82, 0], g, 1);
  // cropped-delta wing with strakes (shape x, z)
  const ws = new THREE.Shape([[5.0, 0.6], [1.5, 1.5], [-2.2, 4.7], [-3.5, 4.7], [-4.3, 1.0], [-4.3, -1.0], [-3.5, -4.7], [-2.2, -4.7], [1.5, -1.5], [5.0, -0.6]].map(([x, z]) => new THREE.Vector2(x, z)));
  const wg = new THREE.ExtrudeGeometry(ws, { depth: 0.14, bevelEnabled: false }); wg.rotateX(Math.PI / 2);
  add(wg, [wh, wh], [0, 0.05, 0], g);
  // wing tip missile rails
  for (const z of [-4.85, 4.85]) { const m = cyl(0.09, 0.09, 3.0, wh, [-2.6, 0.0, z], g, 8); m.rotation.z = Math.PI / 2; const mt = cyl(0.01, 0.09, 0.5, red, [-0.85, 0, z], g, 8); mt.rotation.z = -Math.PI / 2;
    for (const r of [0, Math.PI / 2]) { const fn = tbox(0.45, 0.42, 0.03, wh, [-3.8, 0, z], g, 1); fn.rotation.x = r; } }
  // tall fin (shape x, y)
  const fs = new THREE.Shape([[-3.0, 0.6], [-6.0, 0.6], [-6.5, 3.6], [-5.3, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)));
  const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.14, bevelEnabled: false }); fg.translate(0, 0, -0.07);
  add(fg, [wh, wh], [0, 0, 0], g); tbox(1.3, 0.5, 0.16, red, [-5.95, 3.3, 0], g, 1); tbox(1.6, 0.14, 0.17, blu, [-5.7, 2.6, 0], g, 1);
  // stabilators
  const ss = new THREE.Shape([[-4.7, 0.5], [-6.5, 3.3], [-7.4, 3.3], [-7.3, 0.5], [-7.3, -0.5], [-7.4, -3.3], [-6.5, -3.3], [-4.7, -0.5]].map(([x, z]) => new THREE.Vector2(x, z)));
  const sg = new THREE.ExtrudeGeometry(ss, { depth: 0.1, bevelEnabled: false }); sg.rotateX(Math.PI / 2);
  add(sg, [wh, wh], [0, -0.1, 0], g);
  // nozzle + afterglow
  const nz = cyl(0.55, 0.62, 1.1, gry, [-6.9, 0, 0], g, 16); nz.rotation.z = Math.PI / 2;
  const glow = add(new THREE.CircleGeometry(0.45, 16), new THREE.MeshBasicMaterial({ color: 0xffa040 }), [-7.47, 0, 0], g, { cast: false, nd: 'hide' }); glow.rotation.y = -Math.PI / 2;
  // landing gear
  const gear = new THREE.Group(); g.add(gear);
  cyl(0.07, 0.07, 1.4, frame, [4.3, -1.15, 0], gear, 6); { const w = cyl(0.32, 0.32, 0.25, blk, [4.3, -1.58, 0], gear, 14); w.rotation.x = Math.PI / 2; }
  for (const z of [-1.25, 1.25]) { cyl(0.08, 0.08, 1.3, frame, [-1.3, -1.15, z], gear, 6); const w = cyl(0.36, 0.36, 0.3, blk, [-1.3, -1.54, z], gear, 14); w.rotation.x = Math.PI / 2; }
  return { g, gear, glow };
};
const jet = mkJet();
const applyWorld = (w) => {
  const P = w.plane; jet.g.visible = !!P.on;
  if (P.on) { jet.g.position.set(P.x, P.y, P.z); jet.g.rotation.order = 'YZX'; jet.g.rotation.set(P.roll || 0, P.yaw || 0, P.pitch || 0);
    jet.gear.visible = P.gear !== 0; jet.glow.scale.setScalar(P.burn ?? 0.6); jet.glow.visible = (P.burn ?? 0.6) > 0.05; }
};
const fxDraw = { count: [600, 320, (p, t, a) => C.drawCount(p, t, a)], bang: [500, 500, (p, t) => C.drawBang(p, t)], smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)],
  speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], cal: [400, 520, (p, t, a) => C.drawCalendar(p, t, a)], sparks: [500, 400, (p, t, a) => C.drawSparks(p, t, a)],
  banner: [800, 320, (p, t, a) => C.drawBanner(p, t, a)], clock6: [360, 400, (p, t, a) => C.drawClock6(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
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
  const ws = S.worldAt(f); applyWorld(ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.day ?? 0, a.mark ?? 0, a.peel ?? 0, a.band ?? '', a.txt ?? '', a.tail ?? '']);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, false, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
      continue;
    }
    const cc = getCard(a.id, a.kind);
    const key = keyOf([a.who || a.kind, a.opts]);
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
