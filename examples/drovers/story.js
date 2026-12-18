// "When Birds Walked to London for Christmas" (Norfolk turkey & goose drives) — pure functions of the frame number (30 fps).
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

// ---------- layout ----------
export const ROAD = [0, 0, 0];      // country road along x (z = 0), signpost at x = 2.5, z = -2.6
export const FARM = [-40, 0, 0];    // farm gate on the road side at z = -2.4
export const TAR = [30, 0, 0];      // tar pan at x = 29.4, sand tray at x = 30.8
export const TREE = [60, 0, -3];    // big roosting oak
export const LON = [120, 0, 0];     // London street

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 128, light: 'golden' },
  { id: 'farm', a: 128, b: 250, light: 'day' },
  { id: 'flock', a: 250, b: 352, light: 'day' },
  { id: 'tar', a: 352, b: 477, light: 'day' },
  { id: 'boots', a: 477, b: 588, light: 'day' },
  { id: 'months', a: 588, b: 652, light: 'golden' },
  { id: 'trees', a: 652, b: 733, light: 'night' },
  { id: 'london', a: 733, b: 806, light: 'winter' },
  { id: 'dinner', a: 806, b: 876, light: 'winter' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[586, 5], [650, 6], [731, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const GATE_F = 150, GOBBLE_F = 206, HONK_F = 236, COUNT_F = 262, TAR_F = 428, SAND_F = 464, BOOT_F = 560, CAL_F = 600, ARRIVE_F = 782, THINK_F = 814, BUTTON_F = 848;
export const KICKS = [[GATE_F, 0.3], [TAR_F, 0.35], [SAND_F, 0.3], [BOOT_F, 0.3], [ARRIVE_F, 0.3], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id, gate: sstep((f - GATE_F + 10) / 16) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const D_ = at(ROAD), F_ = at(FARM), T_ = at(TAR), E_ = at(TREE), L_ = at(LON);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(D_(-0.6, 1.4, 8.4), D_(0.4, 1.3, -1), 44, -1), C(D_(0.9, 1.5, 7.6), D_(1.0, 1.35, -1), 44, 1), sstep(t)); break;
    case 'farm': c = glide(C(F_(-0.8, 1.7, 6.8), F_(0, 1.0, -2), 44, 0), C(F_(0.8, 1.5, 6.0), F_(0.6, 0.9, -1), 44, -1), sstep(t)); break;
    case 'flock': c = glide(C(D_(-14, 9, 9), D_(-2, 0.5, 0), 44, 0), C(D_(-7, 6.5, 8), D_(1, 0.6, 0), 44, 1), sstep(t)); break;
    case 'tar': c = glide(C(T_(-0.6, 1.3, 4.6), T_(-0.4, 0.75, 0), 42, 0), C(T_(0.6, 1.2, 4.2), T_(0.6, 0.7, 0), 42, -1), sstep((f - 360) / 110)); break;
    case 'boots': { const x = 9.0 + 0.016 * (f - 477); c = glide(C([x - 0.6, 0.8, 4.0], [x - 0.3, 0.6, 0], 42, 0), C([x + 0.1, 0.7, 3.5], [x + 0.05, 0.55, 0], 42, 2), sstep(t)); break; }
    case 'months': c = glide(C(D_(14, 2.5, 10), D_(17, 1.0, 0), 44, 0), C(D_(16, 2.2, 9), D_(19, 1.2, 0), 44, -1), sstep(t)); break;
    case 'trees': c = glide(C(E_(0.5, 2.0, 9.8), E_(0, 3.0, 0), 46, 0), C(E_(-0.3, 2.3, 9.0), E_(0, 3.3, 0), 46, 1.5), sstep(t)); break;
    case 'london': c = glide(C(L_(-5, 2.2, 8.5), L_(-2.5, 1.2, -0.5), 46, 0), C(L_(-1.5, 2.0, 7.5), L_(0.0, 1.4, -0.5), 46, 1), sstep(t)); break;
    case 'dinner': {
      c = glide(C(L_(1.3, 1.2, 5.0), L_(1.3, 1.15, 0), 42, 0), C(L_(1.3, 1.2, 4.4), L_(1.3, 1.2, 0), 42, -1), sstep((f - 806) / 40));
      if (f >= BUTTON_F) { c = creep(c, 0.12 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 4 * easeOut((f - BUTTON_F) / 8) }; }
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
    case 'tar': return [8, dist(T_(0, 0.6, 0))];
    case 'boots': return [8, dist([9.0 + 0.016 * (f - 477), 0.5, 0])];
    case 'dinner': return [8, dist(L_(1.3, 0.9, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: ROAD, farm: FARM, flock: ROAD, tar: TAR, boots: [10, 0, 0], months: [17, 0, 0], trees: TREE, london: LON, dinner: LON }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 4) / 4 % 1;
/** a bird card standing on the ground at (x, z); kind 'goose' | 'turkey' */
const bird = (id, kind, x, z, size, o = {}, y0 = 0, extra = {}) => FX(id, kind, [x, y0 + 0.47 * size, z], 0, size, { o, cast: true, ...extra });
/** walking flock: n birds between x0..x1 band, moving by dx */
const flock = (pre, n, x0, x1, z0, z1, dx, f, size = 0.75, seed = 0, o = {}) => {
  const A = [];
  for (let i = 0; i < n; i++) {
    const kind = R(i * 3 + seed) < 0.5 ? 'turkey' : 'goose';
    const x = x0 + (x1 - x0) * R(i * 7 + seed + 1) + dx, z = z0 + (z1 - z0) * R(i * 11 + seed + 2);
    A.push(bird(pre + i, kind, x, z, size * (0.9 + 0.2 * R(i + seed)), { walk: ph4(f / 14 + R(i)), ...o }));
  }
  return A;
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const dx = 0.035 * f;
      A.push(...flock('h', 14, -4.5, 1.2, -1.0, 1.2, dx, f, 0.8, 1));
      A.push(P('drover', 'drover', D_(-2.6 + dx, 0, -0.6), { mode: 'stroll', phase: ph4(f / 28), expr: 'smile', seed: 6, blink: blinkAt(f, 6), stick: 1, headTilt: 2 * idle(f, 2) }));
      if (f >= 40) A.push(FX('wreath', 'spark', D_(2.6, 2.35, -2.45), ((f - 40) % 30) / 30, 0.5, { glow: true }));
      break;
    }
    case 'farm': {
      const out = clamp((f - GATE_F) / 60);
      for (let i = 0; i < 12; i++) {
        const kind = i % 2 ? 'goose' : 'turkey', start = [F_(-1.4 + (i % 4) * 0.7, 0, -5.5 + Math.floor(i / 4) * 0.8)][0];
        const k = clamp(out * 1.6 - i * 0.05), x = lerp(start[0], F_(-0.6 + (i % 4) * 0.55, 0, 0)[0] + 0.6 * k, k), z = lerp(start[2], -0.6 + Math.floor(i / 4) * 0.6, k);
        A.push(bird('f' + i, kind, x, z, 0.75, { walk: ph4(f / 14 + i * 0.3), gobble: kind === 'turkey' && f >= GOBBLE_F && f < GOBBLE_F + 14 ? 1 : 0, honk: kind === 'goose' && f >= HONK_F && f < HONK_F + 12 ? 1 : 0 }));
      }
      A.push(P('drover', 'drover', F_(-1.3, 0, -1.2), { mode: 'stand', expr: 'grin', seed: 6, blink: blinkAt(f, 6), stick: 1, headTilt: 3 * idle(f, 2) }));
      if (f >= 140) A.push(FX('sign', 'count', F_(0.6, 2.7, -3.4), back((f - 140) / 12), 1.4, { k: 'NORFOLK|ENGLAND' }));
      break;
    }
    case 'flock': {
      const dx = 0.04 * (f - 250);
      A.push(...flock('k', 44, -14, 2, -1.4, 1.4, dx, f, 0.75, 5));
      A.push(P('drover', 'drover', D_(-15 + dx, 0, 0.3), { mode: 'stroll', phase: ph4(f / 28), expr: 'smile', seed: 6, blink: blinkAt(f, 6), stick: 1 }));
      A.push(P('drover2', 'drover2', D_(2.8 + dx, 0, -1.5), { mode: 'stroll', phase: ph4(f / 28 + 0.5), expr: 'grin', seed: 8, blink: blinkAt(f, 8) }));
      if (f >= COUNT_F) A.push(FX('count', 'count', D_(-3 + 0.04 * 50, 3.2, 1.0), back((f - COUNT_F) / 12), 3.4, { k: 'UP TO 1,000|3 MILES A DAY' }));
      break;
    }
    case 'tar': {
      // geese walk left -> right: through the tar pan, then the sand tray
      for (let i = 0; i < 3; i++) {
        const x = TAR[0] - 0.6 + (f - 430 + i * 22) * 0.035;
        const feet = x > TAR[0] + 0.95 ? 'sand' : x > TAR[0] - 0.75 ? 'tar' : 'none';
        const inPan = (x > TAR[0] - 0.95 && x < TAR[0] - 0.25) || (x > TAR[0] + 0.45 && x < TAR[0] + 1.15);
        A.push(bird('g' + i, 'goose', x, 0.1 + 0.25 * i, 0.8, { walk: ph4(f / 12 + i * 0.4), feet, wide: inPan ? 1 : 0, honk: inPan && i === 0 ? 0.5 : 0 }, inPan ? 0.06 : 0));
      }
      A.push(P('drover', 'drover', T_(-2.2, 0, -1.1), { mode: 'stand', expr: 'smile', seed: 6, blink: blinkAt(f, 6), point: Math.min(1, back((f - 380) / 10)), headTilt: 3 * idle(f, 2) }));
      if (f >= TAR_F - 4 && f < TAR_F + 12) A.push(FX('splat', 'burst', T_(-0.6, 0.3, 0.6), (f - TAR_F + 4) / 16, 0.6, { glow: true }));
      if (f >= SAND_F - 2 && f < SAND_F + 16) A.push(FX('puff', 'smoke', T_(0.8, 0.12, 0.75), (f - SAND_F + 2) / 18, 0.4, { seed: 3, col: '#e6cf9c' }));
      break;
    }
    case 'boots': {
      const x = 9.0 + 0.016 * (f - 477), proud = f >= BOOT_F;
      A.push(bird('tk', 'turkey', x, 0, 1.0, { walk: ph4(f / 10), boots: 1, proud: proud ? 1 : 0, gobble: f >= BOOT_F && f < BOOT_F + 10 ? 1 : 0 }));
      A.push(bird('tk2', 'turkey', x - 1.3, -0.8, 0.9, { walk: ph4(f / 12 + 0.3), wide: f >= 520 ? 1 : 0 }));
      A.push(bird('tk3', 'goose', x - 2.1, -1.2, 0.9, { walk: ph4(f / 12 + 0.6), wide: f >= 520 ? 1 : 0 }));
      if (f >= BOOT_F) for (let i = 0; i < 3; i++) A.push(FX('sp' + i, 'spark', [x + 0.05 + 0.35 * (i - 1), 0.2 + 0.15 * i, 0.15], ((f - BOOT_F) / 16 + i / 3) % 1, 0.35, { glow: true }));
      break;
    }
    case 'months': {
      const dx = 0.04 * (f - 588);
      A.push(...flock('m', 22, 10, 22, -1.2, 1.2, dx, f, 0.75, 9));
      A.push(P('drover', 'drover', D_(9.4 + dx, 0, 0.5), { mode: 'stroll', phase: ph4(f / 28), expr: 'nervous', seed: 6, blink: blinkAt(f, 6), stick: 1 }));
      if (f >= CAL_F) A.push(FX('cal', 'count', D_(17.6 + 0.4 * (f - 588) / 64, 3.4, 1.5), back((f - CAL_F) / 10), 2.4, { k: '3 MONTHS|ON FOOT' }));
      for (let i = 0; i < 8; i++) { const t = ((f - 588) / 50 + R(i)) % 1; A.push(FX('leaf' + i, 'leaf', D_(13 + 9 * R(i * 3) + 0.3 * Math.sin(f * 0.08 + i), 4.2 - 4.0 * t, -0.5 + 2.5 * R(i * 7)), 0, 0.3, { rot: Math.round(f * 3 + i * 40) % 360, col: ['#d8742a', '#c8a030', '#b8481e'][i % 3], k: Math.round(f * 3 + i * 40) % 360 })); }
      break;
    }
    case 'trees': {
      const BR = [[-1.6, 3.0, 'turkey'], [-0.8, 3.45, 'goose'], [0.2, 3.85, 'turkey'], [1.1, 3.35, 'turkey'], [1.9, 2.95, 'goose'], [-0.2, 4.75, 'goose'], [0.9, 4.95, 'turkey']];
      BR.forEach(([x, y, k], i) => A.push(bird('r' + i, k, E_(x, 0, -0.6)[0], E_(0, 0, -0.6)[2], 0.7, { sleep: 1 }, y, { cast: false })));
      for (let i = 0; i < 3; i++) { const t = ((f / 40) + i / 3) % 1; A.push(FX('z' + i, 'zz', E_(0.6 + 0.25 * t, 4.4 + 0.7 * t, -0.3), q1(t), 0.42)); }
      A.push(P('drover', 'drover', E_(-1.0, 0, 1.0), { mode: 'sit', expr: 'smile_closed', seed: 6, blink: 1, headTilt: -8, stick: 0 }));
      A.push(FX('moon', 'moon', E_(-2.6, 7.0, -2), 0, 1.4, { glow: true }));
      break;
    }
    case 'london': {
      const dx = 0.05 * (f - 733);
      A.push(...flock('l', 16, LON[0] - 5.5, LON[0] - 1.5, -0.9, 0.9, dx, f, 0.75, 13));
      A.push(P('drover', 'drover', L_(-6.4 + dx, 0, 0.2), { mode: 'stroll', phase: ph4(f / 28), expr: f >= ARRIVE_F ? 'grin' : 'smile', seed: 6, blink: blinkAt(f, 6), stick: 1 }));
      if (f >= ARRIVE_F) A.push(FX('lsign', 'count', L_(0.2, 3.6, -1.6), back((f - ARRIVE_F) / 10), 2.2, { k: 'LONDON|SMITHFIELD' }));
      break;
    }
    case 'dinner': {
      const shock = f >= BUTTON_F - 2;
      A.push(bird('dt', 'turkey', L_(0.85, 0, 0)[0], 0, 1.0, { wide: f >= THINK_F + 14 ? 1 : 0 }, 0, { flip: false }));
      A.push(bird('dg', 'goose', L_(1.8, 0, -0.3)[0], -0.3, 0.95, { wide: f >= THINK_F + 14 ? 1 : 0, flap: shock ? q1(0.6 + 0.3 * Math.sin(f * 0.9)) : 0 }, 0));
      if (f >= THINK_F) A.push(FX('think', 'roast', L_(1.35, 1.85, 0.2), back((f - THINK_F) / 12), 1.25));
      if (shock) A.push(FX('drop', 'drop', L_(1.15, 1.2, 0.3), 0, 0.18));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 20, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.94, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
  night: { az: -40, el: 40, sun: [0.55, 0.65, 1.0], sunI: 1.0, sky: '#141c3c', hor: '#2e3a6a', hemiSky: '#4a5a9a', hemiGnd: '#2a2a3a', hemiI: 0.95, fog: [40, 400], card: [0.78, 0.8, 0.98], sat: 0.95, gain: 1.05, sunDisc: 0 },
  winter: { az: 20, el: 30, sun: [0.95, 0.95, 1.0], sunI: 2.0, sky: '#8aa8c8', hor: '#e4e8ee', hemiSky: '#e0e8f4', hemiGnd: '#9a9a9a', hemiI: 1.25, fog: [60, 500], card: [0.98, 0.98, 1.0], sat: 1.0, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
