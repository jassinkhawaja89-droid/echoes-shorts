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

// ---------- world: Salone dei Cinquecento (HALL at origin), Florence piazza (CITY) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
ground(3000, 3000, PT.grass(), 6, [0, 0], -0.02);
// ---- mural painter: sketch -> paint reveal -> melt of the upper half -> Vasari's fresco wipe ----
const MW = 1024, MH = 768;
const [muralCv, mg] = cvs(MW, MH), [srcCv, sg] = cvs(MW, MH), [vasCv, vg] = cvs(MW, MH);
const horse = (g, x, y, s, col, rear, flip) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.rotate(rear ? -0.35 : 0);
  g.lineWidth = 6; g.strokeStyle = '#2a1a14'; g.fillStyle = col;
  const E = (cx, cy, rx, ry, r = 0) => { g.beginPath(); g.ellipse(cx, cy, rx, ry, r, 0, 6.283); g.fill(); g.stroke(); };
  for (const [lx, a] of [[-50, 0.3], [-30, -0.2], [40, 0.25], [60, -0.3]]) { g.beginPath(); g.moveTo(lx, 20); g.lineTo(lx + 40 * Math.sin(a), 95); g.lineWidth = 16; g.stroke(); g.lineWidth = 6; }
  E(0, 0, 80, 40); E(70, -50, 22, 50, 0.6); E(105, -85, 34, 18, 0.4);
  g.beginPath(); g.moveTo(-78, -10); g.quadraticCurveTo(-120, 10, -110, 60); g.lineWidth = 10; g.stroke();
  g.fillStyle = '#2a1a14'; g.beginPath(); g.arc(112, -92, 5, 0, 6.3); g.fill(); g.restore(); };
