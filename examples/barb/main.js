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

// ---------- world: Karafuto coast, 1945: sea (z < 0), beach, railway at z = RZ, hills; USS Barb offshore ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const RZ = S.RZ;
const sandTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#c8b48a'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(90,70,40,.18)'; for (let i = 0; i < 120; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 3, 2); return c; };
const grassTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#5a7a44'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(30,50,20,.25)'; for (let i = 0; i < 120; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 2, 6); return c; };
const seaTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#2e5a78'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = R(i) * 128, y = R(i + 9) * 128; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } return c; };
ground(3000, 3000, grassTex(), 6, [0, 1500 + 12], 0.0);
ground(800, 14, sandTex(), 4, [0, 5], 0.02);
const seaT = texOf(seaTex(), [1400 / 10, 800 / 10]);
const sea = add(new THREE.PlaneGeometry(1400, 800).rotateX(-Math.PI / 2), toon(0xffffff, seaT), [0, 0.0, -400], scene, { cast: false });
// surf line
for (let i = 0; i < 60; i++) { const s = add(new THREE.SphereGeometry(0.5 + R(i) * 0.4, 8, 6), toon(0xe8f0f4), [-150 + i * 5 + R(i + 3) * 3, 0, -0.3 + R(i + 7) * 0.4], scene, { cast: false }); s.scale.y = 0.25; }
// embankment + track along x
tbox(800, 0.4, 4.2, toon(0xffffff, texOf(PT.gravel())), [0, 0.2, RZ], scene, 2);
{ const rail = toon(0x6a6a72), sl = toon(0x5a3e28);
  for (const dz of [-0.72, 0.72]) tbox(800, 0.14, 0.1, rail, [0, 0.47, RZ + dz], scene, 2);
  const n = 400, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.24, 0.1, 2.2), sl, n), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(-400 + i * 2, 0.43, RZ); im.setMatrixAt(i, m4); } im.receiveShadow = true; ND(im, 'world'); scene.add(im);
  for (let i = 0; i < 30; i++) { if (Math.abs(-160 + i * 12) < 18) continue; cyl(0.1, 0.12, 5, sl, [-160 + i * 12, 2.5, RZ + 4.0], scene, 6); tbox(1.4, 0.1, 0.1, sl, [-160 + i * 12, 4.6, RZ + 4.0], scene, 1); } }
// the charge box under the rail + dug hole
const charge = new THREE.Group(); charge.position.set(0, 0, RZ + 0.72); scene.add(charge);
tbox(0.62, 0.36, 0.44, toon(0x6a6a3a), [0, 0.25, 0], charge, 1);
add(new THREE.CircleGeometry(0.6, 16).rotateX(-Math.PI / 2), toon(0x4a3a2a), [0, 0.41, 0.3], charge, { cast: false });
const crater = add(new THREE.CircleGeometry(4, 24).rotateX(-Math.PI / 2), toon(0x2a2420), [0, 0.42, RZ], scene, { cast: false });
// pines + hills inland
const pineMat = toon(0x2e4a34), trunkMat = toon(0x5a3e28);
for (let i = 0; i < 70; i++) { const x = -160 + R(i) * 320, z = RZ + 8 + R(i + 11) * 40, h = 4 + R(i + 5) * 4; cyl(0.18, 0.22, 1.4, trunkMat, [x, 0.7, z], scene, 6); add(new THREE.ConeGeometry(1.4 + R(i) * 0.6, h, 8), pineMat, [x, 1.2 + h / 2, z]); }
for (let i = 0; i < 9; i++) { const s = 60 + R(i * 7) * 50; const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x4a6a50, 0x55744e, 0x40604a][i % 3]), [-260 + i * 65, -s * 0.05, RZ + 90 + R(i * 3) * 40], scene, { cast: false }); h.scale.set(s, s * 0.35, s * 0.6); }
// the train: locomotive + NCAR freight/passenger cars, each its own group
const blk = toon(0x2a2a30), red = toon(0x7a2a22), glassM = toon(0xe8d890);
const mkLoco = () => { const L = new THREE.Group(); scene.add(L);
  const boiler = cyl(1.0, 1.0, 5.0, blk, [0.6, 2.2, 0], L, 18); boiler.rotation.z = Math.PI / 2;
  tbox(2.2, 2.6, 2.5, blk, [-2.4, 2.6, 0], L, 2); tbox(2.5, 0.15, 2.8, toon(0x1e1e22), [-2.4, 3.95, 0], L, 2);
  tbox(0.06, 0.7, 0.9, glassM, [-1.28, 3.0, 0], L, 1);
  cyl(0.28, 0.4, 1.2, blk, [2.3, 3.6, 0], L, 12); cyl(0.3, 0.3, 0.5, toon(0xb8a050), [0.8, 3.3, 0], L, 12);
  tbox(5.8, 0.3, 2.4, blk, [0, 1.2, 0], L, 2); add(new THREE.ConeGeometry(0.9, 1.0, 4), red, [3.4, 1.0, 0], L).rotation.z = -Math.PI / 2;
  add(new THREE.SphereGeometry(0.28, 12, 8), toon(0xfff4b0), [3.15, 2.3, 0], L);
  for (const x of [-1.6, -0.2, 1.2]) for (const z of [1.2, -1.2]) { const w = cyl(0.6, 0.6, 0.14, red, [x, 0.9, z], L, 18); w.rotation.x = Math.PI / 2; }
  return L; };
