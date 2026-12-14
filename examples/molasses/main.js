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

// ---------- world: Boston North End, 1919 ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cobbles = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#6a625e'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) for (let x = (y / 16) % 2 ? -10 : 0; x < 128; x += 20) { g.fillStyle = ['#7a726c', '#847a72', '#726a64'][((x + y) / 4 | 0) % 3]; g.fillRect(x + 2, y + 2, 16, 12); } return c; };
const slabs = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#b8b0a4'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#8a8478'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 128); g.stroke(); return c; };
const yard = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#8a7a62'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(60,40,20,.18)'; for (let i = 0; i < 90; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 4, 3); return c; };
ground(3000, 3000, PT.gravel(), 6, [0, 0], 0);
ground(7, 220, cobbles(), 3, [0, -40], 0.01);
for (const s of [-1, 1]) ground(3.2, 220, slabs(), 1.6, [s * 5.1, -40], 0.02);
ground(36, 60, yard(), 4, [24, -20], 0.015);
const tenement = (col, seed) => {
  const [cv, g] = PT.canvas(256, 256);
  g.drawImage(PT.brick(col), 0, 0);
  for (const x of [40, 152]) for (const y of [40, 150]) { g.fillStyle = '#e8dcc8'; g.fillRect(x - 6, y - 8, 76, 86); g.fillStyle = '#2a3446'; g.fillRect(x, y, 64, 72); g.fillStyle = R(seed + x + y) > 0.6 ? '#e8c870' : '#4a5a78'; g.fillRect(x + 4, y + 4, 26, 30); g.fillRect(x + 34, y + 4, 26, 30); g.fillRect(x + 4, y + 38, 26, 30); g.fillRect(x + 34, y + 38, 26, 30); }
  return cv;
};
const bMats = ['#8a3e2e', '#9a5a3a', '#7a4a3e', '#a86a4a'].map((c, i) => toon(0xffffff, texOf(tenement(c, i * 5 + 2))));
const signs = [['GROCER', '#1e3a2a'], ['BAKERY', '#7a1e1e'], ['BARBER', '#1e2a5a'], ['SHOES', '#4a2a1e'], ['CAFE', '#2a4a4a'], ['TAILOR', '#3a1e3a']];
const building = (x, z, ry, w, h, i) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(w, h, 10, bMats[i % bMats.length], [0, h / 2, 0], g, 4);
  tbox(w + 0.3, 0.5, 10.3, toon(0xd8ccb4), [0, h + 0.25, 0], g, 2);
  const [sn, sc] = signs[i % signs.length];
  add(new THREE.PlaneGeometry(w * 0.9, 3.0), toon(0xffffff, texOf(PT.shopfront(sc, ''))), [0, 1.5, 5.02], g, { cast: false });
  add(new THREE.PlaneGeometry(w * 0.6, 0.7), toon(0xffffff, texOf(PT.sign(sn, sc, '#f4e6b0'))), [0, 3.45, 5.04], g, { cast: false });
  const aw = tbox(w * 0.85, 0.08, 1.4, toon([0xc8402e, 0x2a6a4a, 0xd8a040, 0x3a5a8a][i % 4]), [0, 3.0, 5.6], g, 1); aw.rotation.x = 0.35;
};
{ let i = 0; for (let z = -110; z <= 40; z += 8.2) { building(-11.7, z, Math.PI / 2, 8, 12 + (i % 3) * 3, i++); if (z > 14 || z < -46) building(11.7, z, -Math.PI / 2, 8, 11 + ((i + 1) % 3) * 3, i++); } }
for (let z = -60; z <= 30; z += 12) { cyl(0.07, 0.09, 4.2, toon(0x2a3a34), [-3.9, 2.1, z], scene, 6); add(new THREE.SphereGeometry(0.22, 10, 8), toon(0xf4ecc8), [-3.9, 4.3, z]); }