const rider = (g, x, y, s, col, flag) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 6; g.strokeStyle = '#2a1a14';
  g.fillStyle = col; g.beginPath(); g.ellipse(0, -40, 26, 40, 0, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = '#e8b890'; g.beginPath(); g.arc(0, -100, 24, 0, 6.3); g.fill(); g.stroke();
  g.fillStyle = '#8a8a96'; g.beginPath(); g.arc(0, -108, 25, Math.PI, 0); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(20, -50); g.lineTo(60, -190); g.lineWidth = 7; g.stroke();
  if (flag) { g.fillStyle = flag; g.beginPath(); g.moveTo(58, -186); g.lineTo(130, -170); g.lineTo(64, -140); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.restore(); };
const drawBattle = (g, sketch) => {
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, MW, MH);
  if (!sketch) { const gr = g.createLinearGradient(0, 0, 0, MH); gr.addColorStop(0, '#d8a060'); gr.addColorStop(0.55, '#e8c890'); gr.addColorStop(1, '#a8804a'); g.fillStyle = gr; g.fillRect(0, 0, MW, MH);
    g.fillStyle = 'rgba(240,220,180,.6)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(80 + i * 115, 560 + 30 * Math.sin(i), 90, 40, 0, 0, 6.3); g.fill(); } }
  const C = sketch ? null : 1;
  const col = (c) => (C ? c : 'rgba(0,0,0,0)');
  g.save(); if (sketch) g.globalAlpha = 0.9;
  horse(g, 300, 260, 1.5, col('#7a4a2a'), true, false); rider(g, 300, 220, 1.2, col('#c8322e'), col('#f0c030'));
  horse(g, 720, 270, 1.5, col('#f0ece4'), true, true); rider(g, 720, 225, 1.2, col('#2a4a9a'), col('#f4f0e6'));
  horse(g, 170, 600, 1.1, col('#3a2a24'), false, false); rider(g, 170, 570, 0.9, col('#3a6a3a'), null);
  horse(g, 860, 610, 1.1, col('#a8703a'), false, true); rider(g, 860, 580, 0.9, col('#c8822e'), null);
  horse(g, 510, 620, 1.2, col('#d8c8b0'), true, false); rider(g, 510, 585, 1.0, col('#8a2a5a'), col('#2a4a9a'));
  g.restore();
  g.lineWidth = 14; g.strokeStyle = '#6a4a2a'; g.strokeRect(7, 7, MW - 14, MH - 14);
};
const drawVasari = (g) => {
  const gr = g.createLinearGradient(0, 0, 0, MH); gr.addColorStop(0, '#7ab0d8'); gr.addColorStop(0.6, '#cfe2ea'); gr.addColorStop(1, '#8aa86a'); g.fillStyle = gr; g.fillRect(0, 0, MW, MH);
  g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(100 + i * 170, 90 + 30 * (i % 2), 80, 30, 0, 0, 6.3); g.fill(); }
  g.fillStyle = '#b8a888'; for (let i = 0; i < 7; i++) g.fillRect(560 + i * 50, 330 - (i % 3) * 30, 40, 120 + (i % 3) * 30);
  g.fillStyle = '#c8503a'; g.beginPath(); g.arc(700, 330, 60, Math.PI, 0); g.fill();
  for (let i = 0; i < 6; i++) { const x = 90 + i * 85, y = 620; g.fillStyle = ['#2a4a9a', '#c8322e', '#e8c040', '#3a6a3a', '#8a2a5a', '#f0ece4'][i];
    g.lineWidth = 5; g.strokeStyle = '#2a1a14'; g.beginPath(); g.ellipse(x, y - 60, 24, 60, 0, 0, 6.3); g.fill(); g.stroke();
    g.fillStyle = '#e8b890'; g.beginPath(); g.arc(x, y - 135, 20, 0, 6.3); g.fill(); g.stroke(); }
  horse(g, 820, 600, 1.1, '#f0ece4', true, true);
  g.lineWidth = 22; g.strokeStyle = '#c8a040'; g.strokeRect(11, 11, MW - 22, MH - 22);
};
drawBattle(sg, false); drawVasari(vg);
const [sketchCv, kg] = cvs(MW, MH); drawBattle(kg, true);
const R2 = (i) => R(i * 1.7 + 0.3);
let muralKey = '';
const paintMural = (m) => {
  const key = [m.paint, m.melt, m.vas].map((v) => q(v, 60)).join('|'); if (key === muralKey) return; muralKey = key;
  const g = mg; g.drawImage(sketchCv, 0, 0);
  if (m.paint > 0) { const x1 = MW * m.paint; g.save(); g.beginPath(); g.rect(0, 0, x1, MH); g.clip(); g.drawImage(srcCv, 0, 0); g.restore();
    if (m.paint < 1) { g.fillStyle = 'rgba(200,60,40,.9)'; g.fillRect(x1 - 6, 0, 12, MH); } }
  if (m.melt > 0) { const top = MH * 0.5, k = m.melt;
    g.fillStyle = '#efe2c4'; g.fillRect(14, 14, MW - 28, top - 14);
    const SW = 16;
    for (let x = 14, i = 0; x < MW - 14; x += SW, i++) { const d = k * (40 + 180 * R2(i)); g.drawImage(srcCv, x, 14, SW, top - 14, x, 14 + d, SW, top - 14); }
    for (let i = 0; i < 46; i++) { const x = 30 + R2(i * 5) * (MW - 60), len = k * (120 + 300 * R2(i * 3)), w = 6 + 10 * R2(i * 7); const c = ['#c8322e', '#7a4a2a', '#2a4a9a', '#f0c030', '#d8a060', '#3a2a24'][i % 6];
      g.fillStyle = c; g.fillRect(x - w / 2, top * 0.6, w, len + top * 0.4); g.beginPath(); g.arc(x, top + len, w * 0.8, 0, 6.3); g.fill(); }
  }
  if (m.vas > 0) { const x1 = MW * m.vas; g.save(); g.beginPath(); g.rect(0, 0, x1, MH); g.clip(); g.drawImage(vasCv, 0, 0); g.restore(); if (m.vas < 1) { g.fillStyle = 'rgba(122,176,216,.95)'; g.fillRect(x1 - 6, 0, 12, MH); } }
  muralTex.needsUpdate = true;
};
const muralTex = new THREE.CanvasTexture(muralCv); muralTex.colorSpace = THREE.SRGBColorSpace; muralTex.anisotropy = 8;
const HALL = S.HALL;
{ const X = (x) => HALL[0] + x, Z = (z) => HALL[2] + z;
  const tile = (() => { const [c, g] = cvs(256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#b86a44' : '#c87a50'; g.fillRect(x * 64, y * 64, 64, 64); } g.strokeStyle = '#7a4a30'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(256, i * 64); g.stroke(); } return c; })();
  ground(22, 14, tile, 2, [X(0), Z(1)], 0.004);
  const wall = toon(0xffffff, texOf(PT.plainWall('#e8dcc0')));
  tbox(22, 9, 0.3, wall, [X(0), 4.5, Z(-3.15)], scene, 3, { cast: false });
  tbox(22, 9, 0.3, wall, [X(0), 4.5, Z(5.6)], scene, 3, { cast: false });
  for (const s of [-1, 1]) tbox(0.3, 9, 9, wall, [X(s * 11), 4.5, Z(1.2)], scene, 3, { cast: false });
  // coffered ceiling
  const cof = (() => { const [c, g] = cvs(256, 256); g.fillStyle = '#c8a040'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5a3a24'; g.fillRect(24, 24, 208, 208); g.fillStyle = '#7a5030'; g.fillRect(44, 44, 168, 168); g.fillStyle = '#e8c860'; g.beginPath(); g.arc(128, 128, 30, 0, 6.3); g.fill(); return c; })();
  tbox(22, 0.3, 9, toon(0xffffff, texOf(cof)), [X(0), 9.0, Z(1.2)], scene, 2, { cast: false });
  // mural on the back wall (8 x 6, bottom at 0.5 m)
  const mural = add(new THREE.PlaneGeometry(8, 6), toon(0xffffff, muralTex), [X(0), 3.5, Z(-2.98)], scene, { cast: false });
  // gilded frame strip + cornice
  tbox(22, 0.35, 0.5, toon(0xc8a040), [X(0), 7.2, Z(-2.85)], scene, 1, { cast: false });
  // scaffold posts at the sides of the mural
  const wd = toon(0x8a5a34);
  for (const x of [-4.4, 4.4]) { tbox(0.14, 7, 0.14, wd, [X(x), 3.5, Z(-2.5)], scene, 1); tbox(0.14, 7, 0.14, wd, [X(x), 3.5, Z(-1.9)], scene, 1); }
  tbox(9.2, 0.1, 0.8, wd, [X(0), 6.7, Z(-2.2)], scene, 1, { cast: false });
  // tall windows on the side walls
  for (const s of [-1, 1]) for (const z of [-1, 2.5]) tbox(0.06, 3.2, 1.4, toon(0xbfe0f4, null, { emissive: 0x6a8aa0 }), [X(s * 10.83), 5.2, Z(z)], scene, 1);
  // Michelangelo's cartoon sketch on the opposite wall, facing -z
  const [mc, mcg] = cvs(512, 384); mcg.fillStyle = '#efe6d0'; mcg.fillRect(0, 0, 512, 384); mcg.strokeStyle = '#3a2a24'; mcg.lineWidth = 4;
  for (let i = 0; i < 7; i++) { const x = 50 + i * 68, y = 250 - (i % 2) * 30; mcg.beginPath(); mcg.arc(x, y - 90, 16, 0, 6.3); mcg.stroke(); mcg.beginPath(); mcg.moveTo(x, y - 74); mcg.lineTo(x + 6, y); mcg.moveTo(x - 24, y - 50); mcg.lineTo(x + 30, y - 66); mcg.moveTo(x + 6, y); mcg.lineTo(x - 14, y + 60); mcg.moveTo(x + 6, y); mcg.lineTo(x + 26, y + 58); mcg.stroke();
    mcg.beginPath(); mcg.moveTo(x - 30, y - 110 + 10 * (i % 3)); mcg.lineTo(x - 30, y - 60); mcg.stroke(); }
  mcg.lineWidth = 10; mcg.strokeStyle = '#6a4a2a'; mcg.strokeRect(5, 5, 502, 374);
  const mm = add(new THREE.PlaneGeometry(7, 5.25), toon(0xffffff, texOf(mc)), [X(0), 3.4, Z(5.43)], scene, { cast: false }); mm.rotation.y = Math.PI;
  // braziers: tripod + bowl of coals
  const iron = toon(0x3a3a42), coal = toon(0x5a2a1a, null, { emissive: 0x6a1a08 });
  for (const bx of S.BRAZ) { const g = new THREE.Group(); g.position.set(X(bx), 0, Z(S.BRZ)); scene.add(g);
    for (let i = 0; i < 3; i++) { const a = i * 2.094, leg = cyl(0.025, 0.025, 0.9, iron, [Math.cos(a) * 0.22, 0.42, Math.sin(a) * 0.22], g, 6); leg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); }
    const bowl = add(new THREE.CylinderGeometry(0.38, 0.2, 0.22, 16, 1, true), iron, [0, 0.85, 0], g); bowl.material.side = THREE.DoubleSide;
    cyl(0.34, 0.34, 0.04, coal, [0, 0.9, 0], g, 16); }
  // a paint table at the left
  tbox(1.2, 0.08, 0.6, wd, [X(-3.6), 0.8, Z(-1.3)], scene, 1);
  for (const [dx, dz] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) tbox(0.07, 0.8, 0.07, wd, [X(-3.6 + dx), 0.4, Z(-1.3 + dz)], scene, 1);
  for (const [dx, c] of [[-0.35, 0xc8322e], [-0.1, 0x2a4a9a], [0.15, 0xf0c030], [0.38, 0x7a4a2a]]) cyl(0.08, 0.09, 0.16, toon(c), [X(-3.6 + dx), 0.92, Z(-1.3)], scene, 10);
}
// ---- CITY: Florence piazza with Palazzo Vecchio and the cathedral dome ----
const CITY = S.CITY;
{ const X = (x) => CITY[0] + x, Z = (z) => CITY[2] + z;
  ground(60, 40, PT.cobble(), 2.5, [X(0), Z(0)], 0.004);
  const stone = toon(0xffffff, texOf(PT.stone('#b8a888'))), roof = toon(0xb8583a);
  const pv = new THREE.Group(); pv.position.set(X(-3), 0, Z(-9)); scene.add(pv);
  tbox(10, 14, 8, stone, [0, 7, 0], pv, 3);
  for (let x = -4.6; x <= 4.6; x += 0.92) tbox(0.55, 0.8, 0.5, stone, [x, 14.6, 4], pv, 1);
  tbox(2.6, 14, 2.6, stone, [1.5, 21, 1.5], pv, 3);
  tbox(3.4, 1.2, 3.4, stone, [1.5, 28.6, 1.5], pv, 2);
  for (let x = -1.4; x <= 1.4; x += 0.7) tbox(0.4, 0.7, 0.4, stone, [1.5 + x, 29.5, 3.1], pv, 1);
  const cone = add(new THREE.ConeGeometry(0.8, 3, 4), roof, [1.5, 31.4, 1.5], pv); cone.rotation.y = Math.PI / 4;
  add(new THREE.PlaneGeometry(1.4, 1.4), toon(0xffffff, texOf(PT.clockFace(10, 10))), [1.5, 24, 2.82], pv, { cast: false });
  for (let i = 0; i < 4; i++) for (const y of [4, 8.5, 12]) tbox(0.9, 1.6, 0.1, toon(0x2a2430), [-3.2 + i * 2.1, y, 4.02], pv, 1);
  tbox(1.8, 3.2, 0.1, toon(0x4a3020), [-0.5, 1.6, 4.03], pv, 1);
  // houses around the square
  const cols = ['#e8d4a8', '#d8b888', '#f0e0c0', '#e0c49a', '#d4a878'];
  for (let i = 0; i < 9; i++) { const x = i < 4 ? X(-24 + i * 5) : X(8 + (i - 4) * 5), h = 8 + R(i) * 5, w = 4.6, d = 6;
    const hs = toon(0xffffff, texOf(PT.facade(cols[i % 5]))); tbox(w, h, d, hs, [x, h / 2, Z(-10 - R(i * 3) * 2)], scene, 3);
    tbox(w + 0.4, 0.5, d + 0.4, roof, [x, h + 0.25, Z(-10 - R(i * 3) * 2)], scene, 1); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 9 + R(i + s) * 4, hs = toon(0xffffff, texOf(PT.facade(cols[(i + 2) % 5])));
    tbox(6, h, 4.6, hs, [X(s * 16), h / 2, Z(-4 + i * 5)], scene, 3); tbox(6.4, 0.5, 5, roof, [X(s * 16), h + 0.25, Z(-4 + i * 5)], scene, 1); }
  // cathedral dome far behind
  const dm = new THREE.Group(); dm.position.set(X(18), 0, Z(-40)); scene.add(dm);
  const drum = cyl(9, 9, 10, toon(0xe8dcc8), [0, 18, 0], dm, 8);
  const dome = add(new THREE.SphereGeometry(9, 8, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xc0583a), [0, 23, 0], dm); dome.scale.set(1, 1.35, 1);
  for (let i = 0; i < 8; i++) { const rb = tbox(0.5, 0.5, 0.5, toon(0xf4efe4), [0, 0, 0], dm, 1); rb.visible = false; }
  cyl(1.4, 1.6, 3, toon(0xf4efe4), [0, 36.6, 0], dm, 8); add(new THREE.ConeGeometry(1.3, 2.4, 8), toon(0xf4efe4), [0, 39.3, 0], dm);
  tbox(20, 14, 30, toon(0xffffff, texOf(PT.stone('#e8dcc8'))), [0, 7, 18], dm, 4);
}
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

const fxDraw = { flame: [300, 400, (p, t) => C.drawFlame(p, t)], glass: [300, 300, (p, t, a) => C.drawGlass(p, t, a)], oil: [300, 300, (p, t) => C.drawOil(p, t)], heat: [200, 300, (p, t) => C.drawHeat(p, t)],
  year: [360, 300, (p, t, a) => C.drawYear(p, t, a)], spark: [300, 300, (p, t) => C.drawSpark(p, t)], glint: [200, 200, (p, t) => C.drawGlint(p, t)], stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], speech: [600, 400, (p, t, a) => C.drawSpeech(p, t, a)] };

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
  paintMural(ws);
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
