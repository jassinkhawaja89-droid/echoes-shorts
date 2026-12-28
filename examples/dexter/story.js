// "Lord Timothy Dexter" (Newburyport, 1790s): warming pans to the West Indies, coal to Newcastle, the punctuation page — pure functions of the frame number (30 fps).
export const FPS = 30, N = 857;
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
export const SEA = [300, 0, 0];          // quay edge at z = 0 (land z > 0), sea z < 0
export const PRISON = [-200, 0, 0];      // (unused room)
export const PILE = [SEA[0] - 1.0, 0, SEA[2] + 1.4];   // molasses kettle (Caribbean) / coal heap (Newcastle)
const SX = SEA[0], SZ = SEA[2];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 118, light: 'winter' },
  { id: 'intro', a: 118, b: 200, light: 'winter' },
  { id: 'mock', a: 200, b: 318, light: 'winter' },
  { id: 'ship', a: 318, b: 352, light: 'day' },
  { id: 'mart', a: 352, b: 414, light: 'hot' },
  { id: 'coal', a: 414, b: 522, light: 'winter' },
  { id: 'strike', a: 522, b: 606, light: 'grey' },
  { id: 'rich', a: 606, b: 704, light: 'golden' },
  { id: 'fix', a: 704, b: 857, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[316, 4], [520, 4], [604, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const HAHA = 34, SIGN = 124, BUB1 = 206, HAHA2 = 282, SOLD = 380, BUB2 = 420, HAHA3 = 488, STRIKE = 556, CASH = 578, COINS = 612, BOOK = 648, PAGE = 742, SHAKE = 786, BUTTON_F = 838;
export const KICKS = [[HAHA, 0.35], [HAHA2, 0.35], [SOLD, 0.4], [HAHA3, 0.35], [STRIKE, 0.5], [PAGE, 0.4], [BUTTON_F, 0.45]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const shipAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'ship') return { pos: [SX - 10 + 6 * ((f - 318) / 34), 0, SZ - 14], ry: 0, cargo: 'pans' };
  if (s === 'mart') return { pos: [SX + 2, 0, SZ - 6], ry: 0, cargo: 'none' };
  if (s === 'strike') return { pos: [SX + 2.5, 0, SZ - 6], ry: 0, cargo: 'coal' };
  return null;
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  const zone = s === 'mart' ? 'mart' : s === 'strike' ? 'ncl' : 'none';
  return { shot: s, zone, ship: shipAt(f) };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([0.4, 1.7, 8.0], [0, 1.15, 2.0], 40, -1), C([0.1, 1.55, 6.6], [0, 1.1, 2.0], 40, 1), sstep(t));
    case 'intro': return glide(C([1.0, 1.55, 6.0], [0.1, 1.45, 2.0], 38, 1), C([0.4, 1.5, 5.0], [0.05, 1.5, 2.0], 38, -1), sstep(t));
    case 'mock': return glide(C([-0.4, 1.6, 7.4], [0.1, 1.2, 1.8], 40, -1), C([0.3, 1.5, 6.2], [0.15, 1.25, 1.8], 40, 1), sstep(t));
    case 'ship': { const sp = shipAt(f).pos; return C([sp[0] + 15 - 1.5 * t, 3.4, sp[2] + 16], [sp[0] + 0.5, 3.6, sp[2]], 44, 0); }
    case 'mart': return glide(C([SX - 0.4, 1.8, SZ + 11.0], [SX - 1.0, 1.0, SZ + 3.2], 42, -1), C([SX - 0.7, 1.6, SZ + 9.6], [SX - 1.0, 0.95, SZ + 3.2], 42, 1), sstep(t));
    case 'coal': return glide(C([0.6, 1.5, 6.4], [0.1, 1.2, 1.8], 40, 1), C([0.2, 1.5, 5.5], [0.05, 1.25, 1.8], 40, -1), sstep(t));
    case 'strike': return glide(C([SX + 0.4, 1.9, SZ + 11.5], [SX - 0.9, 1.1, SZ + 3.0], 42, 1), C([SX - 0.2, 1.7, SZ + 10.0], [SX - 0.9, 1.05, SZ + 3.0], 42, -1), sstep(t));
    case 'rich': return glide(C([0.2, 1.7, 7.6], [0.08, 1.4, 1.8], 40, -1), C([0.15, 1.6, 6.4], [0.08, 1.45, 1.8], 40, 1), sstep(t));
    case 'fix': { let c = glide(C([0.3, 1.65, 6.8], [0.05, 1.5, 1.8], 40, 1), C([0.15, 1.6, 6.0], [0.05, 1.5, 1.8], 40, -1), sstep((f - 704) / 120)); if (f >= BUTTON_F) c = { ...c, roll: 2.0 * easeOut((f - BUTTON_F) / 10) }; return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': case 'mock': case 'coal': return [5, dist([0, 1.1, 2.0])];
    case 'intro': return [6, dist([0, 1.3, 2.0])];
    case 'rich': case 'fix': return [6, dist([0, 1.3, 1.8])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; return s === 'ship' ? [SX, 0, SZ - 8] : s === 'mart' || s === 'strike' ? [SX, 0, SZ + 3] : [0, 0, -1]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const sun = (pos, s = 3) => FX('sunfx', 'sun', pos, 0, s, { glow: true });
const steam = (f, id, pos, ph, size = 0.7, per = 30) => FX(id, 'steam', pos, q1(((f + ph) % per) / per), size);
// coin falling along a short arc (cards drawn at a fixed size, so size never changes)
const coin = (f, id, x0, y0, z, t0, dur = 26, dx = 0) => { const t = (f - t0) / dur; if (t < 0 || t > 1) return null; return FX(id, 'coin', [x0 + dx * t, y0 - 2.2 * t * t, z], 0, 0.16, { rot: q1((f * 0.07) % 1) }); };
// laughing rivals around Dexter (origin, Newburyport green)
const rivals = (f, A, lolAt, seedOff = 0) => {
  const lol = f >= lolAt;
  A.push(stand(f, 'r1', 'riv1', [-0.85, 0, 2.5], 2 + seedOff, lol ? 'laugh' : 'smile', lol ? { point: q1(0.7 + 0.2 * Math.sin(f * 0.4)), headTilt: 6 * Math.sin(f * 0.5) } : { point: 0.3 }));
  A.push(stand(f, 'r2', 'riv2', [0.9, 0, 2.4], 3 + seedOff, lol ? 'laugh' : 'sly', lol ? { headTilt: 6 * Math.sin(f * 0.5 + 1), shrug: 0.6 } : {}, { flip: true }));
  A.push(stand(f, 'r3', 'riv3', [0.45, 0, 0.6], 4 + seedOff, lol ? 'laugh' : 'smile', lol ? { cheer: q1(0.4 + 0.3 * Math.sin(f * 0.5)), headTilt: 5 * Math.sin(f * 0.45 + 2) } : {}));
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      push(stand(f, 'dx', 'dexter', [0, 0, 2.0], 1, f < 60 ? 'grin' : 'whistle', { headTilt: 4 * idle(f, 1) }));
      rivals(f, A, HAHA);
      push(FX('hh', 'haha', [-0.35, 2.55, 2.6], q1(pop(f, HAHA, 114)), 0.9));
      break;
    }
    case 'intro': {
      push(stand(f, 'dx', 'dexter', [0, 0, 2.0], 1, f < 150 ? 'grin' : 'wink', { cheer: q1(0.3 + 0.25 * Math.sin(f * 0.25)) }));
      push(FX('sg', 'sign', [0.05, 2.2, 2.35], q1(pop(f, SIGN, 198)), 0.62, { o: { text: 'NEWBURYPORT', sub: 'MASSACHUSETTS' } }));
      break;
    }
    case 'mock': {
      push(stand(f, 'dx', 'dexter', [0.1, 0, 1.8], 1, f < HAHA2 ? 'grin' : 'smile', { wpan: q1(0.5 + 0.5 * Math.sin(f * 0.12)) }));
      rivals(f, A, HAHA2, 10);
      push(FX('bb', 'speech', [-0.08, 2.35, 2.7], q1(pop(f, BUB1, 278)), 0.85, { o: { lines: ['WARMING PANS?', 'TO THE TROPICS!'], tail: 'left' } }));
      push(FX('hh', 'haha', [0.4, 2.5, 2.3], q1(pop(f, HAHA2, 316)), 0.7));
      break;
    }
    case 'ship': {
      push(sun([shipAt(f).pos[0] + 3, 9, SZ - 34], 4));
      break;
    }
    case 'mart': {
      const sold = f >= SOLD;
      push(stand(f, 'p1', 'plant1', [SX - 2.0, 0, SZ + 3.4], 21, sold ? 'laugh' : 'grin', { wpan: q1(0.5 + 0.5 * Math.sin(f * 0.3)), molasses: 1 }));
      push(stand(f, 'p2', 'plant2', [SX + 0.0, 0, SZ + 3.7], 22, sold ? 'grin' : 'smile', { wpan: q1(0.5 + 0.5 * Math.sin(f * 0.3 + 2)), molasses: 1 }, { flip: true }));
      for (let i = 0; i < 3; i++) push(steam(f, 'st' + i, [PILE[0] - 0.3 + i * 0.3, 1.5, PILE[2] - 0.1], i * 10, 0.6));
      push(FX('sd', 'sold', [SX - 1.0, 2.9, SZ + 4.4], q1(pop(f, SOLD, 414)), 0.8));
      for (let i = 0; i < 4; i++) push(coin(f, 'cn' + i, SX - 1.9 + i * 0.6, 2.6, SZ + 4.8, SOLD + 4 + i * 5, 22, 0.1));
      push(sun([SX + 3.5, 8.5, SZ - 14], 3.0));
      break;
    }
    case 'coal': {
      push(stand(f, 'dx', 'dexter', [0.1, 0, 1.8], 1, f < HAHA3 ? 'sly' : 'grin', { point: q1(0.55 + 0.25 * Math.sin(f * 0.2)) }));
      rivals(f, A, HAHA3, 20);
      push(FX('bb', 'speech', [-0.08, 2.22, 2.7], q1(pop(f, BUB2 + 2, 486)), 0.85, { o: { lines: ['COAL TO', 'NEWCASTLE!'], tail: 'left' } }));
      push(FX('hh', 'haha', [0.4, 2.5, 2.3], q1(pop(f, HAHA3, 520)), 0.7));
      break;
    }
    case 'strike': {
      const cash = f >= CASH;
      push(stand(f, 'm1', 'miner1', [SX - 1.1, 0, SZ + 4.4], 31, 'stern', { strike: 1 }));
      push(stand(f, 'm2', 'miner2', [SX - 2.6, 0, SZ + 3.6], 32, 'stern', { cheer: 0.5 }, { flip: true }));
      push(stand(f, 'b1', 'buyer1', [SX + 0.3, 0, SZ + 3.6], 33, cash ? 'laugh' : 'shock', cash ? { cheer: q1(0.6 + 0.35 * Math.sin(f * 0.4)) } : { shrug: 0.7 }, { flip: true }));
      push(stand(f, 'b2', 'buyer2', [SX - 0.2, 0, SZ + 5.4], 34, cash ? 'grin' : 'shock', cash ? { point: q1(0.6 + 0.3 * Math.sin(f * 0.3)) } : {}));
      push(FX('sk', 'stamp', [SX - 0.6, 2.85, SZ + 4.6], q1(pop(f, STRIKE, 604)), 0.75, { o: { text: 'NO COAL!' } }));
      for (let i = 0; i < 4; i++) push(coin(f, 'cn' + i, SX - 1.5 + i * 0.55, 2.7, SZ + 4.6, CASH + i * 5, 22, -0.1));
      break;
    }
    case 'rich': {
      push(stand(f, 'dx', 'dexterL', [-0.3, 0, 1.8], 1, f < BOOK ? 'laugh' : 'grin', f < BOOK ? { cheer: q1(0.6 + 0.35 * Math.sin(f * 0.4)), headTilt: 0 } : { quill: q1((f / 18) % 1), headTilt: 0 }));
      for (let i = 0; i < 8; i++) push(coin(f, 'cn' + i, -0.9 + (i % 4) * 0.6 + (i >= 4 ? 0.3 : 0), 3.1, 2.2, COINS + i * 4, 26, 0));
      const bk = pop(f, BOOK, 704);
      if (bk > 0) push(FX('bk', 'book', [0.42, 1.5, 2.6], 0, 0.8 * bk, { k: q1(clamp((f - BOOK) / 40)), o: { page: 'text' } }));
      break;
    }
    case 'fix': {
      const btn = f >= BUTTON_F;
      push(stand(f, 'dx', 'dexterL', [-0.4, 0, 1.6], 1, btn ? 'laugh' : f < SHAKE ? 'sly' : 'grin', btn ? { cheer: q1(0.6 + 0.35 * Math.sin(f * 0.45)), headTilt: 0 } : { point: q1(0.6 + 0.2 * Math.sin(f * 0.2)), headTilt: 0 }));
      const page = f >= PAGE;
      push(FX('bk', 'book', [0.38, 1.5, 2.5], 0, 0.8, { k: page ? q1(clamp((f - SHAKE) / 50)) : 1, o: { page: page ? 'punct' : 'text' } }));
      push(puff(f, 'pf', [0.38, 1.6, 2.55], PAGE - 3, 0.7));
      if (f >= SHAKE - 6 && f < BUTTON_F + 4) push(FX('sh', 'shaker', [0.45, 2.08, 2.55], q1((f / 8) % 1), 0.5));
      push(stars(f, 'bs', [0.0, 2.3, 1.9], BUTTON_F, 0.8, 18));
      push(spark(f, 'k1', [0.9, 2.0, 2.6], BUTTON_F + 3, 0.3), spark(f, 'k2', [0.1, 2.4, 2.6], BUTTON_F + 9, 0.3));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  winter: { az: 30, el: 30, sun: [0.95, 0.95, 1.0], sunI: 2.2, sky: '#8ab4dc', hor: '#e8f0f8', hemiSky: '#dce8f4', hemiGnd: '#b0b8c8', hemiI: 1.2, fog: [80, 600], card: [0.97, 0.98, 1.0], sat: 1.02, gain: 1.0, sunDisc: 0 },
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#3a8ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [150, 1000], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  hot: { az: 20, el: 62, sun: [1.0, 0.92, 0.75], sunI: 2.6, sky: '#3a9ae8', hor: '#f8e8c0', hemiSky: '#f0e0c0', hemiGnd: '#b0905a', hemiI: 1.2, fog: [150, 1000], card: [1, 0.98, 0.94], sat: 1.14, gain: 1.02, sunDisc: 0 },
  grey: { az: -30, el: 40, sun: [0.9, 0.9, 0.92], sunI: 1.9, sky: '#8a96a4', hor: '#c8ccd0', hemiSky: '#d0d4dc', hemiGnd: '#7a7468', hemiI: 1.35, fog: [60, 500], card: [0.96, 0.96, 0.98], sat: 0.95, gain: 1.05, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
