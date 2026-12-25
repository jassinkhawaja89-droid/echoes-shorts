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

// ---------- world: Norfolk road, farm, tar station, roosting oak, London street ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const labelPlane = (text, w, h, pos, parent = scene, bg = '#f4ecd4', fg = '#2a1e18') => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#2a1e18'; g.lineWidth = 14; g.strokeRect(7, 7, cv.width - 14, cv.height - 14);
  g.fillStyle = fg; g.font = `900 ${Math.round(cv.height * 0.55)}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, cv.height / 2 + 4);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  return add(new THREE.PlaneGeometry(w, h), toon(0xffffff, tx), pos, parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 10, [0, 0], 0);
ground(200, 3.4, PT.dirt(), 3, [20, 0], 0.012);                       // country road along x (x -80..120)
ground(60, 260, PT.field(), 6, [-60, -150], 0.008);
// hedge behind the road (back side only, so it never covers the birds)
{ const hm = toon(0x3a6a34), hm2 = toon(0x47783e);
  for (let x = -78; x < 98; x += 4) { if (x > -43 && x < -36) continue; if (x > 54 && x < 66) continue; const b = tbox(4.1, 1.1 + 0.2 * R(x), 1.0, x % 8 ? hm : hm2, [x + 2, 0.55, -3.0], scene, 2); } }
// signpost "HOXNE"
{ const g = new THREE.Group(); g.position.set(2.5, 0, -2.4); scene.add(g);
  cyl(0.07, 0.08, 2.6, toon(0x6a4a2a), [0, 1.3, 0], g, 6);
  const arrow = new THREE.Shape(); arrow.moveTo(-0.7, -0.18); arrow.lineTo(0.55, -0.18); arrow.lineTo(0.8, 0); arrow.lineTo(0.55, 0.18); arrow.lineTo(-0.7, 0.18); arrow.closePath();
  add(new THREE.ExtrudeGeometry(arrow, { depth: 0.05, bevelEnabled: false }), toon(0xf4ecd4), [0.35, 2.1, 0.04], g);
  labelPlane('HOXNE', 1.1, 0.3, [0.3, 2.1, 0.1], g, '#f4ecd4'); }
const dirtMat = toon(0xffffff, texOf(PT.dirt(), [2, 2]));
// farm: barn, low fence with a swinging gate, farmhouse; the pit with dirt piles in front of the fence
let gate, hole, heap; const piles = [], strings = [];
{ const k = S.FARM, g = new THREE.Group(); g.position.set(k[0], 0, k[2]); scene.add(g);
  ground(14, 7, PT.dirt(), 3, [k[0], k[2] - 6], 0.014);
  const red = toon(0xffffff, texOf(PT.planks('#a8342a', 8, true))), rf = toon(0x4a3a3a);
  const barn = new THREE.Group(); barn.position.set(2, 0, -11); g.add(barn);
  tbox(8, 4.5, 6, red, [0, 2.25, 0], barn, 2);
  for (const s of [-1, 1]) { const r = tbox(0.2, 5.0, 6.6, rf, [s * 2.2, 5.9, 0], barn, 2); r.rotation.z = s * 0.95; }
  const gab = new THREE.Shape(); gab.moveTo(-4, 0); gab.lineTo(4, 0); gab.lineTo(0, 3.2); gab.closePath();
  for (const z of [-3, 3]) add(new THREE.ShapeGeometry(gab), red, [0, 4.5, z], barn).material.side = THREE.DoubleSide;
  tbox(2.4, 3.0, 0.1, toon(0x7a2420), [0, 1.5, 3.02], barn, 1);
  const pm = toon(0xffffff, texOf(PT.planks('#8a6a48', 2, true)));
  const fence = (x0, z0, x1, z1) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)); for (let i = 0; i <= n; i++) cyl(0.05, 0.06, 0.8, pm, [x0 + (x1 - x0) * i / n, 0.4, z0 + (z1 - z0) * i / n], g, 6);
    for (const y of [0.35, 0.65]) { const r = tbox(Math.hypot(x1 - x0, z1 - z0), 0.07, 0.05, pm, [(x0 + x1) / 2, y, (z0 + z1) / 2], g, 1); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } };
  fence(-6, -2.4, -0.2, -2.4); fence(2.0, -2.4, 6, -2.4); fence(-6, -2.4, -6, -9); fence(6, -2.4, 6, -9);
  ground(16, 5, PT.dirt(), 3, [k[0] - 1, k[2] + 0.6], 0.016);
  const wb = toon(0xffffff, texOf(PT.planks('#e8e0cc', 8, true)));
  tbox(6, 3.2, 4, wb, [-7, 1.6, -6.5], g, 2); for (const sx of [-1, 1]) { const r = tbox(0.2, 3.6, 4.6, toon(0x5a4a44), [-7 + sx * 1.5, 3.8, -6.5], g, 2); r.rotation.z = sx * 1.0; }
  tbox(0.9, 1.9, 0.08, toon(0x5a3a2a), [-7, 0.95, -4.48], g, 1); for (const wx of [-8.6, -5.4]) tbox(0.9, 0.9, 0.08, toon(0xf0d890), [wx, 1.7, -4.48], g, 1);
  gate = new THREE.Group(); gate.position.set(-0.2, 0, -2.4); g.add(gate);
  for (const y of [0.3, 0.55, 0.8]) tbox(2.2, 0.08, 0.05, pm, [1.1, y, 0], gate, 1);
  const dg = tbox(2.4, 0.07, 0.05, pm, [1.1, 0.55, 0], gate, 1); dg.rotation.z = 0.22;
  // ploughed field in front of the fence, the detector hole (worldAt().hole) with two small dirt piles
  ground(26, 12, PT.field(), 3, [k[0], k[2] + 3.6], 0.018);
  const P = S.HOLE;
  hole = add(new THREE.CircleGeometry(1, 24), toon(0x3a2a1e), [P[0] - k[0], 0.03, P[2]], g, { cast: false }); hole.rotation.x = -Math.PI / 2;
  for (const [dx, dz, r] of [[-0.75, -0.45, 0.32], [0.7, -0.5, 0.28]]) { const m = add(new THREE.SphereGeometry(r, 14, 8), dirtMat, [P[0] - k[0] + dx, 0, P[2] + dz], g); m.scale.y = 0.5; piles.push(m); }
  heap = add(new THREE.SphereGeometry(1, 20, 10), toon(0xe8b830), [P[0] - k[0] + 0.9, 0, P[2] + 0.1], g); heap.scale.set(0.01, 0.01, 0.01);
  for (const [dx, dz] of [[-1.3, -0.9], [1.3, -0.9], [1.3, 0.9], [-1.3, 0.9]]) { const st = cyl(0.025, 0.025, 0.5, toon(0xc8a878), [P[0] - k[0] + dx, 0.25, P[2] + dz], g, 6); strings.push(st); }
  for (const [x0, z0, x1, z1] of [[-1.3, -0.9, 1.3, -0.9], [1.3, -0.9, 1.3, 0.9], [1.3, 0.9, -1.3, 0.9], [-1.3, 0.9, -1.3, -0.9]]) { const r = tbox(Math.hypot(x1 - x0, z1 - z0), 0.015, 0.015, toon(0xf4f0e8), [P[0] - k[0] + (x0 + x1) / 2, 0.42, P[2] + (z0 + z1) / 2], g, 1); r.rotation.y = -Math.atan2(z1 - z0, x1 - x0); strings.push(r); }
}
// Roman farmstead at ROMA (flashback): whitewashed walls, red tile roof, small colonnade
{ const k = S.ROMA, g = new THREE.Group(); g.position.set(k[0], 0, k[2]); scene.add(g);
  ground(20, 12, PT.field(), 3, [k[0], k[2] + 1], 0.014);
  const wall = toon(0xffffff, texOf(PT.plainWall('#efe6d2'))), tile = toon(0xb8502e);
  tbox(9, 3.2, 4, wall, [0, 1.6, -6], g, 2);
  for (const s2 of [-1, 1]) { const r = tbox(9.6, 0.18, 2.6, tile, [0, 3.65, -6 + s2 * 1.1], g, 2); r.rotation.x = s2 * 0.42; }
  tbox(9.6, 0.25, 1.6, tile, [0, 3.3, -3.4], g, 1);
  for (let i = 0; i < 6; i++) cyl(0.14, 0.16, 3.1, toon(0xf4efe4), [-3.8 + i * 1.52, 1.55, -3.0], g, 12);
  tbox(1.2, 2.2, 0.1, toon(0x6a3a2a), [0, 1.1, -3.95], g, 1);
  for (let i = 0; i < 5; i++) { const c = add(new THREE.ConeGeometry(0.6, 4.5, 10), toon(0x2e5a34), [-7 + i * 3.4 + (i > 1 ? 2 : 0), 2.25, -9 - (i % 2)], g); }
  const P = [S.RHOLE[0] - k[0], 0, S.RHOLE[2]];
  add(new THREE.CircleGeometry(0.75, 20), toon(0x3a2a1e), [P[0], 0.025, P[2]], g, { cast: false }).rotation.x = -Math.PI / 2;
  const m = add(new THREE.SphereGeometry(0.45, 14, 8), dirtMat, [P[0] + 1.0, 0, P[2] - 0.3], g); m.scale.y = 0.5;
}
// museum at TOWN: steps, columns, pediment, MUSEUM frieze
{ const k = S.TOWN, g = new THREE.Group(); g.position.set(k[0], 0, k[2]); scene.add(g);
  ground(40, 14, PT.gravel(), 3, [k[0], k[2] - 1], 0.014);
  const st = toon(0xffffff, texOf(PT.stone('#d8d0c0')));
  tbox(24, 9, 6, st, [0, 4.5, -9], g, 2);
  for (let i = 0; i < 3; i++) tbox(18 - i * 0.6, 0.3, 1.2, st, [0, 0.15 + 0.3 * i, -4.2 - 0.6 * i], g, 1);
  for (let i = 0; i < 8; i++) cyl(0.32, 0.36, 6.2, toon(0xece6d8), [-7 + i * 2, 4.0, -5.4], g, 16);
  tbox(17, 0.9, 1.4, st, [0, 7.55, -5.5], g, 1);
  const ped = new THREE.Shape(); ped.moveTo(-8.6, 0); ped.lineTo(8.6, 0); ped.lineTo(0, 2.4); ped.closePath();
  add(new THREE.ExtrudeGeometry(ped, { depth: 1.2, bevelEnabled: false }), st, [0, 8.0, -6.2], g);
  labelPlane('MUSEUM', 4.8, 0.7, [0, 7.55, -4.78], g, '#e8e0cc', '#3a3028');
  tbox(1.6, 0.6, 1.0, st, [0, 0.3, -1.6], g, 1);
}
// oak treasure chest (3D) for the flashback and the dig
const chest = new THREE.Group(); scene.add(chest);
{ const oak = toon(0xffffff, texOf(PT.planks('#8a5a2e', 4))), iron = toon(0x4a4a50);
  tbox(0.6, 0.3, 0.45, oak, [0, 0.15, 0], chest, 0.5); tbox(0.62, 0.08, 0.47, oak, [0, 0.33, 0], chest, 0.5);
  for (const x of [-0.2, 0.2]) tbox(0.05, 0.38, 0.49, iron, [x, 0.19, 0], chest, 1); }
const applyWorld = (ws) => {
  hole.scale.setScalar(Math.max(0.01, ws.hole ?? 0.35)); hole.visible = (ws.hole ?? 0.35) > 0.02;
  for (const m of piles) m.visible = (ws.hole ?? 0.35) > 0.2;
  const hp = ws.heap || 0; heap.visible = hp > 0.02; heap.scale.set(0.45 * hp, 0.28 * hp, 0.35 * hp);
  for (const m of strings) m.visible = !!ws.strings;
  chest.visible = !!ws.chest; if (ws.chest) { chest.position.set(...ws.chest.pos); chest.rotation.set(0, ws.chest.yaw || 0, 0); }
};
// autumn trees along the countryside
const tree = (x, z, s = 1, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.25, 0.35, 3, toon(0x6a4a30), [0, 1.5, 0], g, 7);
  for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(1.5 - k * 0.2, 12, 8), toon([0xc8742a, 0xd8a030, 0x8a6a2a, 0x5a7a3a][(i + k) % 4]), [(k - 1) * 0.7, 3.6 + (k % 2) * 0.7, 0], g);
};
{ let i = 0;
  for (let x = -90; x <= 100; x += 7) for (let z = -60; z <= 40; z += 7) {
    const jx = x + (R(x + z * 7) - 0.5) * 5, jz = z + (R(x * 3 - z) - 0.5) * 5;
    if (R(x * 1.7 + z * 0.3) < 0.8) continue;
    if (Math.abs(jz) < 11) continue;                                      // road corridor + camera side
    if (jx > -50 && jx < -28 && jz > -24 && jz < 14) continue;            // farm
    if (jx > 18 && jx < 42 && jz > -14 && jz < 14) continue;              // tent
    if (jx > 95) continue;
    if (jx > 95) continue;                                                // London
    tree(jx, jz, 0.9 + 0.5 * R(i * 3), i++);
  } }
for (let i = 0; i < 16; i++) {
  const a = Math.PI + (i / 15) * Math.PI, r = 420 + R(i * 3) * 120, s = 90 + R(i * 7) * 80;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6f8a5a, 0x7a8462, 0x66704e][i % 3]), [Math.cos(a) * r, -s * 0.06, Math.sin(a) * r * 0.6 - 100], scene, { cast: false });
  h.scale.set(s, s * (0.2 + R(i * 2) * 0.1), s * 0.7);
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

const fxDraw = { coin: [200, 200, (p, t, a) => C.drawCoin(p, t, a)], spoon: [300, 300, (p, t, a) => C.drawSpoon(p, t, a)],  bubble: [600, 360, (p, t, a) => C.drawBubble(p, t, a)], stamp: [600, 300, (p, t, a) => C.drawStamp(p, t, a)], bulb: [300, 300, (p, t) => C.drawBulb(p, t)],  conf: [200, 200, (p, t, a) => C.drawConfetti(p, t, a)], cal: [360, 300, (p, t, a) => C.drawCal(p, t, a)], stars: [500, 500, (p, t) => C.fxStars(p, t)],  smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], burst: [500, 500, (p, t) => C.fxBurst(p, t, '#fff3b0')], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)], leaf: [200, 200, (p, t, a) => C.drawLeaf(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)] };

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
  applyWorld(ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.o ?? 0, a.col ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.castShadow = !!a.cast; cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
