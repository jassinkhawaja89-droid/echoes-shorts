// "The Man with a Hole in His Stomach" (William Beaumont & Alexis St. Martin, Mackinac 1822) — pure functions of the frame number (30 fps).
import { patchAt } from './cast.js';
export const FPS = 30, N = 869;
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
const q1 = (v) => Math.round(v * 10) / 10, q2 = (v) => Math.round(v * 100) / 100;

// ---------- layout ----------
export const AX = [0.7, 0, 1.2], CHOP = [9.5, 0, 4.2], CABIN = [-40, 0, 14], CLINIC = [60, 0, 0];
const OLD = [CABIN[0] + 0.6, 0, CABIN[2] + 4.2];
const SA = 3, SB = 5; // seeds: Alexis, Beaumont

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 152, light: 'clinic' },
  { id: 'island', a: 152, b: 286, light: 'day' },
  { id: 'saves', a: 286, b: 374, light: 'clinic' },
  { id: 'hole', a: 374, b: 446, light: 'clinic' },
  { id: 'hires', a: 446, b: 536, light: 'day' },
  { id: 'string', a: 536, b: 656, light: 'clinic' },
  { id: 'book', a: 656, b: 730, light: 'clinic' },
  { id: 'twist', a: 730, b: 869, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[150, 6], [284, 5], [534, 5], [728, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const BANG_F = 236, IN_F = 578, CLOCK_F = 598, OUT_F = 628, Y53 = 786, Y80 = 812, BUTTON_F = 846;
export const CHOPS = [460, 482, 504, 526];
export const KICKS = [[BANG_F, 0.9], [IN_F + 14, 0.25], [Y80, 0.3], [BUTTON_F, 0.4], ...CHOPS.map((c) => [c, 0.25])];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const A_ = at(AX), K_ = at(CLINIC), W_ = at(CHOP), O_ = at(OLD);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(K_(0.0, 1.45, 3.3), K_(-0.05, 1.3, 0.3), 44, 0), C(K_(-0.15, 1.4, 2.7), K_(-0.12, 1.25, 0.3), 44, 1), sstep(t)); break;
    case 'island': {
      c = glide(C(A_(1.5, 5.5, 12), A_(-0.6, 1.4, -3), 44, 0), C(A_(-0.2, 1.6, 5.4), A_(-0.4, 1.3, 0), 44, -1), sstep((f - 152) / 70));
      const k = sstep((f - BANG_F - 2) / 16); if (k > 0) c = glide(c, C(A_(0.75, 1.35, 4.4), A_(0.85, 0.8, 0), 44, 1), k);
      break;
    }
    case 'saves': c = orbit(creep(C(K_(0.0, 1.5, 3.6), K_(-0.05, 1.25, 0.3), 44, 0), 0.0012 * (f - 286)), -8 + 14 * sstep(t)); break;
    case 'hole': c = glide(C(K_(-0.2, 1.4, 3.1), K_(-0.25, 1.3, 0.3), 42, 0), C(K_(-0.25, 1.35, 2.6), K_(-0.28, 1.28, 0.3), 42, 1.5), sstep(t)); break;
    case 'hires': c = orbit(creep(C(W_(0.05, 1.5, 4.8), W_(0.0, 1.3, 0), 44, 0), 0.0012 * (f - 446)), 8 - 14 * sstep(t)); break;
    case 'string': c = glide(C(K_(0.0, 1.4, 3.1), K_(0.0, 1.25, 0.3), 44, 0), C(K_(-0.05, 1.35, 2.6), K_(-0.05, 1.22, 0.3), 44, -1), sstep(t)); break;
    case 'book': c = glide(C(K_(0.1, 1.5, 3.6), K_(0.0, 1.4, 0.3), 44, 0), C(K_(0.05, 1.45, 3.0), K_(0.0, 1.4, 0.3), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(O_(0.9, 1.6, 4.6), O_(0.0, 1.5, 0), 44, 0), C(O_(0.3, 1.55, 3.9), O_(0.0, 1.5, 0), 44, 0), sstep((f - 730) / 100));
      if (f >= BUTTON_F) c = creep(c, 0.05 * easeOut((f - BUTTON_F) / 8));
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
    case 'hook': case 'hole': return [7, dist(K_(-0.2, 1.0, 0.3))];
    case 'saves': case 'string': return [7, dist(K_(0, 1.2, 0.3))];
    case 'book': return [7, dist(K_(0.25, 1.4, 0.4))];
    case 'hires': return [7, dist(W_(-0.4, 1.3, 0))];
    case 'twist': return [7, dist(O_(0, 1.4, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: CLINIC, island: AX, saves: CLINIC, hole: CLINIC, hires: CHOP, string: CLINIC, book: CLINIC, twist: OLD }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
// patch position in Beaumont's card when he stands dx metres to the right of Alexis (same row)
const SC = 0.00225;
const PATCH = (() => { const [px, py] = patchAt(SA); const wx = -0.3 + (px - 300) * SC; return [Math.round(300 + (wx - 0.3) / SC), Math.round(py)]; })();

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const flap = q1(sstep((f - 40) / 16) * (1 - sstep((f - 128) / 12)));
      A.push(P('alexis', 'alexis', K_(-0.42, 0, 0.3), { mode: 'stand', seed: SA, expr: flap > 0.5 ? 'grin' : 'smile', blink: blinkAt(f, SA), headTilt: 3 * idle(f, 1), patch: 1, flap, shrug: q1(0.4 + 0.3 * Math.sin(f * 0.08)) }));
      A.push(P('beau', 'beaumont', K_(0.2, 0, 0.45), { mode: 'stand', seed: SB, expr: flap > 0.5 ? 'shock' : 'sly', blink: blinkAt(f, SB), headTilt: -4 + 3 * idle(f, 2), glassL: q1(0.2 + 0.25 * sstep((f - 20) / 30) + 0.08 * Math.sin(f * 0.1)) }));
      break;
    }
    case 'island': {
      const fell = f >= BANG_F + 4, ft = clamp((f - BANG_F - 4) / 12);
      if (f < BANG_F + 4) A.push(FX('y1822', 'year', A_(-0.3, 2.9, -1.5), back((f - 168) / 12), 0.7, { k: '1822' }));
      const kick = f >= BANG_F ? Math.exp(-(f - BANG_F) * 0.3) : 0;
      A.push(P('friend', 'friend', A_(-1.45, 0, -0.2), { mode: 'stand', seed: 21, expr: f < BANG_F - 14 ? 'grin' : 'shock', aim: 1, kick: q1(kick), blink: blinkAt(f, 21), headTilt: f < BANG_F - 14 ? 2 * idle(f, 3) : -5 }, { roll: f >= BANG_F - 14 && f < BANG_F ? 0.08 * Math.sin((f - BANG_F + 14) * 0.9) : -0.05 * kick }));
      if (!fell) A.push(P('alexis', 'alexis', AX, { mode: 'stand', seed: SA, expr: f < BANG_F - 10 ? 'whistle' : 'shock', blink: blinkAt(f, SA), headTilt: 3 * idle(f, 1), wave: f < 220 ? q1(0.5 + 0.5 * Math.sin(f * 0.25)) : undefined }));
      else A.push(P('alexis', 'alexis', [AX[0] + 0.25 * easeOut(ft), 0.2 * Math.sin(Math.PI * ft), AX[2]], { mode: 'fall', seed: SA, expr: 'dazed', blink: 0 }, { roll: -1.0 * easeOut(ft) }));
      if (f >= BANG_F && f < BANG_F + 8) A.push(FX('bang', 'bang', A_(-0.35, 1.45, -0.1), (f - BANG_F) / 8, 0.8));
      if (f >= BANG_F + 1 && f < BANG_F + 30) A.push(FX('smk', 'smoke', A_(-0.1, 1.2, 0.1), (f - BANG_F - 1) / 29, 1.3, { seed: 4 }));
      if (f >= BANG_F + 18) A.push(FX('stars', 'stars', A_(1.45, 1.2, 0.35), q1(((f - BANG_F) / 20) % 1), 0.8));
      break;
    }
    case 'saves': {
      const wrapped = f >= 312;
      A.push(P('alexis', 'alexis', K_(-0.42, 0, 0.3), { mode: 'stand', seed: SA, expr: f < 300 ? 'dazed' : wrapped ? 'relief_open' : 'pained', blink: blinkAt(f, SA), headTilt: 4 * Math.sin(f * 0.07), patch: wrapped ? 1 : undefined, wrap: wrapped }));
      A.push(P('beau', 'beaumont', K_(0.45, 0, 0.45), { mode: 'stand', seed: SB, expr: wrapped ? 'smile' : 'stern', blink: blinkAt(f, SB), headTilt: 3 * idle(f, 2), pointL: q1(clamp(back((f - 292) / 12))) }));
      if (f >= 310 && f < 330) A.push(FX('poof', 'smoke', K_(-0.35, 0.75, 0.55), (f - 310) / 20, 0.8, { seed: 2, col: '#ffffff' }));
      if (wrapped) A.push(FX('tada', 'stars', K_(-0.42, 1.95, 0.45), q1(((f - 312) / 24) % 1), 0.7));
      break;
    }
    case 'hole': {
      const flap = q1(sstep((f - 386) / 10));
      A.push(P('alexis', 'alexis', K_(-0.42, 0, 0.3), { mode: 'stand', seed: SA, expr: flap > 0.5 ? 'shock' : 'smile', blink: blinkAt(f, SA), headTilt: -6 * sstep((f - 380) / 10) + 2 * idle(f, 1), patch: 1, flap }));
      A.push(P('beau', 'beaumont', K_(0.45, 0, 0.45), { mode: 'stand', seed: SB, expr: flap > 0.5 ? 'shock' : 'neutral', blink: blinkAt(f, SB), headTilt: -3, shrug: f >= 404 ? q1(0.5 + 0.5 * Math.sin((f - 404) * 0.2)) : undefined }));
      if (f >= 398) A.push(FX('qq', 'hic', K_(0.05, 2.1, 0.55), back((f - 398) / 6), 0.45, { k: '?!' }));
      break;
    }
    case 'hires': {
      const sw = f < 452 ? 0.1 : (() => { const d = (f - 446) % 22; return d < 14 ? q1(d / 14) : q1(1 - (d - 14) / 8); })();
      A.push(P('alexis', 'alexis', W_(0.25, 0, 0.2), { mode: 'stand', seed: SA, expr: 'grin', blink: blinkAt(f, SA), headTilt: 3 * idle(f, 1), patch: 1, axe: sw }));
      A.push(P('beau', 'beaumont', W_(-0.85, 0, 0.35), { mode: 'stand', seed: SB, expr: 'sly', blink: blinkAt(f, SB), headTilt: 3 * idle(f, 2), paper: true, quill: q2((f % 60) / 60) }));
      for (const [i, c] of CHOPS.entries()) if (f >= c && f < c + 16) for (let j = 0; j < 3; j++) {
        const t = (f - c) / 16; A.push(FX('chip' + i + j, 'chip', W_(0.8 + (j - 1) * 0.4 * t, 0.8 + 0.9 * t - 1.4 * t * t, 0.95), 0, 0.22, { k: j }));
      }
      if (f >= 470) A.push(FX('hired', 'count', W_(-0.5, 2.65, -0.4), back((f - 470) / 10), 1.2, { k: 'HIRED!|AS A SERVANT' }));
      break;
    }
    case 'string': {
      // Alexis at x -0.3, Beaumont at x +0.3 slightly in front: the string ends on Alexis's patch, drawn in Beaumont's card
      const len = f < OUT_F ? sstep((f - 544) / (IN_F - 544)) : 1 - sstep((f - OUT_F) / 18);
      const food = f < IN_F ? 1 : f < IN_F + 12 ? 1 - (f - IN_F) / 12 : f < OUT_F + 4 ? 0 : 0.55;
      A.push(P('alexis', 'alexis', K_(-0.3, 0, 0.3), { mode: 'stand', seed: SA, expr: f >= IN_F && f < IN_F + 20 ? 'shock' : f >= OUT_F ? 'grin' : 'smile', blink: blinkAt(f, SA), headTilt: -4 + 2 * idle(f, 1), patch: 1, flap: 1, cheer: f >= OUT_F + 6 ? q1(0.3 + 0.2 * Math.sin(f * 0.3)) : undefined }));
      A.push(P('beau', 'beaumont', K_(0.3, 0, 0.42), { mode: 'stand', seed: SB, expr: f >= OUT_F ? 'laugh' : 'sly', blink: blinkAt(f, SB), headTilt: -3 + 2 * idle(f, 2), string: { tx: PATCH[0], ty: PATCH[1], len: q2(len), food: q2(food), cooked: f >= OUT_F } }));
      if (f >= CLOCK_F && f < OUT_F + 6) A.push(FX('clock', 'clock', K_(0.0, 1.95, 0.6), back((f - CLOCK_F) / 8), 0.5, { k: q1(3 * sstep((f - CLOCK_F - 4) / 22)) }));
      break;
    }
    case 'book': {
      A.push(P('beau', 'beaumont', K_(0.35, 0, 0.42), { mode: 'stand', seed: SB, expr: 'grin', blink: blinkAt(f, SB), headTilt: 3 * idle(f, 2), book: q1(clamp(back((f - 660) / 14))) }));
      A.push(P('alexis', 'alexis', K_(-0.55, 0, 0.2), { mode: 'stand', seed: SA, expr: 'laugh', blink: blinkAt(f, SA), headTilt: 4 * idle(f, 1), patch: 1, cheer: q1(0.5 + 0.3 * Math.sin(f * 0.25)) }));
      if (f >= 686) A.push(FX('n238', 'count', K_(-0.05, 2.45, 0.1), back((f - 686) / 10), 1.1, { k: '238|EXPERIMENTS' }));
      break;
    }
    case 'twist': {
      const laugh = f >= Y80;
      A.push(P('old', 'alexisOld', O_(0, 0, 0), { mode: 'stand', seed: SA, expr: f >= BUTTON_F ? 'wink' : laugh ? 'laugh' : 'smile', blink: f >= BUTTON_F ? 0 : blinkAt(f, SA), headTilt: 3 * idle(f, 1) + (laugh ? 3 * Math.sin(f * 0.5) : 0), patch: 1, pat: q1(0.5 + 0.5 * Math.sin(f * 0.35)) }));
      if (f >= Y53) A.push(FX('y1853', 'year', O_(-0.55, 2.45, -0.3), back((f - Y53) / 10), 0.5, { k: '1853', col: '#6a6a74' }));
      if (f >= Y80) A.push(FX('y1880', 'year', O_(0.55, 2.45, -0.3), back((f - Y80) / 10), 0.5, { k: '1880', col: '#3a8a4a' }));
      if (f >= BUTTON_F) A.push(FX('ding', 'stars', O_(0.05, 2.05, 0.2), q1(((f - BUTTON_F) / 20) % 1), 0.7));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 18, sun: [1.0, 0.78, 0.52], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.93, 0.82], sat: 1.06, gain: 1.0, sunDisc: 0 },
  clinic: { az: 20, el: 45, sun: [1.0, 0.95, 0.88], sunI: 2.0, sky: '#4a9ae0', hor: '#e8ecf0', hemiSky: '#f0f0f4', hemiGnd: '#9a9a90', hemiI: 1.3, fog: [80, 700], card: [1, 1, 1], sat: 1.04, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
