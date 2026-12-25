// "The Cardiff Giant" (New York 1868-1870) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 846;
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
export const FARM = [-40, 0, 0];     // Newell farm: barn behind, fence at z -2.4
export const PIT = [-40, 0, 0.6];    // the giant lies here along x
export const CHURCH = [-120, 0, 0];  // white church, facade at z -1.5
export const WORK = [75, 0, 0];      // carver's yard, giant stands at z 0.15
export const TENT = [30, 0, 0];      // sideshow tent at z -4.6, platform top y 0.3 at z 0.3
export const TOWN = [120, 0, 0];     // Barnum's street, plinth at z -2.0 (top y 0.4)

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 155, light: 'golden' },
  { id: 'fake', a: 155, b: 203, light: 'golden' },
  { id: 'argue', a: 203, b: 370, light: 'day' },
  { id: 'carve', a: 370, b: 447, light: 'day' },
  { id: 'bury', a: 447, b: 515, light: 'night' },
  { id: 'wait', a: 515, b: 582, light: 'golden' },
  { id: 'crowd', a: 582, b: 652, light: 'day' },
  { id: 'offer', a: 652, b: 700, light: 'day' },
  { id: 'copy', a: 700, b: 743, light: 'day' },
  { id: 'twist', a: 743, b: 846, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[153, 4], [650, 4], [702, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const FOUND_F = 62, STAMP_F = 166, B1_F = 214, B2_F = 268, BULB_F = 322, HITS = [384, 398, 412, 426, 438], COIN_F = 596, SIGN_F = 590,
  OFFER_F = 662, NO_F = 684, COPY_F = 706, FF_F = 790, BUTTON_F = 826;
export const KICKS = [[FOUND_F, 0.4], [STAMP_F, 0.6], [NO_F, 0.4], [COPY_F, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => {
  const s = shotAt(f).id, w = { shot: s };
  if (s === 'hook' || s === 'fake') w.g1 = { pos: [...PIT] };
  if (s === 'bury') { w.g1 = { pos: [...PIT] }; w.cover = sstep((f - 456) / 50); }
  if (s === 'wait') w.grass = true;
  if (s === 'carve') { w.g1 = { pos: [WORK[0], 0, 0.15], stand: 1 }; w.block = 1 - sstep((f - 380) / 62); }
  if (s === 'crowd' || s === 'offer') w.g1 = { pos: [TENT[0], 0.3, 0.3] };
  if ((s === 'copy' && f >= COPY_F) || s === 'twist') w.g2 = { pos: [TOWN[0], 0.4, -2.0], stand: 1 };
  return w;
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const P_ = at(PIT), CH_ = at(CHURCH), W_ = at(WORK), T_ = at(TENT), B_ = at(TOWN);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(P_(0.4, 4.6, 10.5), P_(0, 0.7, -0.3), 40, -1), C(P_(0, 3.0, 7.2), P_(0, 0.5, -0.1), 40, 1), sstep(t)); break;
    case 'fake': c = glide(C(P_(-0.7, 1.7, 2.8), P_(-1.0, 0.35, 0), 40, 0), C(P_(-0.85, 1.45, 2.2), P_(-1.05, 0.35, 0), 40, -1.5), sstep(t)); break;
    case 'argue': {
      c = glide(C(CH_(0, 1.5, 6.4), CH_(0, 1.3, 0.2), 40, 0), C(CH_(0.1, 1.45, 5.6), CH_(0.05, 1.3, 0.3), 40, 1), sstep((f - 203) / 100));
      if (f >= BULB_F - 10) c = glide(c, C(CH_(0.6, 1.5, 4.2), CH_(0.75, 1.45, 0.6), 40, -1), sstep((f - BULB_F + 10) / 30));
      break;
    }
    case 'carve': c = glide(C(W_(-0.3, 1.6, 6.6), W_(0.05, 1.55, 0), 40, -1), C(W_(0.3, 1.5, 5.8), W_(0.15, 1.5, 0), 40, 1), sstep(t)); break;
    case 'bury': c = glide(C(P_(-0.5, 3.2, 7.4), P_(0, 0.6, -0.2), 40, 1), C(P_(0.4, 2.7, 6.4), P_(0, 0.55, -0.2), 40, -1), sstep(t)); break;
    case 'wait': c = glide(C(P_(1.2, 1.9, 6.0), P_(0.3, 0.9, 0), 40, -1), C(P_(0.4, 1.7, 5.0), P_(0.2, 0.9, 0.2), 40, 1), sstep(t)); break;
    case 'crowd': c = glide(C(T_(0, 3.8, 8.2), T_(0, 0.8, 0), 40, 0), C(T_(0.3, 3.2, 7.0), T_(0.1, 0.8, 0.1), 40, 1), sstep(t)); break;
    case 'offer': c = glide(C(T_(0, 1.8, 6.6), T_(0, 1.45, 0.8), 40, 0), C(T_(0.15, 1.75, 5.9), T_(0.05, 1.45, 0.9), 40, -1), sstep(t)); break;
    case 'copy': c = glide(C(B_(0.6, 2.0, 7.4), B_(0.35, 1.8, -1.6), 40, 0), C(B_(0.4, 1.9, 6.6), B_(0.3, 1.8, -1.6), 40, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(B_(0, 2.0, 7.0), B_(0, 1.9, -1.6), 40, 0), C(B_(0, 2.3, 9.6), B_(0, 2.0, -1.4), 40, 0), sstep((f - 743) / 70));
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
    case 'fake': return [8, dist(P_(-1.1, 0.4, 0))];
    case 'offer': return [6, dist(T_(0, 1.2, 1.2))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id;
  return { hook: PIT, fake: PIT, argue: CHURCH, carve: WORK, bury: PIT, wait: PIT, crowd: TENT, offer: TENT, copy: TOWN, twist: TOWN }[s];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const dig = (f, seed) => q1(0.5 + 0.5 * Math.sin(f * 0.22 + seed));

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const found = f >= FOUND_F;
      A.push(P('dig1', 'dig1', P_(-1.05, 0, -0.75), found ? { mode: 'stand', expr: 'shock', seed: 3, blink: 0, shovel: 0, headTilt: 3 * idle(f, 1) } : { mode: 'stand', expr: 'neutral', seed: 3, blink: blinkAt(f, 3), shovel: dig(f, 0) }));
      A.push(P('dig2', 'dig2', P_(1.1, 0, -0.8), found ? { mode: 'stand', expr: 'shock', seed: 5, blink: 0, shovel: 0, headTilt: -3 * idle(f, 2) } : { mode: 'stand', expr: 'neutral', seed: 5, blink: blinkAt(f, 5), shovel: dig(f, 2) }, { flip: true }));
      if (found && f < FOUND_F + 16) A.push(FX('stars', 'burst', P_(0, 0.9, 0.4), (f - FOUND_F) / 16, 1.6, { glow: true }));
      if (f >= 24) A.push(FX('year', 'count', P_(0, 2.5, -0.6), back((f - 24) / 12), 1.5, { k: '1869|CARDIFF, NEW YORK' }));
      for (let i = 0; i < 3; i++) if (f < FOUND_F) { const tt = ((f + i * 9) % 26) / 26; A.push(FX('clod' + i, 'smoke', P_(-0.6 + 0.6 * i, 0.3 + 0.5 * tt, -0.2), tt, 0.45, { seed: i + 2, col: '#a8845a' })); }
      break;
    }
    case 'fake': {
      if (f >= STAMP_F) A.push(FX('stamp', 'stamp', P_(-0.95, 0.72, 0.8), (f - STAMP_F) / 8, 0.62, { k: 'FAKE' }));
      if (f >= STAMP_F && f < STAMP_F + 14) A.push(FX('puffF', 'smoke', P_(-0.75, 0.6, 0.6), (f - STAMP_F) / 14, 1.0, { seed: 6 }));
      break;
    }
    case 'argue': {
      const pk = f >= B1_F - 6 ? q1(back((f - B1_F + 6) / 10)) : 0;
      A.push(P('preacher', 'preacher', CH_(-0.75, 0, 0.2), { mode: 'stand', expr: f < B2_F ? 'stern' : 'shock', seed: 8, blink: blinkAt(f, 8), book: 1, point: pk, headTilt: 3 * idle(f, 2) }));
      const hexpr = f >= BULB_F ? 'sly' : f >= B2_F ? 'grin' : 'nervous';
      A.push(P('hull', 'hull', CH_(0.8, 0, 0.65), { mode: 'stand', expr: hexpr, seed: 11, blink: blinkAt(f, 11), shrug: f >= B2_F - 4 && f < BULB_F - 6 ? q1(sstep((f - B2_F + 4) / 8)) : 0, headTilt: (f >= B2_F && f < BULB_F ? 6 * Math.sin(f * 0.5) : 3 * idle(f, 4)) }));
      if (f >= B1_F && f < B2_F + 10) A.push(FX('bub1', 'bubble', CH_(-0.4, 2.7, 0.3), back((f - B1_F) / 10), 1.15, { k: 'GIANTS|WERE REAL!', tail: 'l' }));
      if (f >= B2_F && f < BULB_F) A.push(FX('bub2', 'bubble', CH_(0.4, 2.65, 0.75), back((f - B2_F) / 10), 1.1, { k: 'NONSENSE!', tail: 'r' }));
      if (f >= BULB_F) A.push(FX('bulb', 'bulb', CH_(0.85, 2.45, 0.8), back((f - BULB_F) / 10), 0.6, { glow: true }));
      for (let i = 0; i < 3; i += 2) A.push(P('cg' + i, ['t2', 't1', 't4'][i], CH_(-2.4 + i * 2.5, 0, -0.6 + 0.1 * i), { mode: 'stand', expr: 'neutral', seed: 40 + i, blink: blinkAt(f, 40 + i), headTilt: 3 * idle(f, i + 5) }));
      break;
    }
    case 'carve': {
      let hk = 0, hit = -1; for (let i = 0; i < HITS.length; i++) { const d = f - HITS[i]; if (d >= -7 && d < 7) { hk = d < 0 ? 1 + d / 7 : d / 7; hit = d >= 0 && d < 10 ? i : hit; } }
      const strike = q1(hk === 0 ? 0 : (f - HITS.find((h) => Math.abs(f - h) < 7) < 0 ? 1 - (HITS.find((h) => Math.abs(f - h) < 7) - f) / 7 : 1 - (f - HITS.find((h) => Math.abs(f - h) < 7)) / 7));
      A.push(P('carver', 'carver', W_(1.15, 0, 0.75), { mode: 'stand', expr: 'stern', seed: 13, blink: blinkAt(f, 13), prop: ['hammer', strike], headTilt: 3 * idle(f, 1) }, { flip: true }));
      A.push(P('hull', 'hull', W_(-1.2, 0, 0.95), { mode: 'stand', expr: 'grin', seed: 11, blink: blinkAt(f, 11), headTilt: 4 * idle(f, 2) }));
      const bh = 3.2 * (1 - sstep((f - 380) / 62));
      for (let i = 0; i < HITS.length; i++) { const d = f - HITS[i]; if (d >= 0 && d < 14) A.push(FX('chip' + i, 'smoke', W_(0.25, Math.max(0.6, bh) - 0.1, 0.6), d / 14, 0.8, { seed: i + 3, col: '#efe8d8' })); }
      if (f >= 380) A.push(FX('gyp', 'count', W_(-0.5, 2.85, 0.7), back((f - 380) / 10), 1.1, { k: 'GYPSUM|10 FEET TALL' }));
      break;
    }
    case 'bury': {
      A.push(P('hull', 'hull', P_(-1.05, 0, -0.75), { mode: 'stand', expr: 'sly', seed: 11, blink: blinkAt(f, 11), shovel: dig(f, 0) }));
      A.push(P('cousin', 'cousin', P_(1.1, 0, -0.8), { mode: 'stand', expr: 'nervous', seed: 15, blink: blinkAt(f, 15), shovel: dig(f, 1.5) }, { flip: true }));
      for (let i = 0; i < 3; i++) { const tt = ((f + i * 11) % 24) / 24; A.push(FX('clod' + i, 'smoke', P_(-0.9 + 0.9 * i, 0.35 + 0.3 * tt, 0.1), tt, 0.5, { seed: i + 7, col: '#8a6a4a' })); }
      break;
    }
    case 'wait': {
      A.push(P('hull', 'hull', P_(0.75, 0, 1.45), { mode: 'stand', expr: 'whistle', seed: 11, blink: blinkAt(f, 11), headTilt: 5 * idle(f, 3), cross: 1 }));
      const MO = ['NOV', 'FEB', 'MAY', 'AUG', 'OCT'];
      const i = Math.min(4, Math.floor((f - 522) / 11));
      if (f >= 520) A.push(FX('cal', 'cal', P_(-0.35, 1.6, 0.9), f < 530 ? back((f - 520) / 10) : 1, 0.75, { k: MO[Math.max(0, i)] }));
      for (let j = 0; j < 6; j++) { const tt = ((f - 515) / 50 + R(j)) % 1; A.push(FX('leaf' + j, 'leaf', P_(-1.2 + 2.6 * R(j * 3) + 0.3 * Math.sin(f * 0.08 + j), 2.4 - 2.3 * tt, 0.2 + 1.4 * R(j * 7)), 0, 0.14, { col: ['#d8742a', '#c8a030', '#b8481e'][j % 3], k: Math.round(f * 3 + j * 40) % 360, rot: Math.round(f * 3 + j * 40) % 360 })); }
      break;
    }
    case 'crowd': {
      const CR = [['t1', -2.0, 0.9], ['t2', -1.4, 1.7], ['kid', -0.5, 1.9], ['t3', 1.5, 1.6], ['t4', 2.1, 0.8], ['t5', 0.7, 2.1]];
      CR.forEach(([who, x, z], i) => A.push(P('c' + i, who, T_(x, 0, z), { mode: 'stand', expr: i % 2 ? 'shock' : 'grin', seed: 20 + i, blink: blinkAt(f, 20 + i), coin: q1(sstep((f - COIN_F - i * 4) / 10)) * (0.85 + 0.15 * Math.sin(f * 0.3 + i)), headTilt: 3 * idle(f, i) })));
      A.push(P('cousin', 'cousin', T_(-1.3, 0, -0.9), { mode: 'stand', expr: 'grin', seed: 15, blink: blinkAt(f, 15), cheer: q1(0.5 + 0.3 * Math.sin(f * 0.3)) }));
      A.push(P('hull', 'hull', T_(1.3, 0, -0.95), { mode: 'stand', expr: 'sly', seed: 11, blink: blinkAt(f, 11), headTilt: 3 * idle(f, 2) }));
      if (f >= SIGN_F) A.push(FX('price', 'count', T_(0, 3.1, -0.9), back((f - SIGN_F) / 12), 1.7, { k: 'SEE THE GIANT|50 CENTS' }));
      for (let i = 0; i < 4; i++) if (f >= COIN_F + 6) A.push(FX('sp' + i, 'spark', T_(-2.0 + i * 1.3, 1.9 + 0.2 * (i % 2), 1.0 + 0.3 * i), ((f - COIN_F) / 18 + i / 4) % 1, 0.25, { glow: true }));
      break;
    }
    case 'offer': {
      A.push(P('barnum', 'barnum', T_(-0.55, 0, 1.4), { mode: 'stand', expr: f >= NO_F ? 'shock' : 'grin', seed: 17, blink: blinkAt(f, 17), bag: q1(back((f - 656) / 10)), headTilt: 3 * idle(f, 1) }));
      A.push(P('hannum', 'hannum', T_(0.6, 0, 1.3), { mode: 'stand', expr: 'stern', seed: 19, blink: blinkAt(f, 19), cross: 1, headTilt: f >= NO_F - 8 ? 7 * Math.sin(f * 0.6) : 2 * idle(f, 2) }));
      if (f >= OFFER_F) A.push(FX('ofr', 'count', T_(-0.3, 2.55, 1.5), back((f - OFFER_F) / 10), 1.2, { k: 'OFFER|$50,000' }));
      if (f >= NO_F) A.push(FX('no', 'stamp', T_(-0.3, 2.5, 1.65), (f - NO_F) / 8, 1.1, { k: 'NO!' }));
      break;
    }
    case 'copy': {
      A.push(P('barnum', 'barnum', B_(1.15, 0, -0.55), { mode: 'stand', expr: f >= COPY_F + 6 ? 'wink' : 'sly', seed: 17, blink: 0, point: q1(back((f - COPY_F - 4) / 10)), headTilt: 3 * idle(f, 1) }, { flip: true }));
      if (f >= COPY_F - 2 && f < COPY_F + 18) A.push(FX('puffC', 'smoke', B_(0, 1.6, -1.2), (f - COPY_F + 2) / 20, 3.0, { seed: 9 }));
      if (f >= COPY_F + 10) A.push(FX('cpy', 'count', B_(-0.55, 3.4, -0.9), back((f - COPY_F - 10) / 10), 1.1, { k: 'PLASTER|COPY' }));
      break;
    }
    case 'twist': {
      const CR = [['t1', -2.3, 0.4], ['t2', -1.5, 1.3], ['kid', -0.8, 2.2], ['t3', 1.5, 1.2], ['t4', 2.3, 0.4], ['t5', 0.8, 2.3]];
      CR.forEach(([who, x, z], i) => A.push(P('p' + i, who, B_(x, 0, z), i % 2 ? { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : 'grin', seed: 30 + i, blink: blinkAt(f, 30 + i), cheer: q1(0.6 + 0.4 * Math.sin(f * 0.25 + i)), headTilt: 4 * idle(f, i) } : { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : 'shock', seed: 30 + i, blink: blinkAt(f, 30 + i), coin: q1(0.8 + 0.2 * Math.sin(f * 0.3 + i)), headTilt: 4 * idle(f, i) })));
      A.push(P('barnum', 'barnum', B_(1.2, 0, -0.6), { mode: 'stand', expr: f >= BUTTON_F ? 'laugh' : 'grin', seed: 17, blink: blinkAt(f, 17), bag: q1(0.6 + 0.4 * Math.sin(f * 0.2)), headTilt: 3 * idle(f, 1) }));
      if (f >= FF_F) A.push(FX('ff', 'count', B_(-0.9, 3.55, 0.2), back((f - FF_F) / 12), 1.4, { k: 'THE FAKE|OF THE FAKE' }));
      for (let i = 0; i < 4; i++) A.push(FX('sp' + i, 'spark', B_(-2.0 + i * 1.3, 2.0 + 0.2 * (i % 2), 0.8 + 0.3 * i), ((f - 743) / 18 + i / 4) % 1, 0.25, { glow: true }));
      const n = f >= BUTTON_F ? 18 : 6;
      for (let i = 0; i < n; i++) { const t = ((f - 743) / 60 + R(i * 5)) % 1; A.push(FX('cf' + i, 'conf', B_(-3 + 6 * R(i * 3), 4.4 - 4.2 * t, -1 + 3 * R(i * 7)), 0, 0.14, { col: ['#e84a5a', '#f0c840', '#4aa0e0', '#5ac86a'][i % 4], k: Math.round(f * 6 + i * 50) % 360, rot: Math.round(f * 6 + i * 50) % 360 })); }
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 20, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.94, 0.84], sat: 1.06, gain: 1.0, sunDisc: 0 },
  night: { az: -40, el: 35, sun: [0.6, 0.7, 1.0], sunI: 1.1, sky: '#141c38', hor: '#34446a', hemiSky: '#4a5a8a', hemiGnd: '#2a2a3a', hemiI: 0.8, fog: [40, 300], card: [0.66, 0.72, 0.9], sat: 0.95, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
