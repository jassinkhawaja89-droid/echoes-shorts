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

// ---------- world: Capitoline Hill (rock mesa, top at HT) with the temple of Juno and the geese pen; Gaul camp below ----------
const HT = S.HT;
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const dirtT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a878'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(120,90,50,.15)' : 'rgba(255,245,220,.22)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 8, 2 + R(i * 9) * 3); } return c; };
const grassT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#8aa65a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i + 3) > 0.5 ? 'rgba(60,90,30,.2)' : 'rgba(220,240,160,.2)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 3, 6); } return c; };
const rockT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#b8a488'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(90,70,50,.45)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { g.beginPath(); let x = R(i * 5) * 256, y = R(i * 9) * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R(i * 13 + k) - 0.5) * 70; y += 20 + R(i * 7 + k) * 30; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 200; i++) { g.fillStyle = R(i + 7) > 0.5 ? 'rgba(110,90,60,.18)' : 'rgba(250,240,220,.2)'; g.fillRect(R(i * 3 + 5) * 256, R(i * 7 + 1) * 256, 4 + R(i) * 10, 3 + R(i * 2) * 6); } return c; };
const blockT = (col = '#ece2cc') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,90,60,.4)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 3; k++) { const x = ((k * 96 + (r % 2) * 48) % 256); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } } return c; };
ground(3000, 3000, grassT(), 6, [0, 0], -0.02);
ground(70, 40, dirtT(), 4, [0, 20], 0.0);
const rockM = toon(0xffffff, texOf(rockT())), stoneM = toon(0xffffff, texOf(blockT())), stoneD = toon(0xffffff, texOf(blockT('#d8ccb0'))), roofM = toon(0xb8583a), wood = toon(0x8a5a30), woodD = toon(0x5a3a20);
// the mesa: front cliff face at z = 0, top at HT
tbox(60, HT, 50, rockM, [0, HT / 2, -25], scene, 3);
ground(60, 50, grassT(), 5, [0, -25], HT + 0.01);
// rocky lumps on the face, away from the climbing column |x| < 4
for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (5 + R(i * 3) * 22), y = 1 + R(i * 7) * (HT - 2), r = 0.8 + R(i * 5) * 1.4;
  const m = add(new THREE.DodecahedronGeometry(r, 0), rockM, [x, y, 0.1]); m.scale.set(1.3, 0.8, 0.6); m.rotation.set(R(i) * 3, R(i + 1) * 3, 0); }
// boulders at the foot
for (let i = 0; i < 10; i++) { const x = -26 + i * 5.6 + R(i) * 2; if (Math.abs(x) < 4) continue; const m = add(new THREE.DodecahedronGeometry(0.9 + R(i * 3), 0), rockM, [x, 0.4, 1 + R(i * 9) * 1.5]); m.scale.y = 0.6; }
// temple of Juno on a podium
{ const z = -17, g = new THREE.Group(); g.position.set(0, HT, z); scene.add(g);
  for (let k = 0; k < 3; k++) tbox(12 - k * 0.6, 0.35, 9 - k * 0.6, stoneD, [0, 0.17 + k * 0.35, 0], g, 2);
  const Y = 1.05; for (let i = 0; i < 6; i++) { const x = -4.6 + i * 1.84; cyl(0.32, 0.36, 4.4, stoneM, [x, Y + 2.2, 3.4], g, 12); tbox(0.85, 0.25, 0.85, stoneD, [x, Y + 4.5, 3.4], g, 1); }
  tbox(10, 4.4, 5, toon(0xffffff, texOf(blockT('#e8d8b8'))), [0, Y + 2.2, -0.8], g, 3);
  tbox(11.2, 0.7, 8.2, stoneD, [0, Y + 4.95, 0.6], g, 2);
  const ped = new THREE.Shape(); ped.moveTo(-5.7, 0); ped.lineTo(5.7, 0); ped.lineTo(0, 1.6); ped.lineTo(-5.7, 0);
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 8.2, bevelEnabled: false }); const pm = add(pg, roofM, [0, Y + 5.3, -3.5], g);
  const fr = new THREE.Shape(); fr.moveTo(-4.8, 0.15); fr.lineTo(4.8, 0.15); fr.lineTo(0, 1.3); fr.lineTo(-4.8, 0.15);
  add(new THREE.ShapeGeometry(fr), toon(0xe8dcc0), [0, Y + 5.3, 4.72], g, { cast: false });
  tbox(1.6, 3.0, 0.1, toon(0x5a3a20), [0, Y + 1.5, 1.72], g, 1);
}
// the geese pen: low wattle fence at the back and sides only, straw on the ground
const PEN = S.PEN;
{ const X = (x) => PEN[0] + x, Z = (z) => PEN[2] + z;
  for (let i = 0; i <= 8; i++) cyl(0.04, 0.05, 0.55, woodD, [X(-2 + i * 0.5), HT + 0.27, Z(-1.3)], scene, 5);
  for (const y of [0.2, 0.42]) tbox(4.1, 0.05, 0.05, wood, [X(0), HT + y, Z(-1.3)], scene, 1);
  for (const sx of [-2, 2]) { for (let i = 0; i <= 2; i++) cyl(0.04, 0.05, 0.55, woodD, [X(sx), HT + 0.27, Z(-1.3 + i * 0.6)], scene, 5); for (const y of [0.2, 0.42]) tbox(0.05, 0.05, 1.3, wood, [X(sx), HT + y, Z(-0.7)], scene, 1); }
  const st = add(new THREE.CircleGeometry(2.0, 20), toon(0xe8c878), [X(0), HT + 0.025, Z(-0.3)], scene, { cast: false }); st.rotation.x = -Math.PI / 2; st.scale.y = 0.6;
  cyl(0.35, 0.3, 0.14, toon(0x7a8a9a), [X(1.6), HT + 0.07, Z(-1.0)], scene, 14);
}
// small stone houses and a watch fire on the hilltop
const plasterT = (col = '#f4f0e6') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = R(i + 40) > 0.5 ? 'rgba(160,150,130,.12)' : 'rgba(255,255,255,.3)'; g.fillRect(R(i * 3 + 9) * 256, R(i * 7 + 4) * 256, 6 + R(i * 5) * 14, 3 + R(i * 9) * 5); } return c; };
const house = (x, z, w, h, ry = 0) => { const g = new THREE.Group(); g.position.set(x, HT, z); g.rotation.y = ry; scene.add(g);
  tbox(w, h, 4, toon(0xffffff, texOf(plasterT('#e8dcc4'))), [0, h / 2, 0], g, 3);
  for (const s of [-1, 1]) { const r = tbox(w + 0.4, 0.2, 2.4, roofM, [0, h + 0.55, s * 1.05], g, 2); r.rotation.x = s * 0.45; }
  tbox(0.9, 1.6, 0.1, toon(0x5a3a20), [0, 0.8, 2.02], g, 1); };