const mkCar = (i) => { const g = new THREE.Group(); scene.add(g);
  const pass = i >= 4, col = pass ? 0x3a5a3a : [0x6a3a2a, 0x5a4a3a, 0x7a4a2e, 0x4a3a30][i % 4];
  const wood = toon(0xffffff, texOf(PT.planks('#' + col.toString(16).padStart(6, '0'), 6, true)));
  tbox(8, 0.25, 2.6, blk, [0, 1.25, 0], g, 2); tbox(8, 2.4, 2.6, wood, [0, 2.6, 0], g, 2.5); tbox(8.3, 0.18, 2.9, toon(0x3a3a42), [0, 3.88, 0], g, 2);
  if (pass) for (const x of [-2.6, -0.9, 0.9, 2.6]) for (const z of [1.31, -1.31]) tbox(1.0, 0.7, 0.04, glassM, [x, 3.0, z], g, 1);
  for (const x of [-2.8, 2.8]) for (const z of [1.2, -1.2]) { const w = cyl(0.45, 0.45, 0.14, blk, [x, 0.95, z], g, 14); w.rotation.x = Math.PI / 2; }
  return g; };
const loco = mkLoco(), cars = []; for (let i = 0; i < S.NCAR; i++) cars.push(mkCar(i));
// the submarine
const sub = new THREE.Group(); scene.add(sub);
{ const hullM = toon(0x4a525a), dk = toon(0x2e343a), deck = toon(0x5a5048);
  const hull = cyl(1.7, 1.7, 30, hullM, [0, 0.25, 0], sub, 24); hull.rotation.z = Math.PI / 2;
  const bow = add(new THREE.ConeGeometry(1.7, 6, 24), hullM, [18, 0.25, 0], sub); bow.rotation.z = -Math.PI / 2;
  const st = add(new THREE.ConeGeometry(1.7, 5, 24), hullM, [-17.5, 0.25, 0], sub); st.rotation.z = Math.PI / 2;
  tbox(34, 0.25, 2.2, deck, [0, 1.95, 0], sub, 2);
  tbox(6, 2.2, 2.0, hullM, [0.5, 3.0, 0], sub, 2); tbox(6.2, 0.2, 2.2, dk, [0.5, 4.05, 0], sub, 2);
  for (const [x, h] of [[-1, 2.6], [0.2, 3.2]]) cyl(0.09, 0.09, h, dk, [x, 4.1 + h / 2, 0], sub, 8);
  cyl(0.06, 0.06, 4.2, dk, [3.1, 6.1, 0], sub, 6); // flag mast
  add(new THREE.PlaneGeometry(1.8, 0.5), toon(0xffffff, texOf(PT.sign('220', '#4a525a', '#f0ece0', 512, 140))), [0.5, 3.3, 1.02], sub, { cast: false });
  const gun = cyl(0.12, 0.12, 2.6, dk, [6.6, 2.6, 0], sub, 8); gun.rotation.z = Math.PI / 2.4; tbox(0.8, 0.6, 0.8, dk, [6, 2.3, 0], sub, 1); }
