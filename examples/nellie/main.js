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

// ---------- world: Blackwell's Island asylum exterior (origin), ward (WARD), boarding-house room (ROOM), courtroom (COURT) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
// water everywhere, island lawn around the asylum
ground(3000, 3000, PT.sea(), 14, [0, 0], -0.25);
{ const isl = add(new THREE.CylinderGeometry(40, 44, 0.6, 40), toon(0xffffff, texOf(PT.grass(), [16, 16])), [0, -0.3, -14], scene, { cast: false }); }
ground(2.0, 26, PT.gravel(), 2, [-0.1, -6], 0.006);
const stoneMat = toon(0xffffff, texOf(PT.stone('#9a9488'))), roofMat = toon(0x4a4e5a), winMat = toon(0x2a3446), sill = toon(0xd8d0c0);
const wing = (x, z, w, h, d) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  tbox(w, h, d, stoneMat, [0, h / 2, 0], g, 3);
  const r = tbox(w + 0.4, 0.3, d + 0.4, roofMat, [0, h + 0.15, 0], g, 2);
  for (let fl = 0; fl < 3; fl++) for (let i = 0; i < Math.floor(w / 2.2); i++) { const wx = -w / 2 + 1.1 + i * 2.2; if (Math.abs(x + wx) < 1.4 && fl === 0) continue;
    tbox(0.8, 1.3, 0.08, winMat, [wx, 1.6 + fl * 2.6, d / 2 + 0.02], g, 1); tbox(1.0, 0.12, 0.16, sill, [wx, 0.9 + fl * 2.6, d / 2 + 0.06], g, 1);
    for (const bx of [-0.2, 0, 0.2]) tbox(0.04, 1.3, 0.04, toon(0x1a1a20), [wx + bx, 1.6 + fl * 2.6, d / 2 + 0.07], g, 1); }
  return g; };
wing(0, -16, 9, 8.2, 8); wing(-14, -18, 19, 7.6, 7); wing(14, -18, 19, 7.6, 7);
// octagon tower with dome over the entrance
{ cyl(3.6, 3.6, 14, stoneMat, [0, 7, -15.5], scene, 8); add(new THREE.ConeGeometry(4.0, 3.5, 8), roofMat, [0, 15.75, -15.5]); cyl(0.12, 0.12, 2, toon(0x2a2a30), [0, 18.2, -15.5], scene, 6);
  tbox(1.8, 2.8, 0.1, toon(0x5a3a24), [0, 1.4, -11.9], scene, 1); tbox(2.4, 0.3, 0.3, sill, [0, 3.0, -11.9], scene, 1);
  tbox(2.6, 0.6, 1.2, stoneMat, [0, 0.15, -11.3], scene, 1); }
// iron fence with open gate, trees, rowboat at a little dock
{ const iron = toon(0x22222a);
  for (const s of [-1, 1]) { for (let i = 0; i < 18; i++) cyl(0.03, 0.03, 1.3, iron, [s * (1.4 + i * 0.35), 0.65, -8], scene, 5); tbox(6.4, 0.06, 0.06, iron, [s * 4.4, 1.2, -8], scene, 1); tbox(0.25, 1.9, 0.25, stoneMat, [s * 1.3, 0.95, -8], scene, 1); }
  const pineMats = [toon(0x2f6a44), toon(0x3a7a4e), toon(0x2a5e3e)], trunk = toon(0x6a4a30);
  const tree = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
    cyl(0.2, 0.3, 2.4, trunk, [0, 1.2, 0], g, 7); for (let k = 0; k < 2; k++) add(new THREE.SphereGeometry(1.5 - k * 0.4, 10, 8), pineMats[(i + k) % 3], [0, 3.0 + k * 1.0, 0], g); };
  [[-5, -5], [5.5, -4.5], [-8, -10], [8.5, -10], [-11, -3], [12, -3], [-6, 2.5]].forEach(([x, z], i) => tree(x, z, 0.9 + R(i) * 0.4, i));
  const wd = toon(0x7a5a3a); tbox(1.6, 0.15, 5, wd, [4.2, 0.05, 3.2], scene, 1);
  const boat = new THREE.Group(); boat.position.set(5.6, -0.1, 4.0); scene.add(boat);
  tbox(1.2, 0.4, 3.0, toon(0x9a4a2a), [0, 0.2, 0], boat, 1); tbox(1.0, 0.1, 2.8, toon(0x6a3a22), [0, 0.36, 0], boat, 1);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; add(new THREE.SphereGeometry(30 + R(i) * 20, 14, 8), toon([0x6a8a5a, 0x7a9462][i % 2]), [Math.cos(a) * 420, -20, Math.sin(a) * 420 - 100], scene, { cast: false }).scale.y = 0.35; } }
