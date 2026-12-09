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

// ---------- world: army hospital ward (WARD), Edinburgh hall (HALL), Cape Town harbour (CAPE), Cape bedroom (ROOM), London room at night (NIGHT) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const tileTex = (a = '#e8ece8', b = '#cfd8d4', n = 8) => { const [cv, g] = PT.canvas(256, 256); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 256 / n, j * 256 / n, 256 / n, 256 / n); }
  g.strokeStyle = 'rgba(80,90,90,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 256 / n, 0); g.lineTo(i * 256 / n, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 256 / n); g.lineTo(256, i * 256 / n); g.stroke(); } return cv; };
const room = (B, w, d, h, wallMat, floorMat) => {
  const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(w, 0.1, d + 2, floorMat, [X(0), -0.04, Z(1)], scene, 2);
  tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(-d / 2)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, h, d + 2, wallMat, [X(s * w / 2), h / 2, Z(1)], scene, 2);
  tbox(w, 0.2, d + 2, toon(0xe8e4dc), [X(0), h, Z(1)], scene, 2);
  return [X, Z];
};
const iron = toon(0x5a6a7a), white = toon(0xf0f0ec);
// ---- ward: pale tiled walls, two iron beds, tall window, door ----
{ const [X, Z] = room(S.WARD, 10, 8, 3.8, toon(0xffffff, texOf(tileTex('#dfe8e2', '#c8d6cc'), [1, 1])), toon(0xffffff, texOf(PT.planks('#9a7a5a', 8))));
  tbox(10, 1.2, 0.05, toon(0x7a9a8a), [X(0), 0.6, Z(-3.88)], scene, 2);
  for (const bx of [-3.2, 3.2]) { const g = new THREE.Group(); g.position.set(X(bx), 0, Z(-2.9)); scene.add(g);
    for (const [x, z, hh] of [[-0.5, -0.95, 1.1], [0.5, -0.95, 1.1], [-0.5, 0.95, 0.8], [0.5, 0.95, 0.8]]) cyl(0.04, 0.04, hh, iron, [x, hh / 2, z], g, 6);
    tbox(1.04, 0.05, 0.05, iron, [0, 1.08, -0.95], g, 1); tbox(1.04, 0.05, 0.05, iron, [0, 0.78, 0.95], g, 1);
    tbox(0.96, 0.18, 1.9, white, [0, 0.55, 0], g, 1); tbox(0.98, 0.06, 1.3, toon(0x8aa0c0), [0, 0.67, 0.28], g, 1); tbox(0.6, 0.12, 0.35, white, [0, 0.7, -0.7], g, 1); }
  tbox(1.6, 2.0, 0.06, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(0), 2.0, Z(-3.88)], scene, 1);
  for (const x of [-0.82, 0, 0.82]) tbox(0.08, 2.1, 0.1, toon(0xf4f4f0), [X(x), 2.0, Z(-3.85)], scene, 1);
  tbox(1.7, 0.08, 0.12, toon(0xf4f4f0), [X(0), 2.0, Z(-3.85)], scene, 1);
  tbox(0.06, 2.2, 1.1, toon(0x6a7a6a), [X(-4.88), 1.1, Z(1.5)], scene, 1);
  // small bedside cabinet between the beds and a chair at the wall
  tbox(0.5, 0.7, 0.4, toon(0xe8e4d8), [X(-2.2), 0.35, Z(-3.5)], scene, 1); }
