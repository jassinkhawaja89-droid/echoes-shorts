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

// ---------- world: Philippine airfield (origin), open sea with a grey warship at SHIP, Japanese village at VIL ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const grassTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#6a8a44'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(30,50,20,.25)'; for (let i = 0; i < 140; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 2, 6); return c; };
const stripTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#c4ac7a'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(90,70,40,.2)'; for (let i = 0; i < 120; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 4, 2); return c; };
const seaTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#2e6a8e'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = R(i) * 128, y = R(i + 9) * 128; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } return c; };
ground(1400, 400, grassTex(), 6, [0, 150], 0.0);
ground(1400, 400, grassTex(), 6, [600, 150], -0.01);
ground(180, 14, stripTex(), 4, [0, 0], 0.02);
const seaT = texOf(seaTex(), [2400 / 10, 1200 / 10]);
add(new THREE.PlaneGeometry(2400, 1200).rotateX(-Math.PI / 2), toon(0xffffff, seaT), [0, -0.05, -650], scene, { cast: false });
ground(1400, 10, PT.sand ? PT.sand() : stripTex(), 4, [0, -45], 0.01);
// palms
const trunkM = toon(0x7a5a3a), leafM = [toon(0x3a7a3e), toon(0x2f6a36)];
const palm = (x, z, h = 7, lean = 0.15, seed = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = R(seed) * 6.28; scene.add(g);
  for (let i = 0; i < 6; i++) { const y = (i + 0.5) * h / 6; cyl(0.22 - i * 0.015, 0.25 - i * 0.015, h / 6 + 0.05, trunkM, [lean * y * y / h, y, 0], g, 8); }
  for (let k = 0; k < 7; k++) { const a = (k / 7) * 6.28, l = new THREE.Group(); l.position.set(lean * h, h, 0); l.rotation.y = a; g.add(l); const m = add(new THREE.SphereGeometry(1, 10, 6), leafM[k % 2], [1.6, -0.35, 0], l); m.scale.set(1.9, 0.18, 0.5); m.rotation.z = -0.35; } };
for (let i = 0; i < 26; i++) palm(-90 + i * 7 + R(i) * 3, -16 - R(i + 3) * 10, 6 + R(i + 5) * 3, 0.1 + R(i + 7) * 0.15, i);
for (let i = 0; i < 26; i++) palm(-90 + i * 7 + R(i + 9) * 3, 40 + R(i + 13) * 14, 6 + R(i + 15) * 3, 0.1 + R(i + 17) * 0.15, i + 40);
for (let i = 0; i < 10; i++) { const s = 60 + R(i * 7) * 50; const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x4a7a50, 0x55844e, 0x40704a][i % 3]), [-300 + i * 70, -s * 0.05, 160 + R(i * 3) * 50], scene, { cast: false }); h.scale.set(s, s * 0.4, s * 0.6); }
// hangar + ops hut
{ const hg = new THREE.Group(); hg.position.set(-45, 0, 70); scene.add(hg);
  const hc = add(new THREE.CylinderGeometry(8, 8, 22, 20, 1, true, -Math.PI / 2, Math.PI), toon(0x7a7a62), [0, 0, 0], hg); hc.rotation.z = Math.PI / 2; hc.rotation.y = Math.PI / 2; hc.material.side = THREE.DoubleSide; }
const HUT = S.HUT;
{ const g = new THREE.Group(); g.position.set(HUT[0], 0, HUT[2]); scene.add(g);
  tbox(7, 2.8, 4.5, toon(0xffffff, texOf(PT.planks('#8a6a44', 6, true))), [0, 1.4, -2.5], g, 2);
  const r = add(new THREE.CylinderGeometry(0.01, 5.2, 1.8, 4), toon(0x5a6a3a), [0, 3.7, -2.5], g); r.rotation.y = Math.PI / 4; r.scale.set(1.0, 1, 0.68);
  tbox(1.0, 2.0, 0.06, toon(0x3a2a1e), [1.6, 1.0, -0.22], g, 1); tbox(1.4, 0.9, 0.06, toon(0x2a3a4a), [-1.5, 1.7, -0.22], g, 1);
  tbox(1.6, 0.08, 0.9, toon(0x7a5a3a), [-2.2, 0.85, 0.9], g, 1); for (const dx of [-0.7, 0.7]) for (const dz of [-0.35, 0.35]) tbox(0.07, 0.85, 0.07, toon(0x5a3e28), [-2.2 + dx, 0.42, 0.9 + dz], g, 1);
  cyl(0.06, 0.06, 6, toon(0x5a3e28), [3.0, 3, 0.6], g, 6); }
