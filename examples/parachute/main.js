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

const STAGE = S.STAGE, SHOP = S.SHOP;
// ---------- world: air-show field (origin), country road (x 180..330), theatre stage (STAGE), workshop (SHOP), sky (SKY) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const pineMats = [toon(0x2f6a44), toon(0x3a7a4e), toon(0x2a5e3e)], trunk = toon(0x6a4a30), birchT = toon(0xf0ece4), birchL = [toon(0x7aa84e), toon(0x8ab85a)];
const tree = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.25, 0.35, 3, trunk, [0, 1.5, 0], g, 7); for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(1.6 - k * 0.3, 10, 8), pineMats[(i + k) % 3], [0, 3.4 + k * 1.1, 0], g); };
const birch = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.14, 0.2, 4.2, birchT, [0, 2.1, 0], g, 7); for (const [dx, dy] of [[0, 4.6], [0.6, 3.9], [-0.6, 4.0]]) add(new THREE.SphereGeometry(1.1, 10, 8), birchL[(i + dx > 0 ? 1 : 0) % 2], [dx, dy, 0], g); };
// ---- air-show field: rope barrier, flag poles, hangar shed, hills ----
{ const rope = toon(0xd8c8a0), post = toon(0x6a4a30);
  for (let i = -6; i <= 6; i++) cyl(0.04, 0.05, 1.0, post, [i * 1.6, 0.5, -0.8], scene, 6);
  tbox(20, 0.04, 0.04, rope, [0, 0.9, -0.8], scene, 1);
  for (const [x, c] of [[-7, 0xc8282e], [-3.5, 0xf4f0e8], [3.5, 0x2a4a9a], [7.5, 0xe8c040]]) { cyl(0.05, 0.05, 5, toon(0xe8e0d0), [x, 2.5, -4], scene, 6); tbox(1.0, 0.6, 0.03, toon(c), [x + 0.52, 4.6, -4], scene, 1); }
  const shed = new THREE.Group(); shed.position.set(-14, 0, -16); scene.add(shed);
  tbox(9, 4, 6, toon(0xffffff, texOf(PT.planks('#9a7a5a', 6, true))), [0, 2, 0], shed, 2);
  const r = add(new THREE.CylinderGeometry(4.6, 4.6, 6.2, 18, 1, false, -Math.PI / 2, Math.PI), toon(0x8a5a4a), [0, 4, 0], shed); r.rotation.x = Math.PI / 2; r.scale.y = 1; r.scale.z = 0.4;
  for (let i = 0; i < 14; i++) tree(-30 + i * 4.3 + R(i) * 2, -34 - R(i * 3) * 6, 1.0 + R(i * 5) * 0.6, i);
  const hill = (x, z, s, c) => { const h = add(new THREE.SphereGeometry(1, 20, 10), toon(c), [x, -s * 0.1, z], scene, { cast: false }); h.scale.set(s, s * 0.32, s * 0.6); };
  hill(20, -34, 22, 0x6a9a5a); hill(-8, -60, 40, 0x7a9a62); hill(40, -70, 50, 0x6a8a5a);
  for (let i = 0; i < 10; i++) { const a = Math.PI * 0.05 + (i / 9) * Math.PI * 0.9, rr = 380 + R(i * 3) * 80, s = 70 + R(i * 7) * 50;
    const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a8a5a, 0x7a9462, 0x5a7a4e][i % 3]), [Math.cos(a) * rr, -s * 0.1, -Math.sin(a) * rr * 0.6 - 60], scene, { cast: false }); h.scale.set(s, s * 0.35, s * 0.7); } }
