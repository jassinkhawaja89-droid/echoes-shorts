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

const OFFICE = S.OFFICE, STUDY = S.STUDY, LAB = S.LAB, HALL = S.HALL, HOSP = S.HOSP, BOX = S.BOX;
// ---------- world: Wichita office (OFFICE), Einstein's study (STUDY), hospital lab (LAB), corridor (HALL), hospital front (HOSP), Kansas road (x 250..420) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const room = (B, wallCv, floorCv, T = 2, side = true) => { const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(10, 0.1, 9, toon(0xffffff, texOf(floorCv)), [X(0), -0.04, Z(1.5)], scene, T);
  const wall = toon(0xffffff, texOf(wallCv));
  tbox(10, 7, 0.2, wall, [X(0), 3.5, Z(-2.5)], scene, 2.5);
  if (side) { tbox(0.2, 7, 9, wall, [X(-4.2), 3.5, Z(1.5)], scene, 2.5); tbox(0.2, 7, 9, wall, [X(4.2), 3.5, Z(1.5)], scene, 2.5); }
  tbox(10, 0.18, 0.08, toon(0x5a3a22), [X(0), 0.09, Z(-2.38)], scene, 1); };
const label = (text, w, h, bg, fg, pos, parent = scene, ry = 0) => { const m = add(new THREE.PlaneGeometry(w, h), toon(0xffffff, texOf(PT.sign(text, bg, fg))), pos, parent, { cast: false }); m.rotation.y = ry; return m; };
const glass = new THREE.MeshToonMaterial({ color: 0xcfe8ec, gradientMap: grad, transparent: true, opacity: 0.55 });
const jar3 = (x, y, z, parent = scene, s = 1) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
  cyl(0.1, 0.1, 0.26, glass, [0, 0.13, 0], g, 12); add(new THREE.SphereGeometry(0.07, 10, 8), toon(0xf29ab0), [0, 0.1, 0], g); cyl(0.105, 0.105, 0.04, toon(0x9aa0aa), [0, 0.28, 0], g, 12); return g; };