// the warship at SHIP
const ship = new THREE.Group(); ship.position.set(...S.SHIP); scene.add(ship);
{ const hullM = toon(0x7a848e), dk = toon(0x4a525a), deck = toon(0x8a8478);
  tbox(30, 2.4, 4.4, hullM, [0, 0.6, 0], ship, 2); const bow = add(new THREE.CylinderGeometry(0.01, 2.2 * 1.41, 5, 4), hullM, [17.4, 0.6, 0], ship); bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(1, 1, 0.75);
  tbox(30, 0.15, 4.4, deck, [0, 1.85, 0], ship, 2);
  tbox(5, 2.4, 3, hullM, [3, 3.1, 0], ship, 2); tbox(3, 1.4, 2.4, hullM, [3.5, 5.0, 0], ship, 2); tbox(3.2, 0.12, 2.6, dk, [3.5, 5.75, 0], ship, 1);
  cyl(0.6, 0.7, 3, dk, [-1.5, 3.4, 0], ship, 12); cyl(0.6, 0.7, 3, dk, [-4.5, 3.4, 0], ship, 12);
  cyl(0.08, 0.08, 6, dk, [3.5, 8.6, 0], ship, 6); tbox(0.1, 0.1, 2.4, dk, [3.5, 10.4, 0], ship, 1);
  for (const x of [11, -10]) { tbox(1.8, 0.9, 1.8, dk, [x, 2.4, 0], ship, 1); const b = cyl(0.12, 0.12, 3, dk, [x + (x > 0 ? 1.8 : -1.8), 2.6, 0], ship, 6); b.rotation.z = Math.PI / 2; } }
const shipWake = []; for (let i = 0; i < 10; i++) { const s = add(new THREE.SphereGeometry(0.7, 8, 6), toon(0xd8eaf4), [S.SHIP[0] - 18 - i * 2, 0.0, S.SHIP[2] + (i % 2 ? 1.2 : -1.2) * (1 + i * 0.2)], scene, { cast: false }); s.scale.y = 0.2; shipWake.push(s); }
// Japanese village at VIL: tiled hip roofs, plaster walls with dark beams, sliding screens, funeral altar
const VIL = S.VIL;
{ const X = (x) => VIL[0] + x, Z = (z) => VIL[2] + z;
  ground(60, 40, PT.gravel(), 3, [X(0), Z(0)], 0.02);
  const wall = toon(0xf0e8d8), beam = toon(0x3a2a20), roofM = toon(0x4a4e58), shoji = (() => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#5a4030'; g.lineWidth = 5; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke(); g.beginPath(); g.moveTo(0, i * 32); g.lineTo(128, i * 32); g.stroke(); } return toon(0xffffff, texOf(c)); })();
  const house = (x, z, w, d, ry = 0) => { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); g.rotation.y = ry; scene.add(g);
    tbox(w, 0.5, d, toon(0x8a7a62), [0, 0.25, 0], g, 1); tbox(w - 0.4, 2.6, d - 0.4, wall, [0, 1.8, 0], g, 2);
    for (const dx of [-w / 2 + 0.2, -w / 6, w / 6, w / 2 - 0.2]) tbox(0.18, 2.6, 0.06, beam, [dx, 1.8, d / 2 - 0.18], g, 1);
    tbox(w - 0.4, 0.16, 0.06, beam, [0, 3.0, d / 2 - 0.18], g, 1);
    tbox(w / 3 - 0.2, 1.9, 0.05, shoji, [0, 1.5, d / 2 - 0.15], g, 1);
    const r = add(new THREE.CylinderGeometry(0.01, 1, 1, 4), roofM, [0, 3.1 + 1.1, 0], g); r.rotation.y = Math.PI / 4; r.scale.set((w + 1.6) * 0.72, 2.2, (d + 1.6) * 0.72);
    tbox(w * 0.4, 0.25, 0.3, roofM, [0, 5.25, 0], g, 1); };
  house(-6, -6, 7, 5); house(4, -7, 6, 5); house(13, -4, 6, 5, -0.4); house(-15, -3, 6, 5, 0.4);
  // stone lantern + pines
  const st = toon(0x9a9890); cyl(0.25, 0.35, 1.2, st, [X(5.5), 0.6, Z(1.5)], scene, 6); tbox(0.8, 0.6, 0.8, st, [X(5.5), 1.5, Z(1.5)], scene, 1); add(new THREE.ConeGeometry(0.75, 0.5, 4), st, [X(5.5), 2.05, Z(1.5)]).rotation.y = Math.PI / 4;
  for (let i = 0; i < 8; i++) { const x = X(-26 + i * 7), z = Z(-14 - R(i) * 6); cyl(0.2, 0.25, 2, trunkM, [x, 1, z], scene, 6); const c = add(new THREE.SphereGeometry(1.8, 10, 8), toon(0x2e5a38), [x, 3.4, z]); c.scale.set(1.4, 0.7, 1.2); }
  // funeral altar: low table with white cloth, two white flower stands
  tbox(2.6, 0.9, 1.0, toon(0xf4f4f0), [X(0), 0.45, Z(-1.6)], scene, 1); tbox(2.7, 0.08, 1.1, toon(0x3a2a20), [X(0), 0.92, Z(-1.6)], scene, 1);
  for (const dx of [-1.9, 1.9]) { cyl(0.05, 0.05, 1.6, toon(0x3a2a20), [X(dx), 0.8, Z(-1.7)], scene, 6); for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.2, 8, 6), toon(0xf8f8f4), [X(dx + Math.cos(k * 1.26) * 0.25), 1.7 + Math.sin(k * 1.26) * 0.25, Z(-1.7)]); }
  cyl(0.12, 0.15, 0.2, toon(0x6a5a4a), [X(0.6), 1.05, Z(-1.3)], scene, 10); }
