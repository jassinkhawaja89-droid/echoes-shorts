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

// ---------- world: Soviet drift-ice station (huts, mast, barrels) at the origin, pickup spot PK, broken runway RW, B-17 with Fulton yoke ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const snowTex = (base = '#eef4fa', dot = '#cfdcea') => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.fillStyle = i % 3 ? dot : '#ffffff'; g.beginPath(); g.ellipse(R(i) * 256, R(i + 300) * 256, 2 + R(i + 9) * 10, 1 + R(i + 19) * 3, 0, 0, 6.3); g.fill(); } return cv; };
const waterTex = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#2a4a66'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(200,230,250,.35)'; g.lineWidth = 3;
  for (let i = 0; i < 24; i++) { const x = R(i) * 256, y = R(i + 40) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return cv; };
const snowMat = toon(0xffffff, texOf(snowTex(), [1, 1])), iceMat = toon(0xdcecf6);
ground(3000, 3000, snowTex(), 8, [0, 0], -0.02);
// open leads of dark water far out, pressure-ridge mounds everywhere
for (const [x, z, w, d, r] of [[-120, -160, 200, 8, 0.3], [160, -60, 160, 6, -0.6], [-60, 180, 220, 7, 0.1], [260, 120, 140, 9, 1.1]]) ground(w, d, waterTex(), 10, [x, z], -0.005).rotation.y = r;
for (let i = 0; i < 60; i++) { const a = R(i + 60) * Math.PI * 2, r = 40 + R(i + 61) * 260; const m = add(new THREE.SphereGeometry(1, 10, 6), snowMat, [Math.cos(a) * r, -0.3, Math.sin(a) * r]); m.scale.set(3 + R(i) * 7, 1 + R(i + 3) * 1.8, 2 + R(i + 4) * 4); }
for (let i = 0; i < 40; i++) { const a = R(i + 160) * Math.PI * 2, r = 30 + R(i + 161) * 200; tbox(1.5 + R(i) * 3, 0.6 + R(i + 1) * 1.6, 0.8 + R(i + 2) * 1.5, iceMat, [Math.cos(a) * r, 0.2, Math.sin(a) * r], scene, 2).rotation.set(R(i + 3) - 0.5, R(i + 4) * 3, R(i + 5) - 0.5); }
// huts: wooden cabins half buried in snow, door faces +z
const hutDoors = [];
const hut = (x, z, ry, w = 4.4, d = 3.4, col = '#7a5a3a') => {
  const wd = toon(0xffffff, texOf(PT.planks(col, 6, true))), roof = toon(0xffffff, texOf(PT.planks('#5a4a40', 6)));
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(w, 2.4, d, wd, [0, 1.2, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(w + 0.4, 0.16, d * 0.68, roof, [0, 2.9, s * d * 0.28], g, 2); r.rotation.x = s * 0.55; }
  const gab = new THREE.Shape(); gab.moveTo(-w / 2, 0); gab.lineTo(w / 2, 0); gab.lineTo(0, 1.1); gab.closePath();
  for (const zz of [-d / 2 - 0.01, d / 2 + 0.01]) add(new THREE.ShapeGeometry(gab), wd, [0, 2.4, zz], g).material.side = THREE.DoubleSide;
  // snow on the roof and drifts against the walls
  for (const s of [-1, 1]) { const r = tbox(w + 0.5, 0.12, d * 0.6, snowMat, [0, 3.04, s * d * 0.28], g, 2); r.rotation.x = s * 0.55; }
  for (let i = 0; i < 4; i++) { const m = add(new THREE.SphereGeometry(1, 10, 6), snowMat, [-w / 2 + i * w / 3, 0, -d / 2 - 0.2], g); m.scale.set(1.2, 0.6, 0.8); }
  const door = new THREE.Group(); door.position.set(-w / 2 + 0.6, 0, d / 2 + 0.04); g.add(door);
  tbox(0.95, 1.85, 0.08, toon(0x4a3020), [0.48, 0.93, 0], door, 1);
  add(new THREE.PlaneGeometry(0.95, 1.85), toon(0x141218), [-w / 2 + 1.08, 0.93, d / 2 + 0.01], g, { cast: false });
  tbox(0.8, 0.6, 0.06, toon(0x8aa0b8), [w / 2 - 1.1, 1.45, d / 2 + 0.03], g, 1);
  tbox(0.3, 1.0, 0.3, toon(0x5a5a5a), [w / 2 - 0.8, 3.4, -0.4], g, 1);
  hutDoors.push(door); return g;
};
hut(S.HUT1[0], S.HUT1[2], 0); hut(S.HUT2[0], S.HUT2[2], -0.25, 5, 3.6, '#8a6a4a'); hut(-14, -12, 0.4, 4, 3, '#6a5040'); hut(14, -16, -0.5, 6, 3.8, '#7a6048'); hut(-2, -18, 0.1, 4.6, 3.2, '#8a6040');
// radio mast with guy wires, fuel drums, a sledge
{ const m = toon(0x9a3a2a); for (let i = 0; i < 6; i++) tbox(0.14, 3, 0.14, i % 2 ? toon(0xe8e4dc) : m, [-12, 1.5 + i * 3, -11], scene, 1);
  for (const [dx, dz] of [[-6, -2], [4, -5], [0, -7]]) { const a = new THREE.Vector3(-12, 17, -11), b = new THREE.Vector3(-12 + dx, 0, -11 + dz), d = b.clone().sub(a);
    const c = cyl(0.03, 0.03, d.length(), toon(0x3a3a3a), [0, 0, 0], scene, 4); c.position.copy(a.clone().add(b).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } }
for (let i = 0; i < 9; i++) { const d = cyl(0.35, 0.35, 1.0, toon([0x4a6a3a, 0x8a3a2a, 0x5a5a5a][i % 3]), [3 + (i % 3) * 0.8 + R(i) * 0.2, 0.5, 2.5 + Math.floor(i / 3) * 0.8], scene, 12); if (i === 7) { d.rotation.z = Math.PI / 2; d.position.y = 0.35; } }
{ const sl = new THREE.Group(); sl.position.set(-8.5, 0, 4); sl.rotation.y = 0.6; scene.add(sl); for (const z of [-0.5, 0.5]) tbox(2.6, 0.08, 0.1, toon(0x5a4030), [0, 0.1, z], sl, 1); tbox(2.2, 0.08, 1.1, toon(0x8a6a48), [0, 0.4, 0], sl, 1); for (const x of [-0.9, 0.9]) for (const z of [-0.5, 0.5]) tbox(0.08, 0.35, 0.08, toon(0x5a4030), [x, 0.25, z], sl, 1); }
// broken runway at RW: flagged strip cut by a jagged pressure ridge
{ const X = (x) => S.RW[0] + x, Z = (z) => S.RW[2] + z;
  ground(14, 160, snowTex('#e4ecf4', '#c4d0de'), 6, [X(0), Z(-40)], 0.0);
  for (let i = 0; i < 18; i++) { const z = Z(20 - i * 9); for (const s of [-1, 1]) { cyl(0.04, 0.04, 1.2, toon(0x3a3a3a), [X(s * 7.5), 0.6, z], scene, 5); tbox(0.4, 0.3, 0.02, toon(0xd82a2a), [X(s * 7.5) + 0.2, 1.05, z], scene, 1); } }
  for (let i = 0; i < 22; i++) { const x = X(-11 + i * 1.05), h = 1.2 + R(i + 400) * 2.4; const m = tbox(1.4 + R(i) * 0.8, h, 1.2 + R(i + 2) * 0.8, iceMat, [x, h / 2 - 0.3, Z(-12 + (R(i + 5) - 0.5) * 1.6)], scene, 2); m.rotation.set((R(i + 6) - 0.5) * 0.8, R(i + 7) * 2, (R(i + 8) - 0.5) * 0.8); }
  const crack = ground(16, 1.2, waterTex(), 4, [X(0), Z(-10)], 0.01); crack.rotation.y = 0.15; }
// pickup spot: two marker flags near PK
for (const s of [-1, 1]) { cyl(0.04, 0.04, 1.6, toon(0x3a3a3a), [S.PK[0] + s * 5, 0.8, S.PK[2] - 4], scene, 5); tbox(0.5, 0.35, 0.02, toon(0xe8762a), [S.PK[0] + s * 5 + 0.25, 1.4, S.PK[2] - 4], scene, 1); }
// ---- B-17 (x forward): fuselage, glazed nose, cockpit, wings, four engines with props, single tall fin, Fulton yoke on the nose ----
const mkPlane = () => {
  const g = new THREE.Group(); scene.add(g);
  const top = toon(0x5a6a7a), blk = toon(0x26232a), frame = toon(0x2a2a2a), glass = toon(0x9ac8e0, null, { emissive: 0x203040 }), yel = toon(0xe8c040);
  const f = cyl(1.0, 1.0, 17, top, [-0.5, 0, 0], g, 16); f.rotation.z = Math.PI / 2;
  const tl = cyl(1.0, 0.45, 4, top, [-11, 0.2, 0], g, 16); tl.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(1.0, 16, 12), glass, [8, 0, 0], g).scale.set(1.6, 1, 1);
  tbox(2.4, 0.75, 1.3, glass, [5.6, 1.15, 0], g, 1);
  tbox(4.5, 0.45, 31, top, [1.5, -0.2, 0], g, 3);
  const props = [];
  for (const z of [-8.5, -4, 4, 8.5]) { const n = cyl(0.6, 0.5, 3.2, top, [3.8, -0.15, z], g, 12); n.rotation.z = Math.PI / 2;
    const p = new THREE.Group(); p.position.set(5.5, -0.15, z); g.add(p); props.push(p); add(new THREE.SphereGeometry(0.32, 10, 8), blk, [0, 0, 0], p);
    for (let k = 0; k < 3; k++) { const a = new THREE.Group(); a.rotation.x = k * 2.094; p.add(a); tbox(0.08, 1.8, 0.25, blk, [0, 0.9, 0], a, 1); } }
  tbox(2.6, 0.25, 10, top, [-11.6, 0.4, 0], g, 2);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(-3.8, 0); fin.lineTo(-3.4, 4.2); fin.lineTo(-2.2, 4.4); fin.lineTo(1.6, 0); fin.closePath();
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.2, bevelEnabled: false }); fg.translate(0, 0, -0.1); add(fg, top, [-9.5, 0.6, 0], g);
  // Fulton yoke: two tubes from the nose spread in a V ahead of the glazing, fend-off cables to the wingtips
  const yoke = (z) => { const a = new THREE.Vector3(9.4, 0.1, 0), b = new THREE.Vector3(S.NOSE + 2.4, 0.3, z), d = b.clone().sub(a);
    const c = cyl(0.12, 0.12, d.length(), yel, [0, 0, 0], g, 8); c.position.copy(a.clone().add(b).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const e = new THREE.Vector3(1.5, -0.1, Math.sign(z) * 15.4), d2 = e.clone().sub(b); const w = cyl(0.03, 0.03, d2.length(), frame, [0, 0, 0], g, 4); w.position.copy(b.clone().add(e).multiplyScalar(0.5)); w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d2.normalize()); };
  yoke(-3.6); yoke(3.6);
  return { g, props };
};
const plane = mkPlane();
// ---- balloon: dirigible-shaped, line tied at its bottom ----
const balloon = new THREE.Group(); scene.add(balloon);
{ const m = add(new THREE.SphereGeometry(1, 20, 14), toon(0xe8e8ec), [0, 1.3, 0], balloon); m.scale.set(2.8, 1.1, 1.1);
  for (const [ry, rz] of [[0, 0], [Math.PI / 2, 0]]) { const fn = tbox(1.2, 1.4, 0.06, toon(0xe8762a), [-2.5, 1.3, 0], balloon, 1); fn.rotation.x = ry; }
  add(new THREE.SphereGeometry(0.25, 10, 8), toon(0xc8c8cc), [0, 0.15, 0], balloon); }