// ---- country road near Tsarskoye Selo (along x, z = 0), birches on the far side, fence on the near side ----
{ ground(170, 4.2, PT.dirt(), 3, [255, 0], 0.006);
  for (let x = 172; x < 340; x += 6.5) { birch(x + R(x) * 2, -5.5 - R(x * 3) * 2, 0.9 + R(x * 5) * 0.4, x | 0); if (R(x * 7) > 0.5) tree(x + 3, -13 - R(x) * 4, 1.1, x | 0); }
  const post = toon(0x8a6a4a); for (let x = 172; x < 340; x += 3) { tbox(0.1, 0.8, 0.1, post, [x, 0.4, 3.6], scene, 1); }
  tbox(168, 0.08, 0.06, post, [256, 0.65, 3.6], scene, 1); tbox(168, 0.08, 0.06, post, [256, 0.35, 3.6], scene, 1);
  for (let x = 180; x < 340; x += 40) { const h = add(new THREE.SphereGeometry(1, 16, 8), toon(0x7a9a62), [x, -3, -60], scene, { cast: false }); h.scale.set(30, 12, 14); } }
// ---- 1912 open tourer, faces +x ----
const car = new THREE.Group(); scene.add(car);
const carBody = new THREE.Group(); car.add(carBody);
const carWheels = [];
{ const green = toon(0x2a5a4a), blk = toon(0x1c1a1e), brass = toon(0xd8b050), leather = toon(0x6a3a22);
  tbox(4.0, 0.22, 1.5, blk, [0, 0.55, 0], carBody, 2);
  tbox(1.3, 0.62, 1.2, green, [1.35, 0.95, 0], carBody, 1.5); // bonnet
  tbox(0.08, 0.66, 1.0, brass, [2.02, 0.96, 0], carBody, 0.5); // radiator
  tbox(2.6, 0.5, 1.5, green, [-0.6, 0.9, 0], carBody, 1.5); // tub (top at 1.15)
  tbox(0.08, 0.5, 1.2, toon(0xcfe6f4), [0.66, 1.5, 0], carBody, 1); // windscreen
  cyl(0.18, 0.18, 0.04, blk, [0.45, 1.45, -0.3], carBody, 14).rotation.z = Math.PI / 2.5;
  for (const s of [-1, 1]) { tbox(1.0, 0.05, 0.35, blk, [1.4, 0.68, s * 0.85], carBody, 1); add(new THREE.SphereGeometry(0.14, 12, 8), brass, [2.05, 1.18, s * 0.45], carBody); }
  // the packed parachute tied to the back of the rear seat
  tbox(0.4, 0.42, 0.55, toon(0x8a7a4a), [-2.05, 1.15, 0], carBody, 1);
  for (const dz of [-0.15, 0.15]) tbox(0.42, 0.05, 0.05, toon(0x3a2a1a), [-2.05, 1.18, dz], carBody, 1);
  for (const [x, z] of [[-1.35, -0.8], [-1.35, 0.8], [1.35, -0.8], [1.35, 0.8]]) {
    const w = new THREE.Group(); w.position.set(x, 0.42, z); car.add(w); carWheels.push(w);
    const t = cyl(0.42, 0.42, 0.14, blk, [0, 0, 0], w, 18); t.rotation.x = Math.PI / 2;
    const h = cyl(0.12, 0.12, 0.16, brass, [0, 0, 0], w, 10); h.rotation.x = Math.PI / 2;
    for (let k = 0; k < 4; k++) tbox(0.05, 0.66, 0.04, toon(0xd8c8a0), [0, 0, 0], w, 1).rotation.z = k * Math.PI / 4;
  } }
