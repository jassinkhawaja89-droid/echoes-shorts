// "The Night the Moon Split" (Canterbury, 18 June 1178) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 863;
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
export const CLOSE = [0, 0, 0], MOON = [10, 42, -80], OFFICE = [80, 0, 0], CATH = [-30, 0, -50];
export const MONKS = [[-0.8, -0.5], [-0.4, 0.1], [0, -0.2], [0.42, 0.15], [0.82, -0.45]];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 114, light: 'night' },
  { id: 'canterbury', a: 114, b: 222, light: 'dusk' },
  { id: 'split', a: 222, b: 322, light: 'night' },
  { id: 'torch', a: 322, b: 438, light: 'night' },
  { id: 'snake', a: 438, b: 526, light: 'night' },
  { id: 'black', a: 526, b: 580, light: 'night' },
  { id: 'crater', a: 580, b: 708, light: 'office' },
  { id: 'old', a: 708, b: 776, light: 'office' },
  { id: 'meteor', a: 776, b: 863, light: 'night' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[111, 6], [577, 6], [773, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const SPLIT_F = 284, HOOK_SPLIT = 72, STAMP_F = 740, METEOR_F = 816, BUTTON_F = 836;
export const KICKS = [[HOOK_SPLIT, 0.5], [SPLIT_F, 0.7], [330, 0.4], [STAMP_F, 0.6], [METEOR_F, 0.5], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

/** state of the moon: split 0..1, fire 0..1, writhe 0..1, black 0..1 */
export const moonAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return { split: back((f - HOOK_SPLIT) / 10), fire: 0.5 * sstep((f - 80) / 20), writhe: 0, black: 0 };
  if (s === 'split') return { split: back((f - SPLIT_F) / 12), fire: 0, writhe: 0, black: 0 };
  if (s === 'torch') return { split: 1, fire: easeOut((f - 326) / 14), writhe: 0, black: 0 };
  if (s === 'snake') return { split: 1, fire: 0.7, writhe: sstep((f - 444) / 16), black: 0 };
  if (s === 'black') return { split: 1, fire: 0.6 * (1 - sstep((f - 534) / 18)), writhe: 1 - sstep((f - 534) / 26), black: sstep((f - 538) / 26) };
  return { split: 0, fire: 0, writhe: 0, black: 0 };
};
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const O_ = at(OFFICE);
const MLOOK = [MOON[0] - 4, MOON[1] - 13, MOON[2]];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C([0.3, 0.7, 5.4], [0.5, 3.6, -10], 50, -2), C([0.1, 0.85, 4.5], [0.7, 3.9, -10], 50, 1), sstep(t)); break;
    case 'canterbury': c = glide(C([-6, 34, 34], [-8, 18, -60], 46, 0), C([2, 3, 14], [0.5, 4.5, -30], 46, -1), sstep((f - 114) / 100)); break;
    case 'split': c = glide(C([0.2, 0.9, 5.5], MLOOK, 34, 0), C([0.2, 0.9, 5.5], MLOOK, 29, 1.5), sstep(t)); break;
    case 'torch': c = glide(C([0.2, 0.9, 5.5], MLOOK, 29, 1.5), C([-0.4, 0.8, 5.9], [MOON[0] - 1, MOON[1] - 15, MOON[2]], 37, -2), easeOut((f - 322) / 40) * 0.7 + 0.3 * sstep(t)); break;
    case 'snake': c = glide(C([0.5, 0.95, 3.4], [0.6, 2.7, -6], 46, 2), C([0.2, 0.95, 3.0], [0.5, 2.9, -6], 46, -2), sstep(t)); break;
    case 'black': c = glide(C([0.2, 0.9, 5.5], MLOOK, 31, 0), C([0.2, 0.9, 5.5], MLOOK, 25, 0), sstep(t)); break;
    case 'crater': c = glide(C(O_(-0.35, 1.6, 5.2), O_(-0.1, 1.6, -1), 46, 0), C(O_(0.0, 1.7, 4.3), O_(0.0, 1.65, -1), 46, 1), sstep(t)); break;
    case 'old': c = creep(C(O_(0.35, 1.95, 1.4), O_(0.35, 1.95, -2.3), 42, -1), 0.0016 * (f - 708)); break;
    case 'meteor': {
      c = glide(C([0.4, 1.05, 4.8], [1.4, 5.6, -20], 50, 0), C([0.3, 1.0, 4.2], [1.4, 5.8, -20], 50, 0), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.05 * easeOut((f - BUTTON_F) / 8));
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
    case 'crater': return [7, dist(O_(-0.5, 1.6, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return s === 'crater' || s === 'old' ? OFFICE : s === 'canterbury' ? [-8, 0, -20] : CLOSE;
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10, q2 = (v) => Math.round(v * 50) / 50;

const moonFx = (f, id = 'moon', size = 24) => {
  const m = moonAt(f), ph = q1(f * 0.35);
  const k = [q2(m.split), q2(m.fire), q2(m.writhe), q2(m.black), m.fire > 0 || m.writhe > 0 ? ph : 0].join('|');
  return FX(id, 'moon', MOON, 0, size, { k, m, ph, glow: true });
};
const monks = (f, exprFn, extraFn = () => ({})) => MONKS.map(([x, z], i) => {
  const e = extraFn(i) || {};
  return P('monk' + i, 'monk' + (i % 3), [CLOSE[0] + x, 0, CLOSE[2] + z], { mode: 'stand', expr: exprFn(i), seed: 11 + i * 3, blink: blinkAt(f, 11 + i), headTilt: 3 * idle(f, i) + (e.tilt || 0), look: i < 2 ? 1 : i > 2 ? -1 : 0, ...(e.opts || {}) }, { roll: e.roll || 0 });
});

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      A.push(moonFx(f, 'moonB', 44));
      A.push(...monks(f, (i) => (f >= HOOK_SPLIT + 1 + i ? 'shock' : 'smile'), (i) => ({
        opts: i === 2 && f >= 40 ? { point: Math.min(1, back((f - 40) / 10)) } : {},
        roll: f >= HOOK_SPLIT && f < HOOK_SPLIT + 8 ? 0.05 * (i % 2 ? 1 : -1) : 0,
      })));
      break;
    }
    case 'canterbury': {
      A.push(moonFx(f));
      A.push(...monks(f, () => 'smile'));
      if (f >= 150) A.push(FX('year', 'year', [1.6, 4.0, 9.5], back((f - 150) / 12), 1.3, { k: '1178' }));
      break;
    }
    case 'split': case 'black': {
      A.push(moonFx(f, 'moonC', 52));
      const sh = s === 'black' || f >= SPLIT_F + 2;
      A.push(...monks(f, (i) => (sh ? 'shock' : 'smile'), (i) => ({ tilt: sh ? 4 * Math.sin(f * 0.4 + i) : 0 })));
      break;
    }
    case 'torch': {
      A.push(moonFx(f, 'moonC', 52));
      A.push(...monks(f, (i) => (i % 2 ? 'shock' : 'pained'), (i) => ({ roll: 0.03 * Math.sin(f * 0.3 + i), opts: i === 2 ? { point: 1 } : {} })));
      break;
    }
    case 'snake': {
      A.push(moonFx(f, 'moonB', 44));
      A.push(...monks(f, (i) => 'nervous', (i) => ({ roll: 0.05 * Math.sin(f * 0.5 + i * 1.3), tilt: 6 * Math.sin(f * 0.5 + i) })));
      for (let i = 0; i < 2; i++) A.push(FX('drop' + i, 'drop', [MONKS[i * 2 + 1][0] + 0.25, 2.05 - 0.35 * (((f - 438) / 22 + i * 0.5) % 1), MONKS[i * 2 + 1][1] + 0.05], 0, 0.14));
      break;
    }
    case 'crater': {
      const pt = f >= 640 ? Math.min(1, back((f - 640) / 10)) : undefined;
      A.push(P('sci', 'scientist', O_(-0.55, 0, 0.4), { mode: 'stand', expr: f >= 686 ? 'grin' : 'smile', point: pt, seed: 7, blink: blinkAt(f, 7), headTilt: 3 * idle(f, 2) }));
      A.push(FX('chart', 'chart', O_(0.35, 1.95, -2.32), clamp((f - 662) / 30), 1.7, { k: 'c' }));
      break;
    }
    case 'old': {
      A.push(P('sci', 'scientist', O_(-0.55, 0, 0.4), { mode: 'stand', expr: f >= STAMP_F + 2 ? 'shock' : 'grin', seed: 7, blink: blinkAt(f, 7) }));
      A.push(FX('chart', 'chart', O_(0.35, 1.95, -2.32), 1, 1.7, { k: 'c' }));
      if (f >= STAMP_F - 4) A.push(FX('label', 'label', O_(0.35, 1.72, -2.15), back((f - STAMP_F + 4) / 8), 1.5, { k: 'L' }));
      break;
    }
    case 'meteor': {
      A.push(FX('moon', 'moon', MOON, 0, 24, { k: '0|0|0|0|0', m: { split: 0, fire: 0, writhe: 0, black: 0 }, glow: true }));
      const tm = clamp((f - 784) / 40), mx = lerp(-10, 8, tm), my = lerp(25.5, 20.5, tm);
      const burn = f >= METEOR_F ? Math.max(0, 1 - (f - METEOR_F) / 10) : 1;
      if (f >= 784 && f < METEOR_F + 10) A.push(FX('meteorfx', 'meteor', [mx, my, -40], 0, 10, { k: q1(burn) + '|' + (f >= METEOR_F ? 1 : 0), burn, glow: true, rotZ: -0.16 }));
      if (f >= METEOR_F && f < METEOR_F + 14) A.push(FX('flashfx', 'burst', [lerp(-10, 8, clamp((METEOR_F - 784) / 40)) + 3.7, lerp(25.5, 20.5, clamp((METEOR_F - 784) / 40)) - 0.7, -39], (f - METEOR_F) / 14, 9, { glow: true }));
      const sh = f >= 792;
      A.push(...monks(f, (i) => (f >= BUTTON_F ? (i % 2 ? 'whistle' : 'dazed') : sh ? 'shock' : 'neutral'), (i) => ({
        opts: i === 2 && sh ? { point: Math.min(1, back((f - 792) / 10)) } : {},
        roll: f >= BUTTON_F && f < BUTTON_F + 8 ? 0.05 * (i % 2 ? 1 : -1) : 0,
      })));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  night: { az: -30, el: 40, sun: [0.6, 0.68, 1.0], sunI: 1.1, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5060a0', hemiGnd: '#2a2a3a', hemiI: 1.05, fog: [90, 600], card: [0.8, 0.84, 1.0], sat: 0.98, gain: 1.05, sunDisc: 0, stars: 1 },
  dusk: { az: -60, el: 12, sun: [1.0, 0.62, 0.42], sunI: 1.6, sky: '#1c2a5a', hor: '#e08a5a', hemiSky: '#7a80b8', hemiGnd: '#3a3040', hemiI: 1.1, fog: [90, 700], card: [0.92, 0.86, 0.9], sat: 1.05, gain: 1.0, sunDisc: 0, stars: 0.6 },
  office: { az: 20, el: 45, sun: [1.0, 0.92, 0.78], sunI: 2.0, sky: '#4a9ae0', hor: '#e8dcc8', hemiSky: '#f0e0c8', hemiGnd: '#8a6a4a', hemiI: 1.25, fog: [80, 700], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0, stars: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
