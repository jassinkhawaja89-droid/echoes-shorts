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

// ---------- world: sea ice + ship (origin), open sea (SEA), misty ice edge (GHOST), wheelhouse (WH) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const snowTex = (base = '#eef4fa', dot = '#cfdcea') => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.fillStyle = i % 3 ? dot : '#ffffff'; g.beginPath(); g.ellipse(R(i) * 256, R(i + 300) * 256, 2 + R(i + 9) * 10, 1 + R(i + 19) * 3, 0, 0, 6.3); g.fill(); } return cv; };
const waterTex = () => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#2a5a7a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(200,230,250,.35)'; g.lineWidth = 3;
  for (let i = 0; i < 24; i++) { const x = R(i) * 256, y = R(i + 40) * 256; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y - 6, x + 28, y); g.stroke(); } return cv; };
const snowMat = toon(0xffffff, texOf(snowTex(), [1, 1]));
// big snow sheet for the ice zone, sea planes for SEA and GHOST
ground(400, 400, snowTex(), 8, [0, 0], -0.02);
ground(500, 500, waterTex(), 10, [S.SEA[0], 0], -0.3);
ground(500, 500, waterTex(), 10, [S.GHOST[0], 0], -0.3);
// ice edge the hunters stand on (GHOST zone), with a few floes out on the water
{ const G = S.GHOST; tbox(40, 0.6, 14, snowMat, [G[0], -0.3, G[2] + 6], scene, 4);
  for (let i = 0; i < 14; i++) { const w = 2 + R(i) * 5, d = 1.5 + R(i + 5) * 3; tbox(w, 0.4, d, snowMat, [G[0] - 30 + R(i + 2) * 60, -0.2, G[2] - 8 - R(i + 7) * 60], scene, 3).rotation.y = R(i + 11) * 3; } }
{ const Z = S.SEA; for (let i = 0; i < 18; i++) { const w = 2 + R(i + 30) * 5, d = 1.5 + R(i + 35) * 3; tbox(w, 0.4, d, snowMat, [Z[0] - 40 + R(i + 32) * 80, -0.2, -30 - R(i + 37) * 60], scene, 3).rotation.y = R(i + 41) * 3; } }
// pressure ridges + snow mounds in the ice zone
for (let i = 0; i < 26; i++) { const a = R(i + 60) * Math.PI * 2, r = 30 + R(i + 61) * 90; const m = add(new THREE.SphereGeometry(1, 10, 6), snowMat, [Math.cos(a) * r, -0.3, Math.sin(a) * r - 30]); m.scale.set(3 + R(i) * 6, 1 + R(i + 3) * 1.6, 2 + R(i + 4) * 4); }
// distant mountains (Alaskan coast)
for (let i = 0; i < 10; i++) { const a = Math.PI * 0.05 + (i / 9) * Math.PI * 0.9, r = 380 + R(i * 3) * 80, s = 70 + R(i * 7) * 50;
  const h = add(new THREE.ConeGeometry(1, 1, 7), toon([0xdfe8f2, 0xcfdaea, 0xe8eef6][i % 3]), [Math.cos(a) * r, -5, -Math.sin(a) * r * 0.6 - 60], scene, { cast: false }); h.scale.set(s, s * 0.6, s * 0.7); }
// dark open-water hole where the ship stood (only in 'gone')
const hole = add(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), toon(0xffffff, texOf(waterTex(), [3, 3])), [S.SHIP[0], 0.01, S.SHIP[2]], scene, { cast: false });
hole.scale.set(15, 1, 4.2); hole.visible = false;
// ice slabs that close in on the hull (animated by worldAt().ice)
const slabs = [];
for (let i = 0; i < 8; i++) { const side = i % 2 ? 1 : -1, x = -12 + (i >> 1) * 7.5;
  const m = tbox(5 + R(i + 70) * 2, 0.7 + R(i + 71) * 0.5, 2.4, toon(0xe8f2fa), [0, 0, 0], scene, 3);
  m.userData.base = [S.SHIP[0] + x, 0.15, S.SHIP[2] + side * 4.2]; m.userData.side = side; m.userData.tilt = (R(i + 72) - 0.5) * 0.4; slabs.push(m); }