// the elevated railway (Atlantic Avenue El) over the east sidewalk; the span z 0..10 can bend down
const elGroup = new THREE.Group(); scene.add(elGroup);
const steelEl = toon(0x4a5a52), steelDk = toon(0x2e3834);
for (let z = -100; z <= 40; z += 10) if (z !== 10) { cyl(0.22, 0.26, 5.4, steelEl, [4.6, 2.7, z], elGroup, 8); tbox(3.4, 0.45, 0.5, steelDk, [4.6, 5.45, z], elGroup, 2); }
const span = (z0, parent, oz = 0) => { for (const x of [3.6, 5.6]) tbox(0.35, 0.8, 10, steelEl, [x, 6.0, z0 + 5 - oz], parent, 2); for (let k = 0; k < 10; k++) tbox(2.6, 0.12, 0.25, toon(0x5a4030), [4.6, 6.45, z0 + 0.5 + k - oz], parent, 1); for (const x of [3.95, 5.25]) tbox(0.1, 0.1, 10, toon(0x8a8a90), [x, 6.56, z0 + 5 - oz], parent, 1); };
for (let z0 = -100; z0 < 40; z0 += 10) if (z0 !== 0) span(z0, elGroup);
const bentSpan = new THREE.Group(); bentSpan.position.set(0, 6.0, 0); elGroup.add(bentSpan);
{ const inner = new THREE.Group(); inner.position.set(0, -6.0, 0); bentSpan.add(inner); span(0, inner); }
const bentCol = new THREE.Group(); bentCol.position.set(4.6, 0, 10); elGroup.add(bentCol);
cyl(0.22, 0.26, 5.4, steelEl, [0, 2.7, 0], bentCol, 8); tbox(3.4, 0.45, 0.5, steelDk, [0, 5.45, 0], bentCol, 2);

// wooden house beside the yard (collapses)
const house = new THREE.Group(); house.position.set(10.5, 0, 4); scene.add(house);
{ const clap = toon(0xffffff, texOf(PT.weatherboard('#c8b48a'))), roofM = toon(0xffffff, texOf(PT.planks('#5a4a40', 6)));
  tbox(6, 6.2, 6, clap, [0, 3.1, 0], house, 2.5);
  for (const s of [-1, 1]) { const r = tbox(6.6, 0.2, 4.4, roofM, [0, 7.3, s * 1.6], house, 2); r.rotation.x = s * 0.62; }
  for (const [y, z] of [[1.6, -1.4], [1.6, 1.4], [4.5, -1.4], [4.5, 1.4]]) { tbox(0.08, 1.3, 1.0, toon(0x2a3446), [-3.02, y, z], house, 1); tbox(0.1, 1.5, 0.12, toon(0xf0ece0), [-3.04, y, z], house, 1); }
  tbox(0.08, 2.0, 1.1, toon(0x6a3a22), [-3.02, 1.0, 0], house, 1); }

