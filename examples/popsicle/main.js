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

// ---------- world: Oakland 1905 (weatherboard house with porch, yard, living room) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 10, [0, 0], 0);
ground(2.2, 12, PT.dirt(), 3, [0, 11.5], 0.011);               // path from the steps to the street
ground(400, 7, PT.cobble(), 3, [0, 21], 0.012);                 // street
let door, winGlow = [];
{
  const g = new THREE.Group(); g.position.set(...S.HOUSE); scene.add(g);
  const wb = toon(0xffffff, texOf(PT.weatherboard('#e8d8b8'))), trim = toon(0xf8f4ec), roofM = toon(0xffffff, texOf(PT.planks('#6a4a40', 6, true))), dark = toon(0x241a1c);
  tbox(8, 3.4, 5, wb, [0, 1.7, -0.5], g, 2);                    // main body (front face at z = 2.0)
  // front wall with a real doorway at x = 0 (opening 1.1 x 2.2 above the deck)
  const fz = 3.0, D = S.DECK;
  tbox(3.45, 3.4, 0.12, wb, [-2.275, 1.7, fz], g, 2); tbox(3.45, 3.4, 0.12, wb, [2.275, 1.7, fz], g, 2);
  tbox(1.1, 3.4 - (D + 2.2), 0.12, wb, [0, D + 2.2 + (3.4 - D - 2.2) / 2, fz], g, 2);
  tbox(1.1, D, 0.12, wb, [0, D / 2, fz], g, 1);
  for (const x of [-4, 4]) tbox(0.12, 3.4, 1.0, wb, [x, 1.7, 2.5], g, 2);
  tbox(8, 0.1, 1.0, wb, [0, 3.35, 2.5], g, 2);
  // dark hallway behind the doorway
  tbox(1.3, 2.4, 0.05, dark, [0, D + 1.2, 2.06], g, 1, { cast: false });
  for (const x of [-0.6, 0.6]) tbox(0.04, 2.3, 0.9, dark, [x, D + 1.15, 2.5], g, 1, { cast: false });
  tbox(1.3, 0.05, 0.95, dark, [0, D + 2.22, 2.5], g, 1, { cast: false });
  tbox(1.3, 0.05, 0.95, toon(0x3a2a24), [0, D + 0.01, 2.5], g, 1, { cast: false });
  // door (hinge at x = -0.55, opens inward)
  door = new THREE.Group(); door.position.set(-0.55, D, fz - 0.02); g.add(door);
  tbox(1.08, 2.18, 0.07, toon(0x7a3a2a), [0.54, 1.09, 0], door, 1);
  for (const y of [0.55, 1.55]) tbox(0.8, 0.7, 0.03, toon(0x8a4a34), [0.54, y, 0.045], door, 1);
  add(new THREE.SphereGeometry(0.045, 10, 8), toon(0xe0c060), [0.95, 1.05, 0.06], door);
  tbox(1.3, 0.12, 0.14, trim, [0, D + 2.26, fz + 0.04], g, 1);
  for (const x of [-0.6, 0.6]) tbox(0.1, 2.2, 0.14, trim, [x, D + 1.1, fz + 0.04], g, 1);
  // windows that glow warm in the evening/night
  for (const x of [-2.4, 2.4]) {
    const wm = toon(0x2b3a50); winGlow.push(wm);
    tbox(1.1, 1.2, 0.06, wm, [x, 1.95, fz + 0.07], g, 1);
    tbox(1.3, 0.12, 0.12, trim, [x, 1.3, fz + 0.1], g, 1); tbox(1.3, 0.12, 0.12, trim, [x, 2.6, fz + 0.1], g, 1);
    tbox(0.06, 1.2, 0.1, trim, [x, 1.95, fz + 0.1], g, 1);
  }
  // gable roof over the whole house
  const gab = new THREE.Shape(); gab.moveTo(-4, 0); gab.lineTo(4, 0); gab.lineTo(0, 2.0); gab.closePath();
  for (const z of [-3, 3.0]) add(new THREE.ShapeGeometry(gab), wb, [0, 3.4, z + (z > 0 ? 0.07 : 0)], g).material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) { const r = tbox(4.9, 0.18, 7.2, roofM, [s * 2.1, 4.42, 0], g, 2); r.rotation.z = -s * 0.465; }
  tbox(0.7, 2.2, 0.7, toon(0xffffff, texOf(PT.brick())), [-2.6, 4.8, -1.2], g, 1);
  // porch deck, low front rail with a gap for the steps, porch roof on posts
  const deckM = toon(0xffffff, texOf(PT.planks('#a8845a', 6)));
  tbox(8, D, 2.5, deckM, [0, D / 2, 4.25], g, 1.5);
  tbox(1.6, D * 0.5, 0.9, deckM, [0, D * 0.25, 5.95], g, 1.2);
  const railM = toon(0xf0ebe0), railTop = D + 0.38;
  for (const [x0, x1] of [[-3.95, -0.9], [0.9, 3.95]]) {
    tbox(x1 - x0, 0.07, 0.09, railM, [(x0 + x1) / 2, railTop, 5.42], g, 1);
    for (let x = x0 + 0.05; x <= x1; x += 0.28) tbox(0.05, 0.38, 0.05, railM, [x, D + 0.19, 5.42], g, 1);
  }
  for (const x of [-3.9, 3.9]) tbox(0.14, 2.75, 0.14, railM, [x, D + 1.37, 5.42], g, 1);
  const pr = tbox(8.2, 0.12, 2.8, roofM, [0, D + 2.85, 4.2], g, 2); pr.rotation.x = 0.16;
  // little round porch table with a cloth
  const T = S.TABLE; cyl(0.28, 0.28, 0.05, toon(0x8a5a3a), [T[0], D + 0.73, T[2]], g, 18); cyl(0.04, 0.04, 0.7, toon(0x6a4a30), [T[0], D + 0.36, T[2]], g, 8); cyl(0.18, 0.22, 0.04, toon(0x6a4a30), [T[0], D + 0.02, T[2]], g, 12);
  cyl(0.3, 0.3, 0.012, toon(0xf4f0e6), [T[0], D + 0.762, T[2]], g, 18);
  // a rocking chair on the left of the porch
  { const c = new THREE.Group(); c.position.set(-2.3, D, 3.7); g.add(c); const cw = toon(0x7a5232);
    tbox(0.55, 0.06, 0.5, cw, [0, 0.45, 0], c, 1); tbox(0.55, 0.7, 0.06, cw, [0, 0.82, -0.24], c, 1);
    for (const x of [-0.25, 0.25]) for (const z of [-0.2, 0.2]) tbox(0.05, 0.45, 0.05, cw, [x, 0.22, z], c, 1); }
}
// picket fence along the front of the yard
{ const fm = toon(0xf4f0e8); for (const [x0, x1] of [[-12, -1.2], [1.2, 12]]) { tbox(x1 - x0, 0.06, 0.05, fm, [(x0 + x1) / 2, 0.55, 15], scene, 1); for (let x = x0; x <= x1; x += 0.3) tbox(0.08, 0.8, 0.04, fm, [x, 0.4, 15], scene, 1); } }
// neighbour houses across the yard sides
const nb = (x, z, col, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const wb = toon(0xffffff, texOf(PT.weatherboard(col)));
  tbox(6, 3.2, 6, wb, [0, 1.6, 0], g, 2); for (const s of [-1, 1]) { const r = tbox(3.9, 0.16, 6.6, toon(0x5a4a5a), [s * 1.6, 3.95, 0], g, 2); r.rotation.z = -s * 0.5; }
  const gab = new THREE.Shape(); gab.moveTo(-3, 0); gab.lineTo(3, 0); gab.lineTo(0, 1.6); gab.closePath(); for (const zz of [-3, 3]) add(new THREE.ShapeGeometry(gab), wb, [0, 3.2, zz], g).material.side = THREE.DoubleSide;
  for (const wx of [-1.5, 1.5]) tbox(0.9, 1.0, 0.06, toon(0x2b3a50), [wx, 1.8, 3.02], g, 1); };
