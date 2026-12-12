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

// ---------- world: lab (LAB), Copenhagen canal street (CITY), institute front (INST) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const textCv = (lines, bg, fg, w = 512, h = 128, px = 52) => { const [cv, g] = PT.canvas(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = `700 ${px}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((L, i) => g.fillText(L, w / 2, h / 2 + (i - (lines.length - 1) / 2) * px * 1.15)); return cv; };
const label = (cv, w, h, pos, parent = scene, ry = 0) => { const m = add(new THREE.PlaneGeometry(w, h), toon(0xffffff, texOf(cv)), pos, parent, { cast: false }); m.rotation.y = ry; return m; };
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
const room = (B, wallCv, floorCv, T = 2) => { const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(10, 0.1, 9, toon(0xffffff, texOf(floorCv)), [X(0), -0.04, Z(1.5)], scene, T);
  const wall = toon(0xffffff, texOf(wallCv));
  tbox(10, 7, 0.2, wall, [X(0), 3.5, Z(-2.5)], scene, 2.5);
  tbox(0.2, 7, 9, wall, [X(-4.2), 3.5, Z(1.5)], scene, 2.5); tbox(0.2, 7, 9, wall, [X(4.2), 3.5, Z(1.5)], scene, 2.5);
  tbox(10, 0.18, 0.08, toon(0x5a3a22), [X(0), 0.09, Z(-2.38)], scene, 1); };
const glass = new THREE.MeshToonMaterial({ color: 0xd8eef2, gradientMap: grad, transparent: true, opacity: 0.45 });
const bottle = (x, y, z, col, h = 0.3, r = 0.08) => { cyl(r, r, h, toon(col), [x, y + h / 2, z], scene, 10); cyl(r * 0.4, r * 0.4, h * 0.35, toon(col), [x, y + h + h * 0.17, z], scene, 8); cyl(r * 0.45, r * 0.45, 0.04, toon(0x3a2a22), [x, y + h * 1.38, z], scene, 8); };
// ---- lab at LAB: pale green tiles, bench with burner and glassware, shelves at the right back, chalkboard, window ----
const LB = S.LAB;
{ const X = (x) => LB[0] + x, Z = (z) => LB[2] + z;
  room(LB, PT.plainWall('#dfe8e0'), PT.parquet(), 1.5);
  tbox(10, 1.1, 0.04, toon(0xffffff, texOf(PT.plainWall('#9ab8a8'))), [X(0), 0.55, Z(-2.38)], scene, 1);
  // bench: top y 0.95, x -1.6..2.4, z -1.9..-0.95 (cards stand at z >= -0.35)
  const wd = toon(0x6a4a2e); tbox(4.0, 0.08, 0.95, toon(0x2a2e2a), [X(0.4), 0.91, Z(-1.42)], scene, 1); tbox(3.9, 0.87, 0.85, wd, [X(0.4), 0.435, Z(-1.45)], scene, 1);
  for (const x of [-1.0, 0.4, 1.8]) tbox(0.5, 0.05, 0.02, toon(0xc8a040), [X(x), 0.65, Z(-1.02)], scene, 1);
  // burner + test-tube rack + beakers on the bench (kept clear of the flask spot x 0.35)
  cyl(0.06, 0.08, 0.18, toon(0x6a6e78), [X(-1.1), 1.04, Z(-1.5)], scene, 10);
  tbox(0.4, 0.04, 0.14, toon(0x8a5a32), [X(-0.55), 1.1, Z(-1.6)], scene, 1); for (let i = 0; i < 4; i++) cyl(0.025, 0.025, 0.2, toon([0x8ad0e0, 0xf0a0b0, 0xa8e0a0, 0xf0d070][i]), [X(-0.7 + i * 0.1), 1.08, Z(-1.6)], scene, 8);
  cyl(0.09, 0.08, 0.18, glass, [X(1.7), 1.04, Z(-1.55)], scene, 12); cyl(0.07, 0.07, 0.08, toon(0x8ac8e8), [X(1.7), 0.99, Z(-1.55)], scene, 12);
  // shelves on the back wall at the right (top shelf top y = 2.17)
  for (const y of [1.6, 2.15]) tbox(2.6, 0.04, 0.32, toon(0x8a5a32), [X(2.5), y, Z(-2.22)], scene, 1);
  for (const x of [1.25, 3.75]) tbox(0.04, 0.9, 0.32, toon(0x8a5a32), [X(x), 1.85, Z(-2.22)], scene, 1);
  const cols = [0x4a7a5a, 0x8a4a3a, 0x3a5a8a, 0xc8a050, 0x6a4a7a, 0x5a8a8a];
  for (let i = 0; i < 6; i++) bottle(X(1.45 + i * 0.4), 1.62, Z(-2.22), cols[i], 0.22 + 0.06 * (i % 2), 0.06);
  for (let i = 0; i < 5; i++) if (i !== 3) bottle(X(1.5 + i * 0.45), 2.17, Z(-2.24), cols[(i + 2) % 6], 0.2 + 0.05 * (i % 3), 0.055);
  // chalkboard with formulas, window, periodic-table poster
  const [cv, g] = PT.canvas(512, 256); g.fillStyle = '#2a4a3a'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#f4f4ec'; g.font = 'italic 700 64px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('Au + HNO₃ + HCl', 256, 90); g.font = '700 40px Georgia, serif'; g.fillText('aqua regia', 256, 180);
  tbox(2.4, 1.3, 0.06, toon(0x6a4226), [X(-1.9), 2.0, Z(-2.42)], scene, 1); add(new THREE.PlaneGeometry(2.2, 1.1), toon(0xffffff, texOf(cv)), [X(-1.9), 2.0, Z(-2.38)], scene, { cast: false });
  tbox(1.0, 1.2, 0.05, toon(0xcfe0ea), [X(0.35), 2.15, Z(-2.38)], scene, 1); tbox(1.1, 0.08, 0.1, toon(0xe8e0d0), [X(0.35), 1.53, Z(-2.36)], scene, 1); tbox(0.06, 1.2, 0.07, toon(0xe8e0d0), [X(0.35), 2.15, Z(-2.36)], scene, 1);
  const [pv, pg] = PT.canvas(256, 192); pg.fillStyle = '#f4efe0'; pg.fillRect(0, 0, 256, 192); for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) if (!(r < 2 && c > 1 && c < 8)) { pg.fillStyle = ['#e8a0a0', '#a0c8e8', '#e8d890', '#a8d8a8'][(r + c) % 4]; pg.fillRect(12 + c * 23.5, 14 + r * 28, 20, 24); }
  add(new THREE.PlaneGeometry(0.9, 0.68), toon(0xffffff, texOf(pv)), [X(-3.4), 1.8, Z(-2.38)], scene, { cast: false });
  // gold dish spot on the bench (dish drawn by the fx card) and a lamp overhead
  cyl(0.03, 0.03, 1.2, toon(0x2a2a2a), [X(0.4), 3.4, Z(-1.2)], scene, 6); add(new THREE.ConeGeometry(0.35, 0.3, 14, 1, true), toon(0x2a5a3a), [X(0.4), 2.75, Z(-1.2)]).material.side = THREE.DoubleSide;
}
// ---- the flask (Erlenmeyer, 0.48 m tall) with liquid that turns orange ----
const flask = new THREE.Group(); scene.add(flask);
const liqMat = toon(0xf4ecb0);
{ cyl(0.07, 0.24, 0.34, glass, [0, 0.17, 0], flask, 20); cyl(0.07, 0.07, 0.14, glass, [0, 0.41, 0], flask, 16);
  add(new THREE.TorusGeometry(0.075, 0.015, 6, 16), glass, [0, 0.48, 0], flask).rotation.x = Math.PI / 2;
  cyl(0.135, 0.225, 0.17, liqMat, [0, 0.09, 0], flask, 20);
  const lbl = add(new THREE.PlaneGeometry(0.16, 0.08), toon(0xffffff, texOf(textCv(['HNO₃+HCl'], '#f4efe0', '#2a2a2a', 256, 128, 44))), [0, 0.24, 0.17], flask, { cast: false }); lbl.rotation.x = -0.4; }