// ---- Edinburgh hall: stone walls, tall arched windows, lectern, bookshelves, portrait ----
{ const [X, Z] = room(S.HALL, 10, 8, 5.0, toon(0xffffff, texOf(PT.stone('#a89c88'))), toon(0xffffff, texOf(PT.parquet())));
  for (const x of [-2.6, 2.6]) { tbox(1.3, 2.8, 0.06, toon(0xcfe0f0, null, { emissive: 0x4a5a6a }), [X(x), 2.6, Z(-3.88)], scene, 1);
    const ar = add(new THREE.CircleGeometry(0.65, 20, 0, Math.PI), toon(0xcfe0f0, null, { emissive: 0x4a5a6a }), [X(x), 4.0, Z(-3.87)], scene, { cast: false });
    tbox(0.08, 2.8, 0.1, toon(0x6a5a4a), [X(x), 2.6, Z(-3.84)], scene, 1); }
  // lectern with an open book, centre back
  tbox(0.9, 1.25, 0.6, toon(0xffffff, texOf(PT.planks('#6a3a1e', 4, true))), [X(2.6), 0.62, Z(-2.8)], scene, 1);
  const top = tbox(1.0, 0.08, 0.7, toon(0x4a2a14), [X(2.6), 1.3, Z(-2.8)], scene, 1); top.rotation.x = 0.25;
  tbox(0.7, 0.04, 0.45, toon(0xf4efe0), [X(2.6), 1.36, Z(-2.8)], scene, 1).rotation.x = 0.25;
  // bookshelves on the side walls
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(X(s * 4.7), 0, Z(-1.2)); scene.add(g);
    tbox(0.5, 3.2, 2.6, toon(0x5a3a22), [0, 1.6, 0], g, 1);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) tbox(0.3, 0.5, 0.18, toon([0x8a2a2a, 0x2a4a7a, 0x3a6a3a, 0xc8a040, 0x6a3a6a][(i + r * 2) % 5]), [-s * 0.2, 0.45 + r * 0.75, -1.1 + i * 0.27], g, 1); }
  // banner on the back wall
  tbox(1.4, 1.8, 0.04, toon(0x2a3a6a), [X(0), 3.6, Z(-3.86)], scene, 1); add(new THREE.CircleGeometry(0.35, 20), toon(0xd8b84a), [X(0), 3.7, Z(-3.83)], scene, { cast: false }); }
