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

// ---------- world: Shuya village izba, interior, nursery, monastery cell, Moscow square, palace hall ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const dirtT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a878'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i) > 0.5 ? 'rgba(120,90,50,.15)' : 'rgba(255,245,220,.22)'; g.fillRect(R(i * 3) * 256, R(i * 7) * 256, 3 + R(i * 5) * 8, 2 + R(i * 9) * 3); } return c; };
const grassT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#8aa65a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = R(i + 3) > 0.5 ? 'rgba(60,90,30,.2)' : 'rgba(220,240,160,.2)'; g.fillRect(R(i * 3 + 1) * 256, R(i * 7 + 2) * 256, 3, 6); } return c; };
const blockT = (col = '#e8dcc4') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,90,60,.4)'; g.lineWidth = 3;
  for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(0, r * 64); g.lineTo(256, r * 64); g.stroke(); for (let k = 0; k < 3; k++) { const x = ((k * 96 + (r % 2) * 48) % 256); g.beginPath(); g.moveTo(x, r * 64); g.lineTo(x, r * 64 + 64); g.stroke(); } }
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,250,230,.2)'; g.fillRect(R(i * 4) * 256, R(i * 6) * 256, 4, 2); } return c; };
const pavT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,90,60,.45)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(150,130,100,.15)'; g.fillRect(R(i) * 256, R(i + 9) * 256, 8, 3); } return c; };
const plasterT = (col = '#f4f0e6') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 160; i++) { g.fillStyle = R(i + 40) > 0.5 ? 'rgba(160,150,130,.12)' : 'rgba(255,255,255,.3)'; g.fillRect(R(i * 3 + 9) * 256, R(i * 7 + 4) * 256, 6 + R(i * 5) * 14, 3 + R(i * 9) * 5); } return c; };
const meander = () => { const [c, g] = cvs(512, 64); g.fillStyle = '#b83a2a'; g.fillRect(0, 0, 512, 64); g.strokeStyle = '#f0e4c8'; g.lineWidth = 6; for (let x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x + 6, 52); g.lineTo(x + 6, 14); g.lineTo(x + 38, 14); g.lineTo(x + 38, 40); g.lineTo(x + 20, 40); g.lineTo(x + 20, 28); g.stroke(); } return c; };
ground(3000, 3000, grassT(), 6, [0, 0], -0.02);
const room = (B, w, d, h, wallMat, floorMat) => {
  const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(w, 0.1, d + 2, floorMat, [X(0), -0.04, Z(1)], scene, 2);
  tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(-d / 2)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, h, d + 2, wallMat, [X(s * w / 2), h / 2, Z(1)], scene, 2);
  tbox(w, 0.2, d + 2, toon(0x8a2a2a), [X(0), h, Z(1)], scene, 2);
  return [X, Z];
};
const brickM = toon(0xffffff, texOf(PT.brick('#b0402e'))), greenRoof = toon(0x3a7a5a), goldM = toon(0xe8c04a), whiteM = toon(0xffffff, texOf(plasterT('#f4f0e6'))), wood = toon(0x8a5a30), woodD = toon(0x5a3a20);
const onion = (parent, x, y, z, r, mat) => { const d = add(new THREE.SphereGeometry(r, 16, 12), mat, [x, y + r * 0.9, z], parent); d.scale.set(1, 1.15, 1);
  add(new THREE.ConeGeometry(r * 0.55, r * 1.3, 16), mat, [x, y + r * 2.3, z], parent); cyl(0.04, 0.04, r * 0.9, goldM, [x, y + r * 3.2, z], parent, 6); tbox(r * 0.5, 0.06, 0.06, goldM, [x, y + r * 3.35, z], parent, 1); };
