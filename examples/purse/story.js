// "The purse lost for 62 years" (Hoover High / North Canton Middle School, Ohio, 1957 -> 2019) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 817;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout ----------
export const SCH = [0, 0, 0], OFF = [100, 0, 0], HOM = [200, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 148, light: 'hall' },
  { id: 'lockers', a: 148, b: 243, light: 'hall' },
  { id: 'behind', a: 243, b: 332, light: 'hall' },
  { id: 'inside', a: 332, b: 473, light: 'indoor' },
  { id: 'patti', a: 473, b: 568, light: 'sepia' },
  { id: 'died', a: 568, b: 655, light: 'dusk' },
  { id: 'kids', a: 655, b: 743, light: 'home' },
  { id: 'penny', a: 743, b: 817, light: 'home' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const YEARS = 92, PULL0 = 172, PULL1 = 222, FIND = 262, LIP = 352, COMB = 382, PHOTO = 405, CENTS = 436, Y57 = 520, Y13 = 612, OPEN = 700, COIN0 = 752, PENNY = 776, BUTTON_F = 790;
export const FLASH = [[148, 6], [243, 6], [332, 6], [473, 8], [568, 8], [655, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[YEARS, 0.5], [PULL1, 0.4], [FIND, 0.5], [CENTS, 0.3], [Y57, 0.3], [OPEN, 0.3], [PENNY, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => { const s = shotAt(f).id; let pull = 1;
  if (s === 'lockers') pull = sstep((f - PULL0) / (PULL1 - PULL0)); if (s === 'patti') pull = 0;
  return { shot: s, pull }; };

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
export const SC = A0(SCH), OF = A0(OFF), HM = A0(HOM);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(SC(1.1, 1.7, 5.2), SC(0.7, 1.55, -0.6), 44, -1), C(SC(0.85, 1.6, 3.3), SC(0.75, 1.6, -0.6), 42, 1), sstep(t)); break;
    case 'lockers': c = glide(C(SC(1.2, 1.6, 3.9), SC(2.1, 1.2, -1.4), 44, 1), C(SC(1.6, 1.45, 3.3), SC(2.2, 1.05, -1.4), 44, -1), sstep(t)); break;
    case 'behind': c = glide(C(SC(3.2, 0.95, -2.15), SC(1.4, 0.3, -2.45), 44, -2), C(SC(2.75, 0.7, -2.3), SC(1.4, 0.32, -2.5), 40, 2), sstep(t)); break;
    case 'inside': c = glide(C(OF(0.15, 1.95, 3.4), OF(0.1, 1.95, -1.5), 46, 1), C(OF(0.1, 2.0, 2.7), OF(0.1, 2.05, -1.5), 46, -1), sstep(t)); break;
    case 'patti': c = glide(C(SC(-1.2, 1.55, 3.6), SC(-0.2, 1.5, -1.4), 42, -1), C(SC(0.4, 1.5, 3.4), SC(0.1, 1.55, -1.4), 42, 1), sstep(t)); break;
    case 'died': c = glide(C(OF(-0.3, 1.8, 3.4), OF(-0.4, 1.7, -1.9), 42, 1), C(OF(-0.4, 1.75, 2.6), OF(-0.45, 1.8, -1.9), 40, -1), sstep(t)); break;
    case 'kids': c = glide(C(HM(0.4, 2.2, 5.8), HM(0.0, 1.3, -0.4), 44, -1), C(HM(0.1, 2.0, 4.9), HM(0.0, 1.35, -0.4), 44, 1), sstep(t)); break;
    case 'penny': { c = glide(C(HM(0.1, 2.0, 4.9), HM(0.0, 1.45, -0.4), 44, 0), C(HM(0.0, 2.1, 4.3), HM(0.0, 1.9, -0.4), 46, 1), sstep(t));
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
    case 'hook': return [4, dist(SC(0.9, 1.6, -0.6))];
    case 'behind': return [5, dist(SC(1.4, 0.3, -2.6))];
    case 'patti': return [4, dist(SC(0.3, 1.5, -1.4))];
    case 'died': return [4, dist(OF(-0.45, 1.6, -1.95))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: SCH, lockers: SCH, behind: SCH, inside: OFF, patti: SCH, died: OFF, kids: HOM, penny: HOM }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const dust = (A, f, cam, n, seed = 0) => {
  const fw = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], L = Math.hypot(...fw);
  const F = fw.map((v) => v / L), H = Math.hypot(F[0], F[2]), Rt = [-F[2] / H, 0, F[0] / H];
  for (let i = 0; i < n; i++) { const d = 1.6 + i * 0.9, lat = (R(i + seed) - 0.5) * (0.8 + d * 0.5), h = (R(i * 3 + seed) - 0.5) * 1.4 - 0.002 * f;
    A.push(FX('du' + i, 'dust', [cam.pos[0] + F[0] * d + Rt[0] * lat, cam.pos[1] + F[1] * d + h, cam.pos[2] + F[2] * d + Rt[2] * lat], q1(((f * 0.01 + R(i)) % 1)), 0.9, { seed: i + seed })); }
};
const KIDS = [['c1', 'k1', -1.1, -0.55, 61], ['c2', 'k2', -0.55, -0.8, 62], ['c3', 'k3', 0.0, -0.55, 63], ['c4', 'k4', 0.55, -0.8, 64], ['c5', 'k5', 1.1, -0.55, 65]];

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const up = sstep((f - 10) / 26);
      A.push(per('chas', 'chas', SC(0.95, 0, -0.6), 11, { expr: f < 40 ? 'whistle' : f < YEARS ? 'shock' : 'grin', purseUp: q1(0.2 + 0.7 * up), purseDust: true, look: -0.4, headTilt: f > 40 ? 6 * Math.sin(f * 0.12) : 2 * idle(f, 1) }));
      if (f >= YEARS) push(FX('cnt', 'count', SC(0.3, 2.45, -0.2), q1(pop(f, YEARS)), 1.0, { txt: '62|YEARS LOST' }));
      if (f >= 40 && f < 56) push(FX('pf', 'puff', SC(1.25, 1.75, -0.45), q1((f - 40) / 16), 0.7));
      dust(A, f, camAt(f), 3, 2);
      break; }
    case 'lockers': {
      const k = worldAt(f).pull, tug = f >= PULL0 && f < PULL1 ? q1(0.6 + 0.3 * Math.sin(f * 0.5)) : q1(0.4 + 0.1 * Math.sin(f * 0.1));
      A.push(per('chas', 'chas', SC(2.6, 0, -1.0 + 0.6 * k), 11, { expr: f < PULL0 ? 'neutral' : f < PULL1 ? 'pained' : 'shock', tool: tug, headTilt: f > PULL1 ? -6 : 3 * idle(f, 1) }, { flip: true }));
      if (f >= PULL1 - 2 && f < PULL1 + 14) push(FX('pfL', 'puff', SC(1.9, 0.5, -1.5), q1((f - PULL1 + 2) / 16), 1.1));
      break; }
    case 'behind': {
      push(FX('purse', 'purse', SC(1.35, 0.3, -2.55), 0, 0.55, { k: { dusty: 1 } }));
      if (f >= FIND - 4 && f < FIND + 16) push(FX('pfB', 'puff', SC(1.35, 0.4, -2.45), q1((f - FIND + 4) / 20), 0.9));
      if (f >= FIND) push(FX('spB', 'spark', SC(1.35, 0.35, -2.4), q1((f - FIND) / 18), 0.8));
      dust(A, f, camAt(f), 3, 9);
      break; }
    case 'inside': {
      A.push(per('sec', 'sec', OF(-0.8, 0, -1.95), 31, { expr: f > CENTS ? 'grin' : 'shock', look: 0.6, headTilt: 3 * idle(f, 3) }));
      A.push(per('chas', 'chas', OF(0.95, 0, -2.0), 11, { expr: 'smile', look: -0.6, headTilt: 3 * idle(f, 1) }, { flip: true }));
      push(FX('purse', 'purse', OF(0.1, 1.25, -1.0), 0, 0.75, { k: { dusty: 1 } }));
      const it = [['lip', 'lipstick', LIP, [-0.5, 2.7, -0.5], 0.42], ['comb', 'comb', COMB, [0.1, 2.95, -0.5], 0.5], ['ph0', 'snap', PHOTO, [0.5, 2.45, -0.4], 0.38, 0], ['ph1', 'snap', PHOTO + 8, [-0.3, 2.25, -0.35], 0.38, 1], ['cent', 'cents', CENTS, [0.12, 1.86, -0.3], 0.55]];
      for (const [id, fx, t0, p, sz, seed] of it) if (f >= t0) push(FX(id, fx, OF(p[0], p[1] + 0.02 * Math.sin(f * 0.1 + t0), p[2]), 0, sz * pop(f, t0) + 0.01, { seed: seed ?? 0, rotZ: 0.08 * Math.sin(f * 0.07 + t0) }));
      break; }
    case 'patti': {
      A.push(per('patti', 'patti', SC(0.25, 0, -1.3), 21, { expr: 'grin', purseSide: true, waveL: q1(0.5 + 0.5 * Math.sin(f * 0.3)), headTilt: 4 * idle(f, 2) }));
      A.push(per('fr', 'k2', SC(-0.95, 0, -1.55), 22, { expr: 'smile_closed', book: true, look: 0.8 }));
      if (f >= Y57) push(FX('yr', 'year', SC(-0.35, 2.55, -0.9), 0, 0.6 * pop(f, Y57) + 0.01, { o: { year: 1957 } }));
      break; }
    case 'died': {
      A.push(per('sec', 'sec', OF(-0.45, 0, -1.95), 31, { expr: f > Y13 + 10 ? 'nervous' : 'neutral', book: true, headTilt: -6 + 2 * idle(f, 3) }));
      if (f >= Y13) push(FX('yr', 'year', OF(-1.05, 2.45, -1.5), 0, 0.55 * pop(f, Y13) + 0.01, { o: { year: 2013 } }));
      break; }
    case 'kids': case 'penny': {
      push(FX('purse', 'purse', HM(0, 0.93, 0.62), 0, 0.7, { k: { dusty: 0 } }));
      if (f >= OPEN && f < OPEN + 18) push(FX('spO', 'spark', HM(0, 1.15, 0.7), q1((f - OPEN) / 18), 0.9));
      KIDS.forEach(([id, who, x, z, seed], i) => { const c0 = COIN0 + i * 4;
        const o = s === 'penny' && f >= c0 ? { coin: q1(sstep((f - c0) / 10)), expr: f > PENNY ? 'relief' : 'smile_closed' } : { expr: f >= OPEN ? 'shock' : 'smile', look: q1((0 - x) * 0.6) };
        A.push(per(id, who, HM(x, 0, z), seed, { ...o, headTilt: 3 * idle(f, seed) }, { flip: x > 0.3 })); });
      if (f >= PENNY) push(FX('pny', 'penny', HM(0, 2.85, 0.2), q1(pop(f, PENNY, 10)), 0.95));
      if (f >= BUTTON_F) for (let i = 0; i < 3; i++) { const t0 = BUTTON_F + i * 6; if (f >= t0) push(FX('ht' + i, 'heart', HM(-0.7 + i * 0.7, 2.2 + 0.01 * (f - t0), 0.5), 0, 0.28 * pop(f, t0) + 0.01)); }
      if (f >= BUTTON_F - 4) push(FX('spk', 'spark', HM(0, 2.85, 0.3), q1((f - BUTTON_F + 4) / 20), 1.5));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  hall: { az: 25, el: 60, sun: [1.0, 0.97, 0.9], sunI: 1.5, sky: '#bcd8ec', hor: '#e4e0d4', hemiSky: '#f4f0e4', hemiGnd: '#a8a090', hemiI: 1.6, fog: [60, 400], card: [1, 0.99, 0.96], sat: 1.05, gain: 1.02, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
  sepia: { az: 30, el: 55, sun: [1.0, 0.88, 0.68], sunI: 1.5, sky: '#d8c0a0', hor: '#e8d4b0', hemiSky: '#f4e0c0', hemiGnd: '#a88a60', hemiI: 1.5, fog: [60, 400], card: [1, 0.93, 0.82], sat: 0.55, gain: 1.02, sunDisc: 0 },
  dusk: { az: -40, el: 25, sun: [1.0, 0.72, 0.52], sunI: 1.3, sky: '#5a5a8a', hor: '#c8907a', hemiSky: '#c8b8d8', hemiGnd: '#7a5a4a', hemiI: 1.3, fog: [60, 400], card: [0.95, 0.9, 0.9], sat: 0.95, gain: 0.98, sunDisc: 0 },
  home: { az: 15, el: 55, sun: [1.0, 0.9, 0.74], sunI: 1.5, sky: '#bcd8ec', hor: '#f0e0c8', hemiSky: '#f8e8d0', hemiGnd: '#b0885a', hemiI: 1.55, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.06, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