const wakeM = toon(0xd8eaf4);
const wake = []; for (let i = 0; i < 14; i++) { const s = add(new THREE.SphereGeometry(0.6, 8, 6), wakeM, [0, 0, 0], scene, { cast: false }); s.scale.y = 0.2; wake.push(s); }
// rubber boats
const boatM = toon(0x34383c);
const boats = [0, 1].map(() => { const b = new THREE.Group(); scene.add(b);
  const c = add(new THREE.CapsuleGeometry(0.55, 2.6, 6, 14), boatM, [0, 0.12, 0], b); c.rotation.z = Math.PI / 2; c.scale.set(1, 1, 1.3);
  return b; });
for (let i = 0; i < 12; i++) {
  const a = Math.PI * 0.2 + (i / 11) * Math.PI * 1.6;
}
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 160 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
}
const applyWorld = (w) => {
  seaT.offset.set(w.f * 0.0006, w.f * 0.0011);
  const tr = w.train;
  const place = (g, [x, y, rz, rx, dz]) => { g.position.set(x, 0.42 + y, RZ + dz); g.rotation.set(rx, 0, rz); };
  place(loco, tr.loco); tr.cars.forEach((c, i) => place(cars[i], c));
  const [sx, sz] = w.sub; sub.position.set(sx, 0.1 * Math.sin(w.f * 0.05), sz); sub.rotation.z = 0.015 * Math.sin(w.f * 0.04);
  wake.forEach((s, i) => { s.position.set(sx - 18 - i * 1.6, 0.05, sz + (i % 2 ? 1 : -1) * (0.8 + i * 0.25)); s.scale.set(1 + i * 0.15, 0.2, 1 + i * 0.1); });
  boats.forEach((b, i) => { b.visible = !!w.boats; if (w.boats) { const [x, z] = w.boats[i]; b.position.set(x, 0.05 * Math.sin(w.f * 0.1 + i), z); b.rotation.z = 0.02 * Math.sin(w.f * 0.12 + i); } });
  charge.visible = w.charge > 0; charge.position.y = -0.3 * (1 - w.charge);
  crater.visible = w.crater;
};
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

const fxDraw = { calendar: [400, 520, (p, t, a) => C.drawCalendar(p, t, a)], smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], bang: [500, 500, (p, t) => C.drawBang(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)],
  drip: [120, 200, (p, t, a) => C.drawDrip(p, t, a)], streak: [120, 500, (p, t, a) => C.drawStreak(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)],
  splat: [400, 300, (p, t, a) => C.drawSplat(p, t, a)], smell: [300, 420, (p, t, a) => C.drawSmell(p, t, a)], clang: [400, 260, (p, t) => C.drawClang(p, t)], coin: [200, 200, (p, t) => C.drawCoin(p, t)], moon: [400, 400, (p) => C.drawMoon(p)], clock: [360, 360, (p, t) => C.drawClock(p, t)], splash: [300, 240, (p, t, a) => C.drawSplash(p, t, a)], dirt: [300, 240, (p, t, a) => C.drawDirt(p, t, a)], glow: [300, 300, (p, t) => C.drawGlow(p, t)], boomword: [600, 300, (p, t) => C.drawBoomWord(p, t)], trigger: [600, 600, (p, t) => C.drawTrigger(p, t)], flag: [400, 300, (p, t) => C.drawFlag(p, t)] };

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
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.day ?? 0, a.mark ?? 0, a.peel ?? 0, a.band ?? '', a.txt ?? '']);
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
