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

// ---------- world: mountain meadow village near the Black Sea: beehive skeps on stands, rhododendron bushes, log huts, path, mountains, sea far away ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const grassT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#86a858'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.fillStyle = i % 3 ? 'rgba(60,100,40,.35)' : 'rgba(200,220,120,.35)'; g.fillRect((i * 53) % 256, (i * 97) % 256, 3, 7); }
  for (let i = 0; i < 30; i++) { g.fillStyle = ['#f4f0e8', '#f0d040', '#d878b8'][i % 3]; g.beginPath(); g.arc((i * 71) % 256, (i * 37) % 256, 3, 0, 7); g.fill(); } return c; };
const dirtT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#b89868'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(120,90,60,.35)' : 'rgba(230,210,170,.35)'; g.beginPath(); g.ellipse((i * 53) % 256, (i * 97) % 256, 4, 3, 0, 0, 7); g.fill(); } return c; };
const strawT = () => { const [c, g] = cvs(128, 128); g.fillStyle = '#d8b060'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 16) { g.fillStyle = 'rgba(120,80,30,.55)'; g.fillRect(0, y + 12, 128, 4); for (let x = 0; x < 128; x += 6) { g.fillStyle = 'rgba(255,240,180,.35)'; g.fillRect(x + (y % 32 ? 3 : 0), y + 2, 2, 9); } } return c; };
const logT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#8a6038'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) { g.fillStyle = 'rgba(50,30,15,.6)'; g.fillRect(0, y + 28, 256, 4); g.fillStyle = 'rgba(200,150,90,.25)'; g.fillRect(0, y + 6, 256, 6); } return c; };
const thatchT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#b89a58'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.strokeStyle = i % 2 ? 'rgba(120,90,40,.5)' : 'rgba(240,220,150,.4)'; g.lineWidth = 2; const x = (i * 53) % 256, y = (i * 97) % 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 14); g.stroke(); } return c; };
ground(4000, 4000, grassT(), 6, [0, 0], -0.02);
ground(400, 3.2, dirtT(), 3.2, [0, 1.5], 0.01);
// the Black Sea far away towards -z (never overlapping the set)
{ const sea = ground(6000, 3000, PT.sea ? PT.sea() : dirtT(), 40, [0, -2300], -3); sea.material.color.set(0x6a9ad8); }
// beehive skeps on wooden stands
const wood = toon(0x7a5232), straw = toon(0xffffff, texOf(strawT(), [3, 2]));
for (const [x, z] of S.HIVES) {
  tbox(1.0, 0.08, 0.8, wood, [x, 0.6, z], scene, 1);
  for (const [dx, dz] of [[-0.4, -0.3], [0.4, -0.3], [-0.4, 0.3], [0.4, 0.3]]) cyl(0.04, 0.05, 0.6, wood, [x + dx, 0.3, z + dz], scene, 6);
  const sk = add(new THREE.SphereGeometry(0.42, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), straw, [x, 0.64, z]); sk.scale.set(1, 1.45, 1);
  tbox(0.16, 0.1, 0.06, toon(0x2a1a10), [x, 0.71, z + 0.41], scene, 1);
}
// rhododendron bushes (pink flowers) — the source of the mad honey
const leafM = [toon(0x2f6a3a), toon(0x3a7a44)], pinkM = [toon(0xe878b0), toon(0xd85a9a), toon(0xf4a0c8)];
const rhodo = (x, z, s = 1) => { const b = add(new THREE.SphereGeometry(0.8 * s, 12, 9), leafM[Math.floor(Math.abs(x * 5 + z)) % 2], [x, 0.55 * s, z]); b.scale.set(1.3, 0.85, 1.0);
  for (let i = 0; i < 9; i++) { const a = i * 2.1, r = 0.75 * s; add(new THREE.SphereGeometry(0.17 * s, 8, 6), pinkM[i % 3], [x + Math.cos(a) * r * 1.15, 0.55 * s + 0.35 * s * Math.sin(i * 1.3), z + Math.sin(a) * r * 0.85]); } };
for (const [x, z, s] of [[-5.6, -4.4, 1.1], [5.6, -4.2, 1.2], [-7.5, -1.5, 1.0], [7.6, -1.2, 0.9], [-4.6, -7.5, 1.3], [4.4, -7.8, 1.2], [-9.5, 4, 1.1], [9.6, 3.5, 1.2], [-2.0, -6.2, 0.9], [2.2, -6.4, 0.9]]) rhodo(x, z, s);
for (let i = 0; i < 40; i++) { const a = R(i * 3) * Math.PI * 2, r = 16 + R(i * 5) * 40; if (Math.sin(a) * r - 6 > 4 && Math.abs(Math.cos(a) * r) < 20) continue; rhodo(Math.cos(a) * r, Math.sin(a) * r - 6, 0.9 + R(i) * 0.6); }
// log huts with thatched roofs behind the hives
const hut = (x, z, ry = 0, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g);
  tbox(4.2, 2.4, 3.4, toon(0xffffff, texOf(logT())), [0, 1.2, 0], g, 1.6);
  for (const sd of [-1, 1]) { const r = tbox(4.8, 0.25, 2.6, toon(0xffffff, texOf(thatchT())), [0, 3.05, sd * 0.95], g, 2); r.rotation.x = sd * 0.62; }
  const gab = new THREE.Shape(); gab.moveTo(-1.7, 0); gab.lineTo(1.7, 0); gab.lineTo(0, 1.4); gab.closePath();
  for (const xx of [-2.1, 2.1]) { const m = add(new THREE.ShapeGeometry(gab), toon(0x7a5232), [xx, 2.4, 0], g); m.rotation.y = Math.PI / 2; m.material.side = THREE.DoubleSide; }
  tbox(0.9, 1.7, 0.06, toon(0x4a2e18), [0.6, 0.85, 1.72], g, 1); tbox(0.6, 0.5, 0.06, toon(0x2a2a30), [-1.1, 1.5, 1.72], g, 1); };