// ---- Wichita office 1978 at OFFICE: wood panelling, carpet, door in the back wall, desk, cider box + beer cooler ----
let door, cooler, flapF, flapB;
{ const X = (x) => OFFICE[0] + x, Z = (z) => OFFICE[2] + z;
  room(OFFICE, PT.planks('#8a5e3a', 8, true), PT.carpet());
  // doorway (dark hall behind) + door hinged at its left edge
  tbox(1.2, 2.3, 0.22, toon(0x3a2a1e), [X(-1.6), 1.15, Z(-2.48)], scene, 1);
  add(new THREE.PlaneGeometry(1.0, 2.15), toon(0x2a2a30), [X(-1.6), 1.08, Z(-2.37)], scene, { cast: false });
  door = new THREE.Group(); door.position.set(X(-2.1), 0, Z(-2.34)); scene.add(door);
  tbox(1.0, 2.15, 0.06, toon(0xffffff, texOf(PT.planks('#6a4228', 3, true))), [0.5, 1.08, 0], door, 1);
  add(new THREE.SphereGeometry(0.045, 8, 6), toon(0xd8b050), [0.88, 1.05, 0.05], door);
  // window with blinds, framed diploma, desk with lamp + phone, filing cabinet, potted plant
  tbox(1.6, 1.2, 0.05, toon(0xcfe0ea), [X(0.6), 1.8, Z(-2.37)], scene, 1);
  for (let i = 0; i < 8; i++) tbox(1.6, 0.05, 0.03, toon(0xe8e0cc), [X(0.6), 1.3 + i * 0.14, Z(-2.33)], scene, 1);
  tbox(0.6, 0.45, 0.03, toon(0xd8b050), [X(-0.4), 1.95, Z(-2.38)], scene, 1); tbox(0.5, 0.36, 0.03, toon(0xf4efe0), [X(-0.4), 1.95, Z(-2.36)], scene, 1);
  tbox(1.5, 0.08, 0.8, toon(0x6a4226), [X(-3.0), 0.76, Z(-1.6)], scene, 1); tbox(1.4, 0.72, 0.7, toon(0x5a3820), [X(-3.0), 0.36, Z(-1.6)], scene, 1);
  cyl(0.12, 0.15, 0.04, toon(0x2a4a3a), [X(-3.3), 0.82, Z(-1.7)], scene, 10); cyl(0.015, 0.015, 0.35, toon(0x2a2a2a), [X(-3.3), 0.98, Z(-1.7)], scene, 6);
  add(new THREE.ConeGeometry(0.16, 0.18, 12, 1, true), toon(0x2a6a4a), [X(-3.3), 1.18, Z(-1.7)]).material.side = THREE.DoubleSide;
  tbox(0.6, 1.3, 0.6, toon(0x7a8a8a), [X(3.4), 0.65, Z(-2.0)], scene, 1); for (const y of [0.35, 0.75, 1.15]) tbox(0.3, 0.04, 0.02, toon(0xd8d8d0), [X(3.4), y, Z(-1.69)], scene, 1);
  cyl(0.2, 0.15, 0.35, toon(0xb8643a), [X(-3.6), 0.18, Z(0.6)], scene, 10); for (let i = 0; i < 5; i++) add(new THREE.SphereGeometry(0.2, 8, 6), toon(0x3a7a4a), [X(-3.6 + Math.cos(i) * 0.15), 0.55 + i * 0.08, Z(0.6 + Math.sin(i) * 0.15)]);
  // cider box (open top, flaps) + red beer cooler on top
  const bx = new THREE.Group(); bx.position.set(X(BOX[0]), 0, Z(BOX[2])); scene.add(bx);
  const card = toon(0xc89a5a);
  tbox(0.6, 0.03, 0.45, card, [0, 0.015, 0], bx, 1); tbox(0.03, 0.45, 0.45, card, [-0.285, 0.225, 0], bx, 1); tbox(0.03, 0.45, 0.45, card, [0.285, 0.225, 0], bx, 1);
  tbox(0.6, 0.45, 0.03, card, [0, 0.225, -0.21], bx, 1);
  const front = tbox(0.6, 0.45, 0.03, card, [0, 0.225, 0.21], bx, 1);
  label('CIDER', 0.46, 0.16, '#c89a5a', '#7a2a1a', [0, 0.27, 0.228], bx);
  add(new THREE.PlaneGeometry(0.54, 0.4), toon(0x2a1e14), [0, 0.43, 0], bx, { cast: false }).rotation.x = -Math.PI / 2;
  flapF = new THREE.Group(); flapF.position.set(0, 0.45, 0.22); bx.add(flapF); tbox(0.58, 0.02, 0.22, card, [0, 0, -0.11], flapF, 1);
  flapB = new THREE.Group(); flapB.position.set(0, 0.45, -0.22); bx.add(flapB); tbox(0.58, 0.02, 0.22, card, [0, 0, 0.11], flapB, 1);
  cooler = new THREE.Group(); cooler.position.set(X(BOX[0]), 0.46, Z(BOX[2])); scene.add(cooler);
  const cb = new THREE.Group(); cb.position.set(0.35, 0, 0); cooler.add(cb); // pivot at the right bottom edge
  tbox(0.7, 0.34, 0.44, toon(0xc8282e), [-0.35, 0.17, 0], cb, 1); tbox(0.72, 0.08, 0.46, toon(0xf4f0e8), [-0.35, 0.38, 0], cb, 1);
  tbox(0.3, 0.04, 0.06, toon(0xf4f0e8), [-0.35, 0.44, 0], cb, 1);
  cooler.userData.cb = cb; }
