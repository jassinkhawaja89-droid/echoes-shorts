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

// ---------- world: Yangtze river (water at y 0 for z < 0), home bank with wharf + pavilion (z > 0), enemy camp on the north bank (z < -124) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const grassTex = (col = '#6a8a4a') => { const [c, g] = PT.canvas(128, 128); g.fillStyle = col; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(30,50,20,.22)'; for (let i = 0; i < 120; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 2, 6); return c; };
const mudTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#a8946a'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(70,50,30,.18)'; for (let i = 0; i < 120; i++) g.fillRect(R(i) * 128, R(i + 40) * 128, 4, 2); return c; };
const riverTex = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#5a8a8a'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = R(i) * 128, y = R(i + 9) * 128; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 4, x + 22, y); g.stroke(); } return c; };
ground(3000, 1500, grassTex(), 6, [0, 750 + 4], 0.02);
ground(800, 6, mudTex(), 4, [0, 1.5], 0.03);
ground(3000, 1500, grassTex('#5a7a48'), 6, [0, -124 - 750], 0.06);
ground(800, 5, mudTex(), 4, [0, -126.5], 0.07);
const waterT = texOf(riverTex(), [2000 / 10, 140 / 10]);
add(new THREE.PlaneGeometry(2000, 140).rotateX(-Math.PI / 2), toon(0xffffff, waterT), [0, 0.0, -62], scene, { cast: false });
// hills + mountains far behind both banks
for (let i = 0; i < 12; i++) { const s = 50 + R(i * 7) * 50; const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x5a7a5a, 0x66845c, 0x4e6e56][i % 3]), [-330 + i * 60, -s * 0.06, 120 + R(i * 3) * 50], scene, { cast: false }); h.scale.set(s, s * 0.4, s * 0.6); }
const mtns = []; for (let i = 0; i < 14; i++) { const s = 50 + R(i * 5) * 50; const m = add(new THREE.ConeGeometry(s * 1.0, s * 0.55, 9), toon([0x6a7a8a, 0x5e6e80, 0x74849a][i % 3]), [-420 + i * 62, s * 0.26, -430 - R(i * 9) * 80], scene, { cast: false }); mtns.push(m); }
// willows on the home bank
const leafM = [toon(0x5a8a3a), toon(0x4a7a34)], trunkM = toon(0x5a3e28);
const willow = (x, z, s = 1, i = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); cyl(0.22, 0.3, 3, trunkM, [0, 1.5, 0], g, 7);
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + i; const b = add(new THREE.SphereGeometry(1.2, 10, 8), leafM[k % 2], [Math.cos(a) * 0.9, 3.4 + (k % 2) * 0.5, Math.sin(a) * 0.9], g); b.scale.y = 1.4; } };
for (let i = 0; i < 18; i++) willow(-70 + i * 8 + R(i) * 3, 9 + R(i + 4) * 8, 0.9 + R(i * 3) * 0.4, i);
// ---- wharf: plank deck along the bank + posts ----
const plankM = toon(0xffffff, texOf(PT.planks('#9a7048', 6, false))), postM = toon(0x5a3e28);
tbox(60, 0.2, 2.6, plankM, [0, 0.55, -1.0], scene, 2);
for (let x = -30; x <= 30; x += 3) cyl(0.12, 0.14, 1.4, postM, [x, 0.0, -2.2], scene, 6);
for (let x = -28; x <= 28; x += 7) { cyl(0.1, 0.1, 0.7, postM, [x, 0.95, -2.15], scene, 6); }
// straw dummies piled on the wharf (yellow bundles)
for (let i = 0; i < 10; i++) { const b = cyl(0.28, 0.3, 1.5, toon(0xe8c060), [-26 + i * 1.1 + R(i) * 0.4, 0.8, 0.6 + R(i + 2) * 0.4], scene, 8); b.rotation.z = Math.PI / 2; b.rotation.y = R(i) * 0.6; }
// ---- pavilion on the home bank (PAV) ----
{ const X = (x) => S.PAV[0] + x, Z = (z) => S.PAV[2] + z;
  const stoneT = toon(0xffffff, texOf(PT.stone('#a8a094'))), redM = toon(0xb8322e), roofM = toon(0x2e4a4a), goldM = toon(0xe8c040);
  tbox(10, 0.3, 8, stoneT, [X(0), 0.15, Z(0)], scene, 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(0.22, 0.24, 3.6, redM, [X(sx * 4.2), 2.1, Z(sz * 3.2)], scene, 12);
  tbox(9.6, 0.3, 7.6, redM, [X(0), 3.95, Z(0)], scene, 1);
  const r = add(new THREE.ConeGeometry(7.2, 2.4, 4), roofM, [X(0), 5.3, Z(0)]); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 0.8);
  add(new THREE.SphereGeometry(0.3, 10, 8), goldM, [X(0), 6.55, Z(0)]);
  tbox(9, 3.4, 0.2, toon(0xffffff, texOf(PT.plainWall('#ece0c4'))), [X(0), 2.0, Z(-3.3)], scene, 3); // plaster back wall
  add(new THREE.RingGeometry(1.0, 1.18, 32), redM, [X(0), 2.1, Z(-3.18)], scene, { cast: false }); add(new THREE.CircleGeometry(1.0, 32), toon(0x9ac0d8), [X(0), 2.1, Z(-3.19)], scene, { cast: false });
  // plain pennants (no symbols)
  for (const [x, col] of [[-6, 0xb8322e], [6, 0x3a6aa8]]) { cyl(0.06, 0.06, 6, postM, [X(x), 3, Z(-2)], scene, 6); const fl = add(new THREE.PlaneGeometry(1.4, 2.2), toon(col, null, { side: THREE.DoubleSide }), [X(x + 0.75), 4.8, Z(-2)], scene, { cast: false }); fl.userData.wave = 1; }
}
// ---- enemy camp on the north bank (CAMP): tents, low palisade, banner poles ----
{ const X = (x) => S.CAMP[0] + x, Z = (z) => S.CAMP[2] + z;
  const tentM = [toon(0xd8ccb0), toon(0xc8b898)];
  for (let i = 0; i < 16; i++) { const x = -40 + i * 5.3 + R(i) * 2, z = -8 - R(i + 5) * 10; const t = add(new THREE.ConeGeometry(1.8, 2.6, 8), tentM[i % 2], [X(x), 1.35, Z(z)]); }
  for (let x = -40; x <= 40; x += 0.9) if (Math.abs(x) > 6) cyl(0.09, 0.1, 0.8 + R(x * 3) * 0.15, postM, [X(x), 0.45, Z(-3.2)], scene, 5);
  for (let i = 0; i < 6; i++) { const x = -25 + i * 10; cyl(0.06, 0.06, 6.5, postM, [X(x), 3.25, Z(-5)], scene, 6); add(new THREE.PlaneGeometry(1.2, 2.4), toon(i % 2 ? 0x2a2a3a : 0x4a2a5a, null, { side: THREE.DoubleSide }), [X(x + 0.65), 5.0, Z(-5)], scene, { cast: false }); }
}
// ---- boats: wooden hull (extruded), deck, low gunwale, black stern tarp, drum ----
const hullShape = new THREE.Shape(); hullShape.moveTo(-3.4, -1.05); hullShape.lineTo(2.4, -1.05); hullShape.quadraticCurveTo(3.4, -0.6, 3.9, 0); hullShape.quadraticCurveTo(3.4, 0.6, 2.4, 1.05); hullShape.lineTo(-3.4, 1.05); hullShape.lineTo(-3.4, -1.05);
const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.85, bevelEnabled: false }); hullGeo.rotateX(-Math.PI / 2); hullGeo.translate(0, -0.3, 0);
const hullMs = [toon(0x6a4628), toon(0xffffff, texOf(PT.planks('#7a5232', 5, false)))];
const deckM = toon(0xffffff, texOf(PT.planks('#b08a5a', 6, false))), tarpM = toon(0x2a2a30), drumM = toon(0xb8322e), skinM = toon(0xe8dcc0);
const mkBoat = () => { const b = new THREE.Group(); scene.add(b);
  add(hullGeo, hullMs, [0, 0, 0], b);
  tbox(6.6, 0.06, 1.9, deckM, [-0.3, 0.56, 0], b, 1.5);
  for (const s of [-1, 1]) tbox(6.0, 0.16, 0.1, postM, [-0.4, 0.62, s * 1.0], b, 1);
  const tarp = add(new THREE.CylinderGeometry(1.0, 1.0, 1.8, 14, 1, true, 0, Math.PI), tarpM, [-2.6, 0.58, 0], b); tarp.rotation.set(0, 0, Math.PI / 2);
  const mast = cyl(0.06, 0.06, 3.2, postM, [-1.6, 2.2, 0], b, 6);
  const pen = add(new THREE.PlaneGeometry(0.9, 0.5), toon(0xb8322e, null, { side: THREE.DoubleSide }), [-1.12, 3.5, 0], b, { cast: false });
  const drum = new THREE.Group(); drum.position.set(1.6, 0.58, 0.5); b.add(drum);
  for (const a of [0, 2.1, 4.2]) { const lg = cyl(0.035, 0.035, 0.5, postM, [0.2 * Math.cos(a), 0.22, 0.2 * Math.sin(a)], drum, 5); }
  cyl(0.3, 0.3, 0.32, drumM, [0, 0.58, 0], drum, 16); cyl(0.31, 0.31, 0.03, skinM, [0, 0.75, 0], drum, 16);
  b.userData.drum = drum;
  return b; };
