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

// ---------- world: German farmland (fields, hedges, farms), cow pasture at the origin, Piper Cub + Storch ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const stripes = (cols, n = 8) => { const [cv, c] = PT.canvas(256, 256); for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.fillRect(0, (i * 256) / n, 256, 256 / n); c.fillStyle = 'rgba(40,70,30,.35)'; c.fillRect(0, (i * 256) / n + 256 / n * 0.85, 256, 256 / n * 0.15); }
  for (let k = 0; k < 400; k++) { c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect((k * 53) % 256, (k * 97) % 256, 3, 3); } return cv; };
ground(4000, 4000, PT.grass(), 6, [0, 0], -0.02);
const fieldTex = [stripes(['#c8b04a', '#b89a3a']), stripes(['#6a9a3a', '#5a8a32']), stripes(['#8a6a3e', '#7a5a34']), stripes(['#9ab84a', '#88a840']), stripes(['#d8c060', '#c8aa50'])];
for (let i = 0; i < 70; i++) { const x = -420 + (i % 10) * 120 + R(i) * 40, z = -300 + Math.floor(i / 10) * 95 + R(i + 9) * 30; if (Math.hypot(x, z) < 45) continue;
  const m = ground(60 + R(i + 3) * 50, 40 + R(i + 4) * 40, fieldTex[i % 5], 14, [x, z], 0.01 + (i % 3) * 0.004); m.rotation.y = (R(i + 7) - 0.5) * 0.3; }
// dirt farm road
ground(1400, 4, PT.dirt(), 4, [150, -30], 0.03);
// trees: clumps and hedge rows, kept away from the pasture
const leaf = [toon(0x3a7a3e), toon(0x4a8a44), toon(0x2f6a3a)], trunkM = toon(0x6a4a30);
const tree = (x, z, s = 1) => { cyl(0.25 * s, 0.35 * s, 2.4 * s, trunkM, [x, 1.2 * s, z], scene, 6); const t = add(new THREE.SphereGeometry(1, 10, 8), leaf[Math.floor(Math.abs(x * 7 + z)) % 3], [x, 3.6 * s, z]); t.scale.set(2.2 * s, 2.0 * s, 2.2 * s); };
for (let i = 0; i < 160; i++) { const x = -450 + R(i * 3) * 1300, z = -330 + R(i * 5 + 1) * 660; if (Math.hypot(x, z) < 34) continue; tree(x, z, 0.8 + R(i + 2) * 0.7); }
for (let i = 0; i < 18; i++) tree(-40 + i * 4.6, -28 - R(i) * 2, 0.9 + R(i * 3) * 0.3);
for (let i = 0; i < 10; i++) tree(30 + R(i) * 3, -24 + i * 5.5, 0.9 + R(i * 5) * 0.3);
const farm = (x, z, col, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  tbox(8, 3.4, 5.5, toon(0xffffff, texOf(PT.plainWall(col))), [0, 1.7, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(8.6, 0.2, 3.9, toon(0xffffff, texOf(PT.terracotta())), [0, 4.6, s * 1.45], g, 2); r.rotation.x = s * 0.72; }
  const gab = new THREE.Shape(); gab.moveTo(-2.75, 0); gab.lineTo(2.75, 0); gab.lineTo(0, 2.6); gab.closePath();
  for (const xx of [-4.0, 4.0]) { const m = add(new THREE.ShapeGeometry(gab), toon(0xe8dcc4), [xx, 3.4, 0], g); m.rotation.y = Math.PI / 2; m.material.side = THREE.DoubleSide; }
  for (const dx of [-2.2, 2.2]) tbox(1.0, 1.0, 0.05, toon(0x3a4a5a), [dx, 2.0, 2.77], g, 1); tbox(1.1, 2.0, 0.05, toon(0x5a3a22), [0, 1.0, 2.77], g, 1); };
farm(-34, -44, '#efe4cc', 0.2); farm(-12, -52, '#e8d8b8', -0.1); farm(40, -46, '#f0e6d0', 0.3); farm(260, -60, '#e8dcc4', 0.1); farm(-160, 60, '#efe4cc', -0.4); farm(420, 40, '#efe4cc', 0.5); farm(120, 80, '#e8d8b8', 0.2);
for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, r = 700 + R(i * 3) * 120, s = 70 + R(i * 7) * 50;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a8a5a, 0x7a9462, 0x5a7a4e][i % 3]), [Math.cos(a) * r + 150, -s * 0.1, Math.sin(a) * r * 0.7], scene, { cast: false }); h.scale.set(s, s * 0.25, s * 0.7); }
// pasture fence behind the cows
const post = toon(0x7a5a3a);
for (let i = 0; i < 26; i++) { const x = -30 + i * 2.4; cyl(0.08, 0.1, 1.3, post, [x, 0.65, -22], scene, 6); }
for (const y of [0.55, 1.05]) tbox(62, 0.09, 0.06, post, [0, y, -22], scene, 2);
for (let i = 0; i < 14; i++) { const z = -22 + i * 2.4; cyl(0.08, 0.1, 1.3, post, [-30, 0.65, z], scene, 6); }
for (const y of [0.55, 1.05]) tbox(0.06, 0.09, 31, post, [-30, y, -6.5], scene, 2);
// grass tufts in the pasture
for (let i = 0; i < 60; i++) { const m = add(new THREE.ConeGeometry(0.25, 0.5, 5), toon(0x4a8a3a), [-24 + R(i) * 48, 0.2, -20 + R(i + 40) * 40], scene); m.scale.y = 0.6 + R(i + 3); }