// ---- Cape Town harbour: quay, sea, a three-masted sailing ship, Table Mountain ----
const sailGrp = [];
{ const X = (x) => S.CAPE[0] + x, Z = (z) => S.CAPE[2] + z;
  const waterTex = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#2a7a9a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(220,240,250,.45)'; g.lineWidth = 3;
    for (let i = 0; i < 24; i++) { const x = R(i) * 256, y = R(i + 40) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return cv; };
  ground(300, 260, waterTex(), 8, [X(0), Z(-132)], -0.005);
  tbox(40, 0.8, 8, toon(0xffffff, texOf(PT.stone('#9a8e7a'))), [X(0), -0.38, Z(2)], scene, 2);
  for (let i = 0; i < 7; i++) cyl(0.18, 0.2, 0.6, toon(0x3a3a40), [X(-12 + i * 4), 0.3, Z(-1.7)], scene, 10);
  for (let i = 0; i < 5; i++) tbox(0.7, 0.6, 0.7, toon(0xffffff, texOf(PT.planks('#b8875a', 4))), [X(3.2 + (i % 3) * 0.75), 0.3 + Math.floor(i / 3) * 0.6, Z(-0.6)], scene, 1);
  cyl(0.35, 0.35, 0.9, toon(0x8a5a30), [X(-5.6), 0.45, Z(-0.8)], scene, 12);
  // ship: hull along x, moored behind the quay
  const sh = new THREE.Group(); sh.position.set(X(7), 0, Z(-17)); scene.add(sh);
  const hs = new THREE.Shape(); hs.moveTo(-9, -1.6); hs.lineTo(5, -1.7); hs.quadraticCurveTo(8.5, -1.2, 10, 0); hs.quadraticCurveTo(8.5, 1.2, 5, 1.7); hs.lineTo(-9, 1.6); hs.closePath();
  const hg = new THREE.ExtrudeGeometry(hs, { depth: 2.6, bevelEnabled: false, curveSegments: 8 }); hg.rotateX(-Math.PI / 2); hg.translate(0, -1.2, 0);
  add(hg, [toon(0xffffff, texOf(PT.planks('#b8875a', 6), [0.3, 0.3])), toon(0xffffff, texOf(PT.hull('#4a2e1e', '#e8c45a'), [1 / 8, 1 / 3]))], [0, 0, 0], sh);
  tbox(3.2, 1.2, 3.3, toon(0x6a4a2e), [-7.4, 2.0, 0], sh, 2);
  const mast = toon(0x7a5232), sail = toon(0xf4ecd8, null, { side: THREE.DoubleSide });
  for (const [x, h] of [[-4.2, 11], [1.2, 13], [6.2, 10]]) { cyl(0.16, 0.22, h, mast, [x, 1.4 + h / 2, 0], sh, 8);
    for (const [y, w] of [[0.38, 3.6], [0.66, 3.0], [0.88, 2.2]]) { tbox(0.1, 0.1, w + 0.6, mast, [x, 1.4 + h * y + 0.9, 0], sh, 1);
      const sg = new THREE.PlaneGeometry(w, h * 0.22, 6, 3); const pa = sg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.35 * (1 - (pa.getX(i) / (w / 2)) ** 2));
      const m = add(sg, sail, [x + 0.15, 1.4 + h * y, 0], sh); m.rotation.y = Math.PI / 2; sailGrp.push(m); } }
  const fl = add(new THREE.PlaneGeometry(1.2, 0.7), toon(0xc8202a, null, { side: THREE.DoubleSide }), [1.8, 15.0, 0], sh, { cast: false });
  // Table Mountain: flat-topped massif far behind, plus green slopes
  const tm = add(new THREE.CylinderGeometry(70, 110, 60, 7), toon(0x8a8a7a), [X(-20), 0, Z(-260)], scene, { cast: false }); tm.scale.set(2.2, 1, 0.5);
  const tc = add(new THREE.CylinderGeometry(71, 71, 2, 7), toon(0xf4f4f0), [X(-20), 31, Z(-260)], scene, { cast: false }); tc.scale.set(2.2, 1, 0.5);
  for (let i = 0; i < 6; i++) { const h = add(new THREE.SphereGeometry(1, 12, 8), toon([0x6a8a4a, 0x5a7a3a][i % 2]), [X(-120 + i * 50), -8, Z(-200 - R(i) * 20)], scene, { cast: false }); h.scale.set(40, 22, 20); }
  // white Cape Dutch houses along the shore
  for (let i = 0; i < 7; i++) { tbox(6, 4, 4, toon(0xf4f0e6), [X(-60 + i * 18), 2, Z(-150)], scene, 2); tbox(6.4, 0.8, 4.4, toon(0x5a5a52), [X(-60 + i * 18), 4.3, Z(-150)], scene, 2); }
}
// ---- Cape bedroom: warm plaster, bed with quilt, window with sunlight, washstand ----
{ const [X, Z] = room(S.ROOM, 9, 7, 3.6, toon(0xffffff, texOf(PT.plainWall('#e8d4b0'))), toon(0xffffff, texOf(PT.planks('#9a6a40', 8))));
  const g = new THREE.Group(); g.position.set(X(-2.6), 0, Z(-2.2)); scene.add(g);
  for (const [x, z, hh] of [[-0.6, -1.0, 1.3], [0.6, -1.0, 1.3], [-0.6, 1.0, 0.7], [0.6, 1.0, 0.7]]) cyl(0.06, 0.06, hh, toon(0x6a3a1e), [x, hh / 2, z], g, 8);
  tbox(1.3, 0.9, 0.08, toon(0x7a4a26), [0, 0.95, -1.0], g, 1);
  tbox(1.2, 0.22, 2.0, white, [0, 0.5, 0], g, 1); tbox(1.24, 0.08, 1.4, toon(0xc85a4a), [0, 0.65, 0.3], g, 1); tbox(0.7, 0.14, 0.4, white, [0, 0.68, -0.7], g, 1);
  tbox(1.8, 1.6, 0.06, toon(0xfff2c8, null, { emissive: 0x8a7a4a }), [X(1.6), 2.0, Z(-3.38)], scene, 1);
  for (const x of [0.7, 2.5]) tbox(0.12, 1.8, 0.1, toon(0x3a6a5a), [X(x), 2.0, Z(-3.34)], scene, 1);
  tbox(2.0, 0.12, 0.12, toon(0x3a6a5a), [X(1.6), 2.9, Z(-3.34)], scene, 1);
  tbox(0.8, 0.9, 0.5, toon(0x8a5a30), [X(3.6), 0.45, Z(-3.0)], scene, 1); cyl(0.3, 0.2, 0.15, toon(0xf0f0ec), [X(3.6), 0.98, Z(-3.0)], scene, 14);
}
// ---- London room at night: dark panelled walls, sheet-covered bed, candle, coat stand with Barry's red coat and hat, night window ----
const candle = [];
{ const [X, Z] = room(S.NIGHT, 9, 7, 3.6, toon(0xffffff, texOf(PT.planks('#5a4a3e', 8, true))), toon(0xffffff, texOf(PT.planks('#6a4a30', 8))));
  const g = new THREE.Group(); g.position.set(X(-2.4), 0, Z(-2.1)); scene.add(g);
  for (const [x, z, hh] of [[-0.6, -1.0, 1.2], [0.6, -1.0, 1.2], [-0.6, 1.0, 0.7], [0.6, 1.0, 0.7]]) cyl(0.06, 0.06, hh, toon(0x3a2a1e), [x, hh / 2, z], g, 8);
  tbox(1.2, 0.22, 2.0, white, [0, 0.5, 0], g, 1);
  const lump = add(new THREE.SphereGeometry(1, 16, 10), white, [0, 0.62, 0.05], g); lump.scale.set(0.42, 0.16, 0.9);
  tbox(1.26, 0.04, 2.06, white, [0, 0.62, 0], g, 1);
  tbox(1.6, 1.6, 0.06, toon(0x1a2a4a, null, { emissive: 0x0a1428 }), [X(1.4), 2.0, Z(-3.38)], scene, 1);
  add(new THREE.CircleGeometry(0.22, 18), new THREE.MeshBasicMaterial({ color: 0xf4f0d0 }), [X(1.8), 2.4, Z(-3.33)], scene, { cast: false });
  for (const x of [0.6, 2.2]) tbox(0.1, 1.8, 0.1, toon(0x2a1e16), [X(x), 2.0, Z(-3.33)], scene, 1);
  // small table with candle (right of the bed)
  tbox(0.6, 0.8, 0.5, toon(0x4a3020), [X(-0.9), 0.4, Z(-2.9)], scene, 1);
  cyl(0.06, 0.06, 0.25, toon(0xf4f0e0), [X(-0.9), 0.93, Z(-2.9)], scene, 8);
  const fl = add(new THREE.ConeGeometry(0.05, 0.14, 8), new THREE.MeshBasicMaterial({ color: 0xffc040 }), [X(-0.9), 1.12, Z(-2.9)], scene, { cast: false }); candle.push(fl);
  const gl = add(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true, opacity: 0.35 }), [X(-0.9), 1.12, Z(-2.9)], scene, { cast: false }); gl.userData.nd = 'hide'; candle.push(gl);
  // coat stand by the right wall: red coat block + bicorne on top
  const cs = new THREE.Group(); cs.position.set(X(3.6), 0, Z(-2.4)); scene.add(cs);
  cyl(0.05, 0.05, 2.0, toon(0x3a2a1e), [0, 1.0, 0], cs, 8); cyl(0.3, 0.35, 0.05, toon(0x3a2a1e), [0, 0.03, 0], cs, 12);
  const coat = add(new THREE.CylinderGeometry(0.28, 0.4, 1.1, 10), toon(0xb8282a), [0, 1.25, 0.05], cs); coat.scale.set(1, 1, 0.6);
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.03, 6, 4), toon(0xe8c45a), [0.0, 1.6 - i * 0.18, 0.22], cs, { cast: false });
  const hat = add(new THREE.SphereGeometry(0.3, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(0x1c1a24), [0, 1.98, 0], cs); hat.scale.set(1.4, 0.7, 0.45);
}
const fxDraw = { speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], mark: [300, 400, (p, t, a) => C.drawMark(p, t, a)],
  plaque: [600, 300, (p, t, a) => C.drawPlaque(p, t, a)], record: [500, 640, (p, t, a) => C.drawRecord(p, t, a)], hearts: [300, 300, (p, t) => C.drawHearts(p, t)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  sailGrp.forEach((m, i) => { m.scale.set(1, 1, 1 + 0.15 * Math.sin(f * 0.08 + i)); });
  candle.forEach((m) => m.scale.set(1, 0.85 + 0.2 * Math.sin(f * 0.7) + 0.08 * Math.sin(f * 1.9), 1));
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