const merlons = (x0, x1, y, z, step = 1.0) => { for (let x = x0; x <= x1; x += step) { tbox(0.42, 0.55, 0.5, brickM, [x, y + 0.27, z], scene, 1); tbox(0.18, 0.25, 0.5, brickM, [x - 0.12, y + 0.65, z], scene, 1); tbox(0.18, 0.25, 0.5, brickM, [x + 0.12, y + 0.65, z], scene, 1); } };
// ---- Moscow square SQ: Kremlin-style red wall with swallowtail merlons + tent-roof tower, onion-domed church, cobbles ----
{ const { SQ } = S, X = (x) => SQ[0] + x, Z = (z) => SQ[2] + z;
  ground(60, 30, PT.cobble(), 3, [X(0), Z(0)], 0.01);
  tbox(60, 6, 1.2, brickM, [X(0), 3, Z(-9)], scene, 2); merlons(X(-29), X(29), 6, Z(-9), 1.0);
  const tw = new THREE.Group(); tw.position.set(X(-4), 0, Z(-9)); scene.add(tw);
  tbox(4, 11, 4, brickM, [0, 5.5, 0], tw, 2); tbox(4.4, 0.4, 4.4, whiteM, [0, 11.1, 0], tw, 2);
  add(new THREE.ConeGeometry(3.0, 7, 4), greenRoof, [0, 14.8, 0], tw).rotation.y = Math.PI / 4; onion(tw, 0, 18.2, 0, 0.35, goldM);
  tbox(1.8, 3, 0.2, toon(0x3a2a20), [0, 1.5, 2.05], tw, 1);
  // church: white body, five onion domes in colours
  const ch = new THREE.Group(); ch.position.set(X(8), 0, Z(-16)); scene.add(ch);
  tbox(8, 9, 7, whiteM, [0, 4.5, 0], ch, 2); tbox(8.4, 0.4, 7.4, goldM, [0, 9.2, 0], ch, 2);
  for (const [dx, dz, r, c] of [[0, 0, 1.6, 0xd84a3a], [-2.6, -2, 1.0, 0x3a8a5a], [2.6, -2, 1.0, 0x3a6ab8], [-2.6, 2, 1.0, 0xe8c04a], [2.6, 2, 1.0, 0x3a8a5a]]) { cyl(r * 0.7, r * 0.7, 2.2, whiteM, [dx, 10.5, dz], ch, 12); onion(ch, dx, 11.5, dz, r, toon(c)); }
  for (const dx of [-2.5, 0, 2.5]) tbox(0.9, 1.8, 0.05, toon(0x3a4a5a), [dx, 5.5, 3.52], ch, 1);
  // timber houses at the sides
  for (const [x, z, c] of [[-12, -4, '#c8a070'], [12, -3, '#b88a5a'], [-13, 3, '#a87a4a'], [13, 4, '#c89a6a']]) { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); g.rotation.y = x < 0 ? 0.4 : -0.4; scene.add(g);
    tbox(5, 4, 4, toon(0xffffff, texOf(PT.planks(c, 8))), [0, 2, 0], g, 2);
    const r = new THREE.CylinderGeometry(0.01, 1, 1, 4, 1); r.rotateY(Math.PI / 4); const m = add(r, toon(0x5a6a4a), [0, 5, 0], g); m.scale.set(3.9, 2, 3.2);
    tbox(1.0, 1.0, 0.06, toon(0x3a4a5a), [0, 2.4, 2.02], g, 1); tbox(1.2, 0.15, 0.1, toon(0xd8c070), [0, 3.0, 2.05], g, 1); }
}
// ---- palace hall HALL: red walls, gold trim, pillars, arched windows, carpet runner ----
{ const { HALL } = S; const [X, Z] = room(HALL, 12, 8, 5.4, toon(0xffffff, texOf(plasterT('#b8402e'))), toon(0xffffff, texOf(PT.planks('#8a5a34', 8))));
  tbox(2.4, 0.02, 10, toon(0xffffff, texOf(PT.carpet())), [X(0), 0.02, Z(0)], scene, 2);
  for (const x of [-4.2, 4.2]) { cyl(0.35, 0.35, 5.4, toon(0xe8d8b0), [X(x), 2.7, Z(-2.5)], scene, 14); for (const y of [0.3, 5.1]) tbox(0.9, 0.3, 0.9, goldM, [X(x), y, Z(-2.5)], scene, 1); }
  for (const x of [-2.2, 0, 2.2]) { tbox(1.1, 2.0, 0.06, toon(0xf4e8b8, null, { emissive: 0x6a5a30 }), [X(x), 3.1, Z(-3.88)], scene, 1); add(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), toon(0xf4e8b8, null, { emissive: 0x6a5a30 }), [X(x), 4.1, Z(-3.87)], scene, { cast: false }); }
  tbox(12, 0.25, 0.2, goldM, [X(0), 1.2, Z(-3.88)], scene, 1); tbox(12, 0.25, 0.2, goldM, [X(0), 5.0, Z(-3.88)], scene, 1);
  // banquet table far back with goblets
  tbox(5, 0.08, 0.9, toon(0xf4f0e8), [X(0), 0.85, Z(-3.0)], scene, 1); tbox(5, 0.8, 0.8, woodD, [X(0), 0.42, Z(-3.0)], scene, 1);
  for (let i = 0; i < 6; i++) cyl(0.06, 0.04, 0.22, goldM, [X(-2 + i * 0.8), 1.0, Z(-3.0)], scene, 8);
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0c0 }), [X(-3 + i * 2), 4.6, Z(-1)], scene, { cast: false });
}
// ---- monastery cell DESK: whitewashed vaulted room, arched window, icon shelf, desk with big ledger ----
{ const { DESK } = S; const [X, Z] = room(DESK, 8, 6, 3.6, toon(0xffffff, texOf(plasterT('#f2ece0'))), toon(0xffffff, texOf(PT.planks('#7a5a34', 8))));
  tbox(2.6, 0.1, 1.0, woodD, [X(0.4), 0.95, Z(-1.1)], scene, 1); tbox(2.5, 0.9, 0.9, wood, [X(0.4), 0.45, Z(-1.1)], scene, 1);
  const led = new THREE.Group(); led.position.set(X(0.15), 1.0, Z(-1.05)); scene.add(led);
  tbox(0.9, 0.08, 0.6, toon(0x6a2a1e), [0, 0.04, 0], led, 1); tbox(0.84, 0.03, 0.56, toon(0xf4ecd4), [0, 0.095, 0], led, 1);
  tbox(0.02, 0.04, 0.56, toon(0x6a2a1e), [0, 0.11, 0], led, 1);
  cyl(0.05, 0.06, 0.1, toon(0x2a2a2a), [X(-0.6), 1.05, Z(-0.9)], scene, 10);
  for (let i = 0; i < 4; i++) tbox(0.5, 0.12, 0.35, toon([0x8a2a1e, 0x2a4a6a, 0x5a3a1e, 0x3a5a2a][i]), [X(1.3), 1.06 + i * 0.12, Z(-1.2)], scene, 1);
  const gl = toon(0xcfe4f4, null, { emissive: 0x4a5a6a });
  tbox(1.0, 1.4, 0.05, gl, [X(2.2), 2.0, Z(-2.88)], scene, 1); add(new THREE.CircleGeometry(0.5, 16, 0, Math.PI), gl, [X(2.2), 2.7, Z(-2.87)], scene, { cast: false });
  // icon shelf with gold icon + candle
  tbox(0.9, 0.06, 0.3, woodD, [X(-1.6), 2.0, Z(-2.75)], scene, 1); tbox(0.55, 0.7, 0.04, goldM, [X(-1.6), 2.4, Z(-2.86)], scene, 1); tbox(0.4, 0.5, 0.02, toon(0x3a5a8a), [X(-1.6), 2.42, Z(-2.83)], scene, 1);
  add(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060 }), [X(-1.3), 2.18, Z(-2.7)], scene, { cast: false });
  for (let i = 0; i < 3; i++) tbox(0.8, 0.12, 0.6, toon(0xd8c8a8), [X(-3.0), 0.3 + i * 0.5, Z(-2.5)], scene, 1);
}
// ---- log textures + izba builder ----
const logT = (col = '#a8743e') => { const [c, g] = cvs(256, 256); g.fillStyle = col; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 4; r++) { const y = r * 64; const gr = g.createLinearGradient(0, y, 0, y + 64); gr.addColorStop(0, 'rgba(255,230,180,.25)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,30,10,.35)'); g.fillStyle = gr; g.fillRect(0, y, 256, 64);
    g.fillStyle = 'rgba(60,35,15,.8)'; g.fillRect(0, y + 60, 256, 4); for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(80,50,20,.25)'; g.fillRect(R(r * 9 + k) * 256, y + 10 + R(k + r) * 40, 30 + R(k * 3) * 40, 2); } } return c; };
const logM = toon(0xffffff, texOf(logT())), logMI = toon(0xffffff, texOf(logT('#c08a50'))), carveM = toon(0xf4f0e6), blueM = toon(0x3a6ab8), roofM = toon(0x6a5a4a);
const izba = (parent, w = 7, h = 3.6) => { // front faces +z, centred at origin
  for (let i = 0; i < Math.round(h / 0.32); i++) { const y = 0.16 + i * 0.32; const lg = cyl(0.17, 0.17, w + 0.6, logM, [0, y, 0], parent, 10); lg.rotation.z = Math.PI / 2;
    for (const sd of [-1, 1]) { const sl = cyl(0.17, 0.17, 5.6, logM, [sd * w / 2, y + 0.16, -2.6], parent, 10); sl.rotation.x = Math.PI / 2; } }
  tbox(w - 0.2, h, 5, logMI, [0, h / 2, -2.7], parent, 2);
  // gable + roof
  const gab = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, 2.4)]);
  const gm = add(new THREE.ShapeGeometry(gab), toon(0xffffff, texOf(PT.planks('#9a6a3a', 8, true))), [0, h, 0.12], parent); gm.material.side = THREE.DoubleSide;
  for (const sd of [-1, 1]) { const r = tbox(w * 0.62, 0.18, 6.2, roofM, [sd * w * 0.25, h + 1.25, -2.4], parent, 2); r.rotation.z = -sd * 0.6; }
  tbox(0.3, 0.3, 6.2, carveM, [0, h + 2.42, -2.4], parent, 1);
  // carved window frames (nalichniki) with blue shutters
  for (const x of [-2.0, 2.0]) { tbox(1.0, 1.1, 0.06, toon(0xcfe4f4, null, { emissive: 0x3a4a5a }), [x, 1.9, 0.2], parent, 1);
    tbox(1.3, 0.18, 0.1, carveM, [x, 2.55, 0.24], parent, 1); add(new THREE.ConeGeometry(0.75, 0.45, 3), carveM, [x, 2.85, 0.24], parent).rotation.y = Math.PI / 2;
    tbox(1.3, 0.14, 0.12, carveM, [x, 1.3, 0.24], parent, 1); for (const s2 of [-1, 1]) tbox(0.32, 1.1, 0.06, blueM, [x + s2 * 0.68, 1.9, 0.24], parent, 1); }
  tbox(1.0, 2.0, 0.08, toon(0x6a4424), [0, 1.0, 0.22], parent, 1); tbox(1.2, 0.16, 0.1, carveM, [0, 2.1, 0.26], parent, 1);
  tbox(1.6, 0.16, 0.8, woodD, [0, 0.08, 0.6], parent, 1);
};
const birch = (x, z, s = 1) => { cyl(0.16 * s, 0.2 * s, 5 * s, toon(0xf2efe8), [x, 2.5 * s, z], scene, 8); for (let i = 0; i < 4; i++) tbox(0.2 * s, 0.06, 0.02, toon(0x2a2a2a), [x, 1 + i * 1.0 * s, z + 0.2 * s], scene, 1);
  for (const [dx, dy, r] of [[0, 5.6, 1.5], [0.8, 4.8, 1.1], [-0.8, 5.0, 1.2]]) { const c = add(new THREE.SphereGeometry(r * s, 12, 10), toon(0x7aa64a), [x + dx * s, dy * s, z]); c.scale.y = 1.2; } };
