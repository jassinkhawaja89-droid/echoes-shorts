// "The Mountain Man" (Dashrath Manjhi, Gehlaur, India 1960-1982) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 884;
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
// The ridge runs along x with its village-side face at z = RIDGE_F (= -6) and its back at z = -15; the cut is x in [-GAP, GAP].
// Village (huts, palms) at z > 0, town behind the ridge at z < -25.
export const RIDGE_F = -6, RIDGE_B = -15, RIDGE_H = 9, GAP = 1.7;
export const WORK = [-0.6, 0, -4.6];          // where he chips (work rock to his right)
export const ROCK = [1.15, 0.78, -5.0, 0.85]; // work rock: x, y, z, radius
export const HUT_W = [-4.6, 0, 1.8];          // wife's hut
export const WIFE = [-2.35, 0, 5.3], HUSB = [-1.2, 0, 5.5], SIGN = [0.95, 0.95, 4.9];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 105, light: 'day' },
  { id: 'village', a: 105, b: 268, light: 'day' },
  { id: 'wife', a: 268, b: 380, light: 'warm' },
  { id: 'tools', a: 380, b: 462, light: 'day' },
  { id: 'laugh', a: 462, b: 552, light: 'day' },
  { id: 'years', a: 552, b: 664, light: 'golden' },
  { id: 'through', a: 664, b: 728, light: 'day' },
  { id: 'payoff', a: 728, b: 884, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[105, 6], [552, 6], [664, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
// hammer strikes (frame of impact)
const HOOK_HITS = [10, 30, 50, 70, 90];
const TOOL_HITS = [446];
const LAUGH_HITS = [478, 496, 514, 532, 548];
const YEAR_HITS = []; for (let f = 562; f < 660; f += 11) YEAR_HITS.push(f);
export const HITS = [...HOOK_HITS, ...TOOL_HITS, ...LAUGH_HITS, ...YEAR_HITS];
export const CROSS_F = 796, POP_F = 846, YEARS = [1960, 1964, 1968, 1972, 1976, 1979, 1982];
export const KICKS = [[10, 0.35], [30, 0.3], [50, 0.3], [446, 0.6], [700, 0.4], [CROSS_F, 0.4], [POP_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// hammer swing value for bodyFront prop: 0 = raised high, 1 = struck down. Swing down over 5 f to each hit, then lift back up.
const swing = (f, hits, period) => {
  let best = 0.15;
  for (const h of hits) { const d = f - h; if (d >= -5 && d < 0) best = Math.max(best, lerp(0.05, 1, easeIn((d + 5) / 5))); else if (d >= 0 && d < period - 5) best = Math.max(best, lerp(1, 0.05, sstep(d / (period - 5)))); }
  return best;
};
const lastHit = (f, hits) => { let h = -1e9; for (const x of hits) if (x <= f) h = x; return h; };

// ---------- world state ----------
export const yearAt = (f) => { if (f < 562) return 1960; const i = Math.min(YEARS.length - 1, Math.floor((f - 562) / 14)); return YEARS[i]; };
export const worldAt = (f) => {
  const s = shotAt(f).id;
  let cut = 0;
  if (s === 'tools' || s === 'laugh') cut = 0.03;
  if (s === 'years') cut = lerp(0.08, 0.93, sstep((f - 562) / 92));
  if (s === 'through' || s === 'payoff') cut = 1;
  return { shot: s, cut };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const W_ = (x, y, z) => [WORK[0] + x, y, WORK[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(W_(0.35, 1.55, 3.2), W_(0.35, 1.4, 0), 42, -1), C([2.0, 6.5, 15], [0, 5.2, -8], 46, 1), sstep((f - 22) / 76)); break;
    case 'village': c = glide(C([7, 13, 30], [-1, 3.5, 0], 46, -1), C([-0.4, 1.9, 13.2], [-0.8, 2.3, 0], 44, 1), sstep((f - 108) / 140)); break;
    case 'wife': { const pan = sstep((f - 318) / 34); c = glide(C([-1.8, 1.35, 10.6], [-1.75, 1.05, 5.3], 42, -1), C([-0.5, 1.4, 10.0], [0.45, 1.3, 4.9], 42, 1), pan); c = creep(c, 0.0012 * (f - 268)); break; }
    case 'tools': c = glide(C(W_(0.4, 1.6, 3.6), W_(0.4, 1.35, 0), 42, -1), C(W_(0.35, 1.5, 2.5), W_(0.35, 1.38, 0), 40, 1), sstep(t)); break;
    case 'laugh': c = glide(C([-1.3, 1.6, 2.9], [-1.5, 1.3, -4.2], 46, 1), C([-1.9, 1.6, 2.4], [-1.6, 1.35, -4.2], 46, -1), sstep(t)); break;
    case 'years': c = glide(C([0.3, 2.3, 4.8], [-0.1, 2.7, -6], 46, -1), C([0.1, 1.9, 2.4], [-0.2, 2.5, -6], 46, 1), sstep(t)); break;
    case 'through': c = glide(C([1.0, 2.2, 4.2], [-0.2, 2.0, -12], 44, -1), C([0.4, 1.65, 1.2], [-0.3, 1.7, -10], 44, 1), sstep(t)); break;
    case 'payoff': {
      c = glide(C([-0.35, 1.6, 10.6], [-0.25, 1.45, 4.9], 42, -1), C([0.05, 1.65, 9.7], [0.1, 1.55, 4.9], 42, 0), sstep((f - 728) / 100));
      if (f >= POP_F) c = creep(c, 0.16 * easeOut((f - POP_F) / 10));
      c.roll += f >= POP_F ? 3 * easeOut((f - POP_F) / 10) : 0; break;
    }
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
    case 'hook': return [f < 40 ? 7 : 0, dist(W_(0, 1.5, 0))];
    case 'wife': return [6, dist(f < 330 ? [-1.75, 1.0, 5.4] : [SIGN[0], 1.4, SIGN[2]])];
    case 'tools': return [8, dist(W_(0, 1.5, 0))];
    case 'laugh': return [5, dist([-1.9, 1.4, -3.4])];
    case 'payoff': return [5, dist([0.3, 1.5, 4.9])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, -4], village: [0, 0, 2], wife: [-1, 0, 4], tools: WORK, laugh: WORK, years: [0, 0, -6], through: [0, 0, -8], payoff: [0, 0, 4.5] }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const hero = (f, pos, who, o = {}, x = {}) => P('hero', who, pos, { mode: 'stand', expr: 'stern', seed: 7, blink: blinkAt(f, 7), headTilt: 3 * idle(f, 1), ...o }, x);
// chipping at the work rock: hammer swings to each hit, chips fly from the rock face
const chipping = (A, f, hits, period, who, expr = 'stern') => {
  const k = swing(f, hits, period), h = lastHit(f, hits), d = f - h;
  A.push(hero(f, WORK, who, { prop: ['hammer', q2(k)], chisel: true, expr, headTilt: 4 * k - 2 }, { roll: 0.03 * (k - 0.5) }));
  if (d >= 0 && d < 14) A.push(FX('chip' + (hits.indexOf(h) % 2), 'chips', [WORK[0] + 0.62, 1.25, WORK[2] + 0.12], d / 14, 0.75, { seed: h }));
};
const villager = (n, f, pos, o = {}, x = {}) => P('vil' + n, 'v' + n, pos, { mode: 'stand', expr: 'smile', seed: 30 + n, blink: blinkAt(f, 30 + n), headTilt: 3 * idle(f, 4 + n), ...o }, x);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': chipping(A, f, HOOK_HITS, 20, 'manjhi'); break;
    case 'village': {
      // he walks up the village path toward the camera; villagers about
      const w = sstep((f - 120) / 120), z = lerp(2.5, 8.6, w);
      A.push(hero(f, [-0.7, 0, z], 'manjhi', { mode: w > 0 && w < 1 ? 'stroll' : 'stand', phase: q2(((f - 120) / 22) % 1), expr: 'smile' }));
      A.push(villager(1, f, [-3.2, 0, 6.5], { wave: f > 200 ? q2(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      A.push(villager(2, f, [2.6, 0, 5.0], { expr: 'smile_closed' }));
      if (f >= 112 && f < 226) A.push(FX('year', 'year', [-0.3, 4.4, 6.5], back((f - 112) / 12), Math.max(0.05, 2.2 * back((f - 112) / 12) * (1 - easeIn((f - 212) / 14))), { o: { year: 1960 } }));
      break;
    }
    case 'wife': {
      A.push(P('wife', 'wife', WIFE, { mode: 'sit', expr: 'pained', seed: 12, blink: blinkAt(f, 12), headTilt: -4 + 2 * idle(f, 2), ankle: true, pot: true }));
      A.push(hero(f, HUSB, 'manjhi', { expr: f < 330 ? 'nervous' : 'stern', worry: f < 330, point: f >= 330 ? q2(back((f - 330) / 10)) : undefined, look: f >= 330 ? 1 : -1, headTilt: f < 330 ? -5 + 3 * idle(f, 3) : 2 }));
      A.push(FX('sign', 'sign', SIGN, 0, 1.05, { o: { cross: 0, pop: 0, dir: 'right' } }));
      break;
    }
    case 'tools': {
      // picks the hammer up (from hanging to raised), then the first strike on "chisel"
      const raise = sstep((f - 392) / 22);
      const k = f < 441 ? lerp(1, 0.05, raise) : swing(f, TOOL_HITS, 40);
      A.push(hero(f, WORK, 'manjhi', { prop: ['hammer', q2(k)], chisel: f >= 420 || raise > 0.5, expr: f < 430 ? 'stern' : 'stern', headTilt: 3 * idle(f, 2) }, { roll: 0.02 * Math.sin(f * 0.12) }));
      if (f >= 446 && f < 460) A.push(FX('chip0', 'chips', [WORK[0] + 0.62, 1.25, WORK[2] + 0.12], (f - 446) / 14, 0.75, { seed: 446 }));
      break;
    }
    case 'laugh': {
      chipping(A, f, LAUGH_HITS, 18, 'manjhi');
      const lf = (n) => q2(Math.abs(Math.sin((f - 462) * 0.35 + n)));
      A.push(villager(1, f, [-2.55, 0, -3.0], { expr: 'laugh', point: f < 520 ? q2(back((f - 468) / 9)) : undefined, temple: f >= 520 ? q2(((f - 520) / 14) % 1) : undefined, headTilt: 7 * Math.sin((f - 462) * 0.35) }, { roll: 0.04 * Math.sin((f - 462) * 0.35) }));
      A.push(villager(3, f, [-1.65, 0, -3.5], { expr: 'laugh', headTilt: -6 * Math.sin((f - 462) * 0.32 + 1) }, { roll: -0.04 * Math.sin((f - 462) * 0.32 + 1)}));
      if (f >= 470 && f < 520) A.push(FX('bub', 'speech', [-1.95, 2.75, -3.2], back((f - 470) / 8), 1.2, { o: { lines: ['HA HA!'], tail: 'left' } }));
      if (f >= 522) A.push(FX('bub2', 'speech', [-1.95, 2.75, -3.2], back((f - 522) / 8), 1.2, { o: { lines: ['MAD!'], tail: 'left' } }));
      break;
    }
    case 'years': {
      const y = yearAt(f);
      chipping(A, f, YEAR_HITS, 11, y >= 1972 ? 'manjhiOld' : 'manjhi');
      const i = YEARS.indexOf(y), f0 = 562 + i * 14;
      A.push(FX('cal', 'year', [-0.35, 3.75, -4.2], 0, Math.max(0.05, 0.95 * (f < 568 ? back((f - 556) / 10) : 1 + 0.12 * Math.max(0, 1 - (f - f0) / 6))), { o: { year: y } }));
      break;
    }
    case 'through': {
      const w = sstep((f - 664) / 50), z = lerp(-13, -6.2, w);
      A.push(hero(f, [-0.25, 0, z], 'manjhiOld', { mode: w < 1 ? 'stroll' : 'stand', phase: q2(((f - 664) / 20) % 1), expr: f < 696 ? 'smile' : 'relief_open', cheer: f >= 696 ? q2(back((f - 696) / 10)) : undefined }));
      break;
    }
    case 'payoff': {
      A.push(hero(f, [-0.38, 0, 5.3], 'manjhiOld', { expr: f < POP_F ? 'smile' : 'relief_open', point: q2(back((f - 740) / 10)), look: 1, headTilt: 3 * idle(f, 2) }));
      const wl = sstep((f - 786) / 40); A.push(P('wife', 'wife', [-1.0 - 1.6 * wl, 0, 6.1], { mode: wl > 0 && wl < 1 ? 'stroll' : 'stand', phase: q2(((f - 786) / 20) % 1), expr: 'smile_closed', seed: 12, blink: blinkAt(f, 12), headTilt: 3 * idle(f, 5), wave: undefined }, { flip: wl > 0 }));
      A.push(FX('sign', 'sign', [0.55, 0.95, 4.9], 0, 1.05, { o: { cross: q2((f - CROSS_F) / 10), pop: q2((f - POP_F) / 9), dir: 'up' } }));
      if (f >= POP_F && f < POP_F + 24) A.push(FX('stars', 'stars', [0.55, 2.5, 5.0], q1(((f - POP_F) / 24) % 1), 0.9));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 55, sun: [1.0, 0.95, 0.82], sunI: 2.3, sky: '#5aa6dc', hor: '#f2dfb8', hemiSky: '#d8e4ec', hemiGnd: '#b8945a', hemiI: 1.2, fog: [60, 520], card: [1, 1, 0.98], sat: 1.1, gain: 1.0, sunDisc: 0 },
  warm: { az: 60, el: 35, sun: [1.0, 0.86, 0.66], sunI: 2.2, sky: '#7ab0d8', hor: '#f4d4a4', hemiSky: '#f0d8b4', hemiGnd: '#a8804a', hemiI: 1.2, fog: [50, 450], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.76, 0.5], sunI: 2.3, sky: '#d89868', hor: '#f4c890', hemiSky: '#f4d0a0', hemiGnd: '#9a7040', hemiI: 1.15, fog: [50, 420], card: [1, 0.93, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