// ---- planes (x forward). opts: {col, top, glass, legs, door} ----
const rod = (a, b, r, mat, parent) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const c = cyl(r, r, d.length(), mat, [0, 0, 0], parent, 6); c.position.copy(A.clone().add(B).multiplyScalar(0.5)); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return c; };
const starTex = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#2a3a6a'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 42 : 108, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } g.closePath(); g.fill(); return cv; };
const mkPlane = (o) => {
  const g = new THREE.Group(); scene.add(g);
  const body = toon(o.col), top = toon(o.top || o.col), dark = toon(0x2a2624), inner = toon(0x3a3428), glass = toon(0x9ac8e0, null, { emissive: 0x203040 }), blk = toon(0x26232a), tyre = toon(0x222222);
  if (o.door) {
    tbox(4.0, 0.1, 1.7, inner, [-0.6, -1.15, 0], g, 1);
    tbox(4.0, 2.6, 0.08, body, [-0.6, 0.15, -0.85], g, 2); tbox(3.9, 2.5, 0.04, inner, [-0.6, 0.15, -0.8], g, 2);
    tbox(4.0, 0.65, 0.08, body, [-0.6, -0.825, 0.85], g, 2);
    tbox(0.3, 1.8, 0.08, body, [-2.45, 0.4, 0.85], g, 1); tbox(0.3, 1.8, 0.08, body, [1.25, 0.4, 0.85], g, 1);
    tbox(4.0, 0.15, 0.08, body, [-0.6, 1.37, 0.85], g, 1);
    tbox(4.0, 0.08, 1.7, top, [-0.6, 1.45, 0], g, 1);
    tbox(0.08, 2.6, 1.7, inner, [-2.6, 0.15, 0], g, 1);
    tbox(0.08, 1.2, 1.7, body, [1.4, -0.55, 0], g, 1);
    const ws = tbox(0.06, 1.3, 1.6, glass, [1.6, 0.7, 0], g, 1); ws.rotation.z = 0.35;
  } else {
    tbox(4.2, 1.2, 1.7, body, [-0.6, -0.55, 0], g, 2);
    tbox(4.2, 1.15, 1.75, glass, [-0.6, 0.55, 0], g, 1);
    for (const x of [-2.6, -1.2, 0.2, 1.4]) tbox(0.1, 1.2, 1.8, dark, [x, 0.55, 0], g, 1);
  }
  const cw = cyl(0.62, 0.78, 1.9, body, [2.35, -0.15, 0], g, 14); cw.rotation.z = Math.PI / 2;
  const tc = cyl(0.2, 0.85, 5.4, body, [-5.3, -0.1, 0], g, 12); tc.rotation.z = Math.PI / 2;
  const prop = new THREE.Group(); prop.position.set(3.35, -0.15, 0); g.add(prop); add(new THREE.SphereGeometry(0.22, 10, 8), blk, [0, 0, 0], prop);
  for (let k = 0; k < 2; k++) { const a = new THREE.Group(); a.rotation.x = k * Math.PI; prop.add(a); tbox(0.08, 1.3, 0.22, blk, [0, 0.65, 0], a, 1); }
  tbox(1.5, 0.08, 4.4, top, [-7.6, 0.0, 0], g, 2);
  const fin = new THREE.Shape(); fin.moveTo(0.6, 0); fin.lineTo(-1.2, 0); fin.lineTo(-1.1, 1.9); fin.lineTo(-0.4, 2.0); fin.closePath();
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.1, bevelEnabled: false }); fg.translate(0, 0, -0.05); add(fg, top, [-7.2, 0.1, 0], g);
  const span = o.span || 16;
  tbox(o.chord || 2.4, 0.22, span, top, [-0.4, o.door ? 1.6 : 1.25, 0], g, 2);
  const wy0 = o.door ? 1.5 : 1.15; for (const s of [-1, 1]) { rod([-2.55, -1.0, s * 0.88], [-1.2, wy0, s * 4.6], 0.06, dark, g); rod([1.35, -1.0, s * 0.88], [0.5, wy0, s * 4.6], 0.06, dark, g); }
  const L = o.legs || 1;
  for (const s of [-1, 1]) { const wy = -1.1 - 0.9 * L, wz = s * (0.9 + 0.5 * L); rod([0.9, -1.0, s * 0.6], [0.9, wy, wz], 0.07, dark, g); rod([0.0, -1.0, s * 0.6], [0.9, wy, wz], 0.05, dark, g);
    const w = cyl(0.42, 0.42, 0.26, tyre, [0.9, wy, wz], g, 14); w.rotation.x = Math.PI / 2; const hb = cyl(0.16, 0.16, 0.3, toon(0xb8b4a8), [0.9, wy, wz], g, 10); hb.rotation.x = Math.PI / 2; }
  rod([-7.4, -0.3, 0], [-7.6, -0.75, 0], 0.05, dark, g); add(new THREE.SphereGeometry(0.16, 8, 6), tyre, [-7.6, -0.8, 0], g);
  if (o.star) for (const z of [0.55, -0.55]) { const m = add(new THREE.PlaneGeometry(0.95, 0.95), toon(0xffffff, texOf(starTex())), [-4.6, 0.0, z], g, { cast: false }); m.rotation.y = z > 0 ? 0 : Math.PI; m.material.alphaTest = 0.5; m.material.transparent = false; }
  if (o.star) { const m = add(new THREE.PlaneGeometry(1.6, 1.6), toon(0xffffff, texOf(starTex())), [-0.4, 1.37, 5.5], g, { cast: false }); m.rotation.x = -Math.PI / 2; }
  let door = null;
  if (o.door) { door = new THREE.Group(); door.position.set(-0.6, 1.32, 0.92); g.add(door);
    const fr = toon(o.col); tbox(3.5, 0.08, 0.05, fr, [0, 0, 0], door, 1); tbox(3.5, 0.08, 0.05, fr, [0, -1.8, 0], door, 1);
    for (const x of [-1.72, 0, 1.72]) tbox(0.08, 1.8, 0.05, fr, [x, -0.9, 0], door, 1); }
  return { g, prop, door };
};
const cub = mkPlane({ col: 0x6a6a3e, top: 0x5e6036, door: true, star: true });
const storch = mkPlane({ col: 0x8a96a0, top: 0x5a6a4a, legs: 1.6, span: 18, chord: 2.6 });
const mound = add(new THREE.SphereGeometry(1, 12, 8), toon(0x7a5a3a), [S.SL[0] + 3.2, -0.2, S.SL[2] - 1.6], scene); mound.scale.set(1.6, 0.6, 1.4);
const fxDraw = { cow: [600, 400, (p, t, a) => C.drawCow(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], bang: [500, 400, (p, t, a) => C.drawBang(p, t, a)],
  smoke: [300, 300, (p, t) => C.drawSmoke(p, t)], mag: [160, 240, (p) => C.drawMag(p)], mark: [200, 300, (p, t) => C.drawMark(p, t)], medal: [400, 520, (p, t) => C.drawMedal(p, t)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const setPlane = (pl, b) => { pl.g.visible = !!b.on; if (!b.on) return; pl.g.position.set(b.x, b.y, b.z); pl.g.rotation.order = 'YZX'; pl.g.rotation.set(b.roll, b.yaw || 0, b.pitch); pl.prop.rotation.x = b.prop; };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  setPlane(cub, ws.cub); setPlane(storch, ws.storch);
  if (cub.door) cub.door.rotation.x = -1.45 * (ws.cub.door || 0);
  mound.visible = !!ws.storch.rest;
  return ws;
};

const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 160 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
for (let i = 0; i < 16; i++) {
  const t = texOf(PT.cloud(i + 20)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  m.position.set(-260 + i * 60 + R(i + 70) * 30, 70 + R(i + 80) * 40, -140 - R(i + 90) * 120); m.scale.setScalar(0.8 + R(i * 5 + 3) * 0.8); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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
    if (a.type === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; cc.mesh.castShadow = !!a.cast; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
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