// ---- ropes: unit cylinders stretched between two points each frame ----
const ropeMat = toon(0x2a2a2a), ropes = [];
const ropeOf = (i) => { while (ropes.length <= i) { const c = add(new THREE.CylinderGeometry(1, 1, 1, 6), ropeMat, [0, 0, 0], scene, { cast: false }); ropes.push(c); } return ropes[i]; };
const fxDraw = { chute: [600, 400, (p, t) => C.drawChute(p, t)], snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)],
  stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f), b = ws.plane;
  plane.g.visible = !!b.on;
  if (b.on) { plane.g.position.set(b.x, b.y, b.z); plane.g.rotation.order = 'YZX'; plane.g.rotation.set(b.roll, b.yaw || 0, b.pitch); for (const p of plane.props) p.rotation.x = b.prop; }
  const B = ws.balloon; balloon.visible = !!B.on; balloon.position.set(...B.pos); balloon.scale.setScalar(0.2 + 0.8 * B.inflate);
  hutDoors.forEach((d, i) => { d.rotation.y = i === 0 && ws.door ? -1.6 : 0; });
  ropes.forEach((r) => { r.visible = false; });
  ws.ropes.forEach(([a, c], i) => { const r = ropeOf(i), A = new THREE.Vector3(...a), Cc = new THREE.Vector3(...c), d = Cc.clone().sub(A), L = d.length();
    const dc = Math.min(A.distanceTo(camera.position), Cc.distanceTo(camera.position), A.clone().add(Cc).multiplyScalar(0.5).distanceTo(camera.position)), th = Math.min(0.08, Math.max(0.035, dc * 0.0022));
    r.visible = true; r.position.copy(A.clone().add(Cc).multiplyScalar(0.5)); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); r.scale.set(th, L, th); });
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