// ---------- the plane: twin-engine light bomber (x forward), red roundels, opening bomb bay ----------
const mkPlane = () => {
  const g = new THREE.Group(); scene.add(g);
  const top = toon(0x5e6a3c), und = toon(0x9aa090), blk = toon(0x26232a), red = toon(0xd42a2a), frame = toon(0x2a2a2a);
  const f = cyl(0.85, 0.8, 11, top, [0, 0, 0], g, 16); f.rotation.z = Math.PI / 2;
  const tl = cyl(0.8, 0.3, 3.5, top, [-7.2, 0.15, 0], g, 16); tl.rotation.z = Math.PI / 2;
  add(new THREE.SphereGeometry(0.85, 16, 12), toon(0x9ac8e0, null, { emissive: 0x203040 }), [5.5, 0, 0], g).scale.set(1.5, 1, 1);
  // open cockpit (pilot card sits inside), frame bars only
  for (const x of [2.2, 3.9]) tbox(0.08, 0.08, 1.2, frame, [x, 1.5, 0], g, 1);
  tbox(1.8, 0.08, 0.08, frame, [3.05, 1.5, -0.6], g, 1); tbox(1.8, 0.08, 0.08, frame, [3.05, 1.5, 0.6], g, 1);
  const canopy = tbox(1.8, 0.7, 1.2, toon(0x9ac8e0, null, { emissive: 0x203040 }), [3.05, 1.1, 0], g, 1);
  tbox(3.2, 0.32, 18, top, [1.2, -0.25, 0], g, 3);
  for (const z of [-6.5, 6.5]) { add(new THREE.CylinderGeometry(0.9, 0.9, 0.06, 20), red, [1.2, -0.06, z], g).scale.set(1, 1, 1); }
  for (const z of [-6.5, 6.5]) add(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 18), red, [-6.0, 0.05, z * 0.0 + (z > 0 ? 0.81 : -0.81)], g).rotation.x = Math.PI / 2;
  const props = [];
  for (const z of [-3.2, 3.2]) { const n = cyl(0.6, 0.5, 3.4, top, [2.4, -0.2, z], g, 12); n.rotation.z = Math.PI / 2;
    const p = new THREE.Group(); p.position.set(4.2, -0.2, z); g.add(p); props.push(p); add(new THREE.SphereGeometry(0.3, 10, 8), blk, [0, 0, 0], p);
    for (let k = 0; k < 3; k++) { const a = new THREE.Group(); a.rotation.x = k * 2.094; p.add(a); tbox(0.08, 1.6, 0.25, blk, [0, 0.8, 0], a, 1); } }
  tbox(1.8, 0.2, 6.5, top, [-8.4, 0.3, 0], g, 2); tbox(1.9, 2.2, 0.16, top, [-8.6, 1.3, 0], g, 1);
  tbox(9, 0.3, 1.2, und, [0, -0.75, 0], g, 2);
  const doors = [];
  for (const s of [-1, 1]) { const d = new THREE.Group(); d.position.set(0.5, -0.92, s * 0.55); g.add(d); tbox(4, 0.06, 0.55, blk, [0, 0, -s * 0.27], d, 2); doors.push([d, s]); }
  const gear = new THREE.Group(); g.add(gear);
  for (const z of [-3.2, 3.2]) { cyl(0.1, 0.1, 1.6, frame, [2.4, -1.1, z], gear, 6); const w = cyl(0.62, 0.62, 0.4, blk, [2.4, -1.75, z], gear, 16); w.rotation.x = Math.PI / 2; }
  { const w = cyl(0.28, 0.28, 0.2, blk, [-8.0, -0.6, 0], gear, 12); w.rotation.x = Math.PI / 2; }
  return { g, props, doors, gear, canopy };
};
const plane = mkPlane();
const bomb = new THREE.Group(); scene.add(bomb);
{ const m = toon(0x2e2e34); const b = add(new THREE.SphereGeometry(0.35, 12, 10), m, [0, 0, 0], bomb); b.scale.set(2.4, 1, 1); for (let k = 0; k < 4; k++) { const fn = tbox(0.5, 0.04, 0.5, m, [-0.85, 0, 0], bomb, 1); fn.rotation.x = k * Math.PI / 4; } }
const applyWorld = (w) => {
  seaT.offset.set(w.f * 0.0006, w.f * 0.0011);
  const P = w.plane; plane.g.visible = !!P.on;
  if (P.on) { plane.g.position.set(P.x, P.y, P.z); plane.g.rotation.order = 'YZX'; plane.g.rotation.set(P.roll || 0, P.yaw || 0, P.pitch || 0);
    for (const pr of plane.props) pr.rotation.x = P.prop; for (const [d, s] of plane.doors) d.rotation.x = s * 1.3 * (P.bay || 0); plane.gear.visible = !!P.gear; plane.canopy.visible = !P.open; }
  bomb.visible = !!w.bomb; if (w.bomb) { bomb.position.set(w.bomb[0], w.bomb[1], w.bomb[2]); bomb.rotation.z = w.bomb[3] || 0; }
  ship.position.y = 0.08 * Math.sin(w.f * 0.05) + (w.rock || 0) * 0.3; ship.rotation.x = 0.015 * Math.sin(w.f * 0.04) + (w.rock || 0) * 0.06;
};
const fxDraw = { count: [600, 320, (p, t, a) => C.drawCount(p, t, a)], bang: [500, 500, (p, t) => C.drawBang(p, t)], splash: [300, 240, (p, t, a) => C.drawSplash(p, t, a)], smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)],
  speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], news: [500, 400, (p, t, a) => C.drawNews(p, t, a)], plan: [600, 600, (p, t) => C.drawPlan(p, t)], portrait: [300, 380, (p) => C.drawPortrait(p)],
  wisp: [120, 300, (p, t) => C.drawWisp(p, t)], steam: [300, 300, (p, t) => C.drawSteam(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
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
  const ws = S.worldAt(f); applyWorld(ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.day ?? 0, a.mark ?? 0, a.peel ?? 0, a.band ?? '', a.txt ?? '', a.tail ?? '']);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, false, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
      continue;
    }
    const cc = getCard(a.id, a.kind);
    const key = keyOf([a.who || a.kind, a.opts]);
    if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, 600, 1000); C.drawPerson(cc.pen, OUTFIT[a.who], a.opts); cc.tex.needsUpdate = true; }
    const flip = a.flip !== undefined ? a.flip : false;
    const hs = hashId(a.id);
    const sway = 0.022 * Math.sin(FR * 0.09 + hs) + 0.008 * Math.sin(FR * 0.23 + hs * 2);
    cc.mesh.visible = true; placeCard(cc.mesh, a.pos, flip, a.scale || 1, (a.roll || 0) + sway, 0.012 * Math.sin(FR * 0.15 + hs));
    if (cc.blob) { cc.blob.visible = !a.noBlob; cc.blob.position.set(a.pos[0], a.pos[1] + 0.03, a.pos[2]); cc.blob.scale.setScalar((a.scale || 1) * 0.9); }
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