// the molasses tank: 20 steel staves that can swing open, a brown coat of paint that grows over them, molasses inside
const T = S.TANK, TR = S.TANK_R, TH = S.TANK_H;
const plates = (col, dk, drip = false) => { const [c, g] = PT.canvas(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  g.fillStyle = dk; for (let y = 0; y < 256; y += 64) { g.fillRect(0, y, 256, 4); for (let x = 6; x < 256; x += 14) { g.beginPath(); g.arc(x, y + 10, 3, 0, 6.3); g.fill(); } }
  for (const x of [0, 128]) { g.fillRect(x, 0, 4, 256); for (let y = 8; y < 256; y += 14) { g.beginPath(); g.arc(x + 10, y, 3, 0, 6.3); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 20; i++) g.fillRect(R(i) * 256, R(i + 7) * 256, 30, 2);
  return c; };
const greyMat = toon(0xffffff, texOf(plates('#9aa0a6', '#6a7076'))), brownMat = toon(0xffffff, texOf(plates('#6a3a1e', '#4a2412')));
const molMat = toon(0x4a2410), molHi = toon(0x7a4420);
const tank = new THREE.Group(); tank.position.set(T[0], 0, T[2]); scene.add(tank);
const staves = [], NST = 20, sw = 2 * Math.PI * TR / NST + 0.05;
for (let i = 0; i < NST; i++) {
  const a = (i / NST) * Math.PI * 2, outer = new THREE.Group(); outer.rotation.y = a; tank.add(outer);
  const inner = new THREE.Group(); inner.position.set(0, 0, TR); outer.add(inner);
  tbox(sw, TH, 0.22, greyMat, [0, TH / 2, 0], inner, 3);
  const cg = new THREE.BoxGeometry(sw + 0.02, TH, 0.26); cg.translate(0, TH / 2, 0);
  { const uv = cg.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sw / 3, uv.getY(k) * TH / 3); }
  const coat = add(cg, brownMat, [0, 0, 0.03], inner);
  staves.push({ a, inner, coat });
}
const lid = new THREE.Group(); lid.position.set(0, TH, 0); tank.add(lid);
add(new THREE.ConeGeometry(TR + 0.3, 2.2, 28), greyMat, [0, 1.1, 0], lid);
const lidCoat = add(new THREE.ConeGeometry(TR + 0.34, 2.24, 28), brownMat, [0, 1.1, 0], lid);
const fill = cyl(TR - 0.3, TR - 0.3, TH * 0.92, molMat, [0, TH * 0.46, 0], tank, 28);
// surge out of the burst front, flood disc around the tank, flood over the street
const surge = add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), molHi, [T[0] - TR, 0, T[2]]);
const floodDisc = add(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), molMat, [T[0], 0.05, T[2]], scene, { cast: false });
const streetFlood = add(new THREE.PlaneGeometry(22, 80).rotateX(-Math.PI / 2), molMat, [3.2, 0.06, -10], scene, { cast: false });
const debris = new THREE.Group(); scene.add(debris);
for (let i = 0; i < 14; i++) { const b = tbox(1.2 + R(i) * 2, 0.12, 0.25, toon(0x8a6a4a), [ -3 + R(i + 3) * 14, 0.12, -4 + R(i + 8) * 16], debris, 1); b.rotation.y = R(i + 5) * 3; b.rotation.z = (R(i + 9) - 0.5) * 0.3; }
// the wave: body + rolling crest, travels down the street towards +z
const wave = new THREE.Group(); scene.add(wave);
const waveTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#5a2e12'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#7e4a22'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); const y = 10 + i * 18; g.moveTo(0, y); for (let x = 0; x <= 128; x += 16) g.lineTo(x, y + 5 * Math.sin(x * 0.1 + i)); g.stroke(); } return c; };
const waveMat = toon(0xffffff, texOf(waveTex(), [4, 2]));
tbox(19, 3.6, 40, waveMat, [2.7, 1.8, -20], wave, 4);
const crestTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#7a4220'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a8703a'; g.lineWidth = 6; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 12 + i * 22); g.lineTo(128, 12 + i * 22); g.stroke(); } return c; };
const crest = add(new THREE.CylinderGeometry(1.9, 1.9, 19, 20).rotateZ(Math.PI / 2), toon(0xffffff, texOf(crestTex(), [3, 1])), [2.7, 3.3, 0.4], wave);
for (let i = 0; i < 18; i++) add(new THREE.SphereGeometry(0.22 + R(i) * 0.2, 10, 8), toon(0xc8945a), [-6.4 + i * 1.08, 4.9 + R(i + 2) * 0.5, 0.9 + R(i) * 1.0], wave);
// harbour: water, a tanker ship and the unloading pipe
const water = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#3a6a84'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { const x = R(i) * 128, y = R(i + 9) * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 22, y); g.stroke(); } return c; };
ground(900, 900, water(), 8, [490, -20], 0.04);
tbox(6, 1.2, 80, toon(0xffffff, texOf(PT.planks('#8a6a4a', 6))), [40, 0.6, -20], scene, 2);
{ const sh = new THREE.Group(); sh.position.set(50, 0, -26); scene.add(sh);
  tbox(8, 4, 40, toon(0x26232a), [0, 1.6, 0], sh, 4); tbox(8.2, 0.6, 40.2, toon(0xb83a2a), [0, 0.2, 0], sh, 4);
  tbox(6, 3, 6, toon(0xf0ece0), [0, 5, 12], sh, 2); cyl(0.9, 0.9, 5, toon(0x2a2a30), [0, 8.5, 12], sh, 12);
  cyl(0.3, 0.3, 26, toon(0x3a3a40), [-17, 4, 0], sh, 8).rotation.z = Math.PI / 2; }