// ---- Einstein's study at STUDY: chalkboard with E = mc2, bookshelf, desk with pipe and papers, empty chair with violin, lamp ----
let lampBulb, lampLight;
{ const X = (x) => STUDY[0] + x, Z = (z) => STUDY[2] + z;
  room(STUDY, PT.plainWall('#c8b496'), PT.parquet());
  const [cv, g] = PT.canvas(512, 256); g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#f4f4ec'; g.font = 'italic 700 110px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('E = mc²', 256, 120);
  g.font = '700 30px Georgia, serif'; g.fillText('∫ dx    ∂t    √2', 256, 215);
  tbox(2.7, 1.45, 0.06, toon(0x6a4226), [X(-0.3), 1.85, Z(-2.42)], scene, 1);
  add(new THREE.PlaneGeometry(2.5, 1.25), toon(0xffffff, texOf(cv)), [X(-0.3), 1.85, Z(-2.38)], scene, { cast: false });
  const sh = toon(0x6a4226); tbox(1.6, 2.6, 0.4, sh, [X(-3.0), 1.3, Z(-2.2)], scene, 1);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) tbox(0.16, 0.42 + 0.06 * ((i * 3 + r) % 3), 0.3, toon([0x8a2a2a, 0x2a4a7a, 0x4a6a3a, 0xc8a050][(i + r) % 4]), [X(-3.62 + i * 0.2), 0.3 + r * 0.62 + 0.24, Z(-2.05)], scene, 1);
  // desk at the right, empty chair in front of it (well apart)
  tbox(1.6, 0.08, 0.8, toon(0x7a4a2a), [X(2.4), 0.78, Z(-1.7)], scene, 1); tbox(1.5, 0.74, 0.7, toon(0x5a3a22), [X(2.4), 0.37, Z(-1.7)], scene, 1);
  for (let i = 0; i < 4; i++) tbox(0.3, 0.01, 0.22, toon(0xf4efe0), [X(2.0 + i * 0.12), 0.83 + i * 0.01, Z(-1.6)], scene, 1).rotation.y = i * 0.3;
  cyl(0.04, 0.03, 0.08, toon(0x3a2418), [X(2.8), 0.86, Z(-1.5)], scene, 8); tbox(0.14, 0.02, 0.02, toon(0x3a2418), [X(2.7), 0.88, Z(-1.5)], scene, 1);
  cyl(0.12, 0.15, 0.04, toon(0x2a2a2a), [X(3.0), 0.84, Z(-1.85)], scene, 10); cyl(0.015, 0.015, 0.45, toon(0x2a2a2a), [X(3.0), 1.06, Z(-1.85)], scene, 6);
  add(new THREE.ConeGeometry(0.2, 0.2, 12, 1, true), toon(0x2a5a3a), [X(3.0), 1.3, Z(-1.85)]).material.side = THREE.DoubleSide;
  lampBulb = add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), [X(3.0), 1.22, Z(-1.85)], scene, { cast: false });
  const ch = new THREE.Group(); ch.position.set(X(0.5), 0, Z(-0.9)); ch.rotation.y = -0.4; scene.add(ch); const wd = toon(0x6a3a22);
  tbox(0.55, 0.06, 0.5, wd, [0, 0.46, 0], ch, 1); for (const [x, z] of [[-0.24, -0.21], [0.24, -0.21], [-0.24, 0.21], [0.24, 0.21]]) tbox(0.05, 0.46, 0.05, wd, [x, 0.23, z], ch, 1);
  tbox(0.55, 0.6, 0.05, wd, [0, 0.79, -0.23], ch, 1); tbox(0.45, 0.06, 0.45, toon(0x8a2a2a), [0, 0.5, 0], ch, 1);
  // violin leaning against the chair seat + bow on the seat
  const vi = new THREE.Group(); vi.position.set(0.05, 0.56, 0.05); vi.rotation.x = -0.35; ch.add(vi); const vb = toon(0xa85a22);
  add(new THREE.SphereGeometry(0.12, 12, 8), vb, [0, 0.12, 0], vi).scale.set(1, 1.1, 0.35); add(new THREE.SphereGeometry(0.1, 12, 8), vb, [0, 0.3, 0], vi).scale.set(1, 1, 0.35);
  tbox(0.03, 0.26, 0.03, toon(0x2a1a12), [0, 0.52, 0], vi, 1); add(new THREE.SphereGeometry(0.03, 8, 6), toon(0x2a1a12), [0, 0.67, 0], vi);
  // window with curtain at the left
  tbox(1.0, 1.3, 0.05, toon(0x3a4a6a), [X(-1.9), 1.9, Z(-2.37)], scene, 1); tbox(0.3, 1.6, 0.06, toon(0x8a3a3a), [X(-1.3), 1.9, Z(-2.33)], scene, 1); }