// ---- biplane, faces +x ----
const plane = new THREE.Group(); scene.add(plane);
let prop;
{ const cloth = toon(0xe8d8b0), wood = toon(0x8a5a32), red = toon(0xc8402e);
  tbox(4.4, 0.6, 0.62, cloth, [0, 0, 0], plane, 1.5); tbox(0.5, 0.62, 0.64, wood, [2.3, 0, 0], plane, 1);
  tbox(0.7, 0.08, 0.5, toon(0x2a2024), [-0.7, 0.3, 0], plane, 1); // cockpit hole
  for (const y of [-0.3, 1.75]) tbox(1.2, 0.08, 6.4, cloth, [0.6, y, 0], plane, 2);
  for (const z of [-2.6, -1.2, 1.2, 2.6]) for (const x of [0.15, 1.05]) tbox(0.05, 2.05, 0.05, wood, [x, 0.72, z], plane, 1);
  tbox(0.8, 0.06, 2.0, cloth, [-2.0, 0.05, 0], plane, 1); tbox(0.7, 0.8, 0.06, red, [-2.1, 0.4, 0], plane, 1);
  for (const z of [-0.6, 0.6]) { const w = cyl(0.25, 0.25, 0.1, toon(0x1c1a1e), [0.9, -0.9, z], plane, 14); w.rotation.x = Math.PI / 2; tbox(0.05, 0.6, 0.05, wood, [0.9, -0.6, z * 0.6], plane, 1); }
  prop = new THREE.Group(); prop.position.set(2.6, 0, 0); plane.add(prop); tbox(0.08, 1.8, 0.16, wood, [0, 0, 0], prop, 1); }
// ---- theatre stage at STAGE ----
const curtL = new THREE.Group(), curtR = new THREE.Group();
{ const X = (x) => STAGE[0] + x, Z = (z) => STAGE[2] + z;
  const red = toon(0x9a1e2a), gold = toon(0xd8b050);
  tbox(12, 0.6, 6, toon(0xffffff, texOf(PT.planks('#9a6a40', 6))), [X(0), 0.3, Z(-1)], scene, 2);
  tbox(12, 0.6, 0.1, toon(0x3a1e18), [X(0), 0.3, Z(2.01)], scene, 1);
  tbox(14, 8, 0.2, toon(0x2a1a22), [X(0), 4, Z(-3.6)], scene, 2);
  tbox(7, 3.5, 0.06, toon(0xffffff, texOf(PT.plainWall('#6a8ab0'))), [X(0), 2.4, Z(-3.45)], scene, 3); // painted backdrop
  for (const [x, s] of [[-2.2, 1.6], [2.4, 1.2], [0.3, 2.0]]) add(new THREE.SphereGeometry(s, 14, 8), toon(0x5a7a4a), [X(x), 0.6, Z(-3.4)]).scale.z = 0.1;
  tbox(9, 1.0, 0.3, red, [X(0), 5.0, Z(1.6)], scene, 1); tbox(9, 0.12, 0.32, gold, [X(0), 4.5, Z(1.6)], scene, 1);
  curtL.position.set(X(-4.5), 0, Z(1.5)); curtR.position.set(X(4.5), 0, Z(1.5)); scene.add(curtL); scene.add(curtR);
  for (let i = 0; i < 6; i++) { cyl(0.25, 0.25, 5.4, red, [i * 0.42, 3.3, (i % 2) * 0.1], curtL, 10); cyl(0.25, 0.25, 5.4, red, [-i * 0.42, 3.3, (i % 2) * 0.1], curtR, 10); }
  for (let i = -5; i <= 5; i++) add(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), [X(i * 0.6), 0.66, Z(1.9)], scene, { cast: false }); }
