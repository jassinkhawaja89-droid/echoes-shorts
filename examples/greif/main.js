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

// ---------- world: snowy Ardennes forest road (along x), checkpoint barrier at x = 0, hut, sandbags, sign; two jeeps ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const snowTex = () => { const [cv, c] = PT.canvas(256, 256); c.fillStyle = '#eef3f8'; c.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 500; k++) { c.fillStyle = k % 3 ? 'rgba(200,214,232,.35)' : 'rgba(255,255,255,.7)'; const r = 2 + (k * 7) % 6; c.beginPath(); c.ellipse((k * 53) % 256, (k * 97) % 256, r * 1.6, r, 0, 0, 6.3); c.fill(); } return cv; };
const roadTex = () => { const [cv, c] = PT.canvas(256, 256); c.fillStyle = '#e4eaf0'; c.fillRect(0, 0, 256, 256);
  for (const y of [70, 186]) { c.fillStyle = '#8a7a6a'; c.fillRect(0, y - 16, 256, 32); c.fillStyle = 'rgba(70,58,48,.55)'; for (let x = 0; x < 256; x += 12) c.fillRect(x, y - 14, 6, 28); }
  for (let k = 0; k < 220; k++) { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect((k * 53) % 256, (k * 97) % 256, 4, 3); } return cv; };
ground(3000, 3000, snowTex(), 5, [0, 0], -0.02);
ground(600, 5.2, roadTex(), 5.2, [0, 0], 0.01);
// pines with snow caps
const pineM = [toon(0x2f5a3e), toon(0x3a6a46), toon(0x284e36)], snowM = toon(0xf4f8fc), trunkM = toon(0x5a4030);
const pine = (x, z, s = 1) => { cyl(0.14 * s, 0.2 * s, 1.4 * s, trunkM, [x, 0.7 * s, z], scene, 6);
  for (let i = 0; i < 3; i++) { const r = (1.7 - i * 0.42) * s, h = 2.0 * s, y = (1.3 + i * 1.25) * s;
    add(new THREE.ConeGeometry(r, h, 9), pineM[Math.floor(Math.abs(x * 3 + z * 7)) % 3], [x, y + h / 2, z]);
    add(new THREE.ConeGeometry(r * 0.78, h * 0.42, 9), snowM, [x, y + h * 0.82, z]); } };
