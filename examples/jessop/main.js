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

// ---------- world: open sea with liners (origin), pier (PIER), liner deck set (DECK), lifeboat (BOAT) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const label = (cv, w, h, pos, parent = scene, ry = 0) => { const m = add(new THREE.PlaneGeometry(w, h), toon(0xffffff, texOf(cv)), pos, parent, { cast: false }); m.rotation.y = ry; return m; };
const textCv = (text, bg, fg, w = 512, h = 96, font = '900 64px "Arial Black", Arial, sans-serif') => { const [cv, g] = PT.canvas(w, h); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 2); return cv; };
const crossCv = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 120, 0, 6.3); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a2a2a'; g.stroke(); g.fillStyle = '#d8282e'; g.fillRect(98, 40, 60, 176); g.fillRect(40, 98, 176, 60); return cv; };
// sea everywhere (texture scrolls a little every frame)
const seaTex = texOf(PT.sea(), [3000 / 14, 3000 / 14]);
add(new THREE.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), toon(0xffffff, seaTex), [0, 0, 0], scene, { cast: false });
// distant coast for the hook
for (let i = 0; i < 7; i++) { const h = add(new THREE.SphereGeometry(1, 18, 8), toon([0x7a8aa8, 0x8a98b4, 0x6a7a9a][i % 3]), [-260 + i * 90, -8, -420 - R(i) * 60], scene, { cast: false }); h.scale.set(70 + R(i + 2) * 40, 26 + R(i + 4) * 18, 30); }
// ---- pier for the hook ----
const PIERG = new THREE.Group(); scene.add(PIERG);
{ const P = S.PIER, pl = toon(0xffffff, texOf(PT.planks('#9a6a40', 6))), scene = PIERG;
  tbox(3.2, 0.3, 8, pl, [P[0], P[1] - 0.15, P[2] + 2], scene, 2);
  for (const x of [-1.5, 1.5]) for (let z = -1.6; z <= 5.6; z += 2.4) cyl(0.14, 0.16, 2.6, toon(0x6a4a30), [P[0] + x, P[1] - 1.1, P[2] + z], scene, 8);
  cyl(0.16, 0.2, 0.5, toon(0x3a3a40), [P[0] + 1.25, P[1] + 0.25, P[2] - 1.2], scene, 10);
  add(new THREE.TorusGeometry(0.22, 0.06, 6, 16), toon(0xc8a46a), [P[0] + 1.25, P[1] + 0.2, P[2] - 1.2], PIERG).rotation.x = Math.PI / 2; }

