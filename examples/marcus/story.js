// "Augustus and the broken cup" (Vedius Pollio, Seneca De Ira 3.40, Cassius Dio 54.23) — pure functions of the frame number (30 fps).
export const FPS = 30;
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

// "Marcus Aurelius and the dowry" (Historia Augusta, Marcus 19.8-9)
export const POND = [0, 0, -4];
export const TABLE = [2.6, 0, 1.4];
export const BENCH = [1.9, 3.3];
export const THRONE = [-3.0, 0, -0.4];
const SEAT_Z = 0.5, TOP = 0.78, WATER = 0.22;
const THX = THRONE[0], THZ = THRONE[2] + 0.42, THY = 0.62; // seated card on the throne
export const SHOTS = [
  { id: 'hook', a: 0, b: 152, light: 'day' },
  { id: 'rome', a: 152, b: 254, light: 'day' },
  { id: 'gossip', a: 254, b: 368, light: 'day' },
  { id: 'beg', a: 368, b: 455, light: 'day' },
  { id: 'smile', a: 455, b: 504, light: 'gold' },
  { id: 'ifi', a: 504, b: 608, light: 'gold' },
  { id: 'ask', a: 608, b: 654, light: 'gold' },
  { id: 'empire', a: 654, b: 730, light: 'golden' },
  { id: 'twist', a: 730, b: 826, light: 'golden' },
];
export const N = 826;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[150, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
// cue frames (also used by audio.py)
export const DIV = 30, NO = 52, DOWRY1 = 108, GLAD = 300, HEARTS = 318, BEG = 374, SMILE = 461, IFI = 512, RETURN = 560, ASK = 612, EMPIRE = 662, STAYS = 736, THRONE_F = 776, BUTTON_F = 792;
export const KICKS = [[NO, 0.4], [BEG, 0.4], [RETURN, 0.5], [EMPIRE, 0.7], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const MX = 0.0, MZ = 0.6; // Marcus standing spot (hook/beg/ifi)
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([0.5, 1.55, 5.8], [0.4, 1.2, MZ]), C([0.35, 1.5, 4.9], [0.35, 1.25, MZ], 40, 1), sstep(t));
    case 'rome': return glide(C([0.5, 6.0, 9.0], [THX, 0.8, -1.5], 46, 0), C([-2.0, 1.75, 4.6], [THX, 1.2, THZ], 42, -1), sstep((f - 154) / 96));
    case 'gossip': return glide(C([0.9, 1.65, 5.6], [0.3, 1.1, -0.5], 44, 1), C([0.7, 1.6, 4.9], [0.25, 1.1, -0.5], 44, -1), sstep(t));
    case 'beg': return glide(C([1.2, 1.6, 6.0], [0.8, 1.2, MZ], 42, -1), C([1.0, 1.55, 5.4], [0.8, 1.25, MZ], 42, 1), sstep(t));
    case 'smile': return glide(C([-0.2, 1.55, 3.6], [-0.35, 1.5, MZ], 38, 1), C([-0.25, 1.55, 3.2], [-0.35, 1.55, MZ], 38, -1), sstep(t));
    case 'ifi': return glide(C([-0.3, 1.6, 5.0], [0.2, 1.3, MZ], 42, -1), C([0.1, 1.6, 5.4], [0.3, 1.25, MZ], 44, 1), sstep(t));
    case 'ask': return glide(C([1.5, 1.55, 4.0], [1.0, 1.35, MZ], 40, 1), C([1.35, 1.55, 3.6], [1.0, 1.4, MZ], 40, -1), sstep(t));
    case 'empire': return glide(C([0.4, 1.9, 5.4], [0.4, 1.6, MZ - 0.6], 44, 0), C([0.3, 1.8, 4.6], [0.3, 1.75, MZ - 0.6], 42, 0), easeOut(t * 1.4));
    case 'twist': { const a = C([THX + 1.6, 1.7, 5.2], [THX + 0.4, 1.15, THZ], 44, -1), b = C([THX + 0.6, 1.55, 4.3], [THX + 0.3, 1.25, THZ], 40, 1);
      let c = glide(a, b, sstep((f - 730) / 80)); if (f >= BUTTON_F) c = { ...c, roll: c.roll + 2.2 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'hook': return [7, dist([0, 1.5, MZ])];
    case 'smile': return [8, dist([-0.35, 1.6, MZ])];
    case 'ask': return [6, dist([1.0, 1.5, MZ])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ rome: [-1, 0, -1.5], gossip: [0.5, 0, -0.8], twist: [THX, 0, THZ] }[shotAt(f).id] || [0, 0, MZ]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const sitter = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'sit', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, { noBlob: true, ...extra });
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const heart = (f, id, pos, t0, dur = 30, size = 0.28) => (f >= t0 && f < t0 + dur ? FX(id, 'heart', [pos[0], pos[1] + 0.35 * (f - t0) / dur, pos[2]], q1(Math.min(1, (f - t0) / 6) * (f > t0 + dur - 6 ? (t0 + dur - f) / 6 : 1)), size) : null);
const speech = (id, pos, k, lines, tail = 'left', size = 1.0) => (k > 0 ? FX(id, 'speech', pos, q1(k), size, { o: { lines, tail } }) : null);
const coin = (f, id, x0, y0, z, t0, vx, vy, rot) => { const d = (f - t0) / 30; if (d < 0 || d > 0.9) return null; return FX(id, 'coin', [x0 + vx * d, y0 + vy * d - 4.9 * d * d, z], 0, 0.16, { rot: q1((f * 0.07 + rot) % 1) }); };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const no = f >= NO;
      push(stand(f, 'mar', 'marc', [MX, 0, MZ], 11, no ? (f > DOWRY1 ? 'sly' : 'stern') : 'neutral', { headTilt: no && f < NO + 30 ? 7 * Math.sin((f - NO) * 0.45) : 3 * idle(f, 11) }));
      push(stand(f, 'a1', 'adv1', [0.8, 0, MZ - 0.5], 21, 'nervous', { point: q1(0.6 + 0.2 * Math.sin(f * 0.3)) }, { flip: true }));
      push(speech('sb1', [0.75, 2.6, MZ - 0.4], pop(f, DIV, 96), ['DIVORCE', 'HER!'], 'left', 0.75));
      push(speech('sb2', [-0.35, 2.55, MZ + 0.1], pop(f, NO + 4, 100), ['NO.'], 'right', 0.6));
      for (let i = 0; i < 6; i++) push(coin(f, 'c' + i, MX + 0.2, 1.3, MZ + 0.25, DOWRY1 + i * 4, (i % 2 ? 0.9 : -0.7) * (0.6 + 0.1 * i), 3.2 + 0.2 * (i % 3), i * 0.17));
      push(spark(f, 'hs1', [MX - 0.4, 1.9, MZ + 0.2], DOWRY1 + 4, 0.3), spark(f, 'hs2', [MX + 0.5, 1.7, MZ + 0.2], DOWRY1 + 14, 0.25));
      break;
    }
    case 'rome': {
      push(stand(f, 'mar', 'marc', [THX, 0.2, THZ + 0.15], 11, 'smile', { scroll: 1 }));
      push(stand(f, 's1', 'sol1', [THX - 1.1, 0, THZ - 0.2], 31, 'stern', { spear: 1 }));
      push(stand(f, 's2', 'sol2', [THX + 1.1, 0, THZ - 0.2], 32, 'stern', { spear: 1 }, { flip: true }));
      push(walker(f, 'a2', 'adv2', [lerp(1.5, 0.3, (f - 152) / 102), 0, 0.8], 22, 'smile', { scroll: 1 }, { flip: true }));
      push(walker(f, 'sv', 'slave', [lerp(3.5, 4.5, (f - 152) / 102), 0, -1.2], 41, 'neutral', { tray: 1 }));
      break;
    }
    case 'gossip': {
      const gx = lerp(-2.6, 1.6, (f - 254) / 114);
      push(walker(f, 'gl', 'glad', [gx, 0, -1.4], 51, 'grin', { shield: 1, spear: 1 }));
      const lk = f >= HEARTS - 10;
      push(stand(f, 'fa', 'faus', [-0.3, 0, 0.5], 61, lk ? 'smile' : 'neutral', { headTilt: lk ? 6 + 2 * idle(f, 61) : 2 * idle(f, 61) }, { flip: gx > -0.3 }));
      for (let i = 0; i < 4; i++) push(heart(f, 'h' + i, [-0.3 + (i % 2 ? 0.25 : -0.15), 1.85 + 0.08 * i, 0.65], HEARTS + i * 10, 30, 0.22));
      push(stand(f, 'w1', 'adv2', [1.75, 0, -0.3], 22, 'sly', { lip: q1(0.6 + 0.4 * Math.sin(f * 0.25)) }, { flip: true }));
      push(stand(f, 'w2', 'adv3', [1.2, 0, -0.1], 23, f % 60 < 30 ? 'shock' : 'grin', {}));
      break;
    }
    case 'beg': {
      push(stand(f, 'mar', 'marc', [MX, 0, MZ], 11, 'neutral', { headTilt: 3 * idle(f, 11) }));
      const k = sstep((f - 368) / 14);
      push(stand(f, 'a1', 'adv1', [lerp(1.4, 0.85, k), 0, MZ - 0.3], 21, 'pained', { plead: q1(0.5 + 0.4 * Math.sin(f * 0.4)) }, { flip: true }));
      push(stand(f, 'a2', 'adv2', [lerp(1.9, 1.45, k), 0, MZ - 0.8], 22, 'nervous', { plead: q1(0.5 + 0.4 * Math.sin(f * 0.4 + 1)) }, { flip: true }));
      push(stand(f, 'a3', 'adv3', [lerp(2.2, 1.85, k), 0, MZ - 1.1], 23, 'shock', { point: q1(0.5 + 0.3 * Math.sin(f * 0.3)) }, { flip: true }));
      push(speech('sb3', [1.0, 2.6, MZ - 0.3], pop(f, BEG, 452), ['SEND HER', 'AWAY!'], 'left', 0.9));
      break;
    }
    case 'smile': {
      push(stand(f, 'mar', 'marc', [MX - 0.35, 0, MZ], 11, f >= SMILE + 2 ? 'smile' : 'neutral', { headTilt: f >= SMILE ? 5 * Math.sin((f - SMILE) * 0.15) : 0 }));
      push(spark(f, 'ms1', [MX - 0.05, 1.95, MZ + 0.15], SMILE + 8, 0.2), spark(f, 'ms2', [MX - 0.7, 1.7, MZ + 0.15], SMILE + 20, 0.16));
      break;
    }
    case 'ifi': {
      const sp = f >= IFI;
      push(stand(f, 'mar', 'marc', [MX, 0, MZ], 11, f >= RETURN ? 'grin' : 'smile', sp ? { point: q1(back((f - IFI) / 8)) } : {}));
      push(stand(f, 'a1', 'adv1', [0.85, 0, MZ - 0.3], 21, f >= RETURN + 6 ? 'shock' : 'nervous', {}, { flip: true }));
      push(stand(f, 'a2', 'adv2', [1.45, 0, MZ - 0.8], 22, f >= RETURN + 10 ? 'shock' : 'neutral', {}, { flip: true }));
      push(stand(f, 'a3', 'adv3', [1.85, 0, MZ - 1.1], 23, f >= RETURN + 4 ? 'dazed' : 'nervous', {}, { flip: true }));
      push(speech('sb4', [-0.3, 2.6, MZ + 0.1], pop(f, RETURN - 4, 604), ['THEN I RETURN', 'HER DOWRY!'], 'right', 0.95));
      push(stars(f, 'is', [1.85, 2.0, MZ - 1.0], RETURN + 6, 0.5, 20));
      break;
    }
    case 'ask': {
      push(stand(f, 'a1', 'adv1', [1.0, 0, MZ], 21, 'nervous', { tap: q1(Math.abs(Math.sin(f * 0.35))), headTilt: -6 + 2 * idle(f, 21) }, { flip: true }));
      push(FX('qm', 'q', [1.45, 2.05, MZ + 0.1], q1(back((f - ASK) / 8)), 0.3));
      break;
    }
    case 'empire': {
      const k = f < EMPIRE ? 0 : back((f - EMPIRE) / 10);
      push(FX('sg', 'signT', [0.3, 2.05, MZ - 0.7], q1(k), 1.2, { o: { text: 'DOWRY:', sub: 'THE WHOLE EMPIRE', fs: 110 } }));
      push(stand(f, 'fa', 'faus', [-0.15, 0, MZ - 0.2], 61, 'smile', {}));
      push(stand(f, 'a1', 'adv1', [0.95, 0, MZ], 21, f >= EMPIRE + 4 ? 'shock' : 'nervous', {}, { flip: true }));
      for (let i = 0; i < 4; i++) push(spark(f, 'es' + i, [-0.5 + i * 0.5, 2.5 - (i % 2) * 0.5, MZ - 0.5], EMPIRE + 6 + i * 6, 0.25));
      for (let i = 0; i < 8; i++) push(coin(f, 'ec' + i, 0.3, 1.5, MZ - 0.55, EMPIRE + 4 + i * 3, (i % 2 ? 1 : -1) * (0.4 + 0.12 * i), 3.4, i * 0.13));
      break;
    }
    case 'twist': {
      push(stand(f, 'mar', 'marc', [THX - 0.1, 0.2, THZ + 0.15], 11, f >= BUTTON_F ? 'wink' : 'smile', { headTilt: 3 * idle(f, 11) }));
      const wk = sstep((f - 730) / 20);
      push(stand(f, 'fa', 'faus', [lerp(THX + 1.5, THX + 0.7, wk), 0.2 * wk, THZ + 0.25], 61, 'smile', {}, { flip: true }));
      push(heart(f, 'th', [THX + 0.4, 1.9, THZ + 0.3], STAYS + 4, 34, 0.3));
      push(stand(f, 'a1', 'adv1', [THX + 2.2, 0, THZ + 0.6], 21, 'dazed', {}, { flip: true }));
      for (let i = 0; i < 3; i++) push(spark(f, 'ts' + i, [THX - 0.5 + i * 0.5, 2.0 + 0.2 * (i % 2), THZ - 0.2], THRONE_F + i * 5, 0.25));
      push(stars(f, 'bs', [THX, 2.2, THZ], BUTTON_F, 0.6, 18));
      break;
    }
  }
  return A;
};
// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: 60, el: 34, sun: [1.0, 0.88, 0.7], sunI: 2.3, sky: '#6aa0d8', hor: '#f0dcb4', hemiSky: '#e8d8c0', hemiGnd: '#9a8a60', hemiI: 1.15, fog: [100, 800], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
