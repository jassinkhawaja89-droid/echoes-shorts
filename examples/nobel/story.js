// "Two Nobel Prizes vanished into a jar of acid" (Copenhagen 1940, recast 1952) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 881;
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
// lab at LAB (back wall z = -2.5, bench top y = 0.95), Copenhagen canal street at CITY, institute front at INST
export const LAB = [0, 0, 0], CITY = [-200, 0, 0], INST = [200, 0, 0];
export const FLASK_BENCH = [0.35, 0.95, -1.25], FLASK_SHELF = [2.45, 2.17, -2.2], DISH = [0.98, 0.95, -1.2];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 162, light: 'lab' },
  { id: 'city', a: 162, b: 280, light: 'city' },
  { id: 'inst', a: 280, b: 400, light: 'inst' },
  { id: 'owners', a: 400, b: 496, light: 'lab' },
  { id: 'dissolve', a: 496, b: 615, light: 'lab' },
  { id: 'shelf', a: 615, b: 710, light: 'shelf' },
  { id: 'back', a: 710, b: 805, light: 'lab' },
  { id: 'twist', a: 805, b: 881, light: 'lab' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const DROP1 = 30, DROP2 = 48, WINK = 128, STAMP_F = 440, DROPA = 530, DROPB = 548, GOLD_F = 758, NEW_F = 812, BUTTON_F = 850;
export const FLASH = [[162, 6], [280, 5], [400, 6], [496, 4], [615, 5], [710, 6], [805, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[DROP1 + 12, 0.3], [DROP2 + 12, 0.3], [WINK, 0.4], [STAMP_F, 0.8], [DROPA + 12, 0.3], [DROPB + 12, 0.3], [GOLD_F, 0.5], [NEW_F, 0.6], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- world state ----------
// liquid: 0 = clear acid (pale yellow), 1 = orange (gold dissolved); fizz 0..1
export const liquidAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return { liq: sstep((f - 58) / 40), fizz: f > DROP1 + 10 ? 1 - 0.5 * sstep((f - 120) / 40) : 0 };
  if (s === 'owners' || s === 'city' || s === 'inst') return { liq: 0, fizz: 0 };
  if (s === 'dissolve') return { liq: sstep((f - DROPB - 6) / 40), fizz: f > DROPA + 10 ? 1 : 0 };
  if (s === 'shelf') return { liq: 1, fizz: 0 };
  if (s === 'back') return { liq: 1 - 0.75 * sstep((f - GOLD_F + 10) / 30), fizz: f > 730 && f < GOLD_F + 10 ? 1 : 0 };
  return { liq: 0.25, fizz: 0 };
};
export const worldAt = (f) => {
  const s = shotAt(f).id, L = liquidAt(f);
  const flask = s === 'shelf' ? FLASK_SHELF : s === 'twist' || s === 'owners' ? null : FLASK_BENCH;
  return { shot: s, liq: L.liq, fizz: L.fizz, flask, dish: s === 'back' || s === 'twist' };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const L0 = at(LAB), C0 = at(CITY), I0 = at(INST);
const FB = FLASK_BENCH, FS = FLASK_SHELF;

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(L0(FB[0] + 0.05, 1.32, FB[2] + 1.55), L0(FB[0], 1.12, FB[2]), 40, -1), C(L0(-0.05, 1.45, 3.6), L0(-0.1, 1.15, -1.0), 44, 1), sstep((f - 96) / 40)); break;
    case 'city': c = glide(C(C0(-1.4, 1.7, 7.2), C0(0.2, 1.75, -4), 50, -1), C(C0(0.6, 1.6, 6.4), C0(0.8, 1.6, -4), 50, 1), sstep(t)); break;
    case 'inst': c = glide(C(I0(0, 1.5, 11), I0(0, 5.4, -6), 50, -1), C(I0(0.1, 1.7, 6.5), I0(0.05, 3.3, -6), 48, 1), sstep(t)); break;
    case 'owners': c = glide(C(L0(0.15, 1.5, 4.9), L0(0.15, 1.25, -0.5), 46, -1), C(L0(0.2, 1.45, 4.3), L0(0.2, 1.25, -0.5), 44, 1), sstep(t)); break;
    case 'dissolve': c = glide(C(L0(0.0, 1.45, 3.3), L0(-0.05, 1.15, -0.9), 44, -1), C(L0(0.1, 1.35, 2.6), L0(0.05, 1.1, -1.0), 42, 1), sstep(t)); break;
    case 'shelf': c = glide(C(L0(FS[0] - 0.1, FS[1] - 0.2, 1.4), L0(FS[0] + 0.2, FS[1] + 0.15, FS[2]), 42, -1), C(L0(FS[0], FS[1] - 0.1, 0.6), L0(FS[0] + 0.2, FS[1] + 0.18, FS[2]), 40, 1), sstep(t)); break;
    case 'back': c = glide(C(L0(0.25, 1.45, 4.1), L0(0.2, 1.15, -0.9), 44, -1), C(L0(0.3, 1.35, 3.5), L0(0.25, 1.1, -1.0), 42, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(L0(0.15, 1.55, 4.6), L0(0.15, 1.45, -0.6), 50, -1), C(L0(0.15, 1.55, 4.0), L0(0.15, 1.5, -0.6), 50, 1), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.1 * easeOut((f - BUTTON_F) / 10));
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
    case 'hook': return f < 120 ? [6, dist(L0(FB[0], FB[1] + 0.2, FB[2]))] : [0, 10];
    case 'shelf': return [6, dist(L0(FS[0], FS[1] + 0.2, FS[2]))];
    case 'dissolve': case 'back': return [4, dist(L0(0.1, 1.2, -0.8))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; return s === 'city' ? C0(0, 0, -1) : s === 'inst' ? I0(0, 0, -3) : L0(0.3, 0, -1); };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph = (f, k = 0.05) => q1((f * k) % 1);
const hev = (f, pos, o = {}, x = {}) => P('hev', 'hev', pos, { mode: 'stand', expr: 'sly', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
// a medal falling into the flask mouth (top of the flask at FB y + 0.45)
const dropMedal = (id, f, a, x0, y0) => { const k = clamp((f - a) / 12); if (f < a || k >= 1) return null;
  return FX(id, 'medal', L0(lerp(x0, FB[0], k), lerp(y0, FB[1] + 0.48, easeIn(k)), FB[2] + 0.02), 1, 0.13, { o: { wob: 200 * k } }); };
const bubbles = (f, on, liq) => on ? FX('bub', 'bubbles', L0(FB[0], FB[1] + 0.62, FB[2] + 0.05), ((f * 0.03) % 1), 0.22, { o: { col: liq > 0.5 ? '#ffb060' : '#fff0b0' } }) : null;

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], W = worldAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      push(dropMedal('m1', f, DROP1, FB[0] - 0.05, 1.5)); push(dropMedal('m2', f, DROP2, FB[0] + 0.08, 1.55));
      if (f < DROP1) push(FX('m1', 'medal', L0(FB[0] - 0.07, 1.5 + 0.02 * Math.sin(f * 0.3), FB[2] + 0.02), 1, 0.13, { o: { wob: 8 * Math.sin(f * 0.2), shine: 0.8 } }));
      if (f < DROP2) push(FX('m2', 'medal', L0(FB[0] + 0.09, 1.55 + 0.02 * Math.sin(f * 0.3 + 1), FB[2] + 0.02), 1, 0.13, { o: { wob: -8 * Math.sin(f * 0.2), shine: 0.8 } }));
      for (const a of [DROP1, DROP2]) if (f >= a + 12 && f < a + 26) push(FX('sp' + a, 'puff', L0(FB[0], FB[1] + 0.58, FB[2] + 0.05), q1((f - a - 12) / 14), 0.3));
      push(bubbles(f, W.fizz > 0, W.liq));
      if (f >= 112) { const k = back(clamp((f - 112) / 12), 1.3);
        A.push(hev(f, L0(lerp(-1.6, -0.55, k), 0, -0.3), { expr: f >= WINK ? 'wink' : 'sly', point: f >= WINK ? q1(easeOut((f - WINK) / 8)) : undefined })); }
      break;
    }
    case 'city': {
      if (f >= 172) push(FX('yr', 'year', C0(1.0, 3.0, -1.6), q1(back(clamp((f - 172) / 10), 1.4)), 1.2, { o: { year: 1940 } }));
      for (let i = 0; i < 3; i++) { const x = lerp(-4.5 - i * 1.1, 0.5 - i * 1.1, clamp((f - 200) / 70)); if (f >= 200)
        A.push(P('s' + i, i % 2 ? 'sold2' : 'sold1', C0(x, 0, -0.3 + (i % 2) * 0.5), { mode: 'march', phase: q1((f * 0.06 + i * 0.5) % 1), expr: 'stern', seed: 20 + i, blink: blinkAt(f, 20 + i) })); }
      A.push(P('d1', 'dane1', C0(1.6, 0, 0.6), { mode: 'stand', expr: f < 232 ? 'smile' : 'shock', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 2), look: f > 225 ? -0.8 : 0 }));
      A.push(P('d2', 'dane2', C0(2.4, 0, -0.2), { mode: 'stand', expr: f < 236 ? 'smile' : 'nervous', seed: 32, blink: blinkAt(f, 32), headTilt: 3 * idle(f, 3), look: f > 228 ? -0.8 : 0 }));
      if (f >= 234 && f < 250) push(FX('st', 'stars', C0(1.6, 2.45, 0.65), q1((f - 234) / 16), 0.45));
      break;
    }
    case 'inst': {
      const k = (f) => q1(back(clamp((f - 330) / 10), 1.4));
      if (f >= 330) { push(FX('mA', 'medal', I0(-0.36, 1.6, -5.5), k(f), 0.6, { o: { shine: 0.5 + 0.5 * Math.sin(f * 0.3), wob: 6 * Math.sin(f * 0.15) } }));
        push(FX('mB', 'medal', I0(0.36, 1.6, -5.5), q1(back(clamp((f - 338) / 10), 1.4)), 0.6, { o: { shine: 0.5 + 0.5 * Math.sin(f * 0.3 + 1), wob: -6 * Math.sin(f * 0.15) } })); }
      if (f >= 346 && f < 364) push(FX('sk', 'spark', I0(0, 1.6, -5.4), q1((f - 346) / 18), 1.0));
      break;
    }
    case 'owners': {
      const sh = f >= 462 ? q1(easeOut((f - 462) / 8)) : undefined;
      A.push(P('laue', 'laue', L0(-0.45, 0, -0.3), { mode: 'stand', expr: f < STAMP_F ? 'smile' : 'shock', seed: 41, blink: blinkAt(f, 41), headTilt: 3 * idle(f, 4), medal: f < STAMP_F ? q1(0.5 + 0.5 * Math.sin(f * 0.1)) : undefined, shrug: f >= STAMP_F ? sh ?? 0.3 : undefined }));
      A.push(P('franck', 'franck', L0(0.8, 0, -0.3), { mode: 'stand', expr: f < STAMP_F ? 'grin' : 'nervous', seed: 42, blink: blinkAt(f, 42), headTilt: 3 * idle(f, 5), medal: f < STAMP_F ? q1(0.5 + 0.5 * Math.sin(f * 0.1 + 1)) : undefined, shrug: f >= STAMP_F ? sh ?? 0.3 : undefined }));
      if (f >= STAMP_F) push(FX('stamp', 'stamp', L0(0.15, 1.55, 0.25), q1(clamp((f - STAMP_F) / 6)), 1.15, { o: { text: 'BANNED' } }));
      if (f >= STAMP_F && f < STAMP_F + 14) push(FX('pf', 'puff', L0(0.15, 1.2, 0.2), q1((f - STAMP_F) / 14), 0.8));
      break;
    }
    case 'dissolve': {
      const holding = f < DROPA;
      A.push(hev(f, L0(-0.4, 0, -0.35), { expr: f < DROPA ? 'sly' : f < 580 ? 'whistle' : 'grin', medal: holding ? q1(0.5 + 0.5 * easeOut((f - 500) / 15)) : undefined, point: !holding ? q1(easeOut((f - DROPA) / 8)) : undefined }));
      push(dropMedal('m1', f, DROPA, -0.05, 1.5)); push(dropMedal('m2', f, DROPB, 0.0, 1.55));
      for (const a of [DROPA, DROPB]) if (f >= a + 12 && f < a + 26) push(FX('sp' + a, 'puff', L0(FB[0], FB[1] + 0.58, FB[2] + 0.05), q1((f - a - 12) / 14), 0.3));
      push(bubbles(f, W.fizz > 0, W.liq));
      break;
    }
    case 'shelf': {
      const yrs = [1940, 1941, 1942, 1943, 1944, 1945], i = Math.min(5, Math.max(0, Math.floor((f - 628) / 13)));
      if (f >= 624) push(FX('yr', 'year', L0(FS[0] + 0.5, FS[1] + 0.42, FS[2] + 0.25), f < 634 ? q1(back(clamp((f - 624) / 10), 1.4)) : 1, 0.42, { o: { year: yrs[i] } }));
      for (let k = 0; k < 3; k++) { const p2 = ((f * 0.012) + k / 3) % 1; push(FX('dust' + k, 'puff', L0(FS[0] + 0.3 - 0.3 * k, FS[1] + 0.6 - 0.5 * p2, FS[2] + 0.3), q1(0.2 + 0.6 * p2), 0.12)); }
      break;
    }
    case 'back': {
      A.push(hev(f, L0(-0.25, 0, -0.35), { expr: f < GOLD_F ? 'neutral' : 'grin', point: f >= 728 ? q1(easeOut((f - 728) / 10)) : undefined, cheer: f >= GOLD_F + 6 ? q1(easeOut((f - GOLD_F - 6) / 8)) : undefined }));
      push(bubbles(f, W.fizz > 0, W.liq));
      if (f >= GOLD_F) push(FX('gold', 'gold', L0(DISH[0], DISH[1] + 0.14, DISH[2] + 0.05), q1(back(clamp((f - GOLD_F) / 10), 1.5)), 0.42));
      if (f >= GOLD_F + 2 && f < GOLD_F + 20) push(FX('sk', 'spark', L0(DISH[0], DISH[1] + 0.25, DISH[2] + 0.1), q1((f - GOLD_F - 2) / 18), 0.6));
      break;
    }
    case 'twist': {
      const k1 = q1(back(clamp((f - NEW_F) / 12), 1.4)), k2 = q1(back(clamp((f - NEW_F - 8) / 12), 1.4));
      A.push(P('laue', 'laue', L0(-0.6, 0, -0.5), { mode: 'stand', expr: f < NEW_F + 6 ? 'shock' : 'laugh', seed: 41, blink: blinkAt(f, 41), cheer: f >= NEW_F + 6 ? q1(easeOut((f - NEW_F - 6) / 8)) : undefined }));
      A.push(P('franck', 'franck', L0(0.9, 0, -0.5), { mode: 'stand', expr: f < NEW_F + 10 ? 'shock' : 'grin', seed: 42, blink: blinkAt(f, 42), cheer: f >= NEW_F + 10 ? q1(easeOut((f - NEW_F - 10) / 8)) : undefined }));
      if (f >= NEW_F - 4) push(FX('glow', 'glow', L0(0.15, 1.6, -0.9), 1, 1.3 * Math.max(0.05, easeOut((f - NEW_F + 4) / 14)), { rotZ: f * 0.02 }));
      if (f >= NEW_F) { push(FX('nA', 'medal', L0(-0.1, 1.6 + 0.03 * Math.sin(f * 0.2), -0.6), k1, 0.4, { o: { shine: 0.6 + 0.4 * Math.sin(f * 0.3), wob: 5 * Math.sin(f * 0.15) } }));
        push(FX('nB', 'medal', L0(0.42, 1.6 + 0.03 * Math.sin(f * 0.2 + 1), -0.6), k2, 0.4, { o: { shine: 0.6 + 0.4 * Math.sin(f * 0.3 + 1), wob: -5 * Math.sin(f * 0.15) } })); }
      if (f >= BUTTON_F && f < BUTTON_F + 18) push(FX('sk', 'spark', L0(0.16, 1.62, -0.5), q1((f - BUTTON_F) / 18), 1.1));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  lab: { az: 30, el: 62, sun: [1.0, 0.94, 0.84], sunI: 1.45, sky: '#4a5a5a', hor: '#7a8a8a', hemiSky: '#f0f4ee', hemiGnd: '#9a948a', hemiI: 1.55, fog: [40, 300], card: [1, 1, 1], sat: 1.06, gain: 1.02, sunDisc: 0 },
  shelf: { az: 30, el: 62, sun: [1.0, 0.86, 0.66], sunI: 1.2, sky: '#3a3430', hor: '#5a4a40', hemiSky: '#e8d8c0', hemiGnd: '#7a6a5a', hemiI: 1.35, fog: [40, 300], card: [1, 0.96, 0.9], sat: 0.98, gain: 0.98, sunDisc: 0 },
  city: { az: 40, el: 40, sun: [0.92, 0.94, 1.0], sunI: 1.7, sky: '#8a9aaa', hor: '#c8d0d8', hemiSky: '#d0d8e0', hemiGnd: '#8a8478', hemiI: 1.3, fog: [60, 500], card: [0.97, 0.98, 1], sat: 0.98, gain: 1.0, sunDisc: 0 },
  inst: { az: 35, el: 50, sun: [1.0, 0.96, 0.88], sunI: 2.2, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#9a9070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