const boats = []; for (let i = 0; i < S.NBOAT; i++) boats.push(mkBoat());
const ripM = toon(0xd8eaf0);
const rip = boats.map(() => { const r = add(new THREE.RingGeometry(3.6, 4.2, 28).rotateX(-Math.PI / 2), ripM, [0, 0.03, 0], scene, { cast: false }); r.scale.set(1.1, 1, 0.45); return r; });
const applyWorld = (w) => {
  waterT.offset.set(w.f * 0.0004, w.f * 0.0012);
  w.boats.forEach((B, i) => { const b = boats[i]; b.visible = !!B; rip[i].visible = !!B; if (!B) return;
    b.position.set(B.x, 0.04 * Math.sin(w.f * 0.1 + i), B.z); b.rotation.set(0.015 * Math.sin(w.f * 0.08 + i * 2), B.yaw || 0, 0.02 * Math.sin(w.f * 0.11 + i));
    b.userData.drum.visible = !!B.drum; rip[i].position.set(B.x, 0.03, B.z); rip[i].rotation.y = B.yaw || 0; });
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

const fxDraw = { straw: [300, 500, (p, t, a) => C.drawStraw(p, t, a)], arrow: [300, 60, (p) => C.drawArrow(p)], fog: [600, 220, (p, t, a) => C.drawFog(p, t, a)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], sign: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], word: [600, 300, (p, t, a) => C.drawWord(p, t, a)], burst: [500, 500, (p, t) => C.drawBurst(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)] };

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
  for (const c of clouds) { c.lookAt(camera.position); c.visible = S.lightFor(f).clouds !== false; }
  for (const m of mtns) m.visible = S.lightFor(f).mtn !== false;
  const ws = S.worldAt(f); applyWorld(ws);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.txt ?? '', a.o ?? 0]);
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