// crew hut on the shore (HUT), door faces +z
const fireGrp = new THREE.Group(); let hutGroup;
{ const H = S.HUT, wd = toon(0xffffff, texOf(PT.planks('#7a5a3a', 6, true))), roof = toon(0xffffff, texOf(PT.planks('#5a4030', 6)));
  const g = new THREE.Group(); g.position.set(H[0], 0, H[2]); scene.add(g);
  tbox(4.2, 2.4, 3.4, wd, [0, 1.2, 0], g, 2);
  for (const s of [-1, 1]) { const r = tbox(4.6, 0.16, 2.3, roof, [0, 2.9, s * 0.95], g, 2); r.rotation.x = s * 0.55; }
  const gab = new THREE.Shape(); gab.moveTo(-2.1, 0); gab.lineTo(2.1, 0); gab.lineTo(0, 1.1); gab.closePath();
  for (const zz of [-1.71, 1.71]) add(new THREE.ShapeGeometry(gab), wd, [0, 2.4, zz], g).material.side = THREE.DoubleSide;
  tbox(0.9, 1.8, 0.08, toon(0x4a3020), [-0.9, 0.9, 1.72], g, 1);
  const win = tbox(0.8, 0.6, 0.06, toon(0x8aa0b8), [0.9, 1.4, 1.72], g, 1); win.userData.win = true; g.userData.win = win;
  tbox(0.3, 1.0, 0.3, toon(0x5a5a5a), [1.2, 3.3, -0.6], g, 1);
  for (let i = 0; i < 4; i++) tbox(1.2, 0.25, 0.25, toon(0x7a5232), [-1.7 + (i % 2) * 0.2, 0.15 + i * 0.26, 2.3], g, 1);
  hutGroup = g;
  // camp fire beside the hut
  fireGrp.position.set(12.4, 0, 7.6); scene.add(fireGrp);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(new THREE.SphereGeometry(0.18, 8, 6), toon(0x7a7a80), [Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5], fireGrp); }
  add(new THREE.ConeGeometry(0.35, 0.8, 7), new THREE.MeshBasicMaterial({ color: 0xff9a30 }), [0, 0.45, 0], fireGrp, { cast: false });
  add(new THREE.ConeGeometry(0.18, 0.5, 7), new THREE.MeshBasicMaterial({ color: 0xffe070 }), [0, 0.35, 0.1], fireGrp, { cast: false });
}
const hutWin = hutGroup.userData.win;
// ---------- the ship: cargo steamer, bow toward +x, deck at y = 3 (local) ----------
const deckMat = toon(0xffffff, texOf(PT.planks('#b8875a', 6), [0.3, 0.3]));
const hullShape = (L, B) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -B / 2 * 0.85); s.lineTo(L * 0.22, -B / 2); s.quadraticCurveTo(L * 0.45, -B * 0.42, L / 2, 0); s.quadraticCurveTo(L * 0.45, B * 0.42, L * 0.22, B / 2); s.lineTo(-L / 2, B / 2 * 0.85); s.closePath(); return s; };
const ship = new THREE.Group(); scene.add(ship);
const shipMats = [];
{ const hm = toon(0xffffff, texOf(PT.hull('#2a2a30', '#b83a2a'), [1 / 10, 1 / 5]));
  const g = new THREE.ExtrudeGeometry(hullShape(34, 7), { depth: 5, bevelEnabled: false, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -2, 0);
  add(g, [deckMat, hm], [0, 0, 0], ship);
  const white = toon(0xf0ece2), buff = toon(0xc8a060), black = toon(0x26232a), rail = toon(0xe8e4dc), mast = toon(0x8a6a48);
  for (const z of [-3.15, 3.15]) { tbox(26, 0.06, 0.06, rail, [-3, 3.7, z], ship, 1); for (let x = -15; x <= 9; x += 2) tbox(0.05, 0.7, 0.05, rail, [x, 3.35, z], ship, 1); }
  tbox(5, 2.8, 4.6, white, [5.5, 4.4, 0], ship, 2); tbox(5.6, 0.25, 5.4, toon(0x8a5a3a), [5.5, 5.9, 0], ship, 2); // bridge
  for (const z of [-2.32, 2.32]) for (const x of [4, 5.5, 7]) tbox(0.7, 0.6, 0.04, toon(0x3a4a5a), [x, 5.0, z], ship, 1);
  tbox(4, 1.6, 4.0, white, [-8, 3.8, 0], ship, 2);
  cyl(0.95, 0.95, 5.5, buff, [0, 6.2, 0], ship, 16); cyl(0.97, 0.97, 0.9, black, [0, 8.6, 0], ship, 16);
  for (const x of [11.5, -12.5]) { cyl(0.14, 0.18, 12, mast, [x, 9, 0], ship, 8); tbox(0.1, 0.1, 4, mast, [x, 11.5, 0], ship, 1); }
  // fur bales stacked on the after deck
  for (let i = 0; i < 6; i++) tbox(1.1, 0.7, 0.9, toon(0x8a5a34), [-13.5 + (i % 3) * 1.2, 3.35 + Math.floor(i / 3) * 0.72, -1.2 + (i % 2) * 0.4], ship, 1);
  ship.traverse((m) => { if (m.isMesh) { const ms = Array.isArray(m.material) ? m.material : [m.material]; ms.forEach((x) => { if (!shipMats.includes(x)) shipMats.push(x); }); } });
}
ship.scale.setScalar(S.SHIP_S);
const smoke = []; for (let i = 0; i < 4; i++) { const m = add(new THREE.SphereGeometry(0.6 + i * 0.25, 10, 8), toon(0x8a8a90), [0, 9.5 + i * 1.2, 0], ship, { cast: false }); smoke.push(m); }
// ---------- wheelhouse interior at WH (wheel faces +z) ----------
const wheel = new THREE.Group();
{ const X = (x) => S.WH[0] + x, Z = (z) => S.WH[2] + z;
  const fl = toon(0xffffff, texOf(PT.planks('#8a6040', 6))), wall = toon(0xffffff, texOf(PT.planks('#a07850', 6, true)));
  tbox(8, 0.1, 8, fl, [X(0), -0.04, Z(1)], scene, 2);
  tbox(8, 0.9, 0.2, wall, [X(0), 0.45, Z(-2.6)], scene, 2); tbox(8, 0.6, 0.2, wall, [X(0), 3.0, Z(-2.6)], scene, 2);
  for (const x of [-3.2, -1.1, 1.1, 3.2]) tbox(0.25, 1.8, 0.2, wall, [X(x), 1.8, Z(-2.6)], scene, 1);
  for (const x of [-2.15, 0, 2.15]) tbox(1.8, 1.7, 0.04, toon(0xdde8f2, null, { emissive: 0x8a98a8 }), [X(x), 1.75, Z(-2.68)], scene, 1);
  for (const s of [-1, 1]) tbox(0.2, 3.3, 8, wall, [X(s * 3.6), 1.65, Z(1)], scene, 2);
  tbox(8, 0.2, 8, toon(0x6a4a30), [X(0), 3.3, Z(1)], scene, 2);
  // snow drifted in at the base of the front wall
  for (let i = 0; i < 6; i++) { const m = add(new THREE.SphereGeometry(0.5, 10, 6), snowMat, [X(-3 + i * 1.2), 0, Z(-2.3)]); m.scale.set(1.4, 0.35, 0.8); }
  // binnacle (compass) and pedestal for the wheel
  tbox(0.5, 0.9, 0.4, toon(0x6a4a30), [X(0), 0.45, Z(-1.5)], scene, 1);
  cyl(0.22, 0.26, 1.0, toon(0xb8902a), [X(1.1), 0.5, Z(-1.3)], scene, 14); add(new THREE.SphereGeometry(0.22, 12, 8), toon(0xd8b84a), [X(1.1), 1.05, Z(-1.3)]);
  wheel.position.set(X(0), 1.3, Z(-1.25)); scene.add(wheel);
  const wm = toon(0x8a5a30), brass = toon(0xd8b050);
  const rim = add(new THREE.TorusGeometry(0.5, 0.045, 8, 32), wm, [0, 0, 0], wheel);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.12, 12).rotateX(Math.PI / 2), brass, [0, 0, 0.02], wheel);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, sp = new THREE.Group(); sp.rotation.z = a; wheel.add(sp);
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6), wm, [0, 0.25, 0], sp); add(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 6), wm, [0, 0.62, 0], sp); }
  // the captain's empty cap hanging on a peg
  tbox(0.06, 0.06, 0.2, toon(0x5a3a22), [X(-2.4), 2.0, Z(-2.42)], scene, 1);
  cyl(0.2, 0.22, 0.12, toon(0x1e2638), [X(-2.4), 1.92, Z(-2.32)], scene, 14); tbox(0.34, 0.03, 0.2, toon(0x14182a), [X(-2.4), 1.86, Z(-2.18)], scene, 1);
}
const fxDraw = { snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f), sp = ws.ship;
  ship.visible = !!sp.vis; ship.position.set(...sp.pos); ship.rotation.set(sp.pitch || 0, sp.ry || 0, sp.roll || 0);
  const gh = sp.ghost || 0; for (const m of shipMats) { m.transparent = false; m.opacity = 1; }
  smoke.forEach((m, i) => { m.visible = !!sp.smoke; m.position.y = 9.5 + ((i * 1.2 + f * 0.04) % 4.8); m.position.x = -((i * 1.2 + f * 0.04) % 4.8) * 0.8; });
  slabs.forEach((m, i) => { const b = m.userData.base, k = ws.ice; m.position.set(b[0], b[1] + 0.25 * Math.sin(Math.PI * k), b[2] + m.userData.side * (1 - k) * 7); m.rotation.set(m.userData.tilt * k, 0, m.userData.tilt * 0.5); m.visible = ws.shot === 'trap' || ws.shot === 'hook' || ws.shot === 'hut' || ws.shot === 'year'; });
  hole.visible = !!ws.hole;
  hutWin.material.emissive = new THREE.Color(ws.window ? 0xffb040 : 0x000000); hutWin.material.color.set(ws.window ? 0xffd080 : 0x8aa0b8);
  fireGrp.visible = !!ws.fire; if (ws.fire) fireGrp.children.slice(-2).forEach((m, i) => m.scale.set(1, 0.8 + 0.25 * Math.sin(f * 0.6 + i * 2), 1));
  wheel.rotation.z = ws.wheel;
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
