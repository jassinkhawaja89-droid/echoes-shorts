// "Who owes their life to Nicholas Winton?" (Prague 1938-39, That's Life! 1988) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 895;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 2;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout ----------
export const LON = [0, 0, 0], PRG = [200, 0, 0], OFF = [300, 0, 0], TR = [0, 0, -200], HOM = [400, 0, 0], ATT = [500, 0, 0], STU = [600, 0, 0];
export const ROWS = [[1.6, 0], [2.9, 0.45], [4.2, 0.9]]; // studio rows: [z, riser height]

// ---------- shots ----------
export const SHOTS = [
  { id: 'ski', a: 0, b: 117, light: 'day' },
  { id: 'prague', a: 117, b: 226, light: 'snow' },
  { id: 'papers', a: 226, b: 340, light: 'indoor' },
  { id: 'train', a: 340, b: 455, light: 'day' },
  { id: 'quiet', a: 455, b: 557, light: 'indoor' },
  { id: 'attic', a: 557, b: 662, light: 'attic' },
  { id: 'host', a: 662, b: 742, light: 'studio' },
  { id: 'aud', a: 742, b: 818, light: 'studio' },
  { id: 'stand', a: 818, b: 895, light: 'studio' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const THINK = 22, CANCEL = 62, DROP = 72, ARRIVE = 165, COUNT = 352, AGE = 505, SHH = 512, FOUND = 596, SCRAP = 616, Q = 688, STAND = 826, BUTTON_F = 878;
export const FLASH = [[117, 6], [226, 6], [340, 6], [455, 6], [557, 6], [662, 6], [818, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[CANCEL, 0.6], [COUNT, 0.5], [AGE, 0.3], [FOUND, 0.4], [SCRAP, 0.3], [Q, 0.3], [STAND, 0.5], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const trainX = (f) => -22 + (f - 340) * 0.2;
export const worldAt = (f) => ({ shot: shotAt(f).id, trainX: shotAt(f).id === 'train' ? trainX(f) : -22 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const LN = A0(LON), PG = A0(PRG), OF = A0(OFF), TT = A0(TR), HM = A0(HOM), AT = A0(ATT), ST = A0(STU);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'ski': c = glide(C(LN(0.6, 1.7, 6.8), LN(0.0, 1.75, 0.3), 44, -1), C(LN(0.2, 1.6, 5.0), LN(-0.1, 1.7, 0.3), 42, 1), sstep(t)); break;
    case 'prague': c = glide(C(PG(-0.3, 1.8, 7.6), PG(0.2, 1.5, 0.0), 44, 1), C(PG(0.6, 1.6, 6.8), PG(0.5, 1.35, 0.2), 44, -1), sstep(t)); break;
    case 'papers': c = glide(C(OF(-0.1, 1.9, 4.2), OF(0.1, 1.75, -2.0), 44, -1), C(OF(0.25, 1.8, 3.4), OF(0.3, 1.85, -2.0), 42, 1), sstep(t)); break;
    case 'train': { const x = trainX(f); c = C([TR[0] + x + 1.4 - 1.6 * t, 2.4, TR[2] + 8.2 - 0.8 * t], [TR[0] + x + 0.1, 2.5, TR[2] + 1.2], 46, -1 + 2 * t); break; }
    case 'quiet': c = glide(C(HM(0.5, 1.7, 5.4), HM(-0.1, 1.6, 0.0), 42, 1), C(HM(0.15, 1.6, 4.2), HM(-0.2, 1.7, 0.0), 40, -1), sstep(t)); break;
    case 'attic': c = glide(C(AT(0.6, 1.5, 5.2), AT(0.0, 1.5, 0.0), 44, -1), C(AT(0.2, 1.6, 3.9), AT(-0.05, 1.8, 0.0), 42, 1), sstep(t)); break;
    case 'host': c = glide(C(ST(0.4, 1.8, 1.1), ST(0.0, 1.9, -2.5), 44, 1), C(ST(0.12, 1.85, 0.8), ST(-0.02, 2.0, -2.5), 44, -1), sstep(t)); break;
    case 'aud': c = glide(C(ST(0.3, 1.5, -2.6), ST(0.0, 1.35, 2.4), 44, -1), C(ST(0.05, 1.4, -1.5), ST(0.0, 1.25, 2.0), 42, 1), sstep(t)); break;
    case 'stand': { const k = sstep((f - STAND) / 50);
      c = glide(C(ST(0.05, 1.4, -1.5), ST(0.0, 1.25, 2.0), 42, 0), C(ST(0.1, 2.1, -3.6), ST(0.0, 1.75, 2.8), 46, 1), k);
      if (f >= BUTTON_F) c.roll += 2 * easeOut((f - BUTTON_F) / 10); break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'ski': return [4, dist(LN(0.1, 1.6, 0.6))];
    case 'prague': return [4, dist(PG(0.6, 1.3, 0.6))];
    case 'quiet': return [4, dist(HM(-0.2, 1.6, 0.3))];
    case 'attic': return [5, dist(AT(0.0, 1.6, 0.3))];
    case 'host': return [5, dist(ST(0, 1.6, -2.4))];
    case 'aud': return [4, dist(ST(0, 1.2, 1.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ ski: LON, prague: PRG, papers: OFF, train: [TR[0] + trainX(f), 0, TR[2]], quiet: HOM, attic: ATT, host: STU, aud: ST(0, 0, 2), stand: ST(0, 0, 2) }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.5, tail = 'left', fs) => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail, fs } }) : null);
const snow = (A, f, cam, n, dir, fall, size = 1.4, seed = 0) => {
  const fw = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], L = Math.hypot(...fw);
  const F = fw.map((v) => v / L), H = Math.hypot(F[0], F[2]), Rt = [-F[2] / H, 0, F[0] / H];
  for (let i = 0; i < n; i++) {
    const d = 2.6 + i * 1.4, w = 2.0 + d * 0.5, ph = (((R(i + seed) * w * 2 + f * dir) % (w * 2)) + w * 2) % (w * 2), lat = ph - w, h = ((R(i * 3 + seed) * 6 - f * fall) % 6 + 6) % 6 - 3;
    A.push(FX('sn' + i, 'snow', [cam.pos[0] + F[0] * d + Rt[0] * lat, cam.pos[1] + F[1] * d + h * 0.6, cam.pos[2] + F[2] * d + Rt[2] * lat], 0, size, { seed: i + seed }));
  }
};
// studio audience: [id, outfit, row, x, seed]
const AUD = [['a1', 'aud2', 0, -0.78, 21], ['a2', 'aud3', 0, 0.78, 22], ['a3', 'aud1', 1, -1.18, 23], ['a4', 'aud4', 1, -0.4, 24], ['a5', 'aud5', 1, 0.4, 25], ['a6', 'aud6', 1, 1.18, 26], ['a7', 'aud7', 2, -0.8, 27], ['a8', 'aud8', 2, 0.0, 28], ['a9', 'aud2', 2, 0.8, 29]];
const audience = (A, f) => {
  for (const [id, who, r, x, seed] of AUD) {
    const [z, h] = ROWS[r], st0 = STAND + 2 + Math.floor(R(seed) * 14) + r * 3, up = f >= st0, k = clamp((f - st0) / 6);
    const zz = z + (seed % 3) * 0.03;
    if (!up) A.push(per(id, who, ST(x, h + 0.42, zz), seed, { mode: 'sit', expr: 'smile', look: f > Q + 20 ? (x < 0 ? 0.6 : -0.6) : 0 }, { noBlob: true }));
    else A.push(per(id, who, ST(x, h + 0.42 * (1 - k), zz - 0.25 * k), seed, { expr: f > st0 + 20 ? 'relief' : 'smile_closed', headTilt: 4 * Math.sin(f * 0.1 + seed) }, { noBlob: k < 1 }));
  }
};

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'ski': {
      const held = f < DROP;
      A.push(per('nicky', 'nicky', LN(0.15, 0, 0.6), 11, { expr: f >= CANCEL ? 'stern' : 'grin', skis: held ? 0 : undefined, point: !held && f > DROP + 8 ? q1(0.4 + 0.2 * Math.sin(f * 0.1)) : undefined, headTilt: f >= CANCEL ? -3 : 3 * idle(f, 1) }));
      if (f >= THINK) push(FX('th', 'thoughtSki', LN(-0.2, 2.95, 0.4), q1(pop(f, THINK, 10)), 1.15));
      if (f >= CANCEL) push(FX('sx', 'stampX', LN(-0.15, 2.95, 0.5), q1(clamp((f - CANCEL) / 6)), 0.9));
      if (f >= DROP && f < DROP + 14) push(FX('pf', 'puff', LN(0.75, 0.6, 0.7), q1((f - DROP) / 14), 0.8));
      break; }
    case 'prague': {
      const w = sstep((f - 120) / (ARRIVE - 120)), walking = f < ARRIVE;
      A.push(per('nicky', 'nicky', PG(lerp(-3.0, -0.5, w), 0, 1.0), 11, { mode: walking ? 'stroll' : 'stand', phase: q1(((f - 117) / 18) % 1), expr: f >= ARRIVE - 10 ? 'nervous' : 'neutral', look: 1, headTilt: f > ARRIVE ? 5 : 2 * idle(f, 1) }));
      A.push(per('mum', 'mum', PG(1.25, 0, -0.35), 31, { expr: 'nervous', case: 1, look: -0.5 }));
      A.push(per('g1', 'girl1', PG(0.35, 0, 0.15), 41, { expr: 'nervous', look: -1, reach: f > ARRIVE ? q1(0.5 + 0.3 * Math.sin(f * 0.2)) : undefined }));
      A.push(per('b1', 'boy1', PG(0.8, 0, 0.45), 42, { expr: 'nervous', case: 1, look: -1 }));
      A.push(per('b2', 'boy2', PG(1.7, 0, 0.3), 43, { expr: 'nervous', look: -1 }, { flip: true }));
      snow(A, f, camAt(f), 7, 0.004, 0.02, 1.3, 3);
      break; }
    case 'papers': {
      const n = clamp(Math.floor((f - 236) / 11) + 1, 0, 8), wr = Math.sin(f * 0.6);
      A.push(per('nicky', 'nicky', OF(-0.55, 0, -1.95), 11, { expr: f > 300 ? 'grin' : 'neutral', write: f < 300 ? q1(0.5 + 0.5 * wr) : undefined, point: f >= 300 ? q1(0.45 + 0.15 * Math.sin(f * 0.15)) : undefined, look: f >= 300 ? 1 : 0.3, headTilt: f < 300 ? 6 + 2 * Math.sin(f * 0.3) : 3 }));
      for (let i = 0; i < n; i++) { const t0 = 236 + i * 11, x = 0.35 + (i % 4) * 0.42, y = 2.55 - Math.floor(i / 4) * 0.62;
        push(FX('ph' + i, 'photo', OF(x, y, -2.78), 0, 0.34 * pop(f, t0, 7) + 0.01, { seed: i, rotZ: 0.06 * Math.sin(i * 2.7) })); }
      break; }
    case 'train': {
      const x = trainX(f), X = TR[0] + x;
      push(per('k1', 'girl1', [X - 0.5, 1.05, TR[2] + 0.85], 41, { expr: 'grin', wave: q1(0.5 + 0.5 * Math.sin(f * 0.35)), tag: 101 }, { noBlob: true }));
      push(per('k2', 'boy1', [X + 0.05, 1.05, TR[2] + 0.95], 42, { expr: 'smile', tag: 214 }, { noBlob: true }));
      push(per('k3', 'girl2', [X + 0.5, 1.05, TR[2] + 0.88], 44, { expr: 'grin', wave: q1(0.5 + 0.5 * Math.sin(f * 0.3 + 1)), tag: 357 }, { noBlob: true }));
      for (let i = 0; i < 3; i++) { const t = ((f - 340) / 22 + i / 3) % 1; push(FX('stm' + i, 'steam', [X + 9.0 + 2.3 - 3.5 * t, 3.9 + 1.2 * t, TR[2]], q1(t), 1.4 + 1.0 * t)); }
      if (f >= COUNT) push(FX('cnt', 'count', [X + 0.0, 4.15, TR[2] + 1.7], q1(pop(f, COUNT)), 1.7, { txt: '669|CHILDREN' }));
      break; }
    case 'quiet': {
      const old = f >= AGE, yr = Math.round(lerp(1939, 1988, sstep((f - 468) / 72)));
      A.push(per('nicky', old ? 'nickyOld' : 'nicky', HM(-0.2, 0, 0.3), 11, { expr: old ? 'wink' : 'smile_closed', book: !old || f < SHH ? true : undefined, shh: old && f >= SHH ? true : undefined, headTilt: old ? 4 : -6 + 2 * idle(f, 1) }));
      if (f >= 468) push(FX('yr', 'year', HM(-0.72, 2.5, 0.6), q1(pop(f, 468)), 0.55 * pop(f, 468) + 0.01, { o: { year: yr } }));
      if (f >= AGE - 3 && f < AGE + 12) push(FX('pfA', 'puff', HM(-0.2, 1.1, 0.45), q1((f - AGE + 3) / 15), 1.3));
      break; }
    case 'attic': {
      const has = f >= FOUND;
      A.push(per('grete', 'grete', AT(0.15, 0, 0.3), 51, { expr: f >= SCRAP ? 'shock' : has ? 'whistle' : 'neutral', book: has ? true : undefined, look: has ? 0 : -1, headTilt: has ? 6 * Math.sin(f * 0.15) : -8 }));
      if (f >= FOUND - 4 && f < FOUND + 14) push(FX('pfD', 'puff', AT(0.15, 1.0, 0.5), q1((f - FOUND + 4) / 18), 1.0));
      if (f >= SCRAP) push(FX('scr', 'scrap', AT(-0.05, 2.7, 0.75), q1(pop(f, SCRAP, 10)), 1.25));
      break; }
    case 'host': {
      A.push(per('host', 'host', ST(0, 0, -2.5), 61, { expr: f >= Q ? 'smile_closed' : 'smile', mic: q1(0.5 + 0.3 * Math.sin(f * 0.12)), headTilt: 3 * idle(f, 6) }));
      push(bubble('qb', f, Q, ST(0.0, 2.6, -2.2), ['WHO OWES', 'THEIR LIFE TO', 'NICHOLAS WINTON?'], 1.12, 'right', 46));
      break; }
    case 'aud': case 'stand': {
      A.push(per('nicky', 'nickyOld', ST(0, 0.42, 1.6), 11, { mode: 'sit', expr: f >= STAND + 30 ? 'relief' : f >= STAND ? 'shock' : 'smile', look: f >= STAND + 4 && f < STAND + 30 ? q1(Math.sin((f - STAND) * 0.25)) : 0, headTilt: f >= STAND + 30 ? -5 : 2 * idle(f, 1) }, { noBlob: true }));
      audience(A, f);
      if (f >= STAND + 30) for (let i = 0; i < 3; i++) { const t0 = STAND + 30 + i * 9; if (f >= t0) push(FX('ht' + i, 'heart', ST(-0.5 + i * 0.5, 2.0 + 0.012 * (f - t0), 1.4), 0, 0.32 * pop(f, t0) + 0.01)); }
      if (f >= BUTTON_F) push(FX('spk', 'spark', ST(0, 1.25, 1.4), q1((f - BUTTON_F) / 17), 1.6));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 40, sun: [1.0, 0.96, 0.9], sunI: 2.1, sky: '#6a9ad0', hor: '#dce6f0', hemiSky: '#c6dcf2', hemiGnd: '#a89a80', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  snow: { az: -30, el: 30, sun: [0.92, 0.95, 1.0], sunI: 1.4, sky: '#9ab0c8', hor: '#e4e8ee', hemiSky: '#dce6f2', hemiGnd: '#c8ccd4', hemiI: 1.45, fog: [40, 260], card: [0.97, 0.98, 1], sat: 0.95, gain: 1.02, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
  attic: { az: 10, el: 60, sun: [1.0, 0.86, 0.62], sunI: 1.5, sky: '#3a3040', hor: '#6a5040', hemiSky: '#f0d8b0', hemiGnd: '#7a5a3a', hemiI: 1.35, fog: [60, 400], card: [1, 0.95, 0.86], sat: 1.05, gain: 1.0, sunDisc: 0 },
  studio: { az: 0, el: 60, sun: [1.0, 0.95, 0.88], sunI: 1.8, sky: '#2a2a3a', hor: '#4a4058', hemiSky: '#f4e8d8', hemiGnd: '#6a5a7a', hemiI: 1.4, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