// ---- Copenhagen canal street at CITY: cobbles, quay, canal, gabled houses in bright colours, boats ----
{ const X = (x) => S.CITY[0] + x, Z = (z) => S.CITY[2] + z;
  ground(60, 7, PT.cobble(), 2, [X(0), Z(0.5)], 0.01);
  tbox(60, 0.4, 0.3, toon(0x8a8478), [X(0), 0.0, Z(-3.1)], scene, 2);
  const water = add(new THREE.PlaneGeometry(60, 6).rotateX(-Math.PI / 2), toon(0xffffff, texOf(PT.sea(), [6, 0.6])), [X(0), -0.35, Z(-6)], scene, { cast: false });
  const colsH = ['#d8503a', '#f0c040', '#4a7ab8', '#e88a3a', '#5aa070', '#e8dcc4', '#b84a6a', '#f0a050'];
  for (let i = 0; i < 12; i++) { const x = -22 + i * 3.6, h = 7 + (i % 3) * 1.4, col = colsH[i % colsH.length];
    const g = new THREE.Group(); g.position.set(X(x), 0, Z(-10.5)); scene.add(g);
    tbox(3.5, h, 3, toon(0xffffff, texOf(PT.facade(col))), [0, h / 2, 0], g, 2.4);
    const gab = new THREE.Shape(); gab.moveTo(-1.75, 0); gab.lineTo(1.75, 0); gab.lineTo(0, 1.8); gab.closePath();
    const gg = new THREE.ExtrudeGeometry(gab, { depth: 3, bevelEnabled: false }); gg.translate(0, 0, -1.5); add(gg, [toon(new THREE.Color(col).multiplyScalar(0.9)), toon(0x8a3a2a)], [0, h, 0], g); }
  ground(60, 4, PT.cobble(), 2, [X(0), Z(-8.6)], -0.0);
  for (const x of [-6, 5]) { const b = new THREE.Group(); b.position.set(X(x), -0.3, Z(-6)); scene.add(b); tbox(4, 0.5, 1.4, toon(0x2a5a8a), [0, 0, 0], b, 1); tbox(1.2, 0.8, 1.0, toon(0xf4f0e8), [-0.6, 0.6, 0], b, 1); cyl(0.05, 0.05, 3, toon(0x6a4a30), [0.8, 1.5, 0], b, 6); }
  for (const x of [-8, 8]) { cyl(0.06, 0.08, 3.2, toon(0x2a2a2a), [X(x), 1.6, Z(-2.6)], scene, 8); add(new THREE.SphereGeometry(0.2, 10, 8), toon(0xf4ecc0), [X(x), 3.25, Z(-2.6)]); }
}
// ---- institute front at INST: cream plaster facade, rows of windows, door with steps, sign ----
{ const X = (x) => S.INST[0] + x, Z = (z) => S.INST[2] + z;
  ground(40, 14, PT.gravel(), 2, [X(0), Z(0)], 0.01);
  tbox(18, 9, 1, toon(0xffffff, texOf(PT.plainWall('#efe2c4'))), [X(0), 4.5, Z(-6.5)], scene, 3);
  tbox(18.4, 0.5, 1.3, toon(0xc8402e), [X(0), 9.2, Z(-6.5)], scene, 2);
  for (const y of [1.6, 4.4, 7.2]) for (let i = 0; i < 6; i++) { const x = -7.5 + i * 3; if (y < 3 && Math.abs(x) < 1.6) continue; if (y > 3 && y < 5 && Math.abs(x) < 3.3) continue;
    tbox(1.3, 1.6, 0.06, toon(0x3a4a5a), [X(x), y, Z(-5.98)], scene, 1); tbox(1.5, 0.12, 0.14, toon(0xf4ecd8), [X(x), y - 0.86, Z(-5.95)], scene, 1); tbox(0.06, 1.6, 0.08, toon(0xf4ecd8), [X(x), y, Z(-5.95)], scene, 1); }
  // central window behind which the medals glint (opened, light inside)
  tbox(1.3, 1.1, 0.06, toon(0xfff0c0, null, { emissive: 0x6a5a30 }), [X(0), 1.6, Z(-5.98)], scene, 1); tbox(1.5, 0.12, 0.14, toon(0xf4ecd8), [X(0), 1.0, Z(-5.95)], scene, 1);
  // door and steps (left of centre)
  tbox(1.4, 2.4, 0.08, toon(0x5a3a22), [X(-3), 1.4, Z(-5.97)], scene, 1); tbox(2.2, 0.15, 1.0, toon(0xd8d0c0), [X(-3), 0.08, Z(-5.5)], scene, 1); tbox(2.0, 0.15, 0.6, toon(0xd8d0c0), [X(-3), 0.22, Z(-5.7)], scene, 1);
  label(textCv(['INSTITUTE FOR', 'THEORETICAL PHYSICS'], '#f4efe0', '#2a3a5a', 1024, 256, 84), 6.0, 1.5, [X(0), 5.55, Z(-5.96)]);
  const trunk = toon(0x6a4a30); for (const x of [-7.5, 7.5]) { cyl(0.18, 0.25, 3, trunk, [X(x), 1.5, Z(-3)], scene, 7); add(new THREE.SphereGeometry(1.5, 10, 8), toon(0x4a8a4a), [X(x), 3.8, Z(-3)]); }
  for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(0.45, 10, 8), toon(0x3a7a4a), [X(-8 + i * 2.2 + (i > 3 ? 1.5 : 0)), 0.35, Z(-5.6)]).scale.y = 0.8;
}
const fxDraw = { medal: [300, 300, (p, t, a) => C.drawMedal(p, t, a)], gold: [400, 300, (p, t) => C.drawGold(p, t)], year: [360, 330, (p, t, a) => C.drawYear(p, t, a)], stamp: [500, 320, (p, t, a) => C.drawStamp(p, t, a)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], glow: [500, 500, (p, t) => C.drawGlow(p, t)], bubbles: [200, 400, (p, t, a) => C.drawBubbles(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const cA = new THREE.Color(0xf4ecb0), cB = new THREE.Color(0xff7a00);
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  flask.visible = !!ws.flask; if (ws.flask) flask.position.set(LB[0] + ws.flask[0], LB[1] + ws.flask[1], LB[2] + ws.flask[2]);
  flask.rotation.z = ws.fizz ? 0.015 * Math.sin(f * 0.9) : 0;
  liqMat.color.copy(cA).lerp(cB, ws.liq);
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