// ---- hospital lab at LAB: tiled walls, shelves on the back wall (right), cabinet, sink; corridor at HALL with a bench ----
{ const X = (x) => LAB[0] + x, Z = (z) => LAB[2] + z;
  room(LAB, PT.plainWall('#e4eeea'), PT.cobble ? PT.plainWall('#b8c4c0') : PT.carpet(), 1);
  tbox(10, 1.1, 0.04, toon(0xffffff, texOf(PT.plainWall('#a8c8c0'))), [X(0), 0.55, Z(-2.38)], scene, 1);
  for (const y of [0.92, 1.47, 2.02]) tbox(2.7, 0.05, 0.35, toon(0x9aa0a8), [X(1.3), y - 0.025, Z(-2.2)], scene, 1);
  for (const x of [-0.06, 2.66]) tbox(0.05, 1.3, 0.35, toon(0x9aa0a8), [X(x), 1.45, Z(-2.2)], scene, 1);
  // tall white cabinet with a few jars at the left (behind Harvey) + sign
  tbox(1.2, 2.2, 0.5, toon(0xe8ecec), [X(-2.2), 1.1, Z(-2.15)], scene, 1); tbox(1.1, 2.0, 0.02, toon(0xcfe6ea), [X(-2.2), 1.15, Z(-1.89)], scene, 1);
  for (const y of [0.7, 1.3]) for (const dx of [-0.35, 0, 0.35]) jar3(X(-2.2 + dx), y, Z(-2.15), scene, 0.9);
  for (const y of [0.65, 1.25]) tbox(1.1, 0.03, 0.4, toon(0xd8dcdc), [X(-2.2), y - 0.02, Z(-2.15)], scene, 1);
  label('PATHOLOGY', 1.6, 0.4, '#2a5a6a', '#ffffff', [X(-0.4), 2.6, Z(-2.37)]);
  tbox(1.0, 0.9, 0.6, toon(0xd8dcdc), [X(3.4), 0.45, Z(-2.0)], scene, 1); tbox(0.6, 0.1, 0.4, toon(0x9aa0a8), [X(3.4), 0.92, Z(-2.0)], scene, 1); }
{ const X = (x) => HALL[0] + x, Z = (z) => HALL[2] + z;
  room(HALL, PT.plainWall('#d8e4e0'), PT.plainWall('#a8b4b0'), 1);
  tbox(10, 1.0, 0.04, toon(0xffffff, texOf(PT.plainWall('#8ab0a8'))), [X(0), 0.5, Z(-2.38)], scene, 1);
  // bench against the back wall: seat top 0.45, front edge z -1.6
  const wd = toon(0x8a5a32); tbox(2.6, 0.06, 0.45, wd, [X(-0.15), 0.42, Z(-1.85)], scene, 1); tbox(2.6, 0.5, 0.05, wd, [X(-0.15), 0.75, Z(-2.1)], scene, 1);
  for (const x of [-1.3, 1.0]) tbox(0.06, 0.42, 0.4, wd, [X(x), 0.21, Z(-1.85)], scene, 1);
  for (const x of [-3, 2.4]) { tbox(1.0, 2.2, 0.06, toon(0xb8a07a), [X(x), 1.1, Z(-2.37)], scene, 1); tbox(0.5, 0.4, 0.02, toon(0xcfe6ea), [X(x), 1.6, Z(-2.33)], scene, 1); }
  label('QUIET PLEASE', 1.4, 0.35, '#f4efe0', '#2a3a4a', [X(-0.15), 2.3, Z(-2.37)]); }
