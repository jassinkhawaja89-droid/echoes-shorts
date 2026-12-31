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

// ---------- world: committee room (COURT), kitchen (KITCH), Louisiana bayou (BAYOU) ----------
const ground = (w, d, cv, T, pos, y, parent = scene) => {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  return add(g, toon(0xffffff, texOf(cv, [w / T, d / T])), [pos[0], y, pos[1]], parent, { cast: false });
};
const labelPlane = (text, w, h, pos, parent = scene, bg = '#f4ecd4', fg = '#2a1e18') => {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.round(1024 * h / w); const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#2a1e18'; g.lineWidth = 14; g.strokeRect(7, 7, cv.width - 14, cv.height - 14);
  g.fillStyle = fg; g.font = `900 ${Math.round(cv.height * 0.5)}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cv.width / 2, cv.height / 2 + 4, cv.width - 40);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  return add(new THREE.PlaneGeometry(w, h), toon(0xffffff, tx), pos, parent, { cast: false });
};
ground(3000, 3000, PT.grass(), 8, [0, 0], -0.02);
const room = (B, w, d, h, wallMat, floorMat) => {
  const X = (x) => B[0] + x, Z = (z) => B[2] + z;
  tbox(w, 0.1, d + 2, floorMat, [X(0), -0.04, Z(1)], scene, 2);
  tbox(w, h, 0.2, wallMat, [X(0), h / 2, Z(-d / 2)], scene, 2);
  for (const s of [-1, 1]) tbox(0.2, h, d + 2, wallMat, [X(s * w / 2), h / 2, Z(1)], scene, 2);
  tbox(w, 0.2, d + 2, toon(0xe8e4dc), [X(0), h, Z(1)], scene, 2);
  return [X, Z];
};
// ---- committee room: wood panelling, raised bench on a dais, sign, flag-coloured bunting, window ----
{ const [X, Z] = room(S.COURT, 9, 7, 4.2, toon(0xffffff, texOf(PT.planks('#8a5a34', 8, true))), toon(0xffffff, texOf(PT.planks('#9a6a40', 8))));
  tbox(4.6, 0.5, 2.2, toon(0x6a4020), [X(0), 0.25, Z(-2.4)], scene, 1);
  tbox(4.4, 1.5, 0.9, toon(0xffffff, texOf(PT.planks('#6a3a1e', 6, true))), [X(0), 0.75, Z(-1.55)], scene, 1);
  tbox(4.6, 0.1, 1.0, toon(0x4a2a14), [X(0), 1.55, Z(-1.55)], scene, 1);
  for (let i = 0; i < 4; i++) tbox(0.45, 0.06, 0.35, toon(0xf4efe0), [X(-1.6 + (i % 2) * 0.1), 1.63 + i * 0.06, Z(-1.55)], scene, 1);
  for (let i = 0; i < 5; i++) tbox(0.45, 0.06, 0.35, toon(0xf4efe0), [X(1.7), 1.63 + i * 0.06, Z(-1.5)], scene, 1);
  labelPlane('COMMITTEE ON AGRICULTURE', 4.2, 0.5, [X(0), 3.55, Z(-3.38)], scene, '#f4ecd4');
  // bunting (red / white / blue) along the back wall
  for (let i = 0; i < 9; i++) { const c = add(new THREE.CircleGeometry(0.34, 16, Math.PI, Math.PI), toon([0xc83a3a, 0xf4f0e6, 0x2a4a8a][i % 3]), [X(-3.6 + i * 0.9), 3.1, Z(-3.37)], scene, { cast: false }); }
  for (const x of [-3.2, 3.2]) { tbox(1.3, 2.0, 0.06, toon(0xcfe4f4, null, { emissive: 0x3a4a5a }), [X(x), 2.2, Z(-3.38)], scene, 1); tbox(0.08, 2.0, 0.1, toon(0xf4f0e8), [X(x), 2.2, Z(-3.35)], scene, 1); tbox(1.3, 0.08, 0.1, toon(0xf4f0e8), [X(x), 2.2, Z(-3.35)], scene, 1); }
  // spectators' rail in front (low, never above the hips)
  const rm = toon(0x5a3418);
  for (const x of [-4.2, -3.0, 3.0, 4.2]) cyl(0.05, 0.05, 0.8, rm, [X(x), 0.4, Z(2.2)], scene, 6);
  for (const x0 of [-3.6, 3.6]) tbox(1.3, 0.07, 0.07, rm, [X(x0), 0.8, Z(2.2)], scene, 1);
}
// ---- kitchen: striped wallpaper, window, stove, table with plates ----
let plateMeat;
{ const wp = (() => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#e8dcb4'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d4c49a'; for (let i = 0; i < 8; i += 2) g.fillRect(i * 32, 0, 32, 256); g.fillStyle = '#b86a4a'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 32 + j * 64 + (i % 2) * 32, 5, 0, 6.3); g.fill(); } return cv; })();
  const [X, Z] = room(S.KITCH, 8, 6, 3.2, toon(0xffffff, texOf(wp, [1, 1])), toon(0xffffff, texOf(PT.planks('#9a7a5a', 8))));
  tbox(8, 1.0, 0.05, toon(0x7a5a3a), [X(0), 0.5, Z(-2.88)], scene, 2);
  tbox(1.4, 1.2, 0.06, toon(0xcfe4f4, null, { emissive: 0x4a5a6a }), [X(-1.6), 1.9, Z(-2.88)], scene, 1);
  for (const x of [-2.32, -0.88]) tbox(0.3, 1.4, 0.06, toon(0xc83a3a), [X(x), 1.9, Z(-2.86)], scene, 1);
  tbox(1.4, 0.06, 0.1, toon(0xf4f0e8), [X(-1.6), 1.9, Z(-2.84)], scene, 1);
  // iron stove with pipe
  tbox(1.0, 0.9, 0.7, toon(0x2a2a30), [X(2.6), 0.45, Z(-2.5)], scene, 1); cyl(0.1, 0.1, 2.3, toon(0x2a2a30), [X(2.6), 2.05, Z(-2.7)], scene, 10);
  cyl(0.2, 0.17, 0.25, toon(0x5a5a62), [X(2.4), 1.02, Z(-2.45)], scene, 12);
  // table (people stand behind it, its far edge at z -1.65)
  const tw = toon(0xffffff, texOf(PT.planks('#a87a4a', 4)));
  tbox(2.2, 0.08, 1.0, tw, [X(0), 0.76, Z(-1.15)], scene, 1);
  tbox(2.24, 0.02, 1.04, toon(0xf4f0e6), [X(0), 0.81, Z(-1.15)], scene, 1, { cast: false });
  for (const [x, z] of [[-1, -0.7], [1, -0.7], [-1, -1.6], [1, -1.6]]) tbox(0.08, 0.74, 0.08, tw, [X(x), 0.37, Z(z)], scene, 1);
  for (const x of [-0.6, 0.6]) { cyl(0.2, 0.17, 0.03, toon(0xf4f4f0), [X(x), 0.835, Z(-1.25)], scene, 18); }
  cyl(0.26, 0.22, 0.04, toon(0xf4f4f0), [X(0), 0.84, Z(-1.0)], scene, 20);
  plateMeat = add(new THREE.SphereGeometry(0.17, 14, 10), toon(0xa85a2a), [X(0), 0.9, Z(-1.0)]); plateMeat.scale.set(1, 0.55, 0.8);
  for (const x of [-0.85, 0.85]) { tbox(0.03, 0.01, 0.2, toon(0xb8bcc4), [X(x), 0.83, Z(-1.25)], scene, 1); }
}
// ---- Louisiana bayou: murky water, cypress trees with moss, a little dock, a rowboat; water hyacinth carpet that grows ----
const weed = [];
{ const B = S.BAYOU, X = (x) => B[0] + x, Z = (z) => B[2] + z;
  const wcv = (() => { const [cv, g] = PT.canvas(256, 256); g.fillStyle = '#4a6a5a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.strokeStyle = i % 2 ? 'rgba(160,200,190,.35)' : 'rgba(30,50,40,.3)'; g.lineWidth = 3; const x = R(i) * 256, y = R(i + 9) * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 2); g.stroke(); } return cv; })();
  ground(60, 60, wcv, 4, [X(0), Z(-26)], 0.02);
  ground(60, 6, PT.dirt(), 3, [X(0), Z(6)], 0.03);
  // dock
  const pl = toon(0xffffff, texOf(PT.planks('#8a6a48', 4)));
  tbox(1.6, 0.1, 5.0, pl, [X(1.6), 0.38, Z(1.0)], scene, 1);
  for (const x of [0.9, 2.3]) for (const z of [-1.3, 0.3, 1.9]) cyl(0.07, 0.07, 1.0, pl, [X(x), 0.2, Z(z)], scene, 6);
  // rowboat tied at the dock
  { const g = new THREE.Group(); g.position.set(X(-3.6), 0.06, Z(-1.2)); g.rotation.y = 0.25; scene.add(g);
    const hm = toon(0x7a4a2a); tbox(0.9, 0.3, 2.4, hm, [0, 0.1, 0], g, 1); tbox(0.7, 0.04, 2.2, toon(0x5a3420), [0, 0.26, 0], g, 1); const bow = add(new THREE.ConeGeometry(0.45, 0.7, 4), hm, [0, 0.1, -1.5], g); bow.rotation.x = -Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 0.35); }
  // cypress trees with flared trunks and hanging moss
  const bark = toon(0x7a6a5a, texOf(PT.bark()));
  const cypress = (x, z, s) => { const g = new THREE.Group(); g.position.set(X(x), 0, Z(z)); g.scale.setScalar(s); scene.add(g);
    cyl(0.25, 0.7, 1.2, bark, [0, 0.5, 0], g, 9); cyl(0.18, 0.26, 5, bark, [0, 3.5, 0], g, 8);
    for (let k = 0; k < 4; k++) { const c = add(new THREE.SphereGeometry(1.3 - 0.15 * k, 10, 8), toon([0x4a6a3a, 0x5a7a40, 0x3e5e34][k % 3]), [(R(k + x) - 0.5) * 1.6, 5.4 + 0.7 * k, (R(k * 3 + z) - 0.5) * 1.2], g); c.scale.y = 0.5; }
    for (let k = 0; k < 6; k++) { const m = add(new THREE.ConeGeometry(0.12, 1.2, 5), toon(0x9aa08a), [(R(k * 7 + x) - 0.5) * 2.2, 4.6, (R(k * 5 + z) - 0.5) * 1.4], g, { cast: false }); m.rotation.x = Math.PI; } };
  for (const [x, z, s] of [[-5.5, -4, 1.0], [5.2, -6, 1.1], [-8, -12, 1.3], [7, -15, 1.2], [-2, -20, 1.4], [3, -26, 1.3], [-12, -6, 1.2], [11, -3, 1.0], [-6, -30, 1.5], [10, -24, 1.4]]) cypress(x, z, s);
  // far tree line
  for (let i = 0; i < 18; i++) { const c = add(new THREE.SphereGeometry(4, 10, 8), toon([0x3e5e34, 0x4a6a3a][i % 2]), [X(-34 + i * 4), 2.4, Z(-52 - R(i) * 4)], scene, { cast: false }); c.scale.y = 0.8; }
  // water hyacinth: rosettes of leaves with lilac flower spikes, scattered over the water; each has a threshold
  const leafG = new THREE.SphereGeometry(0.16, 8, 5); leafG.scale(1, 0.35, 1);
  const flG = new THREE.ConeGeometry(0.06, 0.22, 6);
  const lm = toon(0x3e8a3a), lm2 = toon(0x5aa040), fm = toon(0xb88ad8);
  for (let i = 0; i < 520; i++) {
    const r = Math.sqrt(R(i * 1.3)) * 22, an = R(i * 2.7) * Math.PI * 2;
    let x = Math.cos(an) * r * 0.8, z = -3 - Math.abs(Math.sin(an) * r);
    if (x > 0.6 && x < 2.6 && z > -1.5) continue;
    const g = new THREE.Group(); g.position.set(X(x), 0.03, Z(z)); scene.add(g);
    for (let k = 0; k < 3; k++) add(leafG, k % 2 ? lm : lm2, [Math.cos(k * 2.1) * 0.12, 0.03, Math.sin(k * 2.1) * 0.12], g, { cast: false });
    if (R(i * 5.1) < 0.55) add(flG, fm, [0, 0.14, 0], g, { cast: false });
    g.scale.setScalar(1.6 + R(i * 4) * 0.9);
    weed.push([g, R(i * 9.7) * 0.92 + 0.04 * (r / 22), g.scale.x]);
  }
}
const updateWorld = (f) => {
  const ws = S.worldAt(f);
  for (const [g, th, s0] of weed) { const k = Math.max(0, Math.min(1, (ws.weed - th) / 0.08)); g.visible = k > 0.01; g.scale.setScalar(s0 * k); }
  plateMeat.visible = !!ws.meat;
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

const fxDraw = { smoke: [400, 400, (p, t, a) => C.drawSmoke(p, t, a)], burst: [500, 500, (p, t) => C.fxBurst(p, t, '#fff3b0')], count: [600, 320, (p, t, a) => C.drawCount(p, t, a)], roast: [500, 400, (p, t, a) => C.drawThoughtRoast(p, t, a)], spark: [200, 200, (p, t) => C.drawSpark(p, t)], hippo: [900, 600, (p, t, a) => C.drawHippo(p, t, a)], paper: [400, 300, (p, t, a) => C.drawPaper(p, t, a)], bulb: [300, 300, (p, t) => C.drawBulb(p, t)], splash: [400, 300, (p, t) => C.drawSplash(p, t)], mark: [200, 300, (p, t, a) => C.drawMark(p, t, a)], stamp: [600, 320, (p, t, a) => C.drawStampT(p, t, a)], hic: [400, 300, (p, t, a) => C.drawHic(p, t, a)], stars: [420, 240, (p, t) => C.fxStars(p, t)] };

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
      const key = keyOf([a.fx, a.t, a.k ?? 0, a.seed ?? 0, a.o ?? 0]);
      if (key !== cc.key) { cc.key = key; cc.g.setTransform(CARD_RES, 0, 0, CARD_RES, 0, 0); cc.g.clearRect(0, 0, cw, ch); fn(cc.pen, Math.min(1, Math.max(0, a.t)), a); cc.tex.needsUpdate = true; }
      cc.mesh.castShadow = !!a.cast; cc.mesh.visible = a.size > 0.005; placeCard(cc.mesh, a.pos, false, cc.size0 ? a.size / cc.size0 : 1, a.rotZ || 0); if (a.glow) cc.mesh.material.color.setRGB(1, 1, 1);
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