const fence = (x0, x1, z) => { for (let x = x0; x <= x1; x += 0.35) tbox(0.12, 0.9, 0.06, toon(0x8a6a44), [x, 0.45, z], scene, 1); for (const y of [0.3, 0.7]) tbox(x1 - x0, 0.08, 0.05, toon(0x7a5a34), [(x0 + x1) / 2, y, z - 0.05], scene, 1); };
// ---- IZBA: peasant log house exterior with yard, birches, fence ----
{ const { IZBA } = S, X = (x) => IZBA[0] + x, Z = (z) => IZBA[2] + z;
  ground(30, 30, dirtT(), 3, [X(0), Z(0)], 0.01);
  const g = new THREE.Group(); g.position.set(X(0), 0, Z(-3.5)); scene.add(g); izba(g);
  for (const [x, z, s] of [[-6.5, -4, 1.1], [6.8, -3, 1.0], [-9, 2, 1.2], [9.5, 1, 1.1], [-4, -12, 1.3], [5, -13, 1.2]]) birch(X(x), Z(z), s);
  fence(X(-12), X(-5), Z(-1.5)); fence(X(5), X(12), Z(-1.5));
  for (let i = 0; i < 8; i++) { const c = add(new THREE.SphereGeometry(1, 10, 8), toon(0x6a8a3a), [X(-20 + i * 6), -2 + R(i) * 1.5, Z(-40)]); c.scale.set(6, 4, 4); }
}
// ---- INT: izba interior: log walls, big white stove (pech) with arch, bench, icon corner ----
{ const { INT } = S; const [X, Z] = room(INT, 8, 6, 3.2, logMI, toon(0xffffff, texOf(PT.planks('#8a6038', 8))));
  const pech = new THREE.Group(); pech.position.set(X(-2.6), 0, Z(-2.0)); scene.add(pech);
  const wm = toon(0xffffff, texOf(plasterT('#f4efe4')));
  tbox(2.0, 2.0, 1.8, wm, [0, 1.0, 0], pech, 2); tbox(1.4, 1.2, 1.4, wm, [0.2, 2.6, -0.1], pech, 2); tbox(0.5, 1.4, 0.5, wm, [0.4, 3.0, -0.3], pech, 1);
  tbox(0.8, 0.6, 0.04, toon(0x2a1a14), [0.2, 0.9, 0.91], pech, 1); add(new THREE.CircleGeometry(0.4, 14, 0, Math.PI), toon(0x2a1a14), [0.2, 1.2, 0.915], pech, { cast: false });
  add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a30 }), [0.2, 0.75, 0.85], pech, { cast: false });
  tbox(3.0, 0.1, 0.5, woodD, [X(1.6), 0.5, Z(-2.6)], scene, 1); for (const x of [0.4, 2.8]) tbox(0.1, 0.5, 0.4, woodD, [X(x), 0.25, Z(-2.6)], scene, 1);
  tbox(1.0, 1.0, 0.05, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(1.6), 1.8, Z(-2.88)], scene, 1); for (const s2 of [-1, 1]) tbox(0.3, 1.0, 0.06, blueM, [X(1.6 + s2 * 0.65), 1.8, Z(-2.86)], scene, 1);
  tbox(0.5, 0.6, 0.04, goldM, [X(3.4), 2.4, Z(-2.86)], scene, 1);
  // hanging cradle (behind the mother's right, well clear)
  const cr = new THREE.Group(); cr.position.set(X(2.6), 1.2, Z(-1.6)); scene.add(cr);
  tbox(0.9, 0.3, 0.5, wood, [0, 0, 0], cr, 1); for (const [dx, dz] of [[-0.4, -0.2], [0.4, -0.2], [-0.4, 0.2], [0.4, 0.2]]) { const r = cyl(0.01, 0.01, 1.9, toon(0x5a4a3a), [dx * 0.5, 1.0, dz * 0.5], cr, 4); r.rotation.z = dx * 0.2; }
}
// ---- NURS: long log nursery with wooden cradles in clusters (twins x=-5, triplets x=0, quads x=5) ----
export const CRADLES = [];
{ const { NURS } = S; const [X, Z] = room(NURS, 20, 6, 3.4, logMI, toon(0xffffff, texOf(PT.planks('#8a6038', 8))));
  for (const cx of [-5, 0, 5]) for (const sd of [-1, 1]) { const x = cx + sd * 0.68, g = new THREE.Group(); g.position.set(X(x), 0, Z(0)); scene.add(g);
    tbox(1.2, 0.06, 0.55, wood, [0, 0.42, 0], g, 1);
    tbox(1.2, 0.36, 0.06, wood, [0, 0.58, 0.27], g, 1); tbox(1.2, 0.36, 0.06, wood, [0, 0.58, -0.27], g, 1);
    for (const e of [-1, 1]) tbox(0.06, 0.5, 0.6, woodD, [e * 0.6, 0.62, 0], g, 1);
    for (const e of [-1, 1]) { const rk = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 20, 1.2), wood); rk.rotation.set(0, Math.PI / 2, -Math.PI / 2 - 0.6); rk.position.set(e * 0.45, 0.95, 0); ND(rk); rk.castShadow = true; g.add(rk); }
    tbox(1.1, 0.03, 0.04, toon(0xd84a3a), [0, 0.7, 0.3], g, 1); CRADLES.push([X(x), Z(0)]); }
  for (const x of [-7.5, -2.5, 2.5, 7.5]) { tbox(1.0, 1.0, 0.05, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(x), 1.9, Z(-2.88)], scene, 1); for (const s2 of [-1, 1]) tbox(0.3, 1.0, 0.06, blueM, [X(x + s2 * 0.65), 1.9, Z(-2.86)], scene, 1); }
  for (const x of [-9, 9]) { const p = tbox(1.6, 2.2, 1.6, toon(0xffffff, texOf(plasterT('#f4efe4'))), [X(x), 1.1, Z(-2.0)], scene, 2); }
  for (let i = 0; i < 6; i++) tbox(0.4, 0.4, 0.4, toon([0xd84a3a, 0x3a8a5a, 0xe8c04a][i % 3]), [X(-7 + i * 2.8), 0.2, Z(-2.5)], scene, 1);
}
// ---- STREET (GATE): Shuya village street, timber houses, church with onion domes, SHUYA signpost ----
{ const { GATE } = S, X = (x) => GATE[0] + x, Z = (z) => GATE[2] + z;
  ground(40, 60, grassT(), 6, [X(0), Z(0)], 0.005); ground(5, 60, dirtT(), 3, [X(0), Z(0)], 0.012);
  for (const [x, z, ry] of [[-7.5, -4, 0.35], [7.5, -2, -0.35], [-8.5, 5, 0.6], [8.5, 6, -0.6]]) { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); g.rotation.y = ry; g.scale.setScalar(0.85); scene.add(g); izba(g); }
  const ch = new THREE.Group(); ch.position.set(X(1), 0, Z(-26)); scene.add(ch);
  tbox(6, 7, 5, whiteM, [0, 3.5, 0], ch, 2); cyl(1.2, 1.2, 2.2, whiteM, [0, 8.1, 0], ch, 12); onion(ch, 0, 9.0, 0, 1.4, toon(0x3a6ab8));
  for (const dx of [-2, 2]) { cyl(0.6, 0.6, 1.4, whiteM, [dx, 7.7, 1.6], ch, 10); onion(ch, dx, 8.2, 1.6, 0.7, goldM); }
  // signpost SHUYA (text on the front face, reads correctly)
  const sp = new THREE.Group(); sp.position.set(X(-1.9), 0, Z(-0.6)); scene.add(sp);
  cyl(0.07, 0.08, 2.6, woodD, [0, 1.3, 0], sp, 8);
  const sg = new THREE.BoxGeometry(1.5, 0.45, 0.08); const sgM = [wood, wood, wood, wood, toon(0xffffff, texOf(PT.sign('SHUYA', '#f0e2b8', '#3a2418'))), wood];
  const sgm = new THREE.Mesh(sg, sgM); sgm.position.set(0.55, 2.2, 0.06); sgm.castShadow = true; ND(sgm); sp.add(sgm);
  for (let i = 0; i < 8; i++) { const c = add(new THREE.SphereGeometry(1, 10, 8), toon(0x6a8a3a), [X(-24 + i * 7), -2 + R(i + 4) * 1.5, Z(-45)]); c.scale.set(6, 4, 4); }
  for (const [x, z] of [[-4.5, -9], [4.5, -11], [-5, 12], [5.5, 14]]) birch(X(x), Z(z), 1.0);
}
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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], sign: [600, 320, (p, t, a) => C.drawSign2(p, t, a)], scroll: [600, 440, (p, t, a) => C.drawScroll(p, t, a)],
  coin: [160, 160, (p, t, a) => C.drawCoin(p, t, a)], token: [500, 500, (p, t, a) => C.drawToken(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)], glint: [200, 200, (p, t) => C.drawGlint(p, t)],
  ptag: [360, 300, (p, t, a) => C.drawPTag(p, t, a)], babies: [600, 300, (p, t, a) => C.drawBabies(p, t, a)], name: [400, 420, (p, t, a) => C.drawNameTag(p, t, a)], counter: [500, 300, (p, t, a) => C.drawCounter(p, t, a)], signT: [500, 260, (p, t, a) => C.drawSignT(p, t, a)], q: [240, 300, (p, t) => C.drawQ(p, t)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)] };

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
  const ws = S.worldAt(f);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.icon ?? '', a.ph ?? 0, a.expr ?? '', a.o ?? 0, a.txt ?? '']);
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
