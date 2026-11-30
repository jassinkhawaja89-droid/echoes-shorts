// "Mary Toft and the rabbits" (Godalming / London 1726) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 870;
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
export const COT = [-120, 0, 0], HALL = [120, 0, 0], LON = [240, 0, 0], DOORX = 0.8;
export const BASKET = [COT[0] - 0.6, 0, COT[2] - 0.5];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 180, light: 'indoor' },
  { id: 'town', a: 180, b: 268, light: 'day' },
  { id: 'surgeon', a: 268, b: 367, light: 'indoor' },
  { id: 'king', a: 367, b: 485, light: 'hall' },
  { id: 'exam', a: 485, b: 579, light: 'indoor' },
  { id: 'crowd', a: 579, b: 671, light: 'day' },
  { id: 'porter', a: 671, b: 758, light: 'night' },
  { id: 'twist', a: 758, b: 870, light: 'night' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const RAB = 148, HOPS = [288, 306, 324, 342], KPT = 405, ANDRE_GO = 458, GLASS = 495, TRUE = 543, PAPERS = 612, JPT = 688, CONF = 718, BUN = 812, OPEN = 834, BUTTON_F = 848;
export const FLASH = [[180, 6], [268, 5], [367, 6], [485, 5], [579, 5], [671, 6], [758, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[RAB, 0.6], [HOPS[0] + 12, 0.35], [KPT, 0.4], [TRUE, 0.5], [PAPERS, 0.4], [CONF, 0.5], [BUN, 0.4], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id, door: shotAt(f).id === 'twist' && f >= OPEN ? easeOut((f - OPEN) / 14) * 0.9 : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const C0 = (x, y, z) => [COT[0] + x, y, COT[2] + z];
const H0 = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
const L0 = (x, y, z) => [LON[0] + x, y, LON[2] + z];
const T0 = (x, y, z) => [x, y, z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(C0(0.4, 1.9, 6.2), C0(0, 1.2, 0), 44, -1), C(C0(0.1, 1.3, 3.5), C0(0, 1.0, 0.25), 42, 1), sstep((f - 2) / 140)); if (f > RAB) c = creep(c, -0.06 * easeOut((f - RAB) / 20)); break;
    case 'town': c = glide(C(T0(-0.6, 4.6, 10.5), T0(0, 2.2, -1), 48, -1), C(T0(0.5, 1.7, 6.6), T0(0.6, 1.35, -0.4), 48, 1), sstep((f - 180) / 70)); break;
    case 'surgeon': c = glide(C(C0(-0.15, 1.55, 4.1), C0(-0.1, 0.95, -0.3), 44, -1), C(C0(-0.05, 1.4, 3.5), C0(-0.05, 0.9, -0.3), 44, 1), sstep(t)); break;
    case 'king': c = glide(C(H0(0, 2.5, 6.8), H0(0, 1.6, -2), 44, 0), C(H0(0.45, 1.65, 3.8), H0(0.5, 1.25, -1.3), 44, 1), sstep((f - 370) / 80)); break;
    case 'exam': c = glide(C(C0(0, 1.65, 4.3), C0(0, 1.4, 0.1), 44, -1), C(C0(0.05, 1.6, 3.5), C0(0.05, 1.4, 0.1), 44, 1), sstep(t)); break;
    case 'crowd': c = glide(C(T0(0.5, 1.1, 7.2), T0(0.5, 1.9, -1), 46, -1), C(T0(0.5, 1.5, 6.0), T0(0.5, 1.45, -0.3), 46, 2), sstep(t)); break;
    case 'porter': c = glide(C(L0(0, 1.65, 4.3), L0(0, 1.3, -0.4), 44, -1), C(L0(0.05, 1.5, 3.2), L0(0.05, 1.25, -0.4), 42, 2), sstep(t)); break;
    case 'twist': {
      c = glide(C(L0(-0.9, 1.5, 3.4), L0(-0.8, 1.1, -1.0), 44, -1), C(L0(0.35, 1.35, 2.9), L0(0.4, 1.1, -1.3), 44, 1), sstep((f - 760) / 70));
      if (f >= BUTTON_F) c = creep(c, 0.07 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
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
    case 'hook': return [f >= RAB - 4 ? 0 : 6, dist(C0(0, 1.3, 0.2))];
    case 'surgeon': return [5, dist(C0(0, 1.0, -0.2))];
    case 'exam': return [6, dist(C0(0, 1.4, 0.1))];
    case 'porter': return [6, dist(L0(0, 1.4, -0.3))];
    case 'twist': return [5, dist(L0(0, 1.2, -1.1))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: C0(0, 0, 0), town: [0, 0, 0], surgeon: C0(0, 0, -0.3), king: H0(0, 0, -1.5), exam: C0(0, 0, 0), crowd: [0.5, 0, 0], porter: L0(0, 0, -0.3), twist: L0(0, 0, -1) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const mary = (f, pos, o = {}, x = {}) => P('mary', 'mary', pos, { mode: 'stand', expr: 'smile', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
const andre = (f, pos, o = {}, x = {}) => P('andre', 'andre', pos, { mode: 'stand', expr: 'neutral', seed: 23, blink: blinkAt(f, 23), headTilt: 3 * idle(f, 6), ...o }, x);
const porter = (f, pos, o = {}, x = {}) => P('porter', 'porter', pos, { mode: 'stand', expr: 'nervous', seed: 61, blink: blinkAt(f, 61), headTilt: 4 * idle(f, 8), ...o }, x);
// rabbit sitting on the floor and bouncing (size 0.45 m; card centre is 0.18 m above its feet)
const RS = 0.45, RH = RS * 0.4;
const bunny = (id, f, base, ph, flip = false, s = RS) => { const b = Math.abs(Math.sin(f * 0.22 + ph)); return FX(id, 'rabbit', [base[0], base[1] + s * 0.4 + 0.1 * b, base[2]], 0, s, { o: { hop: q1(b), ears: q1(0.6 + 0.4 * b) }, flip }); };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const up = f >= RAB;
      A.push(mary(f, C0(0, 0, 0.2), { expr: up ? 'grin' : 'sly', shrug: up ? q1(0.7 + 0.3 * Math.sin(f * 0.25)) : undefined, headTilt: up ? 6 * Math.sin(f * 0.3) : 4 * idle(f, 1) }));
      if (up) {
        const spots = [[C0(-0.55, 0, 0.7), 0, false], [C0(0.55, 0, 0.65), 1.7, true], [C0(0.1, 0, 0.8), 3.1, false]];
        spots.forEach(([p, ph, fl], i) => { const t0 = RAB + i * 5; if (f >= t0) { const k = back(clamp((f - t0) / 8)); push(bunny('rb' + i, f, p, ph, fl, RS * Math.max(0.05, k))); if (f < t0 + 14) push(FX('pf' + i, 'puff', [p[0], 0.3, p[2] + 0.05], q1((f - t0) / 14), 0.6)); } });
      }
      break;
    }
    case 'town': {
      const w = sstep((f - 184) / 80), x = lerp(-1.3, 0.0, w);
      A.push(mary(f, T0(x, 0, 0.4), { mode: 'stroll', phase: q2(((f - 180) / 16) % 1), expr: 'smile' }));
      const rx = x - 0.65, ph = ((f - 180) / 10) % 1, hb = Math.abs(Math.sin(ph * Math.PI));
      push(FX('rb0', 'rabbit', T0(rx, RH + 0.18 * hb, 0.75), 0, RS, { o: { hop: q1(hb), ears: 1 } }));
      break;
    }
    case 'surgeon': {
      const n = HOPS.filter((t) => f >= t + 12).length;
      A.push(P('howard', 'howard', C0(0.42, 0, -0.1), { mode: 'stand', expr: n === 0 ? 'neutral' : n < 3 ? 'shock' : 'grin', seed: 31, blink: blinkAt(f, 31), headTilt: n ? 6 * Math.sin(f * 0.3) : 3 * idle(f, 2), paper: 1 }, { flip: false }));
      HOPS.forEach((t0, i) => {
        const pile = [C0(-0.72, 0.3, -0.55), C0(-0.5, 0.33, -0.45), C0(-0.62, 0.38, -0.4), C0(-0.55, 0.43, -0.5)][i];
        if (f >= t0 && f < t0 + 12) { const k = (f - t0) / 12, p = L3(C0(-1.7, RH, 0.3), pile, k); push(FX('hr' + i, 'rabbit', [p[0], p[1] + 0.45 * Math.sin(Math.PI * k), p[2]], 0, RS, { o: { hop: 1, ears: 1 } })); }
        else if (f >= t0 + 12) push(FX('hr' + i, 'rabbit', pile, 0, RS, { o: { hop: 0, ears: q1(0.7 + 0.3 * Math.sin(f * 0.2 + i)) }, flip: i % 2 === 1 }));
        if (f >= t0 + 12 && f < t0 + 24) push(FX('hp' + (i % 2), 'puff', [pile[0], 0.5, pile[2] + 0.1], q1((f - t0 - 12) / 12), 0.45));
      });
      break;
    }
    case 'king': {
      const pt = f >= KPT;
      A.push(P('king', 'king', H0(-0.1, 0, -1.1), { mode: 'stand', expr: pt ? 'stern' : 'neutral', seed: 41, blink: blinkAt(f, 41), headTilt: 0, point: pt ? q1(0.75 + 0.25 * Math.sin(f * 0.2)) : undefined }));
      const go = clamp((f - ANDRE_GO) / 30), ax = lerp(0.95, 2.2, sstep(go));
      A.push(andre(f, H0(ax, 0, -0.45), { mode: f > ANDRE_GO ? 'march' : 'stand', phase: q2(((f - ANDRE_GO) / 14) % 1), expr: pt ? 'grin' : 'neutral', headTilt: pt && f < ANDRE_GO ? 10 * Math.sin((f - KPT) * 0.35) : 3 * idle(f, 6) }, { flip: f < ANDRE_GO }));
      if (pt && f < KPT + 16) push(FX('st', 'stars', H0(0.95, 2.45, -0.35), q1((f - KPT) / 16), 0.5));
      break;
    }
    case 'exam': {
      const g = sstep((f - GLASS) / 20), tr = f >= TRUE;
      A.push(mary(f, C0(-0.45, 0, 0), { expr: tr ? 'sly' : 'nervous' }));
      A.push(andre(f, C0(0.45, 0, 0.15), { glass: q1(g), expr: tr ? 'grin' : 'whistle', headTilt: tr ? 8 * Math.sin(f * 0.3) : 3 * idle(f, 6) }, { flip: true }));
      push(bunny('rb0', f, C0(-0.02, 0, 0.6), 0.8));
      if (tr) push(FX('sp', 'speech', C0(0.25, 2.42, 0.25), q1(back(clamp((f - TRUE) / 9))), 0.95, { o: { lines: ["IT'S TRUE!"], tail: 'right' } }));
      break;
    }
    case 'crowd': {
      const crowd = [['man1', -0.75, 0.45, 11], ['wife1', -0.15, -0.25, 12], ['man2', 0.45, 0.5, 13], ['wife2', 1.05, -0.2, 14], ['man3', 1.65, 0.4, 15]];
      crowd.forEach(([who, x, z, sd], i) => { const ch = f >= 590 + i * 3;
        A.push(P(who, who, T0(x, 0, z), { mode: 'stand', expr: ch ? (i % 2 ? 'laugh' : 'shock') : 'neutral', seed: sd, blink: blinkAt(f, sd), headTilt: 6 * Math.sin(f * 0.25 + i), cheer: ch && i % 2 === 0 ? q1(0.6 + 0.4 * Math.sin(f * 0.3 + i)) : undefined, point: ch && i % 2 ? q1(0.6 + 0.3 * Math.sin(f * 0.2 + i)) : undefined }, { flip: i > 2 && i % 2 === 1 })); });
      if (f >= PAPERS) for (let i = 0; i < 6; i++) { const t0 = PAPERS + i * 6; if (f < t0) continue; const k = (f - t0) / 50;
        const x = 0.5 + (R(i * 3) - 0.5) * 3.2 + 0.4 * Math.sin(f * 0.1 + i), y = 3.6 - 2.6 * k + 0.2 * Math.sin(f * 0.15 + i), z = -0.2 + 3.2 * k;
        if (k < 1.2) push(FX('np' + i, 'paper', T0(x, y, z), 0, 0.62, { rotZ: 0.6 * Math.sin(f * 0.12 + i * 2), o: { text: 'RABBITS!' } })); }
      push(FX('rb0', 'rabbit', T0(2.1, RH + 0.12 * Math.abs(Math.sin(f * 0.2)), 0.9), 0, RS, { o: { hop: q1(Math.abs(Math.sin(f * 0.2))), ears: 1 }, flip: true }));
      break;
    }
    case 'porter': {
      const cf = f >= CONF;
      A.push(P('judge', 'judge', L0(-0.55, 0, -0.6), { mode: 'stand', expr: 'stern', seed: 71, blink: blinkAt(f, 71), headTilt: 3 * idle(f, 9), point: f >= JPT ? q1(0.8 + 0.2 * Math.sin(f * 0.3)) : undefined }));
      A.push(porter(f, L0(0.5, 0, -0.1), { expr: cf ? 'pained' : 'nervous', shrug: q1(0.8 + 0.2 * Math.sin(f * 0.6)), headTilt: cf ? 8 * Math.sin(f * 0.4) : 5 * Math.sin(f * 0.6) }, { flip: true }));
      for (let i = 0; i < 2; i++) { const k = ((f - 671) / 18 + i * 0.5) % 1; push(FX('dr' + i, 'drop', L0(0.82 - 0.05 * i, 2.0 - 0.3 * k, -0.05), 0, 0.12 * (1 - k * 0.5))); }
      if (cf && f < CONF + 16) push(FX('st', 'stars', L0(0.45, 2.45, 0), q1((f - CONF) / 16), 0.5));
      break;
    }
    case 'twist': {
      const w = sstep((f - 760) / 58), x = lerp(-1.7, 0.05, w), z = lerp(-0.8, -1.25, w), walking = f > 760 && f < 818;
      const b = f >= BUN ? back(clamp((f - BUN) / 8)) : 0;
      A.push(porter(f, L0(x, 0, z), { mode: walking ? 'stroll' : 'stand', phase: q2(((f - 760) / 18) % 1), expr: f >= BUTTON_F ? 'grin' : f >= BUN ? 'shock' : 'sly', sack: 1, bun: q1(b), headTilt: f >= BUN ? 6 * Math.sin(f * 0.4) : 3 * idle(f, 8) }));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('st', 'stars', L0(x + 0.45, 1.5, z + 0.2), q1((f - BUTTON_F) / 16), 0.5));
      if (f >= BUN && f < BUN + 12) push(FX('pf', 'puff', L0(x + 0.4, 1.05, z + 0.15), q1((f - BUN) / 12), 0.4));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.92, 0.8], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.7, fog: [60, 400], card: [1, 0.97, 0.93], sat: 1.06, gain: 1.02, sunDisc: 0 },
  hall: { az: -30, el: 60, sun: [1.0, 0.95, 0.85], sunI: 1.5, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f0ecf4', hemiGnd: '#b8a078', hemiI: 1.6, fog: [60, 400], card: [1, 0.99, 0.96], sat: 1.08, gain: 1.02, sunDisc: 0 },
  night: { az: 40, el: 62, sun: [1.0, 0.8, 0.55], sunI: 1.3, sky: '#1a2440', hor: '#2a3456', hemiSky: '#a0aee0', hemiGnd: '#7a6050', hemiI: 1.65, fog: [40, 300], card: [0.97, 0.94, 0.93], sat: 1.02, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