// ---- ocean liner (bow toward +x, waterline y = 0) ----
const hullShape = (L, B) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -B / 2 * 0.85); s.lineTo(L * 0.22, -B / 2); s.quadraticCurveTo(L * 0.45, -B * 0.42, L / 2, 0); s.quadraticCurveTo(L * 0.45, B * 0.42, L * 0.22, B / 2); s.lineTo(-L / 2, B / 2 * 0.85); s.closePath(); return s; };
const deckMat = toon(0xffffff, texOf(PT.planks('#c8976a', 6), [0.3, 0.3]));
const glowMat = new THREE.MeshBasicMaterial({ color: 0xffd870 });
const mkLiner = (o) => {
  const ship = new THREE.Group(); scene.add(ship);
  const hm = toon(0xffffff, texOf(PT.hull(o.hull, o.band), [1 / 10, 1 / 5]));
  const g = new THREE.ExtrudeGeometry(hullShape(40, 5.6), { depth: 6.5, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, -3, 0);
  add(g, [deckMat, hm], [0, 0, 0], ship);
  const white = toon(0xf4f2ea), dark = toon(0x2a2e3a), buff = toon(0xd8a050), black = toon(0x1e1c22), mast = toon(0x8a6a48);
  tbox(28, 2.0, 4.6, white, [-1, 4.5, 0], ship, 2); tbox(27.6, 0.45, 4.66, dark, [-1, 4.6, 0], ship, 1);
  tbox(22, 1.6, 4.0, white, [-1.5, 6.3, 0], ship, 2); tbox(21.6, 0.4, 4.06, dark, [-1.5, 6.35, 0], ship, 1);
  tbox(2.4, 1.4, 5.0, white, [11.4, 6.2, 0], ship, 1); tbox(2.2, 0.35, 5.06, dark, [11.4, 6.4, 0], ship, 1);
  const lights = new THREE.Group(); ship.add(lights);
  tbox(27.7, 0.26, 4.7, glowMat, [-1, 4.6, 0], lights, 1, { cast: false }); tbox(21.7, 0.24, 4.1, glowMat, [-1.5, 6.35, 0], lights, 1, { cast: false });
  for (let x = -18; x < 14; x += 1.3) for (const z of [2.62, -2.62]) add(new THREE.CircleGeometry(0.13, 8), glowMat, [x, 1.9, z * (x > 8 ? 0.85 : 1)], lights, { cast: false }).rotation.y = z > 0 ? 0 : Math.PI;
  for (const x of [8, 3, -2, -7]) { const fg = new THREE.Group(); fg.position.set(x, 7.1, 0); fg.rotation.z = 0.1; ship.add(fg);
    cyl(0.95, 0.95, 4.4, buff, [0, 2.2, 0], fg, 16); cyl(0.98, 0.98, 0.9, black, [0, 4.1, 0], fg, 16); }
  for (const x of [17, -17.5]) cyl(0.12, 0.16, 13, mast, [x, 9.5, 0], ship, 8);
  tbox(34.5, 0.06, 0.06, toon(0x3a3a3a), [-0.25, 15.6, 0], ship, 1);
  for (let x = -12; x <= 8; x += 3.3) for (const z of [-2.15, 2.15]) tbox(2.2, 0.55, 0.85, white, [x, 7.4, z], ship, 1);
  const nm = label(textCv(o.name, null, o.nameCol, 512, 96), 6, 1.1, [7, 2.3, 2.84], ship); nm.material.transparent = true; nm.material.alphaTest = 0.5;
  if (o.cross) for (const x of [-6, 2]) label(crossCv(), 2.4, 2.4, [x, 0.9, 2.84], ship).material.alphaTest = 0.5;
  ship.userData.lights = lights;
  return ship;
};
const OLY = mkLiner({ hull: '#26232a', band: '#d8b24a', name: 'OLYMPIC', nameCol: '#f4f0e0' });
const TIT = mkLiner({ hull: '#26232a', band: '#d8b24a', name: 'TITANIC', nameCol: '#f4f0e0' });
const BRI = mkLiner({ hull: '#f2f0e8', band: '#2a8a4a', name: 'BRITANNIC', nameCol: '#2a6a3a', cross: true });
// ---- warship (grey cruiser with a ram bow) ----
const WAR = new THREE.Group(); scene.add(WAR);
{ const grey = toon(0x7a8088), dk = toon(0x4a4e56), hm = toon(0xffffff, texOf(PT.hull('#6a7078', '#6a7078'), [1 / 10, 1 / 5]));
  const g = new THREE.ExtrudeGeometry(hullShape(26, 4.2), { depth: 4, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -2, 0);
  add(g, [toon(0x8a8a86), hm], [0, 0, 0], WAR);
  tbox(9, 1.6, 2.8, grey, [-1, 2.8, 0], WAR, 1); tbox(2, 1.2, 2.2, grey, [4, 4.1, 0], WAR, 1);
  for (const x of [1.5, -2.5]) { cyl(0.6, 0.6, 3.2, dk, [x, 5.0, 0], WAR, 12); cyl(0.62, 0.62, 0.5, toon(0x1e1c22), [x, 6.5, 0], WAR, 12); }
  for (const [x, s] of [[8, 1], [-8, -1]]) { const t = cyl(0.9, 1.0, 0.8, grey, [x, 2.4, 0], WAR, 12); const b = cyl(0.12, 0.12, 2.6, dk, [x + s * 1.4, 2.5, 0], WAR, 8); b.rotation.z = Math.PI / 2; }
  cyl(0.1, 0.12, 8, toon(0x5a4a3a), [3, 7, 0], WAR, 8); }
// ---- iceberg ----
const BERG = new THREE.Group(); scene.add(BERG);
{ const ice = toon(0xeef6fa), ice2 = toon(0xbfe0ee);
  for (const [x, z, r, h, c] of [[0, 0, 4.6, 13, ice], [2.6, 1.2, 3, 8, ice2], [-2.8, 0.8, 3.2, 9, ice], [0.8, -2, 3.4, 10, ice2]]) { const m = add(new THREE.ConeGeometry(r, h, 6), c, [x, h / 2 - 1.5, z], BERG); m.rotation.y = R(x + z) * 3; }
  for (let i = 0; i < 6; i++) { const m = add(new THREE.DodecahedronGeometry(1.2 + R(i) * 1.2), i % 2 ? ice : ice2, [Math.cos(i) * 4.5, 0, Math.sin(i) * 4.5], BERG); m.scale.y = 0.5; } }
// ---- lifeboat (hollow; floor top y = 0.3, gunwale top y = 0.8) ----
const BOATG = new THREE.Group(); scene.add(BOATG); const oars = [];
{ const white = toon(0xf4f2ea), wood = toon(0xffffff, texOf(PT.planks('#b8875a', 6), [0.5, 0.5]));
  const g = new THREE.ExtrudeGeometry(hullShape(7.4, 2.3), { depth: 0.75, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -0.45, 0);
  add(g, [wood, white], [0, 0, 0], BOATG);
  const ring = hullShape(7.4, 2.3), hole = new THREE.Path(hullShape(6.8, 1.85).getPoints(24)); ring.holes.push(hole);
  const g2 = new THREE.ExtrudeGeometry(ring, { depth: 0.5, bevelEnabled: false, curveSegments: 8 }); g2.rotateX(-Math.PI / 2); g2.translate(0, 0.3, 0);
  add(g2, [toon(0x9a6a40), white], [0, 0, 0], BOATG);
  const n = label(textCv('16', '#f4f2ea', '#1e1c22', 256, 160, '900 120px "Arial Black", Arial, sans-serif'), 0.6, 0.38, [2.2, 0.5, 1.11], BOATG); n.rotation.y = -0.12;
  for (const s of [-1, 1]) { const og = new THREE.Group(); og.position.set(-2.3, 0.8, s * 1.05); BOATG.add(og); const oar = tbox(0.08, 0.08, 2.6, toon(0xc8a06a), [0, 0, s * 1.2], og, 1); tbox(0.3, 0.04, 0.6, toon(0xc8a06a), [0, 0, s * 2.4], og, 1); oars.push(og); } }
// ---- liner deck set at DECK (deck top DY), camera looks toward -z: deckhouse at the left, rail + sea at the right ----
const deckBri = [], deckOly = [];
let funnelD;
{ const X = (x) => S.DECK[0] + x, Y = (y) => S.DY + y, Z = (z) => S.DECK[2] + z;
  const white = toon(0xf4f2ea), pl = toon(0xffffff, texOf(PT.planks('#c8976a', 8)));
  tbox(34, 0.3, 8.6, pl, [X(0), Y(-0.15), Z(0.9)], scene, 2);
  tbox(34, 6.5, 0.3, toon(0xffffff, texOf(PT.hull('#26232a', '#d8b24a'), [1 / 10, 1 / 5])), [X(0), Y(-3.4), Z(-3.55)], scene, 10);
  // rail from x = -0.9 to the right
  const rail = toon(0xf4f2ea);
  for (let x = -0.9; x <= 16; x += 1.1) tbox(0.06, 1.0, 0.06, rail, [X(x), Y(0.5), Z(-3.25)], scene, 1);
  tbox(17, 0.08, 0.1, rail, [X(7.6), Y(1.02), Z(-3.25)], scene, 1); tbox(17, 0.04, 0.04, rail, [X(7.6), Y(0.55), Z(-3.25)], scene, 1);
  // deckhouse at the left: front face z = -1.8, door at x -1.8..-1.0
  tbox(11.1, 2.7, 1.6, white, [X(-6.45), Y(1.35), Z(-2.6)], scene, 2);
  tbox(11.3, 0.15, 1.8, toon(0x8a5a3a), [X(-6.45), Y(2.75), Z(-2.6)], scene, 1);
  tbox(0.85, 2.0, 0.04, toon(0x1e1a22), [X(-1.4), Y(1.0), Z(-1.79)], scene, 1);
  tbox(0.08, 2.1, 0.08, toon(0x8a5a3a), [X(-1.86), Y(1.05), Z(-1.77)], scene, 1); tbox(0.08, 2.1, 0.08, toon(0x8a5a3a), [X(-0.94), Y(1.05), Z(-1.77)], scene, 1);
  tbox(1.0, 0.08, 0.08, toon(0x8a5a3a), [X(-1.4), Y(2.08), Z(-1.77)], scene, 1);
  for (let x = -11; x <= -2.6; x += 1.2) { const m = cyl(0.2, 0.2, 0.05, toon(0x3a4a5a), [X(x), Y(1.6), Z(-1.78)], scene, 14); m.rotation.x = Math.PI / 2; const r = add(new THREE.TorusGeometry(0.21, 0.04, 6, 14), toon(0xc8a040), [X(x), Y(1.6), Z(-1.77)]); }
  const n1 = label(textCv('OLYMPIC', '#1e2a4a', '#f4e8c0', 512, 110), 2.6, 0.56, [X(-4.6), Y(2.35), Z(-1.78)]); deckOly.push(n1);
  const n2 = label(textCv('BRITANNIC', '#2a6a3a', '#ffffff', 512, 110), 2.6, 0.56, [X(-4.6), Y(2.35), Z(-1.78)]); deckBri.push(n2);
  const rc = label(crossCv(), 1.0, 1.0, [X(-7.4), Y(1.15), Z(-1.775)]); rc.material.alphaTest = 0.5; deckBri.push(rc);
  // life ring on the deckhouse wall
  const lr = add(new THREE.TorusGeometry(0.3, 0.09, 8, 20), toon(0xe85a3a), [X(-3.2), Y(1.0), Z(-1.74)]);
  // big funnel above the deckhouse
  funnelD = new THREE.Group(); funnelD.position.set(X(-6.5), Y(2.8), Z(-4.6)); funnelD.rotation.z = 0.1; scene.add(funnelD);
  cyl(1.7, 1.7, 9, toon(0xd8a050), [0, 4.5, 0], funnelD, 20); cyl(1.74, 1.74, 1.8, toon(0x1e1c22), [0, 8.2, 0], funnelD, 20);
  // ventilator cowl and a lifeboat on davits at the right
  cyl(0.18, 0.18, 1.6, white, [X(3.4), Y(0.8), Z(-2.75)], scene, 10); const cw = add(new THREE.CylinderGeometry(0.42, 0.22, 0.6, 12, 1, true), toon(0xe8e4dc), [X(3.4), Y(1.75), Z(-2.6)]); cw.rotation.x = 1.1; cw.material.side = THREE.DoubleSide;
  for (const x of [4.6, 8.4]) { cyl(0.07, 0.07, 2.6, white, [X(x), Y(1.3), Z(-3.4)], scene, 8); tbox(0.1, 0.1, 0.9, white, [X(x), Y(2.6), Z(-3.8)], scene, 1); }
  const lb = new THREE.Group(); lb.position.set(X(6.5), Y(2.0), Z(-4.2)); scene.add(lb);
  const lg = new THREE.ExtrudeGeometry(hullShape(5, 1.6), { depth: 0.8, bevelEnabled: false }); lg.rotateX(-Math.PI / 2); lg.translate(0, -0.4, 0); add(lg, [toon(0xd8d4cc), white], [0, 0, 0], lb);
  // deck chair
  const ch = new THREE.Group(); ch.position.set(X(5.6), Y(0), Z(0.3)); ch.rotation.y = -0.5; scene.add(ch); const wd = toon(0x8a5a32);
  tbox(0.6, 0.06, 1.2, wd, [0, 0.35, 0], ch, 1); const bk = tbox(0.6, 0.06, 0.7, wd, [0, 0.6, -0.75], ch, 1); bk.rotation.x = -0.9; for (const [x, z] of [[-0.27, -0.5], [0.27, -0.5], [-0.27, 0.5], [0.27, 0.5]]) tbox(0.05, 0.35, 0.05, wd, [x, 0.17, z], ch, 1); }

const fxDraw = { year: [360, 330, (p, t, a) => C.drawYear(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)], mark: [300, 400, (p, t, a) => C.drawMark(p, t, a)], burst: [500, 500, (p, t, a) => C.fxBurst(p, t, a.col || '#fff3b0')],
  splash: [500, 500, (p, t) => C.fxSplash(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const placeShip = (g, s) => { g.visible = !!s.vis; g.position.set(...s.pos); g.rotation.set(s.roll || 0, s.ry || 0, s.pitch || 0, 'YXZ'); };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  PIERG.visible = ws.shot === 'hook';
  seaTex.offset.set((f * 0.0015) % 1, (f * 0.0009) % 1);
  placeShip(OLY, ws.oly); placeShip(TIT, ws.tit); placeShip(BRI, ws.bri); placeShip(WAR, ws.war);
  for (const s of [OLY, TIT, BRI]) s.userData.lights.visible = !!ws.night;
  BERG.visible = !!ws.berg; BERG.position.set(...ws.bergPos);
  BOATG.visible = !!ws.boat; if (ws.boat) { BOATG.position.set(...ws.boat.pos); BOATG.rotation.set(ws.boat.roll, 0, 0); oars.forEach((o, i) => { o.rotation.y = 0.35 * Math.sin(f * 0.12) * (i ? -1 : 1); o.rotation.x = 0.12 * Math.cos(f * 0.12) * (i ? -1 : 1); }); }
  const b = ws.deck ? ws.deck.bri : 0; deckBri.forEach((m) => (m.visible = !!b)); deckOly.forEach((m) => (m.visible = !b));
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