for (let i = 0; i < 12; i++) {
  const a = Math.PI * 0.2 + (i / 11) * Math.PI * 1.6, r = 520 + R(i * 3) * 120, s = 90 + R(i * 7) * 80;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a7a70, 0x74826e, 0x5e6e64][i % 3]), [Math.cos(a) * r, -s * 0.08, Math.sin(a) * r], scene, { cast: false });
  h.scale.set(s, s * (0.15 + R(i * 2) * 0.08), s * 0.7);
}
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 160 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
const plank = new THREE.Group(); scene.add(plank);
tbox(0.6, 0.1, 2.8, toon(0xffffff, texOf(PT.planks('#a8784a', 3))), [0, 0, 0], plank, 1);
const ropes = [-1.2, 1.2].map((z) => cyl(0.03, 0.03, 1, toon(0xd8c8a0), [0.1, 0.5, z], plank, 5));
const applyWorld = (w) => {
  plank.visible = w.plank !== null; if (w.plank !== null) { plank.position.set(T[0] - TR - 0.45, w.plank, T[2]); const L = TH + 1.4 - w.plank; for (const r of ropes) { r.scale.y = L; r.position.y = L / 2; } }
  for (const s of staves) {
    s.coat.scale.y = Math.max(0.001, w.coat); s.coat.visible = w.coat > 0.002;
    // front staves (facing the street, angle near 270 deg) swing outward when it bursts
    const d = Math.abs(((s.a - 1.5 * Math.PI + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    const open = d < 1.2 ? Math.min(1, Math.max(0, w.burst * 1.6 - d * 0.5)) : 0;
    s.inner.rotation.x = open * (0.8 - d * 0.25);
  }
  lidCoat.visible = w.coat > 0.98;
  lid.position.y = TH - 6 * w.burst; lid.rotation.z = 0.25 * w.burst;
  fill.scale.y = Math.max(0.05, 1 - 0.75 * w.burst); fill.position.y = TH * 0.46 * fill.scale.y;
  surge.visible = w.burst > 0.02; surge.scale.set(1 + 13 * w.burst, 0.2 + 4.5 * w.burst * (1 - 0.4 * w.burst), 1 + 11 * w.burst);
  floodDisc.visible = w.flood > 0; floodDisc.scale.setScalar(TR + 20 * w.flood);
  streetFlood.visible = debris.visible = w.mess;
  wave.visible = w.waveZ !== null; if (w.waveZ !== null) { wave.position.z = w.waveZ; crest.rotation.x = w.waveZ * 0.6; }
  house.scale.y = 1 - 0.78 * w.house; house.rotation.z = -0.35 * w.house; house.visible = !w.later;
  bentSpan.rotation.x = 0.42 * w.el; bentCol.rotation.x = -0.3 * w.el; bentCol.rotation.z = 0.15 * w.el;
  elGroup.visible = !w.later; tank.visible = !w.later;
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

const fxDraw = { calendar: [400, 520, (p, t, a) => C.drawCalendar(p, t, a)], smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], bang: [500, 500, (p, t) => C.drawBang(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)],
  drip: [120, 200, (p, t, a) => C.drawDrip(p, t, a)], streak: [120, 500, (p, t, a) => C.drawStreak(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)],
  splat: [400, 300, (p, t, a) => C.drawSplat(p, t, a)], smell: [300, 420, (p, t, a) => C.drawSmell(p, t, a)] };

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
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.day ?? 0, a.mark ?? 0, a.peel ?? 0, a.band ?? '', a.txt ?? '']);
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