// ---- hospital front at HOSP: brick facade, door, sign, lawn, path ----
{ const X = (x) => HOSP[0] + x, Z = (z) => HOSP[2] + z;
  tbox(16, 7, 0.4, toon(0xffffff, texOf(PT.brick('#9a4a36'))), [X(0), 3.5, Z(-3)], scene, 2.5);
  tbox(2.0, 2.6, 0.1, toon(0x3a2a22), [X(-2.0), 1.3, Z(-2.78)], scene, 1); tbox(2.6, 0.2, 1.2, toon(0xc8c0b0), [X(-2.0), 0.1, Z(-2.2)], scene, 1);
  for (const x of [-5.5, 1.5, 4.5]) for (const y of [1.6, 4.5]) { tbox(1.2, 1.4, 0.06, toon(0xcfe0ea), [X(x), y, Z(-2.78)], scene, 1); tbox(1.3, 0.1, 0.12, toon(0xe8e0d0), [X(x), y - 0.75, Z(-2.75)], scene, 1); }
  label('HOSPITAL', 3.2, 0.7, '#f4efe0', '#2a3a5a', [X(-2.0), 3.2, Z(-2.77)]);
  ground(4, 6, PT.gravel(), 2, [X(-0.5), Z(0)], 0.005);
  for (let i = 0; i < 6; i++) { const t = new THREE.Group(); t.position.set(X(-7 + i * 3), 0, Z(-2.2)); scene.add(t); add(new THREE.SphereGeometry(0.45, 10, 8), toon(0x3a7a4a), [0, 0.4, 0], t).scale.y = 0.8; }
  const trunk = toon(0x6a4a30); for (const x of [5.5, -6.5]) { cyl(0.18, 0.25, 3, trunk, [X(x), 1.5, Z(-1)], scene, 7); add(new THREE.SphereGeometry(1.4, 10, 8), toon(0x4a8a4a), [X(x), 3.6, Z(-1)]); } }
// ---- Kansas road (along x, z = 0) with wheat fields, fence, telephone poles ----
{ ground(220, 4.2, PT.dirt(), 3, [330, 0], 0.006);
  ground(220, 40, PT.field(), 4, [330, -22.1], 0.004); ground(220, 30, PT.field(), 4, [330, 17.1], 0.004);
  const post = toon(0x8a6a4a); for (let x = 222; x < 440; x += 3) tbox(0.1, 0.8, 0.1, post, [x, 0.4, -2.6], scene, 1);
  tbox(218, 0.06, 0.05, post, [331, 0.65, -2.6], scene, 1);
  for (let x = 225; x < 440; x += 14) { cyl(0.08, 0.1, 6, toon(0x6a4a30), [x, 3, -4], scene, 6); tbox(1.4, 0.08, 0.08, toon(0x6a4a30), [x, 5.6, -4], scene, 1); }
  tbox(218, 0.02, 0.02, toon(0x2a2a2a), [331, 5.5, -4], scene, 1);
  const hill = (x, z, s, c) => { const h = add(new THREE.SphereGeometry(1, 20, 10), toon(c), [x, -s * 0.12, z], scene, { cast: false }); h.scale.set(s, s * 0.2, s * 0.6); };
  for (let x = 230; x < 440; x += 50) hill(x, -90, 60, 0xc8a85a);
  const barn = new THREE.Group(); barn.position.set(300, 0, -26); scene.add(barn); tbox(6, 4, 5, toon(0xa83a2a), [0, 2, 0], barn, 2);
  const rf = add(new THREE.CylinderGeometry(3.4, 3.4, 5.2, 4, 1, false, 0, Math.PI), toon(0x5a3a2a), [0, 4, 0], barn); rf.rotation.set(Math.PI / 2, Math.PI / 4, 0); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 1, 0.5);
  cyl(1.4, 1.4, 8, toon(0xc8c8c0), [306, 4, -27], scene, 14); add(new THREE.SphereGeometry(1.4, 12, 8), toon(0x9aa0a8), [306, 8, -27]); }
