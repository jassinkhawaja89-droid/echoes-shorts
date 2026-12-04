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

// ---------- world: Western Front 1914. British trench (z = +BT), German trench (z = -BT), no man's land between; generals' tent at S.TENT ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const mudTex = (base = '#6a5240', frost = true) => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 160; i++) { g.fillStyle = ['#5a4434', '#7a5e48', '#4e3a2c'][i % 3]; g.beginPath(); g.ellipse(R(i) * 256, R(i + 300) * 256, 3 + R(i + 9) * 12, 2 + R(i + 19) * 5, R(i + 5) * 3, 0, 6.3); g.fill(); }
  if (frost) for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(235,242,250,.75)'; g.beginPath(); g.ellipse(R(i + 700) * 256, R(i + 900) * 256, 2 + R(i + 11) * 6, 1 + R(i + 13) * 2, 0, 0, 6.3); g.fill(); }
  return cv; };
const bagTex = () => { const [cv, g] = PT.canvas(128, 64); g.fillStyle = '#b8a47a'; g.fillRect(0, 0, 128, 64); g.strokeStyle = '#8a7650'; g.lineWidth = 4;
  for (const x of [0, 64]) g.strokeRect(x + 2, 2, 60, 60); g.fillStyle = 'rgba(240,246,255,.6)'; for (let i = 0; i < 20; i++) g.fillRect(R(i + 40) * 128, R(i + 60) * 20, 6, 3); return cv; };
const mudMat = toon(0xffffff, texOf(mudTex(), [1, 1]));
ground(500, 500, mudTex(), 6, [0, 0], 0);
const bagMat = toon(0xffffff, texOf(bagTex()));
const plankMat = toon(0xffffff, texOf(PT.planks('#7a5a3a', 6, true)));
for (const s of [1, -1]) {
  // parapet (enemy side) and parados (rear), low enough that faces always clear them
  tbox(70, 0.62, 1.4, mudMat, [0, 0.31, s * S.PARA], scene, 2);
  tbox(70, 0.5, 1.4, mudMat, [0, 0.25, s * (S.PARA + 3.6)], scene, 2);
  for (let i = 0; i < 110; i++) { const x = -30 + i * 0.56; const b = tbox(0.56, 0.24, 0.5, bagMat, [x, 0.74, s * (S.PARA + 0.05) + (R(i + s * 9) - 0.5) * 0.06], scene, 0.56); b.rotation.y = (R(i * 3 + s) - 0.5) * 0.12; }
  // duckboards along the trench floor
  for (let i = 0; i < 70; i++) tbox(0.9, 0.06, 1.0, plankMat, [-30 + i * 0.95, 0.03, s * S.BT], scene, 1);
  // a few revetment posts along the parados
  for (let x = -14; x <= 14; x += 3.5) if (Math.abs(x + 0.7) > 3) cyl(0.07, 0.08, 1.0, plankMat, [x + 0.7, 0.5, s * (S.PARA + 2.7)], scene, 6);
}
// barbed wire: X posts with cartoon wire, gap in the middle
{ const post = toon(0x5a4030), wire = toon(0x2a2a30);
  for (const z of [3.6, -3.6]) for (let x = -24; x <= 24; x += 3) {
    if (Math.abs(x) < 4) continue;
    for (const a of [-0.45, 0.45]) { const p = cyl(0.05, 0.05, 1.3, post, [x, 0.55, z], scene, 5); p.rotation.z = a; }
    if (Math.abs(x + 3) >= 4) for (const y of [0.45, 0.85]) { const w = cyl(0.012, 0.012, 3, wire, [x - 1.5, y + 0.06 * Math.sin(x), z], scene, 4, { cast: false }); w.rotation.z = Math.PI / 2; }
  } }
// shell craters and broken tree stumps
{ const rim = toon(0x5e4838), hole = toon(0x3e2e24);
  for (let i = 0; i < 14; i++) { const x = (R(i + 80) - 0.5) * 40, z = (R(i + 81) - 0.5) * 5.4; if (Math.abs(x) < 3.5) continue;
    const r = 0.8 + R(i + 82) * 1.2; const t = add(new THREE.TorusGeometry(r, 0.22, 6, 18), rim, [x, 0.02, z]); t.rotation.x = -Math.PI / 2; t.scale.z = 0.6;
    const h = add(new THREE.CircleGeometry(r, 18), hole, [x, 0.015, z], scene, { cast: false }); h.rotation.x = -Math.PI / 2; }
  const bk = toon(0x4a3a30);
  for (let i = 0; i < 26; i++) { const a = R(i + 90) * Math.PI * 2, r = 18 + R(i + 91) * 60, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.8;
    const h = 1.5 + R(i + 92) * 4; const tr = cyl(0.18, 0.3, h, bk, [x, h / 2, z], scene, 7); tr.rotation.z = (R(i + 93) - 0.5) * 0.3;
    if (R(i + 94) > 0.5) { const br = cyl(0.06, 0.1, 1.6, bk, [x + 0.4, h * 0.8, z], scene, 5); br.rotation.z = -0.9; } } }
// distant low hills
for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 300 + R(i * 3) * 80, s = 70 + R(i * 7) * 60;
  const h = add(new THREE.SphereGeometry(1, 18, 8), toon([0x4a4a3e, 0x52503f, 0x45453a][i % 3]), [Math.cos(a) * r, -s * 0.08, Math.sin(a) * r], scene, { cast: false }); h.scale.set(s, s * 0.22, s * 0.7); }