nb(-11, 1, '#c8d8e0'); nb(11, 0, '#e0c8c0'); nb(-8, 30, '#d8e0c0', Math.PI); nb(4, 30, '#e8d0a8', Math.PI);
// living room set (open to +z) at ROOM
{
  const k = S.ROOM, g = new THREE.Group(); g.position.set(k[0], 0, k[2]); scene.add(g);
  ground(7.4, 6, PT.planks('#a8784a', 6), 1.5, [k[0], k[2] + 0.6], 0.02);
  ground(3.0, 2.0, PT.carpet(), 3, [k[0] + 0.2, k[2] + 0.2], 0.03);
  const wall = toon(0xffffff, texOf(PT.plainWall('#d8c8a0')));
  tbox(7.4, 3.1, 0.2, wall, [0, 1.55, -2.2], g, 2); tbox(0.2, 3.1, 5, wall, [-3.6, 1.55, 0.2], g, 2); tbox(0.2, 3.1, 5, wall, [3.6, 1.55, 0.2], g, 2);
  tbox(7.4, 0.12, 0.08, toon(0x8a6a4a), [0, 0.06, -2.08], g, 1);
  tbox(7.4, 0.12, 3.6, toon(0xf4ecdc), [0, 3.06, -0.4], g, 2, { cast: false });
  tbox(1.2, 1.1, 0.06, toon(0x9ac8e8), [2.2, 1.85, -2.08], g, 1); tbox(1.35, 0.1, 0.1, toon(0xf8f4ec), [2.2, 2.42, -2.05], g, 1);
  for (const x of [1.5, 2.9]) tbox(0.3, 1.3, 0.06, toon(0x5a7aa8), [x, 1.75, -2.02], g, 1);
  // sideboard with a lamp against the back wall (left), framed picture
  tbox(1.4, 0.8, 0.45, toon(0xffffff, texOf(PT.planks('#7a4a28', 3))), [-2.2, 0.4, -1.9], g, 1);
  cyl(0.06, 0.1, 0.35, toon(0x3a3a3a), [-2.5, 0.98, -1.9], g, 8); add(new THREE.ConeGeometry(0.22, 0.25, 12, 1, true), toon(0xf4e0b0), [-2.5, 1.25, -1.9], g);
  tbox(0.9, 0.6, 0.05, toon(0x8a6a3a), [0.2, 2.15, -2.08], g, 1); tbox(0.76, 0.46, 0.06, toon(0x7ab0c8), [0.2, 2.15, -2.07], g, 1);
  // tall clock on the right
  tbox(0.5, 1.9, 0.35, toon(0x6a3a22), [3.0, 0.95, -1.85], g, 1); cyl(0.17, 0.17, 0.03, toon(0xf4ecd8), [3.0, 1.6, -1.66], g, 16).rotation.x = Math.PI / 2;
}
// trees and hills
const treeMats = [toon(0x3f7a44), toon(0x4a8a4e), toon(0x356a3e)], trunk = toon(0x6a4a30);
const tree = (x, z, s = 1, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.25, 0.35, 3, trunk, [0, 1.5, 0], g, 7);
  add(new THREE.SphereGeometry(2.0, 12, 9), treeMats[i % 3], [0, 4.2, 0], g); add(new THREE.SphereGeometry(1.4, 12, 9), treeMats[(i + 1) % 3], [0.9, 5.2, 0.3], g);
};
{
  let i = 0;
  for (let x = -70; x <= 70; x += 8) for (let z = -60; z <= 60; z += 8) {
    const jx = x + (R(x + z * 7) - 0.5) * 5, jz = z + (R(x * 3 - z) - 0.5) * 5;
    if (R(x * 1.7 + z * 0.3) < 0.8) continue;
    if (Math.abs(jx) < 16 && jz > -8 && jz < 34) continue;
    if (jx > 45 && jx < 75 && jz > -10 && jz < 15) continue;
    tree(jx, jz, 0.8 + 0.5 * R(i * 3), i++);
  }
  tree(-6, -4, 1.1, 1); tree(7, -5, 1.0, 2);
}
for (let i = 0; i < 16; i++) {
  const a = Math.PI + (i / 15) * Math.PI, r = 420 + R(i * 3) * 120, s = 90 + R(i * 7) * 80;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x6a8a6a, 0x5a7a62, 0x7a9670][i % 3]), [Math.cos(a) * r, -s * 0.06, Math.sin(a) * r * 0.6 - 100], scene, { cast: false });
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