const clearOf = (x, z) => (Math.abs(z) < 4.2) || (Math.hypot(x - 2, z + 1) < 11) || (Math.hypot(x + 40, z) < 8);
for (let i = 0; i < 520; i++) { const x = -180 + R(i * 3) * 300, z = (R(i * 5 + 1) < 0.5 ? -1 : 1) * (4.5 + R(i * 7 + 2) * 90); if (clearOf(x, z)) continue; pine(x, z, 0.8 + R(i + 2) * 0.7); }
for (let i = 0; i < 14; i++) pine(-14 + i * 2.6, -11 - R(i) * 3, 1.0 + R(i * 3) * 0.3);
for (let i = 0; i < 8; i++) pine(-50 + i * 3.1, -9 - R(i + 4) * 2, 1.0 + R(i * 5) * 0.4);
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = 520 + R(i * 3) * 120, s = 70 + R(i * 7) * 50;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0xe8eef4, 0xdce6ee, 0xf0f4f8][i % 3]), [Math.cos(a) * r, -s * 0.1, Math.sin(a) * r * 0.8], scene, { cast: false }); h.scale.set(s, s * 0.28, s * 0.7); }
// snow heaps along the road
for (let i = 0; i < 40; i++) { const x = -90 + i * 4.3 + R(i) * 2, z = (i % 2 ? 1 : -1) * (3.0 + R(i + 9) * 0.8); if (Math.abs(x - 2) < 13 || Math.abs(x + 40) < 9) continue; const m = add(new THREE.SphereGeometry(0.8, 10, 7), snowM, [x, -0.1, z]); m.scale.set(1.6, 0.45, 0.8); }
// checkpoint: barrier pole (red/white), posts, hut, sandbags, sign
const stripeTex = () => { const [cv, c] = PT.canvas(64, 256); for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f0e8' : '#c8282e'; c.fillRect(0, i * 32, 64, 32); } return cv; };
cyl(0.12, 0.14, 1.2, toon(0x6a5040), [0, 0.6, -3.1]);
{ const pole = cyl(0.07, 0.07, 5.4, toon(0xffffff, texOf(stripeTex(), [1, 3.4])), [0, 1.08, -0.4], scene, 10); pole.rotation.x = Math.PI / 2; }
add(new THREE.SphereGeometry(0.25, 10, 8), toon(0x6a5040), [0, 1.08, -3.3]).scale.set(1, 1, 1.4);
{ const g = new THREE.Group(); g.position.set(-5.2, 0, -5.6); scene.add(g);
  tbox(2.6, 2.5, 2.4, toon(0xffffff, texOf(PT.planks('#8a6a46', 6))), [0, 1.25, 0], g, 1.5);
  const roof = tbox(3.2, 0.25, 3.0, snowM, [0, 2.65, 0], g, 2); roof.rotation.x = 0.12;
  tbox(0.9, 0.7, 0.06, toon(0x2a3a4a), [0.5, 1.6, 1.22], g, 1); tbox(0.8, 1.8, 0.06, toon(0x5a3a22), [-0.6, 0.9, 1.22], g, 1); }
const bagM = toon(0xb8a478);
for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const m = add(new THREE.SphereGeometry(0.5, 10, 6), bagM, [2.4 + i * 0.78 + (row % 2) * 0.39, 0.22 + row * 0.36, -5.2]); m.scale.set(0.82, 0.38, 0.55); }
for (let i = 0; i < 9; i++) { const m = add(new THREE.SphereGeometry(0.5, 10, 6), snowM, [2.6 + i * 0.78, 1.02, -5.2]); m.scale.set(0.8, 0.14, 0.5); }
const signTex = (txt, w = 512, h = 160, bg = '#f4efe0', fg = '#1a1a1a') => { const [cv, c] = PT.canvas(w, h); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2a2a'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
  c.fillStyle = fg; c.font = `900 ${Math.round(h * 0.5)}px "Arial Black", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4); return cv; };
{ for (const x of [-3.6, -1.6]) cyl(0.06, 0.07, 2.2, toon(0x6a5040), [x, 1.1, -3.7]);
  const m = add(new THREE.PlaneGeometry(2.4, 0.75), toon(0xffffff, texOf(signTex('CHECKPOINT'))), [-2.6, 1.9, -3.64], scene); m.material.side = THREE.FrontSide;
  const m2 = add(new THREE.PlaneGeometry(2.4, 0.5), toon(0xffffff, texOf(signTex('HALT', 512, 110, '#f4e040'))), [-2.6, 1.3, -3.64], scene); }
// little camp fire barrel next to the hut
cyl(0.32, 0.32, 0.9, toon(0x5a5a62), [-3.6, 0.45, -5.0], scene, 12);
// ---- jeep factory (faces +x, wheels on y = 0) ----
const starTex = (bg = '#56603a') => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#f4f0e8'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  g.fillStyle = '#f4f0e8'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 40 : 100, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); } g.closePath(); g.fill(); return cv; };
const plateTex = () => { const [cv, g] = PT.canvas(256, 128); g.fillStyle = '#c8282e'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#f4f0e8'; g.lineWidth = 6; g.strokeRect(6, 6, 244, 116);
  for (let i = 0; i < 3; i++) { const cx = 58 + i * 70, cy = 64; g.fillStyle = '#f4f0e8'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 12 : 30, a = -Math.PI / 2 + k * Math.PI / 5; g.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } g.closePath(); g.fill(); } return cv; };
const mkJeep = (o = {}) => {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body);
  const od = toon(0x56603a), dk = toon(0x3a4228), seat = toon(0x4a4a3a), blk = toon(0x1c1c1e), tyre = toon(0x222222), metal = toon(0x8a8e88);
  tbox(3.3, 0.5, 1.5, od, [-0.15, 0.72, 0], body, 1.5);
  tbox(1.15, 0.16, 1.4, od, [1.08, 1.04, 0], body, 1.5);
  tbox(0.1, 0.55, 1.2, dk, [1.66, 0.84, 0], body, 1);
  for (let i = -4; i <= 4; i++) tbox(0.04, 0.4, 0.05, blk, [1.72, 0.86, i * 0.11], body, 1);
  for (const s of [-1, 1]) { add(new THREE.SphereGeometry(0.09, 10, 8), toon(0xfff4c0), [1.73, 0.98, s * 0.47], body); tbox(0.6, 0.06, 0.32, od, [1.15, 0.98, s * 0.72], body, 1); tbox(0.6, 0.06, 0.32, od, [-1.15, 0.98, s * 0.72], body, 1); }
  tbox(0.14, 0.14, 1.6, dk, [1.78, 0.5, 0], body, 1);
  for (const s of [-1, 1]) { tbox(0.05, 0.7, 0.05, dk, [0.5, 1.37, s * 0.7], body, 1); }
  tbox(0.05, 0.05, 1.45, dk, [0.5, 1.72, 0], body, 1); tbox(0.05, 0.05, 1.45, dk, [0.5, 1.04, 0], body, 1);
  for (const s of [-1, 1]) { tbox(0.42, 0.12, 0.5, seat, [-0.15, 0.82, s * 0.42], body, 1); tbox(0.1, 0.5, 0.5, seat, [-0.4, 1.05, s * 0.42], body, 1); }
  tbox(0.5, 0.12, 1.1, seat, [-1.05, 0.86, 0], body, 1); tbox(0.1, 0.45, 1.1, seat, [-1.32, 1.08, 0], body, 1);
  const sw = cyl(0.17, 0.17, 0.035, blk, [0.2, 1.2, -0.42], body, 16); sw.rotation.z = 1.1;
  const sp = cyl(0.36, 0.36, 0.22, tyre, [-1.88, 0.9, 0], body, 16); sp.rotation.z = Math.PI / 2;
  const hood = add(new THREE.PlaneGeometry(0.75, 0.75), toon(0xffffff, texOf(starTex())), [1.08, 1.125, 0], body, { cast: false }); hood.rotation.x = -Math.PI / 2; hood.rotation.z = -Math.PI / 2;
  for (const s of [-1, 1]) { const m = add(new THREE.PlaneGeometry(0.42, 0.42), toon(0xffffff, texOf(starTex())), [0.9, 0.74, s * 0.755], body, { cast: false }); m.rotation.y = s > 0 ? 0 : Math.PI; }
  if (o.plate) { const m = add(new THREE.PlaneGeometry(0.42, 0.21), toon(0xffffff, texOf(plateTex())), [1.86, 0.52, -0.42], body, { cast: false }); m.rotation.y = Math.PI / 2; }
  const wheels = [];
  for (const [x, z] of [[-1.1, -0.72], [-1.1, 0.72], [1.05, -0.72], [1.05, 0.72]]) { const w = new THREE.Group(); w.position.set(x, 0.38, z); g.add(w); wheels.push(w);
    const t = cyl(0.38, 0.38, 0.24, tyre, [0, 0, 0], w, 18); t.rotation.x = Math.PI / 2; const h = cyl(0.18, 0.18, 0.26, metal, [0, 0, 0], w, 10); h.rotation.x = Math.PI / 2; tbox(0.05, 0.3, 0.27, dk, [0, 0, 0], w, 1); }
  return { g, body, wheels };
};
const jA = mkJeep(), jB = mkJeep({ plate: true });
const fxDraw = { bubble: [600, 360, (p, t, a) => C.drawBubble(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], mark: [200, 300, (p, t, a) => C.drawMark(p, t, a)],
  icon: [300, 300, (p, t, a) => C.drawIcon(p, t, a)], stampX: [300, 300, (p, t) => C.drawStampX(p, t)], map: [400, 560, (p, t, a) => C.drawMap(p, t, a)], snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], snowpuff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const setJeep = (J, b) => { J.g.visible = !!b.on; if (!b.on) return; J.g.position.set(b.x, 0, b.z); J.body.position.y = b.bounce; J.body.rotation.z = b.pitch; for (const w of J.wheels) w.rotation.z = -b.wheel; };
const updateWorld = (f) => { const ws = S.worldAt(f); setJeep(jA, ws.jA); setJeep(jB, ws.jB); return ws; };

const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false, color: 0xdde4ec }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 140 + R(i * 3) * 160, Math.sin(a) * 900); m.scale.setScalar(1.2 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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
    if (a.type === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0, a.check ?? 0, a.tail ?? '', a.col ?? '']);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.visible = a.size > 0.005; cc.mesh.castShadow = !!a.cast; placeCard(cc.mesh, a.pos, !!a.flip, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0);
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
