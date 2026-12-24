// "Mike the Headless Chicken" (Fruita, Colorado 1945-47) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 840;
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
export const ROAD = [0, 0, 0];      // country road along x
export const FARM = [-40, 0, 0];    // farm yard (barn behind, fence at z -2.4); chop stump + feeding crate in front
export const STUMP = [-40 + 0.38, 0, 0.4];
export const CRATE = [-46 + 0.65, 0, 0.4];
export const TENT = [30, 0, 0];     // sideshow tent at z -4.5, show crate at TENT
export const TOWN = [120, 0, 0];    // Fruita main street, statue block at z -1.6

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 145, light: 'golden' },
  { id: 'axe', a: 145, b: 228, light: 'day' },
  { id: 'stem', a: 228, b: 302, light: 'day' },
  { id: 'peck', a: 302, b: 380, light: 'day' },
  { id: 'feed', a: 380, b: 486, light: 'golden' },
  { id: 'crowd', a: 486, b: 553, light: 'day' },
  { id: 'press', a: 553, b: 636, light: 'day' },
  { id: 'months', a: 636, b: 718, light: 'golden' },
  { id: 'party', a: 718, b: 840, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[484, 5], [600, 4], [634, 6], [716, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const CHOP_F = 206, STEM_F = 258, UP_F = 312, DROP_F = 420, COIN_F = 500, SIGN_F = 492, SNAP_F = 600, MAG_F = 604, CAL_F = 650, BANNER_F = 735, BUTTON_F = 812;
export const KICKS = [[CHOP_F, 0.5], [STEM_F, 0.25], [SNAP_F, 0.3], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const D_ = at(ROAD), F_ = at(FARM), T_ = at(TENT), W_ = at(TOWN);
// hook: Mike struts along the yard towards screen-right
const hookX = (f) => F_(-1.6 + 0.012 * f, 0, 0.6)[0];
const monthX = (f) => 6 + 0.03 * (f - 636);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const x = hookX(f); c = glide(C([x - 0.4, 0.9, 4.6], [x + 0.2, 0.55, 0.2], 40, -1), C([x + 0.1, 0.6, 2.6], [x + 0.15, 0.45, 0.4], 40, 1.5), sstep(t)); break; }
    case 'axe': c = glide(C(F_(-0.5, 1.3, 5.2), F_(0.05, 0.95, 0.4), 42, 0), C(F_(0.2, 1.15, 4.3), F_(0.1, 0.9, 0.4), 42, -1), sstep(t)); break;
    case 'stem': c = glide(C(F_(0.2, 1.15, 4.6), F_(0.25, 0.95, 0.4), 40, 0), C(F_(0.3, 1.1, 4.0), F_(0.3, 0.95, 0.4), 40, 1.5), sstep(t)); break;
    case 'peck': c = glide(C(F_(0.0, 0.8, 4.0), F_(0.6, 0.45, 0.6), 42, -1), C(F_(0.9, 0.75, 3.6), F_(1.2, 0.45, 0.8), 42, 1), sstep(t)); break;
    case 'feed': c = glide(C(F_(-5.1, 1.3, 4.6), F_(-5.65, 1.0, 0.4), 42, 0), C(F_(-5.35, 1.2, 3.8), F_(-5.6, 0.98, 0.4), 42, -1), sstep(t)); break;
    case 'crowd': c = glide(C(T_(0, 1.6, 7.6), T_(0, 1.3, -1), 44, 0), C(T_(0.4, 1.4, 6.6), T_(0.2, 1.2, -1), 44, 1), sstep(t)); break;
    case 'press': {
      c = glide(C(T_(-1.6, 1.35, 4.4), T_(-0.55, 1.0, 0.3), 42, 0), C(T_(-1.3, 1.25, 3.7), T_(-0.5, 1.0, 0.3), 42, -1), sstep((f - 553) / 50));
      if (f >= MAG_F) c = glide(c, C(T_(-1.2, 1.25, 2.6), T_(-0.6, 1.5, 0.6), 42, 1), sstep((f - MAG_F) / 22));
      break;
    }
    case 'months': { const x = monthX(f); c = glide(C(D_(x - 0.1, 0.75, 4.0), D_(x + 0.4, 0.68, 0), 42, -1), C(D_(x + 0.2, 0.8, 3.5), D_(x + 0.42, 0.7, 0), 42, 1), sstep(t)); break; }
    case 'party': {
      c = glide(C(W_(0, 2.2, 8.8), W_(0, 1.8, -1.6), 44, 0), C(W_(0, 1.9, 6.6), W_(0, 1.7, -1.6), 44, 0), sstep((f - 718) / 80));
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
    case 'hook': return [8, dist([hookX(f), 0.4, 0.6])];
    case 'stem': return [9, dist([STUMP[0], 0.75, STUMP[2]])];
    case 'feed': return [8, dist(F_(-5.6, 0.9, 0.2))];
    case 'press': return [6, dist(T_(-0.3, 1.0, 0.3))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: FARM, axe: FARM, stem: FARM, peck: FARM, feed: F_(-5.5, 0, 0), crowd: TENT, press: TENT, months: [monthX(f), 0, 0], party: TOWN }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 4) / 4 % 1;
/** chicken card standing on y0 at (x, z) */
const hen = (id, x, z, size, o = {}, y0 = 0, extra = {}) => FX(id, 'chicken', [x, y0 + 0.467 * size, z], 0, size, { o, cast: true, ...extra });
const PALS = [[-0.9, -1.4], [1.8, -1.6], [2.6, -0.9], [-0.2, -1.9]];

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const x = hookX(f);
      A.push(hen('mike', x, F_(0, 0, 0.6)[2], 0.62, { head: 0, walk: ph4(f / 12) }, 0.012 * Math.abs(Math.sin(f * 0.26))));
      PALS.forEach(([dx, dz], i) => A.push(hen('pal' + i, F_(dx, 0, 0)[0] + 0.004 * f, dz, 0.55, { walk: ph4(f / 14 + i * 0.3), peck: i % 2 ? q1(Math.max(0, Math.sin(f * 0.2 + i))) : 0, wide: f > 40 ? 1 : 0 }, 0, { flip: i === 1 })));
      if (f >= 24) A.push(FX('year', 'count', [x + 0.2, 1.12, 0.3], back((f - 24) / 12), 0.8, { k: '1945|FRUITA, COLORADO' }));
      break;
    }
    case 'axe': {
      const raise = f < 160 ? 0.2 : f < CHOP_F - 6 ? lerp(0.2, 1, sstep((f - 160) / 30)) : f < CHOP_F ? lerp(1, 0, easeIn((f - (CHOP_F - 6)) / 6)) : 0;
      const after = f >= CHOP_F;
      A.push(P('lloyd', 'lloyd', [STUMP[0] - 0.66, 0, STUMP[2]], { mode: 'stand', axe: q1(raise), expr: after ? 'shock' : 'stern', seed: 4, blink: blinkAt(f, 4), headTilt: 2 * idle(f, 1) }));
      A.push(hen('mike', STUMP[0], STUMP[2], 0.6, after ? { head: 0, wide: 1 } : { wide: f > 180 ? 1 : 0 }, 0.35, { flip: true }));
      if (after && f < CHOP_F + 20) A.push(FX('puff', 'smoke', [STUMP[0] - 0.14, 0.6, STUMP[2] + 0.15], (f - CHOP_F) / 20, 0.9, { seed: 4 }));
      if (after && f < CHOP_F + 16) A.push(FX('stars', 'stars', [STUMP[0] - 0.1, 1.0, STUMP[2] + 0.2], (f - CHOP_F) / 16, 0.7, { glow: true }));
      if (after) for (let i = 0; i < 4; i++) { const tt = (f - CHOP_F) / 22; A.push(FX('fth' + i, 'feather', [STUMP[0] + (R(i) - 0.5) * 0.9 * tt + 0.1, 0.9 + 0.5 * tt - 0.7 * tt * tt, STUMP[2] + 0.2], 0, 0.16, { rot: Math.round(f * 8 + i * 70) % 360, k: Math.round(f * 8 + i * 70) % 360 })); }
      break;
    }
    case 'stem': {
      A.push(hen('mike', STUMP[0], STUMP[2], 0.6, { head: 0, flap: f > 290 ? q1(0.4 + 0.3 * Math.sin(f * 0.8)) : 0 }, 0.35, { flip: true }));
      A.push(P('lloyd', 'lloyd', [STUMP[0] - 0.72, 0, STUMP[2] - 0.5], { mode: 'stand', expr: 'shock', seed: 4, blink: blinkAt(f, 4), headTilt: 4 * idle(f, 1), shrug: q1(sstep((f - 236) / 10)) }));
      if (f >= STEM_F - 8) A.push(FX('stem', 'stem', [STUMP[0] + 0.42, 1.2, STUMP[2] + 0.05], back((f - STEM_F + 8) / 12), 0.55));
      break;
    }
    case 'peck': {
      // Mike hops off the stump and pecks along the yard
      const hop = clamp((f - UP_F) / 14), x = STUMP[0] + 0.5 * hop + 0.01 * Math.max(0, f - UP_F - 14), y = hop < 1 ? 0.35 * (1 - hop) + 0.25 * Math.sin(Math.PI * hop) : 0;
      const pk = f > UP_F + 20 ? q1(Math.max(0, Math.sin((f - UP_F) * 0.35))) : 0;
      A.push(hen('mike', x, STUMP[2] + 0.2 * hop, 0.6, { head: 0, walk: f > UP_F + 14 ? ph4(f / 12) : 0, peck: pk, flap: hop > 0 && hop < 1 ? 0.6 : 0 }, y));
      for (let i = 0; i < 6; i++) A.push(FX('gr' + i, 'grain', F_(0.9 + i * 0.22, 0.03, 0.5 + 0.25 * R(i)), 0, 0.06));
      A.push(P('lloyd', 'lloyd', F_(1.45, 0, -1.0), { mode: 'stand', expr: 'dazed', seed: 4, blink: blinkAt(f, 4), scratch: q1((f % 20) / 20) }));
      A.push(hen('pal0', F_(2.6, 0, 0)[0], -0.2, 0.55, { wide: 1 }, 0, { flip: true }));
      break;
    }
    case 'feed': {
      A.push(P('lloyd', 'lloyd', F_(-6, 0, 0.4), { mode: 'stand', expr: 'smile', seed: 4, blink: blinkAt(f, 4), dropper: 1, headTilt: 6 + 3 * idle(f, 1) }));
      A.push(hen('mike', CRATE[0], CRATE[2], 0.5, { head: 0, flap: q1(0.15 + 0.15 * Math.sin(f * 0.3)) }, 0.6, { flip: true }));
      for (let i = 0; i < 2; i++) if (f >= DROP_F + i * 22) { const tt = ((f - DROP_F - i * 22) % 44) / 44; A.push(FX('drop' + i, 'drop', [CRATE[0] - 0.108, 0.93 - 0.04 * tt, CRATE[2] + 0.03], 0, 0.05)); }
      break;
    }
    case 'crowd': {
      A.push(hen('mike', TENT[0], 0.4, 0.62, { head: 0, walk: ph4(f / 14), flap: q1(0.3 + 0.3 * Math.sin(f * 0.5)) }, 0.6));
      const CR = [['t1', -1.7, 0.4], ['t2', -1.1, 1.3], ['t3', 1.3, 1.1], ['t4', 1.9, 0.2], ['kid', -0.6, 1.9], ['t5', 0.8, 2.0]];
      CR.forEach(([who, x, z], i) => A.push(P('c' + i, who, T_(x, 0, z), { mode: 'stand', expr: i % 2 ? 'shock' : 'grin', seed: 10 + i, blink: blinkAt(f, 10 + i), coin: q1(sstep((f - COIN_F - i * 4) / 10)) * (0.85 + 0.15 * Math.sin(f * 0.3 + i)), headTilt: 3 * idle(f, i) })));
      A.push(P('lloyd', 'lloyd', T_(1.1, 0, -0.6), { mode: 'stand', expr: 'grin', seed: 4, blink: blinkAt(f, 4), point: q1(back((f - 490) / 10)) }));
      if (f >= SIGN_F) A.push(FX('price', 'count', T_(0, 3.0, -0.5), back((f - SIGN_F) / 12), 1.6, { k: 'SEE MIKE|25 CENTS' }));
      for (let i = 0; i < 4; i++) if (f >= COIN_F + 6) A.push(FX('sp' + i, 'spark', T_(-1.7 + i * 1.15, 1.9 + 0.2 * (i % 2), 0.6 + 0.3 * i), ((f - COIN_F) / 18 + i / 4) % 1, 0.25, { glow: true }));
      break;
    }
    case 'press': {
      A.push(hen('mike', TENT[0], 0.4, 0.62, { head: 0, flap: f >= SNAP_F ? q1(0.6 + 0.3 * Math.sin(f * 0.9)) : q1(0.2 + 0.1 * Math.sin(f * 0.4)) }, 0.6));
      A.push(P('press', 'press', T_(-1.1, 0, 0.9), { mode: 'stand', expr: f >= SNAP_F ? 'grin' : 'whistle', seed: 21, blink: blinkAt(f, 21), cam: 1, headTilt: 3 * idle(f, 3) }));
      A.push(P('lloyd', 'lloyd', T_(1.0, 0, -0.7), { mode: 'stand', expr: 'relief', seed: 4, blink: blinkAt(f, 4), headTilt: 3 * idle(f, 1) }));
      if (f >= SNAP_F && f < SNAP_F + 10) A.push(FX('flashb', 'burst', T_(-0.98, 1.68, 1.0), (f - SNAP_F) / 10, 0.7, { glow: true }));
      if (f >= MAG_F) A.push(FX('mag', 'mag', T_(-0.6, 1.55, 0.6), back((f - MAG_F) / 12), 0.75));
      break;
    }
    case 'months': {
      const x = monthX(f);
      A.push(hen('mike', D_(x, 0, 0)[0], 0.3, 0.62, { head: 0, walk: ph4(f / 12) }, 0.012 * Math.abs(Math.sin(f * 0.26))));
      const MO = ['SEPT', 'DEC', 'MARCH', 'JUNE', 'NOV', 'MARCH'];
      if (f >= CAL_F) { const i = Math.min(5, Math.floor((f - CAL_F) / 9)); A.push(FX('cal', 'cal', D_(x + 0.55, 1.08, -0.2), f < CAL_F + 10 ? back((f - CAL_F) / 10) : 1, 0.55, { k: MO[i] })); }
      if (f >= 688) A.push(FX('mo', 'count', D_(x + 0.62, 0.45, 0.4), back((f - 688) / 10), 0.6, { k: '18 MONTHS|NO HEAD' }));
      for (let i = 0; i < 6; i++) { const t = ((f - 636) / 50 + R(i)) % 1; A.push(FX('leaf' + i, 'leaf', D_(x - 1 + 3 * R(i * 3) + 0.3 * Math.sin(f * 0.08 + i), 2.2 - 2.1 * t, -0.6 + 1.5 * R(i * 7)), 0, 0.14, { col: ['#d8742a', '#c8a030', '#b8481e'][i % 3], rot: Math.round(f * 3 + i * 40) % 360, k: Math.round(f * 3 + i * 40) % 360 })); }
      break;
    }
    case 'party': {
      A.push(hen('statue', TOWN[0], -1.6, 1.5, { head: 0, metal: 1 }, 1.0, { cast: true }));
      const CR = [['t1', -2.4, 0.2], ['t2', -1.5, 1.2], ['kid', -0.8, 2.1], ['t3', 1.4, 1.1], ['t4', 2.3, 0.3], ['t5', 0.7, 2.3], ['lloyd', -2.9, -1.0]];
      CR.forEach(([who, x, z], i) => A.push(P('p' + i, who, W_(x, 0, z), { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : 'grin', seed: 30 + i, blink: blinkAt(f, 30 + i), cheer: q1(0.6 + 0.4 * Math.sin(f * 0.25 + i)), headTilt: 4 * idle(f, i) })));
      A.push(hen('h1', W_(0.4, 0, 0)[0], 1.5, 0.5, { walk: ph4(f / 12), flap: f >= BUTTON_F ? q1(0.6 + 0.3 * Math.sin(f)) : 0 }));
      if (f >= BANNER_F) A.push(FX('ban', 'count', W_(0, 4.1, -1.4), back((f - BANNER_F) / 12), 2.2, { k: 'MIKE DAY|EVERY JUNE' }));
      const n = f >= BUTTON_F ? 18 : 8;
      for (let i = 0; i < n; i++) { const t = ((f - 718) / 60 + R(i * 5)) % 1; A.push(FX('cf' + i, 'conf', W_(-3 + 6 * R(i * 3), 4.2 - 4.0 * t, -1 + 3 * R(i * 7)), 0, 0.14, { col: ['#e84a5a', '#f0c840', '#4aa0e0', '#5ac86a'][i % 4], rot: Math.round(f * 6 + i * 50) % 360, k: Math.round(f * 6 + i * 50) % 360 })); }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 20, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.94, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