const fxDraw = { glass: [300, 400, (p, t, a) => C.drawGlass(p, t, a)], bub: [100, 100, (p, t) => C.drawBub(p, t)], thermo: [200, 500, (p, t) => C.drawThermo(p, t)], spark: [100, 100, (p, t) => C.drawSpark(p, t)], coin: [100, 100, (p, t, a) => C.drawCoin(p, t, a)], stamp: [400, 200, (p, t, a) => C.drawStamp(p, t, a)], moon: [300, 300, (p) => C.drawMoon(p)],  smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], burst: [500, 500, (p, t) => C.fxBurst(p, t, '#fff3b0')], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], count: [600, 320, (p, t, a) => C.drawSign(p, t, a)], bubble: [500, 300, (p, t, a) => C.drawSay(p, t, a)], rock: [200, 200, (p, t, a) => C.drawRock(p, t, a)], zz: [200, 200, (p, t) => C.drawZ(p, t)], chip: [200, 200, (p, t, a) => C.drawChip(p, t, a)], moth: [200, 200, (p, t, a) => C.drawMoth(p, t, a)], meteor: [600, 200, (p) => C.drawMeteor(p)] };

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
  door.rotation.y = 1.45 * ws.door;
  for (const m of winGlow) m.color.set(ws.windowLit ? 0xffc870 : 0x2b3a50);
  if (ws.windowLit) for (const m of winGlow) m.emissive = new THREE.Color(0x8a5a10);
  else for (const m of winGlow) m.emissive = new THREE.Color(0x000000);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, false, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
