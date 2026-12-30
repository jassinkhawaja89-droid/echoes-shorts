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
// ---- Paris street STR: cream stone facades with mansard roofs, shop fronts, lamp posts, trees ----
{ const { STR } = S, X = (x) => STR[0] + x, Z = (z) => STR[2] + z;
  ground(80, 9, PT.cobble(), 3, [X(0), Z(3)], 0.01);
  ground(80, 2.6, PT.stone('#c8c0b0'), 2, [X(0), Z(-1.3)], 0.02);
  const shops = ['#2f4a3a', '#5a2a2a', '#2a3a5a', '#4a3a2a', '#6a4a2a'], creams = ['#e8c870', '#f0d488', '#e2bc66'];
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(X(-18 + i * 4.5), 0, Z(-5)); scene.add(g);
    tbox(4.5, 3, 4, toon(0xffffff, texOf(PT.shopfront(shops[i % 5]))), [0, 1.5, 0], g, 4.5);
    tbox(4.5, 8, 4, toon(0xffffff, texOf(PT.facade(creams[i % 3]))), [0, 7, 0], g, 4);
    tbox(4.7, 0.25, 0.4, toon(0xe8e0cc), [0, 3.05, 2.1], g, 1); tbox(4.7, 0.2, 0.35, toon(0x2a2a30), [0, 7.2, 2.15], g, 1);
    const r = add(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), toon(0xffffff, texOf(PT.mansard())), [0, 12.2, 0], g); r.rotation.y = Math.PI / 4; r.scale.set(4.4 * 0.72, 2.4, 4.0 * 0.72);
    for (const dx of [-1.2, 1.2]) tbox(0.7, 0.8, 0.5, toon(0xe8e0cc), [dx, 11.8, 1.4], g, 1); }
  for (const x of [-6, 4]) { cyl(0.07, 0.1, 3.8, toon(0x2a3a2a), [X(x), 1.9, Z(-0.7)], scene, 8); tbox(0.35, 0.5, 0.35, toon(0xfff2c0, null, { emissive: 0x6a5a30 }), [X(x), 4.0, Z(-0.7)], scene, 1); }
  for (const x of [-10, 9]) { cyl(0.18, 0.24, 3.4, toon(0x5a3a22), [X(x), 1.7, Z(-1.2)], scene, 7); const c = add(new THREE.SphereGeometry(1.5, 12, 8), toon(0x4a7a3a), [X(x), 4.0, Z(-1.2)]); c.scale.y = 1.2; }
}
// ---- police office OFF: plain wall, desk with papers, notice board ----
{ const { OFF } = S; const [X, Z] = room(OFF, 9, 6, 3.6, toon(0xffffff, texOf(PT.plainWall('#d8c8a0'))), toon(0xffffff, texOf(PT.parquet())));
  const wd = toon(0x5a3420);
  tbox(2.4, 0.08, 0.9, wd, [X(0.2), 0.9, Z(-1.0)], scene, 1); tbox(2.4, 0.8, 0.06, wd, [X(0.2), 0.48, Z(-0.58)], scene, 1);
  for (const [x, z] of [[-0.9, -1.4], [1.3, -1.4]]) tbox(0.08, 0.9, 0.08, wd, [X(x), 0.45, Z(z)], scene, 1);
  for (const [x, z, n] of [[-0.6, -1.15, 7], [1.0, -1.2, 10]]) for (let i = 0; i < n; i++) { const m = tbox(0.42, 0.02, 0.3, toon(i % 2 ? 0xf4f0e4 : 0xe8e2d0), [X(x), 0.95 + i * 0.022, Z(z)], scene, 1); m.rotation.y = 0.2 * Math.sin(i * 2.1 + x); }
  cyl(0.06, 0.08, 0.12, toon(0x2a2a30), [X(0.3), 0.99, Z(-1.25)], scene, 8);
  tbox(1.4, 1.6, 0.05, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(-3.0), 2.0, Z(-2.88)], scene, 1);
  labelPlane('MAIRIE', 1.8, 0.4, [X(0.2), 3.2, Z(-2.84)], scene, '#2a3a6a', '#f4e8c0', 0.6);
  for (let i = 0; i < 4; i++) { const m = tbox(0.5, 0.65, 0.02, toon(0xf0e8d0), [X(2.4 + (i % 2) * 0.6), 1.9 + Math.floor(i / 2) * 0.75, Z(-2.86)], scene, 1); m.rotation.z = 0.05 * Math.sin(i * 3); }
}
// ---- park PARK: gravel path, lawn, chestnut trees, low hedge, distant iron tower ----
{ const { PARK } = S, X = (x) => PARK[0] + x, Z = (z) => PARK[2] + z;
  ground(200, 3.2, PT.gravel(), 2, [X(0), Z(0)], 0.012);
  for (let i = 0; i < 30; i++) { const x = X(-60 + i * 4.2 + R(i) * 1.5), z = Z(-5 - R(i + 9) * 6); cyl(0.2, 0.28, 3, toon(0x5a3a22), [x, 1.5, z], scene, 7); const c = add(new THREE.SphereGeometry(1.7, 12, 8), toon([0x4a7a3a, 0x5a8a44, 0x3e6a34][i % 3]), [x, 3.8, z]); c.scale.y = 1.15; }
  for (let i = 0; i < 40; i++) tbox(2.0, 0.55, 0.6, toon(0x3a6a34), [X(-60 + i * 3), 0.27, Z(-2.6)], scene, 2);
  for (const x of [-8, 6, 20]) { cyl(0.06, 0.08, 3.4, toon(0x2a3a2a), [X(x), 1.7, Z(-2.0)], scene, 8); tbox(0.32, 0.45, 0.32, toon(0xfff2c0, null, { emissive: 0x6a5a30 }), [X(x), 3.6, Z(-2.0)], scene, 1); }
  const tw = new THREE.Group(); tw.position.set(X(30), 0, Z(-160)); scene.add(tw);
  const tm = toon(0x7a5a40);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = tbox(3, 40, 3, tm, [sx * 10, 18, sz * 10], tw, 4); l.rotation.z = -sx * 0.22; l.rotation.x = sz * 0.22; }
  tbox(22, 2, 22, tm, [0, 34, 0], tw, 4); tbox(10, 50, 10, tm, [0, 60, 0], tw, 4); tbox(14, 2, 14, tm, [0, 60, 0], tw, 4); add(new THREE.ConeGeometry(5, 30, 4), tm, [0, 98, 0], tw).rotation.y = Math.PI / 4;
}
// ---- archive ARC: tall shelves with file boxes ----
{ const { ARC } = S; const [X, Z] = room(ARC, 8, 6, 3.6, toon(0xffffff, texOf(PT.plainWall('#b8a888'))), toon(0xffffff, texOf(PT.planks('#6a4a2a', 8))));
  for (const sx of [-2.4, 2.4]) { tbox(1.8, 3.2, 0.5, toon(0x5a3a22), [X(sx), 1.6, Z(-2.6)], scene, 1);
    for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) tbox(0.3, 0.42, 0.4, toon([0xb8a070, 0x9a8a6a, 0xc8b080][(i + r) % 3]), [X(sx - 0.68 + i * 0.34), 0.3 + r * 0.6, Z(-2.45)], scene, 1); }
  add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), [X(0), 3.2, Z(-1)], scene, { cast: false });
}
// ---- Hanoi sewer SEW: brick vault along z, water channel, stone ledges, light shafts ----
{ const { SEW } = S, X = (x) => SEW[0] + x, Z = (z) => SEW[2] + z;
  const vg = new THREE.CylinderGeometry(2.3, 2.3, 40, 24, 1, true, Math.PI / 2, Math.PI); vg.rotateX(Math.PI / 2);
  const uv = vg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 14);
  const bm = toon(0xffffff, texOf(PT.brick('#7a4a3a'))); bm.side = THREE.DoubleSide;
  add(vg, bm, [X(0), 0.4, Z(-15)], scene, { cast: false });
  for (const sx of [-1, 1]) tbox(0.3, 0.6, 40, bm, [X(sx * 2.3), 0.1, Z(-15)], scene, 1);
  ground(1.3, 40, PT.sea ? PT.sea() : PT.gravel(), 2, [X(0), Z(-15)], 0.06).material.color.set(0x5a7a5a);
  for (const sx of [-1, 1]) tbox(0.85, 0.32, 40, toon(0xffffff, texOf(PT.stone('#8a8478'))), [X(sx * 1.08), 0.16, Z(-15)], scene, 1.5);
  for (let i = 0; i < 4; i++) { const z = Z(-3 - i * 8); add(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 16), new THREE.MeshBasicMaterial({ color: 0xfff4c8 }), [X(0), 2.68, z], scene, { cast: false });
  }
  for (let i = 0; i < 5; i++) { const p = cyl(0.18, 0.18, 0.9, toon(0x4a4a4e), [X(i % 2 ? 2.0 : -2.0), 1.1, Z(-2 - i * 6)], scene, 10); p.rotation.z = Math.PI / 2; }
}
// alley crate for the snip shot
tbox(0.7, 0.85, 0.55, toon(0xffffff, texOf(PT.planks('#8a6a40', 4))), [12.35, 0.425, -0.1], scene, 1);
// ---- outskirts FARM: rice paddies, bamboo pens full of rats, thatched huts, palms ----
{ const { FARM } = S, X = (x) => FARM[0] + x, Z = (z) => FARM[2] + z;
  ground(30, 14, PT.dirt(), 3, [X(0), Z(-2)], 0.012);
  const pad = toon(0x6a9a6a);
  for (let i = 0; i < 12; i++) { const px = X(-30 + (i % 6) * 10), pz = Z(-14 - Math.floor(i / 6) * 9); ground(9, 8, PT.field(), 3, [px, pz], 0.01); }
  const bam = toon(0xb8a050), bam2 = toon(0x9a8a40);
  const pen = (x, z, w, d) => { const n = Math.round(w / 0.3), m = Math.round(d / 0.3);
    for (let i = 0; i <= n; i++) { cyl(0.04, 0.04, 0.7, i % 2 ? bam : bam2, [X(x - w / 2 + i * w / n), 0.35, Z(z - d / 2)], scene, 5); }
    for (let i = 0; i <= m; i++) for (const sx of [-1, 1]) cyl(0.04, 0.04, 0.7, i % 2 ? bam : bam2, [X(x + sx * w / 2), 0.35, Z(z - d / 2 + i * d / m)], scene, 5);
    for (const y of [0.25, 0.55]) { tbox(w, 0.05, 0.05, bam2, [X(x), y, Z(z - d / 2)], scene, 1); for (const sx of [-1, 1]) tbox(0.05, 0.05, d, bam2, [X(x + sx * w / 2), y, Z(z)], scene, 1); } };
  pen(0, -2.6, 3.4, 2.0); pen(-4.2, -3.4, 3.0, 2.0); pen(4.2, -3.4, 3.0, 2.0); pen(-2.2, -7.0, 3.0, 2.0); pen(2.6, -7.0, 3.0, 2.0);
  const th = toon(0xffffff, texOf(thatch()));
  for (const [x, z] of [[-7.5, -9], [7.5, -9.5]]) { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); scene.add(g);
    tbox(3.2, 2.0, 2.6, toon(0xffffff, texOf(PT.planks('#8a6a40', 6))), [0, 1.0, 0], g, 2); gableRoof(g, 4.2, 3.6, 2.0, th, 1.8); tbox(0.8, 1.4, 0.05, toon(0x3a2418), [0, 0.7, 1.32], g, 1); }
  const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); scene.add(g); const tr = cyl(0.12, 0.18, h, toon(0x7a5a3a), [0, h / 2, 0], g, 7); tr.rotation.z = 0.08;
    for (let i = 0; i < 7; i++) { const l = add(new THREE.ConeGeometry(0.35, 2.4, 4), toon(i % 2 ? 0x3a7a3a : 0x4a8a3a), [0.2, h, 0], g); l.rotation.set(0.0, i * 0.9, 1.9); l.translateY(1.0); } };
  for (const [x, z, h] of [[-10, -6, 5], [10.5, -5, 5.5], [-13, -12, 6], [13, -13, 5.2], [0, -16, 6]]) palm(x, z, h);
}
// ---- ministry MIN (2013): pale walls, big window, modern desk with laptop, plant ----
{ const { MIN } = S; const [X, Z] = room(MIN, 9, 6, 3.4, toon(0xffffff, texOf(PT.plainWall('#eceae4'))), toon(0xffffff, texOf(PT.planks('#c8b496', 8))));
  tbox(2.6, 0.06, 1.0, toon(0xf4f4f0), [X(0.1), 0.85, Z(-1.0)], scene, 1);
  for (const x of [-1.1, 1.3]) tbox(0.06, 0.85, 0.9, toon(0x3a3a42), [X(x), 0.42, Z(-1.0)], scene, 1);
  tbox(0.5, 0.02, 0.35, toon(0x3a3a42), [X(0.9), 0.89, Z(-1.2)], scene, 1); const lap = tbox(0.5, 0.34, 0.02, toon(0x2a2a32), [X(0.9), 1.05, Z(-1.38)], scene, 1); lap.rotation.x = -0.2;
  tbox(3.2, 2.0, 0.05, toon(0xcfe4f4, null, { emissive: 0x5a6a7a }), [X(-0.2), 2.0, Z(-2.88)], scene, 1);
  for (const x of [-1.8, -0.2, 1.4]) tbox(0.08, 2.0, 0.08, toon(0xe8e8e4), [X(x), 2.0, Z(-2.84)], scene, 1);
  cyl(0.22, 0.18, 0.45, toon(0xe8e4dc), [X(3.0), 0.22, Z(-2.2)], scene, 10); const pl = add(new THREE.SphereGeometry(0.5, 10, 8), toon(0x4a8a4a), [X(3.0), 0.95, Z(-2.2)]); pl.scale.y = 1.4;
}
const fxDraw = { speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)], year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)],
  spark: [300, 300, (p, t) => C.drawSpark(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], confetti: [400, 400, (p, t, a) => C.drawConfetti(p, t, a)],
  bike: [800, 800, (p, t, a) => C.drawBike(p, t, a)], horse: [900, 800, (p, t, a) => C.drawHorse(p, t, a)], ordo: [420, 560, (p, t, a) => C.drawOrdo(p, t, a)], zz: [200, 200, (p, t) => C.drawZ(p, t)], dust: [200, 200, (p) => C.drawDust(p)], rat: [400, 260, (p, t, a) => C.drawRatS(p, t, a)], tails: [500, 320, (p, t, a) => C.drawTails(p, t, a)], poster: [420, 560, (p, t, a) => C.drawPoster(p, t, a)], coin: [200, 200, (p, t, a) => C.drawCoin(p, t, a)], mark: [200, 300, (p, t, a) => C.drawMark(p, t, a)], stamp: [600, 320, (p, t, a) => C.drawStampT(p, t, a)], heart: [200, 200, (p) => C.drawHeart(p)] };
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