// little Christmas trees with candles on the German parapet
const trees = [], flames = [];
{ const green = toon(0x2f6a44), dk = toon(0x245a38), tr = toon(0x5a3a22), wax = toon(0xf4f0e0), fl = new THREE.MeshBasicMaterial({ color: 0xffd070 }), fl2 = new THREE.MeshBasicMaterial({ color: 0xfff4c0 });
  S.TREES_X.forEach((x, i) => {
    const g = new THREE.Group(); g.position.set(x, 0.86, -S.PARA - 0.05); scene.add(g);
    cyl(0.05, 0.06, 0.14, tr, [0, 0.07, 0], g, 6);
    add(new THREE.ConeGeometry(0.3, 0.42, 9), green, [0, 0.33, 0], g); add(new THREE.ConeGeometry(0.22, 0.34, 9), dk, [0, 0.55, 0], g);
    const fs = [];
    [[0.2, 0.22, 0.12], [-0.18, 0.24, 0.14], [0.02, 0.3, 0.24], [0.12, 0.46, 0.12], [-0.1, 0.48, 0.1], [0, 0.7, 0]].forEach(([cx, cy, cz], k) => {
      cyl(0.018, 0.018, 0.07, wax, [cx, cy + 0.035, cz], g, 5, { cast: false });
      const f = add(new THREE.SphereGeometry(0.03, 6, 5), k % 2 ? fl : fl2, [cx, cy + 0.1, cz], g, { cast: false }); f.scale.y = 1.6; fs.push(f);
    });
    trees.push(g); flames.push(fs);
  }); }
// generals' tent at TENT: canvas walls, plank floor, map table (front edge at z -0.4), hanging lamp
const lamp = [];
{ const T = S.TENT, g = new THREE.Group(); g.position.set(...T); scene.add(g);
  const cloth = toon(0xffffff, texOf(PT.canvasCloth('#c9b98a'))), flr = toon(0xffffff, texOf(PT.planks('#8a6a48', 6)));
  tbox(9, 0.05, 9, flr, [0, 0.0, 0], g, 1.5);
  tbox(9, 3.6, 0.1, cloth, [0, 1.8, -3.6], g, 2);
  for (const s of [-1, 1]) tbox(0.1, 3.6, 9, cloth, [s * 4.2, 1.8, 0], g, 2);
  for (let k = -3; k <= 3; k++) tbox(0.08, 3.6, 0.08, toon(0x7a5a3a), [k * 1.3, 1.8, -3.52], g, 1);
  const wd = toon(0xffffff, texOf(PT.planks('#6a4a30', 4)));
  tbox(2.4, 0.08, 1.0, wd, [0, 0.8, -0.9], g, 1);
  for (const [x, z] of [[-1.1, -1.3], [1.1, -1.3], [-1.1, -0.5], [1.1, -0.5]]) tbox(0.08, 0.8, 0.08, wd, [x, 0.4, z], g, 1);
  const mapTex = (() => { const [cv, c] = PT.canvas(256, 128); c.fillStyle = '#e8dcb8'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#5a7a9a'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 90); c.bezierCurveTo(60, 70, 120, 110, 256, 60); c.stroke(); c.strokeStyle = '#c8282e'; c.lineWidth = 4; c.setLineDash([10, 6]);
    c.beginPath(); c.moveTo(20, 10); c.lineTo(60, 60); c.lineTo(50, 118); c.stroke(); c.strokeStyle = '#2a3a6a'; c.beginPath(); c.moveTo(110, 8); c.lineTo(140, 60); c.lineTo(130, 120); c.stroke(); return cv; })();
  const mp = add(new THREE.PlaneGeometry(1.6, 0.8), toon(0xffffff, texOf(mapTex)), [0, 0.845, -0.9], g, { cast: false }); mp.rotation.x = -Math.PI / 2;
  cyl(0.012, 0.012, 1.0, toon(0x2a2a2a), [0.05, 3.15, -1.6], g, 4); tbox(9, 0.1, 9, cloth, [0, 3.62, 0], g, 2);
  const L = add(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd890 }), [0.05, 2.5, -1.6], g, { cast: false }); lamp.push(L);
  cyl(0.1, 0.14, 0.08, toon(0x2a2a2a), [0.05, 2.65, -1.6], g, 8);
  // chairs pushed back against the side walls (nobody sits)
  for (const s of [-1, 1]) { tbox(0.5, 0.05, 0.5, wd, [s * 3.4, 0.45, -1.8], g, 1); tbox(0.5, 0.5, 0.05, wd, [s * 3.4, 0.72, -2.05], g, 1); for (const dx of [-0.2, 0.2]) for (const dz of [-0.2, 0.2]) tbox(0.04, 0.45, 0.04, wd, [s * 3.4 + dx, 0.22, -1.8 + dz], g, 1); }
}
const fxDraw = { snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)],
  note: [240, 260, (p, t, a) => C.fxNote(p, a.seed % 2, a.col || '#f4efe0')], bang: [500, 500, (p, t) => C.drawBang(p, t)], ball: [240, 240, (p, t, a) => C.drawBall(p, t, a)], breath: [300, 300, (p, t) => C.drawBreath(p, t)], order: [600, 760, (p, t) => C.drawOrder(p, t)] };
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  trees.forEach((g, i) => { g.visible = ws.trees; flames[i].forEach((m, k) => { m.visible = ws.lit > i + k / 6; m.scale.set(1, 1.4 + 0.4 * Math.sin(f * 0.7 + i * 3 + k * 1.7), 1); }); });
  lamp.forEach((m) => m.scale.setScalar(1 + 0.05 * Math.sin(f * 0.5)));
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
