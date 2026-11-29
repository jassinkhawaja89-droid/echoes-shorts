// "Jack the Signalman" (Uitenhage, Cape Colony, 1881-1890) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 876;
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
const q1 = (v) => Math.round(v * 10) / 10;

// ---------- layout ----------
export const RZ = -5, STATION = [0, 0, -13], LEV = [3, 0, -0.5], SIG = [4.6, 0, -3.35], MARKET = [-40, 0, 0], PLAT = [-3, 0, 0.5];
export const JS = 0.95; // Jack's card scale

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 94, light: 'day' },
  { id: 'sa', a: 94, b: 170, light: 'day' },
  { id: 'wide', a: 170, b: 274, light: 'golden' },
  { id: 'buy', a: 274, b: 348, light: 'day' },
  { id: 'push', a: 348, b: 402, light: 'day' },
  { id: 'levers', a: 402, b: 460, light: 'day' },
  { id: 'report', a: 460, b: 566, light: 'day' },
  { id: 'test', a: 566, b: 652, light: 'day' },
  { id: 'nine', a: 652, b: 730, light: 'day' },
  { id: 'pay', a: 730, b: 876, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[92, 6], [272, 6], [650, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const PULL_F = 30, POP_F = 300, SEE_F = 470, LETTER_F = 516, TEST_PULL = 596, PASS_F = 620, BOTTLE_F = 812, BUTTON_F = 850;
export const KICKS = [[PULL_F + 4, 0.4], [POP_F, 0.4], [SEE_F, 0.5], [PASS_F, 0.5], [BOTTLE_F, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// lever states: [l0..l3] pull values, and which lever is in Jack's hand
const pulse = (f, t0, d = 10) => (f < t0 ? 0 : f < t0 + d ? back((f - t0) / d) : 1);
const leversAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return { lv: [0, 0.1, 0, q1(pulse(f, PULL_F))], pull: 3 };
  if (s === 'levers' || s === 'nine') { const per = s === 'nine' ? 10 : 14, k = Math.floor((f - shotAt(f).a) / per), i = 2 + (k % 2), ph = ((f - shotAt(f).a) % per) / per;
    const v = q1(Math.sin(Math.PI * clamp(ph * 1.3))); const lv = [0, 0, 0, 0]; lv[i] = v; return { lv, pull: i }; }
  if (s === 'report') return { lv: [0, 0, q1(0.5 + 0.5 * Math.sin(f * 0.2)), 0], pull: 2 };
  if (s === 'test') return { lv: [0, 0, 0, q1(pulse(f, TEST_PULL))], pull: 3 };
  return { lv: [0, 0, 0, 0], pull: 3 };
};
const trainAt = (f) => { const s = shotAt(f).id; if (s === 'hook') return -40 + (f - 10) * 0.6; if (s === 'sa') return -400; if (s === 'report') return -3; if (s === 'test') return -45 + (f - 566) * 0.55; return -400; };
const chairAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'wide') return [PLAT[0], 0, PLAT[2]];
  if (s === 'buy') return [MARKET[0] - 1.1, 0, MARKET[2] - 0.2];
  if (s === 'push') return [PLAT[0] - 1.5 + 0.085 * (f - 348), 0, PLAT[2]];
  if (s === 'levers') return [LEV[0] + 1.75, 0, LEV[2] + 0.35];
  if (s === 'pay') return [LEV[0] + 1.5, 0, LEV[2] + 0.35];
  return null;
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  const sig = s === 'hook' ? sstep((f - PULL_F - 4) / 8) : s === 'test' ? sstep((f - TEST_PULL - 4) / 8) : s === 'levers' || s === 'nine' ? leversAt(f).lv[3] : 0;
  return { shot: s, trainX: trainAt(f), sig, chair: chairAt(f) };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const Lv = at(LEV), Mk = at(MARKET), Pl = at(PLAT);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(Lv(0.6, 1.7, 6.2), Lv(0.3, 1.9, -2), 46, -1), C(Lv(0.15, 1.25, 3.6), Lv(0.0, 1.0, -0.5), 44, 1), sstep((f - 4) / 70)); break;
    case 'sa': c = glide(C([-2.6, 2.0, 3.2], [-2.2, 2.3, -3], 44, -1), C([0.2, 3.4, 8.5], [-1.4, 2.6, -8], 44, 1), sstep(t)); break;
    case 'wide': c = orbit(creep(C(Pl(0.5, 1.35, 3.4), Pl(0.0, 1.05, 0), 44, 0), 0.0018 * (f - 170)), -6 + 10 * sstep(t)); break;
    case 'buy': c = orbit(creep(C(Mk(0.0, 1.45, 5.6), Mk(0.05, 0.95, -0.5), 46, 0), 0.0015 * (f - 274)), 6 - 10 * sstep(t)); break;
    case 'push': { const ch = chairAt(f); c = C([ch[0] - 0.1, 1.35, ch[2] + 4.4], [ch[0] - 0.45, 0.9, ch[2]], 46, 1.2 * Math.sin(f * 0.08)); break; }
    case 'levers': c = orbit(creep(C(Lv(0.7, 1.5, 5.2), Lv(0.7, 1.0, -0.3), 46, 0), 0.0015 * (f - 402)), -5 + 9 * sstep(t)); break;
    case 'report': c = glide(C(Lv(-2.9, 1.6, 5.2), Lv(-1.0, 1.3, 0), 46, 0), C(Lv(-2.6, 1.55, 4.7), Lv(-1.1, 1.25, 0), 44, 1), sstep(t)); break;
    case 'test': c = orbit(creep(C(Lv(0.2, 1.5, 5.6), Lv(-0.7, 1.15, 0), 46, 0), 0.0015 * (f - 566)), 5 - 9 * sstep(t)); break;
    case 'nine': c = orbit(C(Lv(0.75, 1.5, 5.2), Lv(0.75, 1.15, -0.4), 46, 0), -10 + 20 * sstep(t)); break;
    case 'pay': {
      c = creep(C(Lv(0.35, 1.45, 5.6), Lv(0.35, 1.05, 0), 46, 0), 0.0012 * (f - 730));
      if (f >= BUTTON_F) c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 8));
      c.roll += f >= BUTTON_F ? 2.5 * easeOut((f - BUTTON_F) / 10) : 0; break;
    }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [6, dist(Lv(0.3, 1.0, 0))];
    case 'wide': return [7, dist(Pl(0, 1.2, 0))];
    case 'report': return [6, dist(Lv(-2.2, 1.6, 1.6))];
    case 'pay': return [6, dist(Lv(0.3, 1.0, 0.2))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const id = shotAt(f).id; return id === 'sa' ? [0, 0, -6] : id === 'buy' ? MARKET : id === 'wide' || id === 'push' ? PLAT : LEV; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const B = (id, pos, opts = {}, extra = {}) => ({ id, kind: 'baboon', pos, opts, scale: JS, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const stander = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const wideIn = (f, expr, opts = {}) => { const ch = chairAt(f); return P('wide', 'wide', [ch[0], 0.56, ch[2]], { mode: 'sit', expr, seed: 7, blink: blinkAt(f, 7), headTilt: 3 * idle(f, 7), ...opts }, { noBlob: true }); };
const jackLev = (f, expr = 'focus', cap = true) => { const L = leversAt(f); return B('jack', Lv(0, 0, 0), { cx: 400, levers: L.lv, pull: L.pull, pose: 'lever', expr, cap }, { roll: 0.02 * Math.sin(f * 0.2) }); };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': push(jackLev(f, f < PULL_F ? 'focus' : 'grin')); if (f > 56) push(FX('stm', 'steam', [trainAt(f) + 10.7, 4.2, RZ], q1(((f - 56) / 20) % 1), 1.6)); break;
    case 'sa': push(P('pw', 'off2', [-4.2 + 0.045 * (f - 94), 0, -1.3], { mode: 'stroll', phase: q1((f / 20) % 1), expr: 'smile', seed: 23, blink: blinkAt(f, 23) }, { flip: false })); break;
    case 'wide': push(wideIn(f, f < 220 ? 'neutral' : 'nervous', { headTilt: -4 + 2 * idle(f, 1) })); break;
    case 'buy': {
      push(wideIn(f, f < POP_F ? 'smile' : 'laugh', { headTilt: 3 * Math.sin(f * 0.2) }));
      push(stander(f, 'tr', 'trader', Mk(1.35, 0, -1.3), 9, 'smile', { point: f > 290 ? 0.4 : undefined }, { flip: true }));
      if (f >= POP_F - 2) { const k = back((f - POP_F + 2) / 10); push(B('jack', Mk(0.15, 0.6 * (1 - Math.min(1, k)), -0.6), { pose: f > POP_F + 10 ? 'cheer' : 'hang', wave: q1((f / 14) % 1), expr: 'grin' }, { scale: JS * Math.max(0.2, Math.min(1, k)) })); }
      if (f >= POP_F && f < POP_F + 16) push(FX('st', 'stars', Mk(0.2, 1.5, -0.4), q1((f - POP_F) / 16), 1.0));
      if (f > POP_F + 10) push(FX('ht', 'heart', Mk(-0.5, 1.9 + 0.3 * ((f - POP_F) / 40 % 1), -0.2), 0, 0.3));
      break;
    }
    case 'push': {
      const ch = chairAt(f);
      push(wideIn(f, 'grin', { headTilt: 3 * Math.sin(f * 0.25) }));
      push(B('jack', [ch[0] - 1.12, 0, ch[2] - 0.05], { pose: 'push', expr: 'happy', step: q1((f / 12) % 1) }));
      break;
    }
    case 'levers': push(jackLev(f, 'focus'), wideIn(f, 'grin', { point: q1(0.4 + 0.2 * Math.sin(f * 0.2)) })); break;
    case 'report': {
      push(jackLev(f, 'focus'));
      const seen = f >= SEE_F;
      push(stander(f, 'lady', 'lady', Lv(-2.2, 0, 1.6), 13, f < SEE_F ? 'smile' : f < LETTER_F ? 'shock' : 'stern', { point: seen && f < LETTER_F + 10 ? q1(Math.min(1, back((f - SEE_F) / 8))) : undefined, headTilt: seen && f < LETTER_F ? 4 * Math.sin(f * 0.8) : 2 * idle(f, 3) }, { roll: seen && f < LETTER_F ? 0.03 * Math.sin(f * 1.1) : 0 }));
      if (seen && f < LETTER_F) push(FX('bg', 'bang', Lv(-2.0, 2.75 + 0.04 * Math.sin(f * 0.3), 1.7), 0, 0.55 * Math.min(1, back((f - SEE_F) / 8))));
      if (f >= LETTER_F) { const k = easeIn((f - LETTER_F - 8) / 40); push(FX('lt', 'letter', Lv(-1.7 + 3.0 * k, 1.5 + 2.0 * k, 1.6 - 1.5 * k), 0, 0.38 * Math.min(1, back((f - LETTER_F) / 8)), { rotZ: 0.3 * Math.sin(f * 0.3) })); }
      break;
    }
    case 'test': {
      const ok = f >= PASS_F;
      push(jackLev(f, f < TEST_PULL ? 'focus' : 'grin'));
      push(stander(f, 'o1', 'off1', Lv(-1.55, 0, 0.7), 21, ok ? 'grin' : 'stern', { cheer: ok ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }, { scale: 1.0 }));
      push(stander(f, 'o2', 'off2', Lv(-0.75, 0, 1.35), 23, ok ? 'laugh' : 'sly', { cheer: ok ? q1(0.5 + 0.5 * Math.sin(f * 0.3 + 1)) : undefined }));
      if (ok && f < PASS_F + 16) push(FX('st', 'stars', Lv(0.25, 1.75, 0.1), q1((f - PASS_F) / 16), 1.0));
      if (f > 600) push(FX('stm', 'steam', [trainAt(f) + 10.7, 4.2, RZ], q1(((f - 600) / 20) % 1), 1.6));
      break;
    }
    case 'nine': {
      push(jackLev(f, 'focus'));
      const n = Math.min(9, 1 + Math.floor((f - 655) / 7));
      push(FX('bd', 'board', Lv(1.55, 1.75, -0.2), 0, 1.15, { o: { n } }));
      break;
    }
    case 'pay': {
      const bottle = f >= BOTTLE_F;
      push(B('jack', Lv(0.25, 0, 0.1), { pose: bottle ? 'bottle' : 'take', expr: 'grin', cap: true }, { roll: bottle ? 0.04 * Math.sin(f * 0.3) : 0 }));
      push(stander(f, 'o1', 'off1', Lv(-0.8, 0, 0.35), 21, 'smile', { point: f < BOTTLE_F ? q1(0.5 + 0.1 * Math.sin(f * 0.3)) : undefined }));
      push(wideIn(f, f < BOTTLE_F ? 'smile' : 'laugh', { headTilt: f > BOTTLE_F ? 4 * Math.sin(f * 0.3) : 2 * idle(f, 2) }));
      if (f >= 744 && f < 806) for (let i = 0; i < 4; i++) { const ph = ((f - 744) / 16 + i * 0.25) % 1; push(FX('cn' + i, 'coin', Lv(-0.3 + 0.75 * ph, 1.4 + 0.3 * Math.sin(Math.PI * ph), 0.3), 0, 0.16, { rot: q1((f / 10 + i * 0.3) % 1) })); }
      if (f >= BOTTLE_F && f < BOTTLE_F + 16) push(FX('st', 'stars', Lv(0.55, 1.9, 0.2), q1((f - BOTTLE_F) / 16), 1.0));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('s2', 'stars', Lv(0.4, 2.1, 0.25), q1((f - BUTTON_F) / 16), 1.2));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 55, sun: [1.0, 0.95, 0.84], sunI: 2.5, sky: '#5aa0e0', hor: '#e8e0c8', hemiSky: '#c6dcf2', hemiGnd: '#a89060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 28, sun: [1.0, 0.8, 0.55], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.94, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => { const s = shotAt(f); if (s.id === 'nine') return LIGHTS[Math.floor((f - 655) / 7) % 2 ? 'golden' : 'day']; return LIGHTS[s.light]; };