// ---- 1950s convertible, faces +x ----
const car = new THREE.Group(); scene.add(car);
const carBody = new THREE.Group(); car.add(carBody);
const carWheels = [];
{ const teal = toon(0x5ab0a8), cream = toon(0xf4ecd8), blk = toon(0x1c1a1e), chrome = toon(0xd8dce4), seat = toon(0xc84a3a);
  tbox(4.6, 0.45, 1.7, teal, [0, 0.62, 0], carBody, 2);
  tbox(4.62, 0.1, 1.72, cream, [0, 0.86, 0], carBody, 2);
  tbox(1.5, 0.22, 1.6, teal, [1.45, 0.98, 0], carBody, 1.5); // bonnet
  tbox(1.2, 0.18, 1.6, teal, [-1.75, 0.98, 0], carBody, 1.5); // boot
  tbox(0.1, 0.5, 1.5, toon(0xcfe6f4), [0.62, 1.25, 0], carBody, 1);
  tbox(0.5, 0.45, 1.4, seat, [-0.95, 1.08, 0], carBody, 1); tbox(0.4, 0.35, 1.4, seat, [0.05, 1.03, 0], carBody, 1);
  cyl(0.18, 0.18, 0.04, blk, [0.45, 1.3, -0.3], carBody, 14).rotation.z = Math.PI / 2.5;
  tbox(0.12, 0.2, 1.75, chrome, [2.33, 0.6, 0], carBody, 1); tbox(0.12, 0.2, 1.75, chrome, [-2.33, 0.6, 0], carBody, 1);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.13, 12, 8), toon(0xfff4c0), [2.3, 0.82, s * 0.6], carBody);
  for (const [x, z] of [[-1.45, -0.85], [-1.45, 0.85], [1.45, -0.85], [1.45, 0.85]]) {
    const w = new THREE.Group(); w.position.set(x, 0.4, z); car.add(w); carWheels.push(w);
    const t = cyl(0.4, 0.4, 0.2, blk, [0, 0, 0], w, 18); t.rotation.x = Math.PI / 2;
    const h = cyl(0.2, 0.2, 0.22, toon(0xf4f0e8), [0, 0, 0], w, 12); h.rotation.x = Math.PI / 2;
    tbox(0.05, 0.36, 0.24, chrome, [0, 0, 0], w, 1);
  } }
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

const fxDraw = { glow: [500, 500, (p, t) => C.drawGlow(p, t)], jar: [300, 360, (p, t, a) => C.drawJar(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], burst: [500, 500, (p, t, a) => C.fxBurst(p, t, a.col || '#fff3b0')], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };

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
  const CO = ws.cooler; cooler.position.set(OFFICE[0] + BOX[0] + CO.dx, 0.46 + CO.dy, OFFICE[2] + BOX[2]); cooler.userData.cb.rotation.z = -CO.tilt;
  flapF.rotation.x = ws.flaps; flapB.rotation.x = -ws.flaps;
  door.rotation.y = ws.door;
  lampBulb.material.color.setRGB(0.25 + 0.75 * ws.lamp, 0.22 + 0.72 * ws.lamp, 0.18 + 0.57 * ws.lamp);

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
