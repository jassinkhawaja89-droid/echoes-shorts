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
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunAmt: { value: 0 }, starAmt: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunAmt, starAmt; varying vec3 vD;
    void main(){ float y = max(vD.y, 0.); vec3 c = mix(hor, top, pow(smoothstep(0., .55, y), .7));
      float s = max(dot(normalize(vD), normalize(sunDir)), 0.); c += sunAmt * sunCol * (smoothstep(.9985, .9992, s) * 2.5 + pow(s, 60.) * .5);
      vec3 q = floor(normalize(vD) * 260.); float hs = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453); c += starAmt * step(.9965, hs) * smoothstep(.04, .3, y) * vec3(.95, .95, 1.);
      gl_FragColor = vec4(c, 1.); }`,
}));
sky.frustumCulled = false; sky.renderOrder = -10; ND(sky, 'sky'); scene.add(sky);

// ---------- world: Meroe pyramid field (around the origin, cameras look -z) and Giza (around z = +600, cameras look +z) ----------
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const sandT = (base = '#e2b878') => { const [c, g] = cvs(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(160,110,60,.25)'; g.lineWidth = 3; for (let i = 0; i < 10; i++) { g.beginPath(); const y = R(i * 3) * 256; g.moveTo(0, y); for (let x = 0; x <= 256; x += 32) g.lineTo(x, y + 6 * Math.sin(x * 0.05 + i)); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = R(i + 5) > 0.5 ? 'rgba(150,100,50,.16)' : 'rgba(255,245,220,.25)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 2 + R(i) * 4, 2); } return c; };
const blockT = (col = '#b8784a', dark = 'rgba(70,40,20,.45)') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = dark; g.lineWidth = 3;
  for (let r = 0; r < 8; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(256, r * 32); g.stroke(); for (let k = 0; k < 4; k++) { const x = ((k * 64 + (r % 2) * 32) % 256); g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); } }
  for (let i = 0; i < 120; i++) { g.fillStyle = R(i + 11) > 0.5 ? 'rgba(90,50,20,.15)' : 'rgba(255,230,200,.18)'; g.fillRect(R(i * 3 + 4) * 256, R(i * 7 + 6) * 256, 6 + R(i) * 12, 3 + R(i * 2) * 4); } return c; };
ground(4000, 4000, sandT(), 8, [0, 300], 0);
const meroeM = toon(0xffffff, texOf(blockT('#b97a4e'), [3, 3])), meroeD = toon(0xffffff, texOf(blockT('#a56a42'), [2, 2])), gizaM = toon(0xffffff, texOf(blockT('#e6c890', 'rgba(120,90,50,.4)'), [14, 10])), sandM = toon(0xe2b878);
// one Meroe pyramid: steep square frustum + removable tip; group origin at the base centre
const PYR = [];
const pyramid = (x, z, s = 1, tip = true, ry = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  const rB = 2.6, H = 7.0, cut = 0.72, rT = rB * (1 - cut);
  const body = add(new THREE.CylinderGeometry(rT, rB, H * cut, 4, 1), meroeM, [0, H * cut / 2, 0], g); body.rotation.y = Math.PI / 4;
  const tg = new THREE.Group(); tg.position.set(0, H * cut, 0); g.add(tg);
  const tp = add(new THREE.ConeGeometry(rT, H * (1 - cut), 4, 1), meroeD, [0, H * (1 - cut) / 2, 0], tg); tp.rotation.y = Math.PI / 4;
  tg.visible = tip;
  // small chapel on the east side
  tbox(1.6, 1.4, 1.4, meroeD, [rB * 0.72 + 0.7, 0.7, 0], g, 1.5); tbox(0.1, 0.9, 0.6, toon(0x3a2418), [rB * 0.72 + 1.52, 0.45, 0], g, 1);
  const p = { g, tg, x, z, s, H, cut, tip0: tip }; PYR.push(p); return p;
};
const PYRS = {};
// hero row (front), the field behind on a low ridge
PYRS.h1 = pyramid(-3.2, -6, 1.0, false, 0.05); PYRS.h2 = pyramid(3.6, -9, 1.15, true, -0.05); PYRS.h3 = pyramid(-4.8, -14, 1.2, true, 0.08);
PYRS.t1 = pyramid(9.5, -14, 1.1, true, 0); PYRS.t2 = pyramid(-15.5, -18, 1.2, true, 0); PYRS.t3 = pyramid(1.0, -19, 1.25, true, 0);
for (let i = 0; i < 30; i++) { const row = Math.floor(i / 10), x = -38 + (i % 10) * 8.4 + R(i) * 3 + row * 3, z = -26 - row * 12 - R(i * 3) * 4; if (Math.abs(x) < 6 && row === 0) continue; pyramid(x, z, 0.8 + R(i * 5) * 0.6, R(i * 7) > 0.45, R(i) * 0.2); }
// small ruined pyramid the treasure hunter attacks (top at head height)
const SMALL = S.SMALL;
PYRS.sm = (() => { const g = new THREE.Group(); g.position.set(SMALL[0], 0, SMALL[2]); scene.add(g);
  const rB = 1.7, H = 2.9, cut = 0.68, rT = rB * (1 - cut);
  const b = add(new THREE.CylinderGeometry(rT, rB, H * cut, 4, 1), meroeM, [0, H * cut / 2, 0], g); b.rotation.y = Math.PI / 4;
  const tg = new THREE.Group(); tg.position.set(0, H * cut, 0); g.add(tg);
  const tp = add(new THREE.ConeGeometry(rT, H * (1 - cut), 4, 1), meroeD, [0, H * (1 - cut) / 2, 0], tg); tp.rotation.y = Math.PI / 4;
  const p = { g, tg, x: SMALL[0], z: SMALL[2], s: 1, H, cut, tip0: true, small: true }; PYR.push(p); return p; })();
// dunes, rocks, acacias around Meroe
for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = 70 + R(i * 3) * 120, s = 14 + R(i * 7) * 26; const d = add(new THREE.SphereGeometry(1, 20, 10), sandM, [Math.cos(a) * r, -s * 0.55, Math.sin(a) * r * 0.7 - 20], scene, { cast: false }); d.scale.set(s * 1.6, s, s); }
const acacia = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const t = cyl(0.12, 0.18, 2.2, toon(0x6a4a2a), [0, 1.1, 0], g, 6); t.rotation.z = 0.12; const c = add(new THREE.SphereGeometry(1.4, 10, 6), toon(0x6a8a3a), [0.25, 2.4, 0], g); c.scale.set(1.5, 0.35, 1.2); };
for (const [x, z, s] of [[12, 4, 1.1], [-14, 2, 1.0], [20, -4, 1.2], [-22, -6, 1.0], [6, 12, 0.9]]) acacia(x, z, s);
for (let i = 0; i < 14; i++) { const m = add(new THREE.DodecahedronGeometry(0.3 + R(i) * 0.4, 0), meroeD, [-20 + R(i * 3) * 40, 0.1, 6 - R(i * 5) * 14]); m.scale.y = 0.5; if (Math.abs(m.position.x) < 3 && m.position.z > -3) m.position.x += 6; }
// Giza: three smooth-sided big pyramids (cameras near G look +z), palms, a guide's board
const G = S.G;
const gizaPyr = (x, z, side, h) => { const r = side / Math.SQRT2; const m = add(new THREE.ConeGeometry(r, h, 4, 1), gizaM, [G[0] + x, h / 2, G[2] + z]); m.rotation.y = Math.PI / 4; return m; };
gizaPyr(-16, 62, 56, 38); gizaPyr(34, 105, 52, 35); gizaPyr(70, 150, 26, 18);
for (const [x, z] of [[-10, 50], [20, 80], [-24, 75], [60, 120], [5, 140]]) tbox(4, 1.6, 4, gizaM, [G[0] + x, 0.8, G[2] + z], scene, 4);
const palm = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); const t = cyl(0.14, 0.2, 4.2, toon(0x8a6a44), [0, 2.1, 0], g, 6); t.rotation.z = 0.08;
  for (let k = 0; k < 7; k++) { const l = add(new THREE.ConeGeometry(0.35, 2.4, 4), toon(0x4f8a3a), [0, 4.2, 0], g); l.rotation.set(1.2 + 0.2 * Math.sin(k), k * 0.9, 0); l.translateY(1.0); } };
for (const [x, z, s] of [[-6, 10, 1.0], [7, 14, 1.1], [-12, 22, 1.2], [14, 26, 0.9], [-4, -6, 1.0]]) palm(G[0] + x, G[2] + z, s);
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = 260 + R(i * 3) * 80, s = 40 + R(i * 7) * 40; const d = add(new THREE.SphereGeometry(1, 20, 10), sandM, [G[0] + Math.cos(a) * r, -s * 0.6, G[2] + Math.sin(a) * r], scene, { cast: false }); d.scale.set(s * 1.8, s, s); }
// Giza tomb entrance the thieves sneak out of (a block with a dark doorway)
tbox(6, 3.2, 3, gizaM, [G[0] - 3, 1.6, G[2] + 16], scene, 3); tbox(1.3, 2.1, 0.1, toon(0x2a1a12), [G[0] - 3, 1.05, G[2] + 14.48], scene, 1);
const worldUpdate = (f, ws) => {
  for (const p of PYR) {
    const k = p.small ? 'sm' : Object.keys(PYRS).find((n) => PYRS[n] === p);
    const st = k && ws.tips ? ws.tips[k] : undefined; // undefined = initial; number 0..1 = fall progress (1 = gone)
    if (st === undefined) { p.tg.visible = p.tip0; p.tg.position.set(0, p.H * p.cut, 0); p.tg.rotation.set(0, 0, 0); continue; }
    if (st >= 1) { p.tg.visible = false; continue; }
    p.tg.visible = true; const u = st;
    p.tg.position.set(1.4 * u / p.s, p.H * p.cut + 0.8 * Math.sin(u * Math.PI) - (p.H * p.cut) * u * u, 0.4 * u / p.s); p.tg.rotation.set(0.4 * u, 0, -2.2 * u);
  }
};
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 260 + R(i * 3) * 200, Math.sin(a) * 900 + 300); m.scale.setScalar(0.8 + R(i * 5) * 0.6); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], stampx: [300, 300, (p, t) => C.drawStampX(p, t)], q: [240, 300, (p, t) => C.drawQ(p, t)], coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], thought: [500, 400, (p, t, a) => C.drawThoughtGold(p, t, a)], moon: [240, 240, (p) => C.drawMoon(p)] };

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
  skyU.starAmt.value = L.stars || 0;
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
  worldUpdate(f, ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; cc.mesh.castShadow = !!a.cast; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