// ---- asylum ward at WARD ----
const WARD = S.WARD;
const doorPivot = new THREE.Group();
const wardWall = () => { const [c, g] = PT.canvas(256, 256); g.fillStyle = '#e4e8dc'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#8aa894'; g.fillRect(0, 150, 256, 106); g.fillStyle = '#6a8a74'; g.fillRect(0, 146, 256, 8);
  g.strokeStyle = 'rgba(60,80,70,.35)'; g.lineWidth = 2; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 154); g.lineTo(x, 256); g.stroke(); } for (let y = 186; y < 256; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  return c; };
{ const X = (x) => WARD[0] + x, Z = (z) => WARD[2] + z;
  const fl = toon(0xffffff, texOf(PT.planks('#8a7a62', 6))), wall = toon(0xffffff, texOf(wardWall()));
  tbox(12, 0.1, 12, fl, [X(0), -0.04, Z(2)], scene, 2);
  tbox(12, 3.8, 0.2, wall, [X(0), 1.9, Z(-2.3)], scene, 3.8);
  tbox(0.2, 3.8, 12, wall, [X(-4.2), 1.9, Z(2)], scene, 3.8); tbox(0.2, 3.8, 12, wall, [X(4.2), 1.9, Z(2)], scene, 3.8);
  tbox(12, 0.2, 12, toon(0xd8dcd0), [X(0), 3.8, Z(2)], scene, 2);
  // barred window (left of centre, high on the back wall)
  tbox(1.1, 1.0, 0.06, toon(0xcfe6f4, null, { emissive: 0x7a9ab0 }), [X(-1.6), 2.45, Z(-2.18)], scene, 1);
  for (const dx of [-0.36, -0.12, 0.12, 0.36]) tbox(0.04, 1.0, 0.05, toon(0x2a2a30), [X(-1.6 + dx), 2.45, Z(-2.13)], scene, 1);
  tbox(1.3, 0.1, 0.16, toon(0x6a6a64), [X(-1.6), 1.92, Z(-2.14)], scene, 1);
  // iron beds along the left wall
  const iron = toon(0xf0f0ea), sheet = toon(0xe8e4dc), blanket = toon(0x8a96a4);
  for (const z of [-1.2, 1.0]) { const bx = X(-3.4);
    tbox(0.9, 0.08, 1.9, sheet, [bx, 0.5, Z(z)], scene, 1); tbox(0.92, 0.1, 1.2, blanket, [bx, 0.56, Z(z + 0.3)], scene, 1);
    for (const s of [-1, 1]) { tbox(0.9, 0.06, 0.05, iron, [bx, 0.95, Z(z + s * 0.95)], scene, 1); for (const dx of [-0.42, 0.42]) cyl(0.025, 0.025, 1.0, iron, [bx + dx, 0.5, Z(z + s * 0.95)], scene, 6); } }
  // heavy ward door on the back wall at DOORX, pivot on its left edge
  const D = S.DOORX;
  tbox(1.3, 2.35, 0.08, toon(0x4a4a44), [X(D), 1.17, Z(-2.18)], scene, 1);
  tbox(1.1, 2.15, 0.02, toon(0x1a1418), [X(D), 1.08, Z(-2.13)], scene, 1);
  doorPivot.position.set(X(D) - 0.55, 0, Z(-2.1)); scene.add(doorPivot);
  tbox(1.1, 2.15, 0.07, toon(0x5a6a5a), [0.55, 1.08, 0], doorPivot, 1);
  tbox(0.36, 0.26, 0.02, toon(0x1a1418), [0.55, 1.65, 0.04], doorPivot, 1);
  for (const dx of [-0.1, 0, 0.1]) tbox(0.025, 0.26, 0.03, toon(0x9a9a94), [0.55 + dx, 1.65, 0.05], doorPivot, 1);
  add(new THREE.SphereGeometry(0.05, 8, 6), toon(0x8a8a84), [0.95, 1.05, 0.06], doorPivot);
  // wall lamp + a chair against the right wall
  tbox(0.12, 0.3, 0.1, toon(0x8a8a84), [X(-0.2), 2.6, Z(-2.15)], scene, 1);
  add(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), [X(-0.2), 2.82, Z(-2.06)], scene, { cast: false });
  const wd = toon(0x6a4a30); tbox(0.5, 0.06, 0.5, wd, [X(3.4), 0.46, Z(-1.3)], scene, 1); tbox(0.5, 0.6, 0.06, wd, [X(3.4), 0.76, Z(-1.53)], scene, 1);
  for (const [dx, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) tbox(0.05, 0.46, 0.05, wd, [X(3.4 + dx), 0.23, Z(-1.3 + dz)], scene, 1);
}
// ---- boarding-house room at ROOM (mirror frame + parlour) ----
const ROOM = S.ROOM;
{ const X = (x) => ROOM[0] + x, Z = (z) => ROOM[2] + z;
  const fl = toon(0xffffff, texOf(PT.planks('#a8703e', 6))), wall = toon(0xffffff, texOf(PT.salonWall(), [1, 1]));
  tbox(12, 0.1, 12, fl, [X(0), -0.04, Z(2)], scene, 2);
  tbox(12, 3.6, 0.2, wall, [X(0), 1.8, Z(-2.4)], scene, 2.4);
  tbox(0.2, 3.6, 12, wall, [X(-4.5), 1.8, Z(2)], scene, 2.4); tbox(0.2, 3.6, 12, wall, [X(4.5), 1.8, Z(2)], scene, 2.4);
  tbox(12, 0.2, 12, toon(0xe8dcc0), [X(0), 3.6, Z(2)], scene, 2);
  ground(3.2, 2.0, PT.carpet(), 1.6, [X(0), Z(-0.3)], 0.012);
  // gilt mirror frame in front of Nellie (the camera looks "through" the mirror)
  const gold = toon(0xd8b050), MZ = Z(-0.35), cx = X(-2.6);
  tbox(1.24, 0.12, 0.08, gold, [cx, 2.32, MZ], scene, 1); tbox(1.24, 0.12, 0.08, gold, [cx, 0.86, MZ], scene, 1);
  for (const s of [-1, 1]) tbox(0.12, 1.58, 0.08, gold, [cx + s * 0.62, 1.59, MZ], scene, 1);
  add(new THREE.SphereGeometry(0.09, 10, 8), gold, [cx, 2.46, MZ]);
  tbox(1.5, 0.08, 0.5, toon(0x6a4028), [cx, 0.8, MZ + 0.05], scene, 1);
  // candle on a side table (left), picture frame, lamp table + window on the back wall (parlour)
  const tb = toon(0x7a5232); tbox(0.6, 0.06, 0.5, tb, [X(-3.7), 0.78, Z(-2.0)], scene, 1);
  for (const [dx, dz] of [[-0.25, -0.2], [0.25, -0.2], [-0.25, 0.2], [0.25, 0.2]]) tbox(0.05, 0.76, 0.05, tb, [X(-3.7 + dx), 0.38, Z(-2.0 + dz)], scene, 1);
  cyl(0.05, 0.05, 0.2, toon(0xf4f0e0), [X(-3.7), 0.92, Z(-2.0)], scene, 8);
  add(new THREE.ConeGeometry(0.04, 0.1, 7), new THREE.MeshBasicMaterial({ color: 0xffc040 }), [X(-3.7), 1.07, Z(-2.0)], scene, { cast: false });
  tbox(0.9, 0.7, 0.05, toon(0xc8a050), [X(1.4), 2.3, Z(-2.28)], scene, 1); tbox(0.76, 0.56, 0.02, toon(0x5a7a8a), [X(1.4), 2.3, Z(-2.25)], scene, 1);
  tbox(1.0, 1.2, 0.06, toon(0xbfe0f4, null, { emissive: 0x6a8aa0 }), [X(-0.2), 2.1, Z(-2.29)], scene, 1);
  tbox(1.2, 0.08, 0.14, toon(0x6a4028), [X(-0.2), 1.48, Z(-2.27)], scene, 1);
  const sofa = toon(0x7a3a4a); tbox(2.0, 0.45, 0.7, sofa, [X(2.8), 0.25, Z(-1.9)], scene, 1); tbox(2.0, 0.6, 0.18, sofa, [X(2.8), 0.7, Z(-2.2)], scene, 1);
}
// ---- courtroom at COURT ----
const COURT = S.COURT;
{ const X = (x) => COURT[0] + x, Z = (z) => COURT[2] + z;
  const fl = toon(0xffffff, texOf(PT.planks('#7a5232', 6))), panel = toon(0xffffff, texOf(PT.planks('#8a5a34', 8, true)));
  tbox(12, 0.1, 12, fl, [X(0), -0.04, Z(2)], scene, 2);
  tbox(12, 5, 0.2, toon(0xffffff, texOf(PT.plainWall('#d8c8a8'))), [X(0), 2.5, Z(-4.0)], scene, 3);
  tbox(12, 1.3, 0.1, panel, [X(0), 0.65, Z(-3.88)], scene, 1.5);
  for (const s of [-1, 1]) tbox(0.2, 5, 12, toon(0xffffff, texOf(PT.plainWall('#d8c8a8'))), [X(s * 5), 2.5, Z(2)], scene, 3);
  tbox(12, 0.2, 12, toon(0xc8b898), [X(0), 5, Z(2)], scene, 2);
  // raised dais + judge's bench (judge stands 0.55 m behind it)
  const wd = toon(0xffffff, texOf(PT.planks('#6a4226', 5, true)));
  tbox(3.6, 0.45, 1.6, toon(0x5a3a22), [X(0), 0.22, Z(-3.0)], scene, 1);
  tbox(3.0, 1.2, 0.5, wd, [X(0), 0.6, Z(-2.0)], scene, 1); tbox(3.2, 0.1, 0.7, toon(0x4a2a18), [X(0), 1.25, Z(-2.0)], scene, 1);
  // sounding block for the gavel, inkwell, big seal on the wall, two tall windows
  tbox(0.3, 0.06, 0.2, toon(0x4a2a18), [X(0.55), 1.33, Z(-2.05)], scene, 1);
  cyl(0.06, 0.07, 0.1, toon(0x20202a), [X(-0.9), 1.35, Z(-2.0)], scene, 8);
  cyl(0.55, 0.55, 0.06, toon(0xd8b050), [X(0), 3.7, Z(-3.88)], scene, 24).rotation.x = Math.PI / 2;
  cyl(0.42, 0.42, 0.07, toon(0x2a3e6a), [X(0), 3.7, Z(-3.86)], scene, 24).rotation.x = Math.PI / 2;
  for (const x of [-3.2, 3.2]) tbox(1.0, 2.2, 0.06, toon(0xbfe0f4, null, { emissive: 0x6a8aa0 }), [X(x), 2.9, Z(-3.92)], scene, 1);
  // rail with spindles for the public (low, in front of the camera's floor line)
  for (let i = -5; i <= 5; i++) cyl(0.03, 0.03, 0.7, toon(0x6a4226), [X(i * 0.45 + (i < 0 ? -0.8 : 0.8)), 0.35, Z(1.0)], scene, 6);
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

const fxDraw = { rabbit: [300, 240, (p, t, a) => C.drawRabbit(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], paper: [400, 300, (p, t, a) => C.drawPaper(p, t, a)], letter: [300, 220, (p) => C.drawLetter(p)], coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], drop: [200, 200, (p) => C.drawDrop(p)] };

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
  doorPivot.rotation.y = 1.3 * ws.door;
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
