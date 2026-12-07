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

// ---------- world: Alton, Illinois. Schoolyard (YARD at origin), nursery (ROOM), hallway + stairs (HALL), scout camp (CAMP), street with height board + door (STREET) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const dirtCv = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#b89a6a'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 60; i++) g.fillRect(R(i) * 128, R(i + 30) * 128, 5, 3); return c; };
const slabCv = () => { const [c, g] = PT.canvas(128, 128); g.fillStyle = '#c8c0b0'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#9a9284'; g.fillRect(0, 0, 128, 3); g.fillRect(0, 0, 3, 128); return c; };
ground(3000, 3000, PT.grass(), 10, [0, 0], 0);
const W0 = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const Yd = W0(S.YARD), Rm = W0(S.ROOM), Hl = W0(S.HALL), Cp = W0(S.CAMP), St = W0(S.STREET);
// background: pines + hills
const pineMats = [toon(0x2f6a44), toon(0x3a7a4e), toon(0x2a5e3e)], trunk = toon(0x6a4a30);
const pine = (x, z, s = 1, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.25, 0.35, 3, trunk, [0, 1.5, 0], g, 7);
  for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(2.4 - k * 0.5, 2.8, 9), pineMats[(i + k) % 3], [0, 3 + k * 1.7, 0], g);
};
const oak = (x, z, s = 1, i = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  cyl(0.28, 0.4, 3.2, trunk, [0, 1.6, 0], g, 8);
  for (let k = 0; k < 4; k++) add(new THREE.IcosahedronGeometry(1.5 + R(i + k) * 0.5, 1), pineMats[(i + k) % 3], [(R(i * 3 + k) - 0.5) * 2.4, 4 + R(i + k * 7) * 1.2, (R(i * 5 + k) - 0.5) * 1.6], g);
};
for (let i = 0; i < 16; i++) {
  const a = Math.PI + (i / 15) * Math.PI, r = 420 + R(i * 3) * 120, s = 90 + R(i * 7) * 80;
  const h = add(new THREE.SphereGeometry(1, 20, 10), toon([0x4f7a5a, 0x5a8462, 0x46704e][i % 3]), [Math.cos(a) * r, -s * 0.06, Math.sin(a) * r * 0.6 - 100], scene, { cast: false });
  h.scale.set(s, s * (0.2 + R(i * 2) * 0.1), s * 0.7);
}
const winMat = toon(0x2b3240);
// --- schoolyard: brick schoolhouse with bell tower
{ ground(26, 14, dirtCv(), 4, [S.YARD[0], S.YARD[2] - 1], 0.01);
  const g = new THREE.Group(); g.position.set(...Yd(0, 0, -7.5)); scene.add(g);
  tbox(16, 5.6, 6, toon(0xffffff, texOf(PT.brick())), [0, 2.8, 0], g, 2.5);
  for (const s of [-1, 1]) { const r = tbox(17, 0.22, 4.0, toon(0x4a4a5a), [0, 6.6, s * 1.6], g, 2); r.rotation.x = s * 0.62; }
  const gab = new THREE.Shape(); gab.moveTo(-3, 0); gab.lineTo(3, 0); gab.lineTo(0, 1.8); gab.closePath();
  tbox(2.2, 2.6, 2.2, toon(0xf0e8d8), [0, 7.4, 0.6], g, 1); add(new THREE.ConeGeometry(1.8, 1.8, 4), toon(0x4a4a5a), [0, 9.6, 0.6], g).rotation.y = Math.PI / 4;
  tbox(1.4, 2.4, 0.12, toon(0x6a3a22), [0, 1.2, 3.02], g, 1);
  for (const xx of [-5.6, -3.2, 3.2, 5.6]) { tbox(1.2, 1.6, 0.1, winMat, [xx, 2.4, 3.02], g, 1); tbox(1.4, 0.14, 0.2, toon(0xf0e8d8), [xx, 1.55, 3.05], g, 1); }
  const [sc, sg] = PT.canvas(512, 128); sg.fillStyle = '#f4ecd8'; sg.fillRect(0, 0, 512, 128); sg.fillStyle = '#3a2a1e'; sg.font = 'bold 64px Georgia, serif'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText('SCHOOL', 256, 68);
  add(new THREE.PlaneGeometry(3.2, 0.8), toon(0xffffff, texOf(sc)), [0, 4.3, 3.04], g, { cast: false });
  oak(S.YARD[0] - 9, S.YARD[2] - 3, 1.1, 1); oak(S.YARD[0] + 10, S.YARD[2] - 2, 1.2, 2);
  for (let i = 0; i < 20; i++) { const x = (R(i * 5) - 0.5) * 120, z = -30 - R(i * 9) * 60; if (Math.abs(x) < 12) continue; pine(S.YARD[0] + x, S.YARD[2] + z, 1.1 + R(i), i); }
}
// --- nursery
{ const g = new THREE.Group(); g.position.set(...S.ROOM); scene.add(g);
  const wall = toon(0xffffff, texOf(PT.plainWall('#e8d8b8'))), floor = toon(0xffffff, texOf(PT.planks('#9a6a40', 8)));
  tbox(9, 0.1, 8, floor, [0, 0.05, 0], g, 2);
  tbox(9, 3.6, 0.2, wall, [0, 1.8, -3.2], g, 2.5); tbox(0.2, 3.6, 8, wall, [-4.5, 1.8, 0.8], g, 2.5); tbox(0.2, 3.6, 8, wall, [4.5, 1.8, 0.8], g, 2.5);
  tbox(1.4, 1.5, 0.06, toon(0x9ac8e8), [1.9, 2.0, -3.08], g, 1);
  for (const s of [-1, 1]) tbox(0.45, 2.0, 0.08, toon(0xd8a0b0), [1.9 + s * 0.9, 2.0, -3.02], g, 1);
  const [cc, cg] = PT.canvas(256, 320); cg.fillStyle = '#f8f4ea'; cg.fillRect(0, 0, 256, 320); cg.fillStyle = '#c8303a'; cg.fillRect(0, 0, 256, 90);
  cg.fillStyle = '#ffffff'; cg.font = 'bold 66px Georgia, serif'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('1918', 128, 50);
  cg.fillStyle = '#3a2a2a'; cg.font = 'bold 30px Georgia, serif'; cg.fillText('FEBRUARY', 128, 120);
  cg.font = '24px Georgia, serif'; for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { const d = r * 7 + k + 1; cg.fillStyle = d === 22 ? '#c8303a' : '#3a2a2a'; cg.fillText(String(d), 26 + k * 34, 165 + r * 40); }
  cg.strokeStyle = '#c8303a'; cg.lineWidth = 4; cg.beginPath(); cg.arc(26 + 0 * 34, 165 + 3 * 40, 17, 0, 6.3); cg.stroke();
  add(new THREE.PlaneGeometry(0.8, 1.0), toon(0xffffff, texOf(cc)), [-0.75, 2.55, -3.08], g, { cast: false });
  // cradle on rockers (baby is a card inside)
  const wood = toon(0xb07a46), dk = toon(0x7a4a2a);
  tbox(1.1, 0.42, 0.62, wood, [0, 0.55, -1.2], g, 1);
  tbox(1.0, 0.06, 0.52, toon(0xf4f0e8), [0, 0.74, -1.2], g, 1);
  tbox(0.08, 0.7, 0.62, dk, [-0.58, 0.68, -1.2], g, 1); tbox(0.08, 0.7, 0.62, dk, [0.58, 0.68, -1.2], g, 1);
  for (const zz of [-0.32, 0.32]) { const rk = add(new THREE.TorusGeometry(0.9, 0.04, 6, 20, 1.2), dk, [0, 1.12, -1.2 + zz], g); rk.rotation.z = -Math.PI / 2 - 0.6; }
  tbox(1.4, 0.8, 0.5, toon(0x8a5a34), [-3.2, 0.4, -2.7], g, 1); // dresser
  tbox(1.2, 0.08, 1.8, toon(0xc84a4a), [2.2, 0.06, -0.8], g, 1); // rug
}
// --- hallway with door frame (height marks) and staircase
const stairY = (x) => Math.max(0, Math.min(12, Math.floor((x - 0.6) / 0.32) + 1)) * 0.22;
{ const g = new THREE.Group(); g.position.set(...S.HALL); scene.add(g);
  const wall = toon(0xffffff, texOf(PT.plainWall('#d8e0c8'))), floor = toon(0xffffff, texOf(PT.planks('#8a5a34', 8)));
  tbox(14, 0.1, 8, floor, [1, 0.05, 0], g, 2);
  tbox(14, 8, 0.2, wall, [1, 4, -2.9], g, 2.5); tbox(0.2, 8, 8, wall, [-6, 4, 1], g, 2.5);
  // door frame on the left with a dark doorway
  const fr = toon(0xf4efe4);
  tbox(1.0, 2.2, 0.06, toon(0x3a2a24), [-2.2, 1.1, -2.77], g, 1);
  tbox(0.16, 2.35, 0.16, fr, [-2.78, 1.17, -2.7], g, 1); tbox(0.16, 2.35, 0.16, fr, [-1.62, 1.17, -2.7], g, 1); tbox(1.32, 0.16, 0.16, fr, [-2.2, 2.35, -2.7], g, 1);
  // staircase rising to +x (treads 0.32 deep, 0.22 high), stringer, banister on the far (wall) side only
  const tread = toon(0xa06a3a), riser = toon(0xf0e8d8);
  for (let k = 1; k <= 12; k++) { const x0 = 0.6 + (k - 1) * 0.32; tbox(0.32, 0.22 * k, 1.3, k % 2 ? tread : toon(0x9a6436), [x0 + 0.16, 0.11 * k, -2.0], g, 1); tbox(0.02, 0.2, 1.3, riser, [x0 + 0.01, 0.22 * k - 0.1, -1.99], g, 1); }
  tbox(5.0, 2.8, 0.2, toon(0xf0e8d8), [7.0, 1.4, -2.0], g, 2);
  // picture frames
  for (const [x, y] of [[-4.2, 2.0], [-0.6, 2.4]]) { tbox(0.8, 0.6, 0.05, toon(0x7a4a2a), [x, y, -2.78], g, 1); tbox(0.6, 0.42, 0.06, toon(0x9ac0a0), [x, y, -2.76], g, 1); }
}
// --- scout camp: tents, campfire ring, pines
{ const c = S.CAMP; ground(16, 12, dirtCv(), 4, [c[0], c[2] - 1], 0.01);
  const tent = (x, z, ry, col) => { const g = new THREE.Group(); g.position.set(c[0] + x, 0, c[2] + z); g.rotation.y = ry; scene.add(g);
    const sh = new THREE.Shape(); sh.moveTo(-1.3, 0); sh.lineTo(1.3, 0); sh.lineTo(0, 1.9); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.6, bevelEnabled: false }); geo.translate(0, 0, -1.3);
    add(geo, [toon(col), toon(col)], [0, 0, 0], g);
    const fl = new THREE.Shape(); fl.moveTo(-0.5, 0); fl.lineTo(0.5, 0); fl.lineTo(0, 1.3); fl.closePath(); add(new THREE.ShapeGeometry(fl), toon(0x3a3020), [0, 0.01, 1.31], g, { cast: false }); };
  tent(-3.6, -3.0, 0.35, 0xd8c8a0); tent(3.8, -3.4, -0.3, 0xc8b890); tent(0.2, -6.0, 0, 0xd0c098);
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; add(new THREE.DodecahedronGeometry(0.14, 0), toon(0x8a8478), [c[0] + Math.cos(a) * 0.45, 0.08, c[2] + 0.9 + Math.sin(a) * 0.45]); }
  for (let i = 0; i < 26; i++) { const x = (R(i * 13) - 0.5) * 60, z = -9 - R(i * 7) * 30; pine(c[0] + x, c[2] + z, 0.9 + R(i * 2) * 0.7, i); }
  pine(c[0] - 7, c[2] + 1, 1.1, 3); pine(c[0] + 7.5, c[2] - 0.5, 1.0, 4);
}
// --- street: clapboard houses, sidewalk, height board, door
const boardMeshes = [];
{ const c = S.STREET;
  ground(80, 3, slabCv(), 1.5, [c[0], c[2] - 0.5], 0.012);
  ground(80, 8, dirtCv(), 4, [c[0], c[2] + 5], 0.01);
  const house = (x, w, col, roof, i) => { const g = new THREE.Group(); g.position.set(c[0] + x, 0, c[2] - 6); scene.add(g);
    tbox(w, 6.2, 8, toon(0xffffff, texOf(PT.weatherboard(col))), [0, 3.1, 0], g, 2);
    for (const s of [-1, 1]) { const r = tbox(w + 0.6, 0.22, 4.8, toon(roof), [0, 7.3, s * 2.0], g, 2); r.rotation.x = s * 0.6; }
    for (const xx of [-w / 2 + 1.3, w / 2 - 1.3]) { tbox(1.0, 1.3, 0.1, winMat, [xx, 4.6, 4.02], g, 1); tbox(1.2, 0.12, 0.16, toon(0xf4f0e8), [xx, 3.9, 4.05], g, 1); }
    return g; };
  const hA = house(-1, 7, '#e8dcc0', 0x5a4a5a, 0); house(7.6, 7, '#c8d8e0', 0x6a3a32, 1); house(-9.4, 7, '#e8c8a8', 0x4a4a5a, 2); house(16, 7, '#d8e0c0', 0x5a4a5a, 3); house(-17.8, 7, '#e0d0d8', 0x6a3a32, 4);
  // door of house A (x = 1.4): dark opening, frame, lintel at 2.13 m
  const fr = toon(0xf4f0e8);
  tbox(1.0, 2.13, 0.06, toon(0x2a2024), [2.4, 1.065, 4.02], hA, 1);
  tbox(0.14, 2.27, 0.14, fr, [1.83, 1.13, 4.06], hA, 1); tbox(0.14, 2.27, 0.14, fr, [2.97, 1.13, 4.06], hA, 1); tbox(1.28, 0.16, 0.16, fr, [2.4, 2.21, 4.06], hA, 1);
  tbox(1.4, 0.12, 0.5, toon(0xc8c0b0), [2.4, 0.06, 4.25], hA, 1);
  // ground-floor window of house A (left)
  tbox(1.0, 1.3, 0.1, winMat, [-2.9, 1.7, 4.02], hA, 1);
  // height board (feet 1..9), on the wall at x = -0.6
  const [bc, bg] = PT.canvas(256, 768);
  bg.fillStyle = '#f4ecd4'; bg.fillRect(0, 0, 256, 768); bg.strokeStyle = '#7a5a3a'; bg.lineWidth = 10; bg.strokeRect(5, 5, 246, 758);
  const H_M = 3.05, ftPx = 768 * 0.3048 / H_M;
  bg.fillStyle = '#3a2a1e'; bg.textAlign = 'left'; bg.textBaseline = 'middle';
  for (let k = 1; k <= 9; k++) { const y = 768 - k * ftPx; bg.fillRect(5, y - 3, 110, 6); bg.font = 'bold 44px Georgia, serif'; bg.fillText(k + ' FT', 128, y); for (let j = 1; j < 4; j++) bg.fillRect(5, y + j * ftPx / 4 - 1.5, 50, 3); }
  const bm = add(new THREE.PlaneGeometry(1.0, H_M), toon(0xffffff, texOf(bc)), [c[0] - 0.6, H_M / 2, c[2] - 1.95], scene, { cast: false }); boardMeshes.push(bm);
  oak(c[0] + 11.5, c[2] - 0.5, 0.9, 5); oak(c[0] - 13.5, c[2] - 0.8, 1.0, 6);
  // lamp post
  cyl(0.06, 0.08, 3.6, toon(0x2a2a30), [c[0] + 5.0, 1.8, c[2] + 0.6], scene, 8); add(new THREE.SphereGeometry(0.22, 10, 8), toon(0xffe8a0), [c[0] + 5.0, 3.7, c[2] + 0.6]);
  for (let i = 0; i < 16; i++) { const x = (R(i * 11) - 0.5) * 140, z = -30 - R(i * 3) * 40; pine(c[0] + x, c[2] + z, 1.1 + R(i), i); }
}
const clouds = [];
for (let i = 0; i < 12; i++) {
  const t = texOf(PT.cloud(i + 1)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(200, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, fog: false, depthWrite: false }));
  const a = (i / 12) * Math.PI * 2 + R(i) * 0.3; m.position.set(Math.cos(a) * 900, 260 + R(i * 3) * 200, Math.sin(a) * 900); m.scale.setScalar(1.0 + R(i * 5)); m.renderOrder = -5; ND(m, 'hide'); scene.add(m); clouds.push(m);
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

const fxDraw = { stars: [420, 240, (p, t) => C.fxStars(p, t)], puff: [300, 300, (p, t) => C.fxPuff(p, t)], baby: [300, 260, (p, t, a) => C.drawBaby(p, t, a)], mark: [220, 60, (p, t, a) => C.drawMark(p, t, a)], gland: [600, 600, (p, t, a) => C.drawGland(p, t, a)], pin: [300, 140, (p) => C.drawPin(p)], plus: [200, 200, (p) => C.drawPlus(p)], fire: [300, 400, (p, t) => C.drawFire(p, t)] };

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
  winMat.color.set(ws.night ? 0xffd27a : 0x2b3240);
  // actors
  const seen = new Set();
  for (const a of S.actorsAt(f)) {
    seen.add(a.id);
    if (a.kind === 'fx') {
      const [cw, ch, fn] = fxDraw[a.fx];
      const cc = getCard(a.id, 'fx', cw, ch, a.size);
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.rot ?? 0, a.awake ?? 0, a.col ?? '']);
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