hut(-6.5, -11, 0.15); hut(1.5, -12.5, -0.05, 1.1); hut(9, -10, -0.3); hut(-14, -8, 0.5, 0.9); hut(15, -6, -0.6, 0.9);
// a few oaks and pines on the slopes
const trunkM = toon(0x6a4a30), oakM = [toon(0x3a7a3e), toon(0x4a8a44)], pineM = toon(0x2a5a3a);
const oak = (x, z, s = 1) => { cyl(0.22 * s, 0.32 * s, 2.4 * s, trunkM, [x, 1.2 * s, z], scene, 6); const t = add(new THREE.SphereGeometry(1, 10, 8), oakM[Math.floor(Math.abs(x + z)) % 2], [x, 3.4 * s, z]); t.scale.set(2.0 * s, 1.8 * s, 2.0 * s); };
const pine = (x, z, s = 1) => { cyl(0.15 * s, 0.2 * s, 1.4 * s, trunkM, [x, 0.7 * s, z], scene, 6); for (let i = 0; i < 3; i++) add(new THREE.ConeGeometry((1.5 - i * 0.4) * s, 1.9 * s, 9), pineM, [x, (1.9 + i * 1.15) * s, z]); };
for (let i = 0; i < 70; i++) { const a = R(i * 7) * Math.PI * 2, r = 22 + R(i * 11) * 70, x = Math.cos(a) * r, z = Math.sin(a) * r - 10; if (z > -4 && Math.abs(x) < 40) continue; (i % 2 ? oak : pine)(x, z, 0.9 + R(i) * 0.6); }
for (const [x, z] of [[-11, -14], [-3, -16], [6, -16], [12, -14]]) oak(x, z, 1.1);
// mountains (Pontic ranges) on the sides and behind the camera, snow tips
for (let i = 0; i < 18; i++) { const a = Math.PI * (0.05 + 0.9 * (i / 17)) , r = 260 + R(i * 3) * 120, h = 90 + R(i * 7) * 110;
  let x = Math.cos(a) * r * (i % 2 ? 1 : -1), z = Math.sin(a) * r * 0.8 - 40 + (i < 9 ? 120 : -60);
  { const d = Math.hypot(x, z), need = h * 0.9 + 80; if (d < need) { x *= need / d; z *= need / d; } }
  add(new THREE.ConeGeometry(h * 0.9, h, 10), toon([0x6a8a6a, 0x5a7a62, 0x7a9470][i % 3]), [x, h / 2 - 5, z], scene, { cast: false });
  add(new THREE.ConeGeometry(h * 0.25, h * 0.28, 10), toon(0xf4f8fc), [x, h - 5 - h * 0.14 + 0.5, z], scene, { cast: false }); }
for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + 0.3, r = 120 + R(i * 3) * 60, s = 30 + R(i * 7) * 30;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x7a9a5a, 0x6a8a52, 0x88a462][i % 3]), [Math.cos(a) * r, -s * 0.2, Math.sin(a) * r * 0.6 + 20], scene, { cast: false }); h.scale.set(s, s * 0.35, s * 0.8); }
// dropped shields + spears for the field shot
const fieldProps = [];
const shieldM = toon(0xc8963a), shieldR = toon(0xb8322e);
for (let i = 0; i < 12; i++) { const x = -6.5 + R(i * 13) * 13, z = -1.5 + R(i * 17 + 3) * 4;
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = R(i) * 6; scene.add(g); fieldProps.push(g);
  const d = add(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 18), shieldM, [0, 0.05, 0], g); d.rotation.z = 0.08; add(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 18), shieldR, [0, 0.07, 0], g).rotation.z = 0.08;
  const sp = cyl(0.025, 0.025, 2.6, wood, [0.7, 0.04, 0.2], g, 5); sp.rotation.x = Math.PI / 2; }
const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], sign: [600, 320, (p, t, a) => C.drawSign2(p, t, a)],
  bubble: [600, 360, (p, t, a) => C.drawBubble(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], bee: [300, 260, (p, t, a) => C.drawBee(p, t, a)], swirl: [200, 200, (p, t) => C.drawSwirl(p, t)],
  zzz: [300, 300, (p, t) => C.drawZzz(p, t)], sun: [240, 240, (p) => C.drawSun(p)], mark: [200, 300, (p, t, a) => C.drawMark(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)] };
const updateWorld = (f) => { const ws = S.worldAt(f); const show = ws.shot === 'field'; for (const m of fieldProps) m.visible = show; return ws; };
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
  const ws = updateWorld(f);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx' || a.type === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0, a.txt ?? '', a.tail ?? '', a.col ?? '']);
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