// ---- workshop at SHOP (night, lamp) ----
{ const X = (x) => SHOP[0] + x, Z = (z) => SHOP[2] + z;
  tbox(12, 0.1, 12, toon(0xffffff, texOf(PT.planks('#7a5232', 6))), [X(0), -0.04, Z(2)], scene, 2);
  const wall = toon(0xffffff, texOf(PT.planks('#8a6a4a', 7, true)));
  tbox(12, 3.6, 0.2, wall, [X(0), 1.8, Z(-2.4)], scene, 2); tbox(0.2, 3.6, 12, wall, [X(-4), 1.8, Z(2)], scene, 2); tbox(0.2, 3.6, 12, wall, [X(4), 1.8, Z(2)], scene, 2);
  tbox(12, 0.2, 12, toon(0x5a4030), [X(0), 3.6, Z(2)], scene, 2);
  // pinned drawing of a parachute on the back wall
  const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2a4a8a'; g.lineWidth = 5;
  g.beginPath(); g.arc(128, 120, 80, Math.PI, 0); g.stroke(); for (const x of [48, 88, 128, 168, 208]) { g.beginPath(); g.moveTo(x, 120); g.lineTo(128, 220); g.stroke(); } g.beginPath(); g.arc(128, 228, 12, 0, 6.3); g.stroke();
  add(new THREE.PlaneGeometry(1.0, 1.0), toon(0xffffff, texOf(cv)), [X(1.2), 2.1, Z(-2.28)], scene, { cast: false });
  // tool rack + hanging lamp + workbench against the left wall + shelf
  tbox(1.6, 0.06, 0.1, toon(0x5a3a22), [X(-1.3), 2.3, Z(-2.25)], scene, 1);
  for (const dx of [-0.5, -0.1, 0.3]) tbox(0.06, 0.5, 0.04, toon(0x8a8a94), [X(-1.3 + dx), 2.05, Z(-2.2)], scene, 1);
  cyl(0.01, 0.01, 0.8, toon(0x2a2a2a), [X(0), 3.2, Z(-0.8)], scene, 4);
  add(new THREE.ConeGeometry(0.25, 0.25, 12, 1, true), toon(0x2a4a3a), [X(0), 2.7, Z(-0.8)]).material.side = THREE.DoubleSide;
  add(new THREE.SphereGeometry(0.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), [X(0), 2.6, Z(-0.8)], scene, { cast: false });
  const tb = toon(0x7a5232); tbox(0.8, 0.08, 2.2, tb, [X(-3.4), 0.9, Z(-1)], scene, 1); tbox(0.7, 0.86, 2.0, toon(0x5a3a22), [X(-3.45), 0.43, Z(-1)], scene, 1);
  tbox(2.0, 0.06, 0.4, tb, [X(2.6), 1.6, Z(-2.2)], scene, 1); for (const dx of [-0.6, 0, 0.6]) cyl(0.12, 0.12, 0.3, toon([0x4a6a8a, 0xc8a050, 0x8a3a2a][(dx * 5 + 3) % 3 | 0]), [X(2.6 + dx), 1.78, Z(-2.2)], scene, 10); }
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 160 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
// small puffy clouds around the sky set (SKY)
for (let i = 0; i < 8; i++) { const t = texOf(PT.cloud(i + 20)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  m.position.set(S.SKY[0] - 30 + i * 8, S.SKY[1] - 6 + R(i) * 12, S.SKY[2] - 25 - R(i * 3) * 15); ND(m, 'hide'); scene.add(m); }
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

const fxDraw = { chute: [600, 500, (p, t, a) => C.drawChute(p, t, a)], silk: [400, 300, (p, t) => C.drawSilk(p, t)], speed: [600, 200, (p, t) => C.drawSpeed(p, t)], rabbit: [300, 240, (p, t, a) => C.drawRabbit(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], paper: [400, 300, (p, t, a) => C.drawPaper(p, t, a)], letter: [300, 220, (p) => C.drawLetter(p)], coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], drop: [200, 200, (p) => C.drawDrop(p)] };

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
  const K = ws.car; car.visible = !!K.on;
  if (K.on) { car.position.set(K.x, 0, K.z); carBody.position.y = K.bounce; carBody.rotation.z = K.pitch; for (const w of carWheels) w.rotation.z = -K.wheel; }
  const PL = ws.plane; plane.visible = !!PL.on;
  if (PL.on) { plane.position.set(PL.x, PL.y, PL.z); plane.rotation.set(PL.roll, 0, PL.pitch); prop.rotation.x = PL.prop; }
  curtL.position.x = STAGE[0] - 4.5 - 2.5 * ws.curtain + 2.5; curtR.position.x = STAGE[0] + 4.5 + 2.5 * ws.curtain - 2.5;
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