for (const [x, z, w, h] of [[-12, -8, 5, 3], [-18, -14, 5, 3.4], [12, -10, 5, 3.2], [18, -16, 6, 3.6], [-10, -26, 6, 3.4], [11, -28, 5, 3]]) house(x, z, w, h);
// Gaul camp below: tents in a row
const tentM = [toon(0xc8b080), toon(0xb89868), toon(0xa8885a)];
for (let i = 0; i < 18; i++) { const x = -30 + i * 3.6 + R(i) * 1.2, z = 14 + R(i * 3) * 10; if (Math.abs(x) < 5 && z < 18) continue;
  const t = add(new THREE.ConeGeometry(1.2 + R(i * 5) * 0.4, 2.2, 8), tentM[i % 3], [x, 1.1, z]); t.rotation.y = R(i) * 3; }
// Rome below: houses on the plain to the sides, far hills
for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r = 70 + R(i * 3) * 30; const g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r * 0.8 + 10); scene.add(g);
  tbox(6, 3.2, 5, toon(0xffffff, texOf(plasterT('#e0d0b0'))), [0, 1.6, 0], g, 3); const rf = tbox(6.4, 0.2, 5.4, roofM, [0, 3.4, 0], g, 2); rf.rotation.x = 0.08; }
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, r = 260 + R(i * 3) * 80, s = 50 + R(i * 7) * 50;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x7a9a5a, 0x6a8a50][i % 2]), [Math.cos(a) * r, -s * 0.12, Math.sin(a) * r], scene, { cast: false }); h.scale.set(s, s * 0.3, s * 0.8); }
// cypresses on the hilltop
const cyp = [toon(0x2f5a3a), toon(0x3a6a44)], trunk = toon(0x5a3a24);
const cypress = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, HT, z); g.scale.setScalar(s); scene.add(g); cyl(0.12, 0.16, 0.8, trunk, [0, 0.4, 0], g, 6); const c = add(new THREE.SphereGeometry(0.7, 10, 8), cyp[i % 2], [0, 2.6, 0], g); c.scale.set(1, 3.0, 1); };
for (const [x, z, s] of [[-7, -12, 1], [7.5, -13, 1.1], [-9, -4, 0.9], [9.5, -3, 1], [-15, -20, 1.2], [15, -22, 1]]) cypress(x, z, s, Math.abs(Math.round(x)));
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 200 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], goose: [300, 300, (p, t, a) => C.drawGoose(p, t, a)], dog: [340, 220, (p, t, a) => C.drawDog(p, t, a)], zzz: [300, 300, (p, t) => C.drawZzz(p, t)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], growl: [300, 200, (p, t) => C.drawGrowl(p, t)], roast: [500, 400, (p, t, a) => C.drawThoughtRoast(p, t, a)], stampx: [300, 300, (p, t) => C.drawStampX(p, t)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], banner: [300, 600, (p, t, a) => C.drawBoarBanner(p, t, a)], moon: [240, 240, (p) => C.drawMoon(p)] };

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
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
