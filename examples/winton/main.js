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

// ---------- world: London street LON, Prague square PRG, office OFF, railway TR, home HOM, attic ATT, TV studio STU ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const labelPlane = (text, w, h, pos, parent = scene, bg = '#f4ecd4', fg = '#2a1e18', px = 0.55) => {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#2a1e18'; g.lineWidth = 14; g.strokeRect(7, 7, cv.width - 14, cv.height - 14);
  g.fillStyle = fg; g.font = `900 ${Math.round(cv.height * px)}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, cv.height / 2 + 4);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  return add(new THREE.PlaneGeometry(w, h), toon(0xffffff, tx), pos, parent, { cast: false });
};
const sarsen = () => { const [c, g] = PT.canvas(256, 256); g.fillStyle = '#a29d92'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { const x = R(i) * 256, y = R(i + 70) * 256, r = 6 + R(i + 140) * 22; g.fillStyle = ['#8f8a80', '#b2ada2', '#979285', '#8a8c7a'][i % 4]; g.beginPath(); g.ellipse(x, y, r, r * 0.6, R(i + 9) * 3, 0, 6.3); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = R(i + 300) * 256, y = R(i + 400) * 256; g.fillStyle = i % 3 ? '#c8c89a' : '#9aa878'; g.beginPath(); g.ellipse(x, y, 5 + R(i) * 8, 4 + R(i + 5) * 6, 0, 0, 6.3); g.fill(); }
  g.strokeStyle = 'rgba(60,56,50,.35)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(R(i + 500) * 256, 0); g.lineTo(R(i + 520) * 256, 256); g.stroke(); }
  return c; };
const thatch = () => { const [c, g] = PT.canvas(256, 256); g.fillStyle = '#b8944e'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) { const x = R(i) * 256, y = R(i + 999) * 256; g.strokeStyle = ['#a07e3e', '#c8a462', '#8a6a34'][i % 3]; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 22); g.stroke(); }
  g.fillStyle = 'rgba(80,60,30,.35)'; for (let y = 40; y < 256; y += 64) g.fillRect(0, y, 256, 6); return c; };
const wallpaper = () => { const [c, g] = PT.canvas(256, 512); g.fillStyle = '#d8e0c8'; g.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 64) for (let y = 0; y < 400; y += 64) { g.fillStyle = '#b8c8a0'; g.beginPath(); g.ellipse(x + 32, y + 32, 10, 16, 0, 0, 6.3); g.fill(); g.fillStyle = '#c87a7a'; g.beginPath(); g.ellipse(x + 32, y + 26, 6, 6, 0, 0, 6.3); g.fill(); }
  g.fillStyle = '#6a4a2a'; g.fillRect(0, 410, 256, 102); g.fillStyle = '#c8a86a'; g.fillRect(0, 404, 256, 8); return c; };
const velvet = (col = '#8a1e26') => { const [c, g] = PT.canvas(128, 256); g.fillStyle = col; g.fillRect(0, 0, 128, 256);
  for (let x = 0; x < 128; x += 32) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 20, 0, 12, 256); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 4, 0, 8, 256); } return c; };

ground(3000, 3000, PT.grass(), 8, [0, 0], -0.02);
const room = (B, w, d, h, wallMat, floorMat, back = false) => {
  const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(w, 0.1, d + 2, floorMat, [X(0), -0.04, Z(1)], scene, 2);
  tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(-d / 2)], scene, 2);
  if (back) tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(d / 2 + 2)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, h, d + 2, wallMat, [X(s * w / 2), h / 2, Z(1)], scene, 2);
  tbox(w, 0.2, d + 2, toon(0xe8e4dc), [X(0), h, Z(1)], scene, 2);
  return [X, Z];
};
const gableRoof = (parent, w, d, y, mat, h = 1.6) => { const g = new THREE.CylinderGeometry(0.01, 1, 1, 4, 1); g.rotateY(Math.PI / 4); const m = add(g, mat, [0, y + h / 2, 0], parent); m.scale.set(w * 0.75, h, d * 0.75); return m; };
// ---- London street: brick terrace, shop fronts, lamp posts ----
{ const { LON } = S, X = (x) => LON[0] + x, Z = (z) => LON[2] + z;
  ground(60, 8, PT.cobble(), 3, [X(0), Z(3)], 0.01);
  ground(60, 2.4, PT.stone('#b8b2a8'), 2, [X(0), Z(-1.2)], 0.02);
  const cols = ['#8a3e2e', '#9a4a34', '#7a3a2e', '#a0503a'];
  for (let i = 0; i < 8; i++) { const g = new THREE.Group(); g.position.set(X(-14 + i * 4), 0, Z(-4.6)); scene.add(g);
    tbox(4, 9, 4, toon(0xffffff, texOf(PT.brick(cols[i % 4]))), [0, 4.5, 0], g, 2);
    for (const fy of [4.2, 6.8]) for (const fx of [-1, 1]) { tbox(0.9, 1.4, 0.06, toon(0x2a3a4a), [fx, fy, 2.02], g, 1); tbox(1.05, 0.12, 0.12, toon(0xf0ece0), [fx, fy - 0.76, 2.05], g, 1); }
    tbox(3.4, 2.4, 0.08, toon([0x2f4a3a, 0x5a2a2a, 0x2a3a5a, 0x4a3a2a][i % 4]), [0, 1.4, 2.03], g, 1);
    tbox(2.2, 1.4, 0.05, toon(0xcfe4f4, null, { emissive: 0x3a4a5a }), [-0.4, 1.6, 2.08], g, 1);
    tbox(0.8, 2.0, 0.05, toon(0x1e1a1a), [1.15, 1.0, 2.08], g, 1);
    tbox(4.1, 0.3, 4.1, toon(0xe8e0d0), [0, 9.1, 0], g, 1); }
  labelPlane('TRAVEL', 2.2, 0.45, [X(-1.6), 2.9, Z(-2.5)], scene, '#2f4a3a', '#f4e8c0');
  for (const x of [-5, 3.5]) { cyl(0.08, 0.1, 3.6, toon(0x2a2a30), [X(x), 1.8, Z(-0.5)], scene, 8); const l = tbox(0.4, 0.5, 0.4, toon(0xfff2c0, null, { emissive: 0x6a5a30 }), [X(x), 3.8, Z(-0.5)], scene, 1); }
  // poster in the travel shop window: snowy peaks
  const pc = document.createElement('canvas'); pc.width = 256; pc.height = 320; { const g = pc.getContext('2d'); g.fillStyle = '#9ac0e0'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#ffffff';
    g.beginPath(); g.moveTo(0, 260); g.lineTo(90, 80); g.lineTo(150, 170); g.lineTo(200, 100); g.lineTo(256, 200); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); g.fillStyle = '#2a3a5a'; g.font = '900 40px Arial'; g.textAlign = 'center'; g.fillText('SKI', 128, 50); }
  const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace; add(new THREE.PlaneGeometry(0.8, 1.0), toon(0xffffff, pt), [X(-2.4), 1.6, Z(-2.48)], scene, { cast: false });
}
// ---- Prague square in winter: pastel gabled houses, snowy ground, twin-spired church behind ----
{ const { PRG } = S, X = (x) => PRG[0] + x, Z = (z) => PRG[2] + z;
  ground(80, 40, PT.stone('#e8ecf0'), 3, [X(0), Z(0)], 0.01);
  const pastel = ['#e8c8a0', '#c8d8b8', '#e8b8a8', '#d8d0e8', '#f0e0a8', '#b8d0d8'];
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(X(-16 + i * 4), 0, Z(-6)); scene.add(g);
    const h = 6 + (i % 3) * 1.2;
    tbox(4, h, 4, toon(0xffffff, texOf(PT.plainWall(pastel[i % 6]))), [0, h / 2, 0], g, 2);
    const gs = new THREE.Shape(); gs.moveTo(-2, 0); gs.lineTo(-2, 0.8); gs.lineTo(-1, 1.6); gs.lineTo(-1, 2.2); gs.lineTo(0, 3.0); gs.lineTo(1, 2.2); gs.lineTo(1, 1.6); gs.lineTo(2, 0.8); gs.lineTo(2, 0); gs.closePath();
    add(new THREE.ExtrudeGeometry(gs, { depth: 3.6, bevelEnabled: false }), toon(0xffffff, texOf(PT.plainWall(pastel[(i + 2) % 6]))), [0, h, -1.8], g);
    add(new THREE.ExtrudeGeometry(gs, { depth: 0.1, bevelEnabled: false }), toon(0xf8fbff), [0, h + 0.05, 1.82], g).scale.set(1.02, 0.25, 1);
    for (const fy of [h * 0.35, h * 0.62]) for (const fx of [-1, 0, 1]) tbox(0.6, 1.0, 0.06, toon(0x3a4a5a), [fx * 1.2, fy, 2.02], g, 1);
    tbox(1.0, 2.0, 0.06, toon(0x5a3a2a), [0, 1.0, 2.02], g, 1); }
  // church with two spiky towers behind the houses
  const cg = new THREE.Group(); cg.position.set(X(0), 0, Z(-22)); scene.add(cg);
  tbox(10, 14, 8, toon(0xffffff, texOf(PT.stone('#c8c0b0'))), [0, 7, 0], cg, 3);
  for (const s of [-1, 1]) { tbox(3, 22, 3, toon(0xffffff, texOf(PT.stone('#b8b0a0'))), [s * 3.6, 11, 2], cg, 3);
    add(new THREE.ConeGeometry(2.3, 9, 4), toon(0x2a2e36), [s * 3.6, 26.5, 2], cg).rotation.y = Math.PI / 4;
    for (const dx of [-1.2, 1.2]) add(new THREE.ConeGeometry(0.5, 3, 4), toon(0x2a2e36), [s * 3.6 + dx, 23.5, 2 + 1.2], cg);
    add(new THREE.SphereGeometry(0.4, 8, 6), toon(0xd8b84a), [s * 3.6, 31.2, 2], cg); }
  add(new THREE.ConeGeometry(6.5, 5, 4), toon(0x2a2e36), [0, 16.5, 0], cg).rotation.y = Math.PI / 4;
  // snow heaps and a few bundles/suitcases on the ground
  for (const [x, z, s] of [[-4, -3.5, 1], [5, -3.2, 1.3], [-7, 1, 0.9], [7.5, 0.5, 1]]) { const m = add(new THREE.SphereGeometry(0.8, 12, 8), toon(0xf8fbff), [X(x), 0, Z(z)]); m.scale.set(s * 1.4, s * 0.5, s); }
  for (const [x, z, r, c] of [[1.9, -0.6, 0.3, 0x8a5a2a], [2.4, -0.5, -0.2, 0x5a4a3a], [-2.3, -0.9, 0.1, 0x6a4a2a]]) { const m = tbox(0.7, 0.45, 0.3, toon(c), [X(x), 0.23, Z(z)], scene, 1); m.rotation.y = r; }
  for (const x of [-6, 6]) { cyl(0.08, 0.1, 3.6, toon(0x2a2a30), [X(x), 1.8, Z(-2)], scene, 8); tbox(0.4, 0.5, 0.4, toon(0xfff2c0, null, { emissive: 0x6a5a30 }), [X(x), 3.8, Z(-2)], scene, 1); }
}
// ---- office: desk with papers, pin board for photos, window ----
{ const { OFF } = S; const [X, Z] = room(OFF, 9, 6, 3.4, toon(0xffffff, texOf(wallpaper())), toon(0xffffff, texOf(PT.planks('#9a6a3a', 8))));
  const wd = toon(0x5a3420);
  tbox(2.2, 0.08, 0.9, wd, [X(0.2), 0.9, Z(-1.0)], scene, 1);
  for (const [x, z] of [[-0.8, -1.4], [1.2, -1.4], [-0.8, -0.6], [1.2, -0.6]]) tbox(0.08, 0.9, 0.08, wd, [X(x), 0.45, Z(z)], scene, 1);
  for (const [x, z, n] of [[-0.5, -1.15, 6], [0.9, -1.2, 9], [0.4, -0.85, 2]]) for (let i = 0; i < n; i++) { const m = tbox(0.42, 0.02, 0.3, toon(i % 2 ? 0xf4f0e4 : 0xe8e2d0), [X(x), 0.95 + i * 0.022, Z(z)], scene, 1); m.rotation.y = 0.2 * Math.sin(i * 2.1 + x); }
  cyl(0.05, 0.12, 0.05, toon(0x2a2a30), [X(-0.2), 0.96, Z(-1.25)], scene, 8);
  tbox(3.4, 1.8, 0.08, toon(0xb88a5a), [X(0.1), 2.15, Z(-2.88)], scene, 1);
  tbox(3.55, 1.95, 0.05, toon(0x5a3420), [X(0.1), 2.15, Z(-2.93)], scene, 1);
  tbox(1.2, 1.4, 0.05, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(-3.0), 2.0, Z(-2.88)], scene, 1);
  labelPlane('CHILDREN', 1.6, 0.3, [X(0.1), 3.25, Z(-2.82)], scene, '#f4ecd4', '#2a1e18', 0.55);
}
// ---- railway with a short passenger train (group origin = carriage centre) ----
const TR = S.TR, train = new THREE.Group(); scene.add(train); const wheels = [];
{ ground(800, 3.4, PT.gravel(), 2, [TR[0], TR[2]], 0.01);
  const rail = toon(0x6a6a72), sl = toon(0x6a4a30);
  for (const dz of [-0.72, 0.72]) tbox(800, 0.12, 0.08, rail, [TR[0], 0.2, TR[2] + dz], scene, 2);
  const n = 400, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.12, 2.2), sl, n), m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(TR[0] - 400 + i * 2, 0.08, TR[2]); im.setMatrixAt(i, m4); } im.receiveShadow = true; ND(im, 'world'); scene.add(im);
  for (let i = 0; i < 40; i++) { cyl(0.1, 0.12, 5, sl, [TR[0] - 200 + i * 18, 2.5, TR[2] - 4.5], scene, 6); tbox(1.4, 0.1, 0.1, sl, [TR[0] - 200 + i * 18, 4.6, TR[2] - 4.5], scene, 1); }
  for (let i = 0; i < 40; i++) { const x = TR[0] - 200 + i * 11 + R(i) * 5, z = TR[2] - 14 - R(i + 3) * 20, s = 1 + R(i + 7); cyl(0.25, 0.35, 3 * s, toon(0x5a3a22), [x, 1.5 * s, z], scene, 7); const c = add(new THREE.SphereGeometry(1, 10, 8), toon([0x4a7a3a, 0x5a8a44][i % 2]), [x, 3.6 * s, z]); c.scale.set(2 * s, 1.8 * s, 2 * s); }
  const red = toon(0x8a2a22), blk = toon(0x2a2a30), green = toon(0xffffff, texOf(PT.planks('#2f5a4a', 6, true))), glass = toon(0x9ac0d0);
  const wheel = (parent, x, z, r = 0.45, mat = blk) => { const w = cyl(r, r, 0.14, mat, [x, r, z], parent, 16); w.rotation.x = Math.PI / 2; wheels.push(w); };
  const carriage = (cx) => { const g = new THREE.Group(); g.position.set(cx, 0, 0); train.add(g);
    tbox(9, 0.2, 2.6, blk, [0, 0.95, 0], g, 2); tbox(9, 2.4, 0.1, green, [0, 2.2, -1.25], g, 2);
    // front wall with an open door gap (x -0.9..0.9) and windows
    tbox(3.6, 2.4, 0.1, green, [-2.7, 2.2, 1.25], g, 2); tbox(3.6, 2.4, 0.1, green, [2.7, 2.2, 1.25], g, 2); tbox(1.8, 0.35, 0.1, green, [0, 3.22, 1.25], g, 1);
    for (const x of [-3.4, -2.0, 2.0, 3.4]) tbox(0.9, 0.7, 0.04, glass, [x, 2.55, 1.31], g, 1);
    tbox(0.1, 2.4, 2.6, green, [-4.5, 2.2, 0], g, 2); tbox(0.1, 2.4, 2.6, green, [4.5, 2.2, 0], g, 2);
    tbox(9.3, 0.16, 2.9, toon(0x4a4a52), [0, 3.45, 0], g, 2);
    tbox(8.8, 2.3, 0.05, toon(0x8a6a4a), [0, 2.2, -1.15], g, 1);
    for (const x of [-3.2, -2.2, 2.2, 3.2]) { wheel(g, x, 1.25); wheel(g, x, -1.25); } };
  carriage(0); carriage(-9.6);
  const L = new THREE.Group(); L.position.set(9.0, 0, 0); train.add(L);
  const boiler = cyl(1.0, 1.0, 5.0, blk, [0.6, 1.9, 0], L, 18); boiler.rotation.z = Math.PI / 2;
  tbox(2.2, 2.6, 2.5, red, [-2.4, 2.3, 0], L, 2); tbox(2.5, 0.15, 2.8, blk, [-2.4, 3.65, 0], L, 2);
  tbox(0.9, 0.7, 0.06, glass, [-2.4, 2.8, 1.26], L, 1);
  cyl(0.28, 0.4, 1.2, blk, [2.3, 3.3, 0], L, 12); cyl(0.3, 0.3, 0.5, toon(0xd8b84a), [0.8, 3.0, 0], L, 12);
  tbox(5.8, 0.3, 2.4, blk, [0, 0.9, 0], L, 2);
  add(new THREE.ConeGeometry(0.9, 1.0, 4), red, [3.4, 0.7, 0], L).rotation.z = -Math.PI / 2;
  for (const x of [-1.6, -0.2, 1.2]) { wheel(L, x, 1.2, 0.6, red); wheel(L, x, -1.2, 0.6, red); }
}
// ---- home: living room with a bookshelf ----
{ const { HOM } = S; const [X, Z] = room(HOM, 8, 6, 3.2, toon(0xffffff, texOf(PT.plainWall('#e0d4b8'))), toon(0xffffff, texOf(PT.carpet())));
  tbox(2.0, 2.4, 0.4, toon(0x6a4024), [X(2.0), 1.2, Z(-2.7)], scene, 1);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) tbox(0.12, 0.4, 0.28, toon([0xa83a2a, 0x2a5a8a, 0x5a7a3a, 0xc8a040][(i + r) % 4]), [X(1.2 + i * 0.19), 0.35 + r * 0.55, Z(-2.6)], scene, 1);
  tbox(1.2, 1.3, 0.05, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(-1.6), 1.9, Z(-2.88)], scene, 1);
  tbox(0.9, 0.5, 0.6, toon(0x8a5a2a), [X(-0.2), 0.25, Z(-1.9)], scene, 1); // cardboard box behind
  tbox(0.95, 0.06, 0.65, toon(0x9a6a3a), [X(-0.2), 0.52, Z(-1.9)], scene, 1);
}
// ---- attic: sloping roof, beams, trunk, boxes, one window ----
{ const { ATT } = S, X = (x) => ATT[0] + x, Z = (z) => ATT[2] + z;
  tbox(10, 0.1, 10, toon(0xffffff, texOf(PT.planks('#8a6a44', 8))), [X(0), -0.04, Z(0)], scene, 2);
  const roofM = toon(0xffffff, texOf(PT.planks('#7a5a3a', 6)));
  for (const s of [-1, 1]) { const r = tbox(0.15, 6, 12, roofM, [X(s * 2.4), 2.0, Z(0)], scene, 2); r.rotation.z = s * 0.62; }
  tbox(8, 4.2, 0.2, roofM, [X(0), 2.1, Z(-3.2)], scene, 2);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const b = tbox(0.18, 4.6, 0.18, toon(0x5a3a22), [X(s * 2.2), 1.9, Z(-2.6 + i * 1.6)], scene, 1); b.rotation.z = s * 0.62; }
  tbox(0.9, 0.7, 0.05, toon(0xfff2c8, null, { emissive: 0x8a7a50 }), [X(0), 2.5, Z(-3.08)], scene, 1);
  // trunk (lid open) left-back, boxes right-back; all well behind the cards
  tbox(1.2, 0.6, 0.6, toon(0x6a3a1e), [X(-0.9), 0.3, Z(-2.2)], scene, 1);
  const lid = tbox(1.2, 0.08, 0.6, toon(0x5a2a14), [X(-0.9), 0.85, Z(-2.55)], scene, 1); lid.rotation.x = -1.2;
  for (const [x, z, h] of [[1.3, -2.4, 0.5], [1.9, -2.2, 0.7], [1.6, -2.5, 1.1]]) tbox(0.6, 0.45, 0.5, toon(0xb08a5a), [X(x), h - 0.2, Z(z)], scene, 1);
  add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), [X(0.3), 3.0, Z(-1)], scene, { cast: false });
}
// ---- TV studio: three-tier audience risers with benches, backdrop, lights ----
{ const { STU } = S, X = (x) => STU[0] + x, Z = (z) => STU[2] + z;
  tbox(16, 0.1, 16, toon(0x3a3a48), [X(0), -0.04, Z(0)], scene, 2);
  tbox(16, 7, 0.2, toon(0xffffff, texOf(velvet('#3a3a6a'))), [X(0), 3.5, Z(S.ROWS[2][0] + 1.6)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, 7, 16, toon(0x2a2a3a), [X(s * 7), 3.5, Z(0)], scene, 2);
  const benchM = toon(0x5a6a9a), riserM = toon(0x6a4a3a);
  for (const [z, h] of S.ROWS) { if (h > 0) tbox(12, h, 1.3, riserM, [X(0), h / 2, Z(z + 0.05)], scene, 2);
    tbox(11, 0.42, 0.45, benchM, [X(0), h + 0.21, Z(z + 0.3)], scene, 2); tbox(11, 0.5, 0.08, benchM, [X(0), h + 0.6, Z(z + 0.5)], scene, 2); }
  for (let i = 0; i < 6; i++) add(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff4d8 }), [X(-5 + i * 2), 6.2, Z(-1)], scene, { cast: false });
  // host floor: shiny strip and a big THAT'S LIFE-style backdrop is avoided (no logos): plain star wall behind the host
  tbox(16, 6, 0.2, toon(0xffffff, texOf(velvet('#7a2a3a'))), [X(0), 3, Z(-6)], scene, 2);
  for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe8a0 }), [X(-4 + i), 3.6 + 0.6 * Math.sin(i), Z(-5.85)], scene, { cast: false });
  // cameras on stands (studio feel), placed at the sides
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(X(s * 4.8), 0, Z(-2.5)); scene.add(g); cyl(0.06, 0.06, 1.4, toon(0x2a2a30), [0, 0.7, 0], g, 6); tbox(0.4, 0.4, 0.7, toon(0x3a3a44), [0, 1.6, 0], g, 1); }
}
const fxDraw = { speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], thoughtSki: [500, 420, (p, t) => C.drawThoughtSki(p, t)],
  stampX: [300, 300, (p, t) => C.drawStampX(p, t)], snow: [600, 600, (p, t, a) => C.drawSnow(p, t, a)], photo: [300, 360, (p, t, a) => C.drawPhoto(p, t, a)], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)],
  scrap: [600, 420, (p, t, a) => C.drawScrap(p, t, a)], heart: [200, 200, (p) => C.drawHeart(p)], steam: [300, 300, (p, t) => C.drawSteam(p, t)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)] };
const updateWorld = (f) => S.worldAt(f);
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
  train.position.set(TR[0] + ws.trainX, 0, TR[2]);
  for (const w of wheels) w.rotation.y = -ws.trainX / 0.5;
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
