// "The Hoxne Hoard" (Suffolk, 16 Nov 1992) — pure functions of the frame number (30 fps).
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
export const ROAD = [0, 0, 0];
export const FARM = [-40, 0, 0];     // Suffolk farm behind the fence (z -2.4), ploughed field in front
export const HOLE = [-40, 0, 0.8];   // the detector find
export const ROMA = [-120, 0, 0];    // Roman farmstead flashback
export const RHOLE = [-120, 0, 0.6];
export const TOWN = [120, 0, 0];     // museum facade, columns at z -5.4

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 153, light: 'grey' },
  { id: 'call', a: 153, b: 277, light: 'grey' },
  { id: 'beep', a: 277, b: 307, light: 'grey' },
  { id: 'coins', a: 307, b: 438, light: 'grey' },
  { id: 'pile', a: 438, b: 508, light: 'day' },
  { id: 'roman', a: 508, b: 585, light: 'sepia' },
  { id: 'dig', a: 585, b: 677, light: 'day' },
  { id: 'worth', a: 677, b: 783, light: 'day' },
  { id: 'twist', a: 783, b: 881, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[505, 6], [583, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const LOST_F = 58, BEEP_F = 283, GOLD_F = 312, SPOON_F = 352, MORE_F = 394, CNT_F = 446, AD_F = 516, NEXT_F = 592, MONEY_F = 688, HAM_F = 828, PLUS_F = 840, BUTTON_F = 862;
export const KICKS = [[BEEP_F, 0.5], [GOLD_F, 0.3], [MONEY_F, 0.4], [HAM_F, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => {
  const s = shotAt(f).id, w = { shot: s, hole: 0 };
  if (s === 'coins') w.hole = 0.15 + 0.45 * sstep((f - 312) / 100);
  if (s === 'pile') { w.hole = 0.6; w.heap = 0.3 + 0.7 * sstep((f - 440) / 60); }
  if (s === 'roman') w.chest = { pos: [RHOLE[0], 0.05 - 0.45 * sstep((f - 540) / 40), RHOLE[2]], yaw: 0.2 };
  if (s === 'dig') { w.hole = 0.85; w.strings = true; w.chest = { pos: [HOLE[0], -0.15, HOLE[2]], yaw: 0.2 }; }
  if (s === 'twist') { w.hole = 0.85; w.strings = true; }
  return w;
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const H_ = at(HOLE), R_ = at(RHOLE), M_ = at(TOWN);
const ericX = (f) => lerp(-2.6, -0.65, sstep((f - 160) / 70));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(H_(0.6, 3.2, 8.5), H_(0.2, 1.2, -0.6), 40, -1), C(H_(0.3, 1.8, 5.4), H_(0.3, 1.2, -0.4), 40, 1), sstep(t)); break;
    case 'call': { const ex = ericX(f); c = glide(C(H_(-0.6, 1.8, 6.4), H_(-0.5, 1.15, -0.4), 40, 0), C(H_(0, 1.7, 6.0), H_(0, 1.1, -0.3), 40, 1), sstep(t)); break; }
    case 'beep': c = glide(C(H_(-0.1, 0.9, 2.4), H_(-0.2, 0.35, -0.2), 40, -1), C(H_(-0.15, 0.8, 1.9), H_(-0.2, 0.32, -0.2), 40, 2), sstep(t)); break;
    case 'coins': c = glide(C(H_(0, 2.3, 5.4), H_(0, 0.9, -0.1), 40, 0), C(H_(0.1, 2.0, 4.6), H_(0, 0.9, 0), 40, -1), sstep(t)); break;
    case 'pile': c = glide(C(H_(0.6, 1.9, 4.2), H_(0.6, 0.8, 0.1), 40, 1), C(H_(0.5, 1.7, 3.6), H_(0.5, 0.85, 0.1), 40, -1), sstep(t)); break;
    case 'roman': c = glide(C(R_(0.2, 2.0, 5.8), R_(0.1, 1.0, -0.4), 40, -1), C(R_(0, 1.6, 4.6), R_(0.05, 0.9, -0.2), 40, 1), sstep(t)); break;
    case 'dig': c = glide(C(H_(0.4, 3.0, 6.6), H_(0, 0.7, -0.2), 40, 1), C(H_(-0.2, 2.5, 5.6), H_(0, 0.7, -0.1), 40, -1), sstep(t)); break;
    case 'worth': c = glide(C(M_(0, 2.6, 12.0), M_(0, 3.6, -2), 40, 0), C(M_(0, 2.2, 9.0), M_(0, 2.6, -1.5), 40, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(H_(0.2, 1.8, 5.2), H_(0.2, 1.15, -0.3), 40, 0), C(H_(0.25, 1.7, 4.9), H_(0.25, 1.25, -0.2), 40, 0), sstep((f - 783) / 70));
      if (f >= BUTTON_F) { c = creep(c, 0.1 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 3 * easeOut((f - BUTTON_F) / 8) }; }
      break;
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
    case 'beep': return [8, dist(H_(-0.2, 0.3, 0.1))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: HOLE, call: HOLE, beep: HOLE, coins: HOLE, pile: HOLE, roman: RHOLE, dig: HOLE, worth: TOWN, twist: HOLE }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const sweep = (f) => q1(0.5 + 0.5 * Math.sin(f * 0.18));
const dig = (f, seed) => q1(0.5 + 0.5 * Math.sin(f * 0.22 + seed));
/** things flying out of the hole on arcs */
const spray = (A, f, f0, f1, kind, n, seed) => {
  for (let i = 0; i < n; i++) {
    const st = f0 + (i * (f1 - f0)) / n, d = f - st; if (d < 0 || d > 26) continue;
    const tt = d / 26, dx = (R(i + seed) - 0.5) * 2.2, dz = 0.2 + R(i * 3 + seed) * 0.6;
    const pos = H_(dx * tt, 0.1 + 2.3 * tt - 2.1 * tt * tt, dz * tt);
    if (kind === 'coin') A.push(FX(kind + seed + '_' + i, 'coin', pos, 0, 0.26, { k: q1((d * 0.08 + R(i)) % 1), col: seed === 3 && i % 3 === 0 ? '#c8ccd4' : '#f0c840' }));
    else A.push(FX(kind + seed + '_' + i, 'spoon', pos, 0, 0.45, { rot: Math.round(d * 25 + i * 60) % 360, k: Math.round(d * 25 + i * 60) % 360 }));
  }
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const lost = f >= LOST_F;
      A.push(P('peter', 'peter', H_(0.25, 0, -0.2), { mode: 'stand', expr: lost ? 'nervous' : 'neutral', seed: 3, blink: blinkAt(f, 3), shrug: lost ? q1(sstep((f - LOST_F) / 10)) : 0, headTilt: lost ? 6 * Math.sin(f * 0.12) : 3 * idle(f, 1) }));
      if (f >= LOST_F) A.push(FX('bub', 'bubble', H_(0.35, 2.6, -0.1), back((f - LOST_F) / 10), 1.15, { k: 'MY HAMMER?!', tail: 'l' }));
      if (f >= 20) A.push(FX('year', 'count', H_(0.3, 3.3, -0.8), back((f - 20) / 12), 1.4, { k: '1992|HOXNE, SUFFOLK' }));
      break;
    }
    case 'call': {
      const ex = ericX(f), walking = f < 230;
      A.push(P('eric', 'eric', H_(ex, 0, -0.1), { mode: walking ? 'stroll' : 'stand', phase: walking ? (f / 18) % 1 : 0, expr: 'smile', seed: 5, blink: blinkAt(f, 5), detector: sweep(f), headTilt: 3 * idle(f, 2) }));
      A.push(P('peter', 'peter', H_(0.75, 0, -0.35), { mode: 'stand', expr: 'grin', seed: 3, blink: blinkAt(f, 3), point: q1(back((f - 175) / 12)) }, { flip: true }));
      break;
    }
    case 'beep': {
      A.push(P('eric', 'eric', H_(-0.65, 0, -0.1), { mode: 'stand', expr: f >= BEEP_F ? 'shock' : 'smile', seed: 5, blink: 0, detector: f >= BEEP_F ? 0.6 : sweep(f) }));
      if (f >= BEEP_F) A.push(FX('beepB', 'bubble', H_(-0.3, 0.95, 0.1), back((f - BEEP_F) / 8), 0.55, { k: 'BEEP!', tail: 'l' }));
      if (f >= BEEP_F && f < BEEP_F + 14) A.push(FX('glow', 'burst', H_(-0.2, 0.15, 0.15), (f - BEEP_F) / 14, 0.9, { glow: true }));
      break;
    }
    case 'coins': {
      A.push(P('eric', 'eric', H_(-0.85, 0, -0.55), { mode: 'stand', expr: f >= MORE_F ? 'laugh' : 'shock', seed: 5, blink: 0, shovel: f < GOLD_F + 10 ? dig(f, 0) : 0, headTilt: 3 * idle(f, 2) }));
      A.push(P('peter', 'peter', H_(0.85, 0, -0.6), { mode: 'stand', expr: f >= SPOON_F ? 'shock' : 'grin', seed: 3, blink: 0, cheer: f >= MORE_F ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined, headTilt: 3 * idle(f, 1) }, { flip: true }));
      spray(A, f, GOLD_F, SPOON_F - 6, 'coin', 10, 1);
      spray(A, f, SPOON_F, MORE_F - 6, 'spoon', 6, 2);
      spray(A, f, MORE_F, 432, 'coin', 14, 3);
      if (f >= GOLD_F && f < SPOON_F) A.push(FX('lab1', 'count', H_(-0.2, 2.25, -0.3), back((f - GOLD_F) / 10), 1.0, { k: 'GOLD|COINS' }));
      if (f >= SPOON_F && f < MORE_F) A.push(FX('lab2', 'count', H_(-0.2, 2.25, -0.3), back((f - SPOON_F) / 10), 1.0, { k: 'SILVER|SPOONS' }));
      if (f >= MORE_F) A.push(FX('lab3', 'count', H_(-0.2, 2.25, -0.3), back((f - MORE_F) / 10), 1.0, { k: 'MORE|COINS!' }));
      break;
    }
    case 'pile': {
      A.push(P('eric', 'eric', H_(-0.05, 0, -0.75), { mode: 'stand', expr: 'relief_open', seed: 5, blink: blinkAt(f, 5), headTilt: 4 * idle(f, 2) }));
      for (let i = 0; i < 5; i++) { const tt = ((f - 440) / 22 + i / 5) % 1; A.push(FX('pc' + i, 'coin', H_(0.9 + (R(i) - 0.5) * 0.5, 0.75 - 0.5 * tt, 0.2 + 0.2 * R(i * 2)), 0, 0.12, { k: q1((f * 0.07 + i * 0.2) % 1) })); }
      for (let i = 0; i < 4; i++) A.push(FX('sp' + i, 'spark', H_(0.5 + i * 0.3, 0.5 + 0.25 * (i % 2), 0.4), ((f - 440) / 18 + i / 4) % 1, 0.2, { glow: true }));
      if (f >= CNT_F) A.push(FX('cnt', 'count', H_(0.55, 1.95, -0.2), back((f - CNT_F) / 12), 1.15, { k: '14,865|ROMAN COINS' }));
      break;
    }
    case 'roman': {
      const lower = sstep((f - 540) / 40);
      A.push(P('roman', 'roman', R_(-0.75, 0, -0.45), { mode: 'stand', expr: f > 570 ? 'sly' : 'nervous', seed: 7, blink: blinkAt(f, 7), shovel: f > 562 ? dig(f, 1) : 0.6 - 0.4 * lower, headTilt: (f < 540 ? 8 * Math.sin(f * 0.15) : 3 * idle(f, 3)) }));
      if (f >= AD_F) A.push(FX('ad', 'count', R_(0, 2.5, -0.5), back((f - AD_F) / 12), 1.3, { k: 'ROMAN BRITAIN|AFTER AD 407' }));
      for (let i = 0; i < 2; i++) if (f > 562) { const tt = ((f - 562 + i * 9) % 18) / 18; A.push(FX('clod' + i, 'smoke', R_(-0.1 + 0.3 * i, 0.15 + 0.3 * tt, 0.2), tt, 0.4, { seed: i + 3, col: '#8a6a4a' })); }
      break;
    }
    case 'dig': {
      A.push(P('a1', 'arch1', H_(-1.0, 0, -0.55), { mode: 'stand', expr: 'grin', seed: 9, blink: blinkAt(f, 9), shovel: dig(f, 0) }));
      A.push(P('a2', 'arch2', H_(1.0, 0, -0.6), { mode: 'stand', expr: 'shock', seed: 10, blink: blinkAt(f, 10), shovel: dig(f, 2) }, { flip: true }));
      A.push(P('eric', 'eric', H_(1.9, 0, -1.4), { mode: 'stand', expr: 'grin', seed: 5, blink: blinkAt(f, 5), headTilt: 3 * idle(f, 2) }));
      if (f >= NEXT_F) A.push(FX('next', 'count', H_(0, 2.65, -0.8), back((f - NEXT_F) / 12), 1.4, { k: 'THE NEXT DAY|ARCHAEOLOGISTS' }));
      for (let i = 0; i < 4; i++) A.push(FX('sp' + i, 'spark', H_(-0.4 + i * 0.27, 0.25 + 0.2 * (i % 2), 0.2), ((f - 585) / 18 + i / 4) % 1, 0.2, { glow: true }));
      break;
    }
    case 'worth': {
      A.push(P('eric', 'eric', M_(-0.6, 0, 0.4), { mode: 'stand', expr: 'laugh', seed: 5, blink: blinkAt(f, 5), cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3)) }));
      A.push(P('peter', 'peter', M_(0.6, 0, 0.45), { mode: 'stand', expr: 'grin', seed: 3, blink: blinkAt(f, 3), cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3 + 1)) }));
      const CR = [['t1', -2.2, -0.6], ['t2', -1.5, 1.4], ['t3', 1.6, 1.3], ['t4', 2.2, -0.5]];
      CR.forEach(([who, x, z], i) => A.push(P('c' + i, who, M_(x, 0, z), { mode: 'stand', expr: 'shock', seed: 20 + i, blink: blinkAt(f, 20 + i), headTilt: 3 * idle(f, i) })));
      if (f >= MONEY_F) A.push(FX('money', 'count', M_(0, 3.2, -0.4), back((f - MONEY_F) / 12), 1.8, { k: '£1.75 MILLION|TREASURE VALUE' }));
      for (let i = 0; i < 14; i++) { const tt = ((f - 677) / 40 + R(i * 5)) % 1; A.push(FX('rain' + i, 'coin', M_(-2.4 + 4.8 * R(i * 3), 4.2 - 4.0 * tt, -0.8 + 2.2 * R(i * 7)), 0, 0.24, { k: q1((f * 0.06 + R(i)) % 1) })); }
      break;
    }
    case 'twist': {
      const got = f >= HAM_F;
      const lift = got ? q1(back((f - HAM_F) / 10)) : 0;
      A.push(P('peter', 'peter', H_(0.45, 0, -0.1), got ? { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : 'grin', seed: 3, blink: blinkAt(f, 3), hamUp: q1(0.5 + 0.5 * Math.sin(f * 0.35)), headTilt: 4 * idle(f, 1) } : { mode: 'stand', expr: 'nervous', seed: 3, blink: blinkAt(f, 3), shrug: q1(sstep((f - 790) / 10)), headTilt: 6 * Math.sin(f * 0.12) }));
      A.push(P('eric', 'eric', H_(-0.6, 0, -0.35), { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : got ? 'grin' : 'smile', seed: 5, blink: blinkAt(f, 5), detector: got ? 0.3 : sweep(f), headTilt: 3 * idle(f, 2) }));
      if (f < HAM_F) A.push(FX('bubQ', 'bubble', H_(0.5, 2.55, 0), back((f - 790) / 10), 1.0, { k: 'AND MY|HAMMER?', tail: 'l' }));
      if (got && f < HAM_F + 14) A.push(FX('glowH', 'burst', H_(0.65, 1.3, 0.1), (f - HAM_F) / 14, 1.2, { glow: true }));
      if (f >= PLUS_F) A.push(FX('plus', 'count', H_(0.0, 2.6, -0.3), back((f - PLUS_F) / 12), 1.3, { k: '+1 HAMMER|FOUND TOO' }));
      const n = f >= BUTTON_F ? 16 : 0;
      for (let i = 0; i < n; i++) { const tt = ((f - BUTTON_F) / 30 + R(i * 5)) % 1; A.push(FX('cf' + i, 'conf', H_(-1.5 + 3 * R(i * 3), 3.0 - 2.8 * tt, -0.5 + 1.5 * R(i * 7)), 0, 0.12, { col: ['#e84a5a', '#f0c840', '#4aa0e0', '#5ac86a'][i % 4], k: Math.round(f * 6 + i * 50) % 360, rot: Math.round(f * 6 + i * 50) % 360 })); }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  grey: { az: 40, el: 32, sun: [0.95, 0.93, 0.9], sunI: 1.9, sky: '#8aa6c0', hor: '#d8dee2', hemiSky: '#c8d2dc', hemiGnd: '#7a8460', hemiI: 1.3, fog: [70, 600], card: [0.97, 0.97, 0.97], sat: 1.0, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 20, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.94, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
  sepia: { az: 60, el: 26, sun: [1.0, 0.82, 0.6], sunI: 2.2, sky: '#c8a070', hor: '#ecd4a8', hemiSky: '#e8cca0', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.9, 0.76], sat: 0.6, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
