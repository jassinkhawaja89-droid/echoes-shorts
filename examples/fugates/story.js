// "The Blue Fugates" (Troublesome Creek, Kentucky, 1820 / 1960s) — pure functions of the frame number (30 fps).
import { skinMix, BLUE } from './cast.js';
export const FPS = 30, N = 844;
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
export const KETTLE = [-1.2, 0, 1.6], LAB = [24, 0, 6], CABIN = [-7.5, 0, -10], PIG = [1.2, 0, -2.2], CREEK = [6, 0, 18];
const FZ = -6.1; // family line in front of the cabin (front wall at z -7.75)
const BANK = 15.6;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 118, light: 'day' },
  { id: 'creek', a: 118, b: 268, light: 'day' },
  { id: 'gene', a: 268, b: 368, light: 'day' },
  { id: 'kids', a: 368, b: 468, light: 'day' },
  { id: 'doctor', a: 468, b: 592, light: 'gold' },
  { id: 'enzyme', a: 592, b: 678, light: 'gold' },
  { id: 'pink', a: 678, b: 752, light: 'gold' },
  { id: 'twist', a: 752, b: 844, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[465, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const POP = [385, 400, 415, 430], GENE1 = 284, GENE2 = 298, SAME = 330, PIECE = 630, GIVE = 686, SIP = 700, TURN0 = 708, TURN1 = 740, BOTTLE = 764, BUTTON_F = 808;
export const KICKS = [[POP[0], 0.25], [POP[1], 0.25], [POP[2], 0.25], [POP[3], 0.25], [PIECE, 0.4], [TURN1, 0.3], [BOTTLE, 0.4], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const orbit = (c, deg) => { const a = deg * Math.PI / 180, dx = c.pos[0] - c.look[0], dz = c.pos[2] - c.look[2];
  return { ...c, pos: [c.look[0] + dx * Math.cos(a) - dz * Math.sin(a), c.pos[1], c.look[2] + dx * Math.sin(a) + dz * Math.cos(a)] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const Lb = (x, y, z) => [LAB[0] + x, y, LAB[2] + z];

// the 1820 couple walking along the far bank of the creek
const walkX = (f) => lerp(2.6, 7.2, sstep((f - 122) / 100));
// doctor + nurse walking up the yard
const DOC0 = [-3.0, 0, -3.0], DOC1 = [-5.6, 0, -5.4], NUR0 = [-2.3, 0, -2.5], NUR1 = [-5.0, 0, -5.4];
const docK = (f) => sstep((f - 476) / 86);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = orbit(glide(C([-6.9, 1.6, 2.4], [-6.9, 1.5, FZ], 44, -2), C([-6.9, 1.5, 0.2], [-6.9, 1.35, FZ], 46, 1), sstep((f - 4) / 100)), -6 + 10 * sstep(t)); break;
    case 'creek': { const x = walkX(f); c = C([x + 0.9 - 0.5 * t, 1.45, BANK + 7.2], [x + 0.3, 1.2, BANK], 42, -1 + 2 * t); break; }
    case 'gene': c = orbit(creep(C([-6.85, 1.75, -0.9], [-6.85, 1.95, FZ], 44, 0), 0.06 * sstep(t)), 6 - 10 * sstep(t)); break;
    case 'kids': c = orbit(glide(C([-6.85, 1.5, 1.8], [-6.85, 1.3, FZ], 46, 1), C([-6.85, 1.6, 2.4], [-6.85, 1.35, FZ], 46, -1), sstep(t)), -5 + 8 * sstep(t)); break;
    case 'doctor': { const k = docK(f), d = L3(DOC0, DOC1, k);
      c = glide(C([-3.9, 1.8, 2.6], [-5.7, 1.35, -5.3], 44, -1), C([-4.3, 1.7, 1.4], [-6.1, 1.3, -5.6], 44, 1), sstep((f - 476) / 92)); break; }
    case 'enzyme': c = glide(C(Lb(0.15, 1.9, 3.8), Lb(0.0, 2.1, -1.4), 44, -1), C(Lb(-0.1, 2.0, 3.0), Lb(0.0, 2.3, -1.2), 44, 2), sstep(t)); break;
    case 'pink': c = orbit(creep(C([-6.6, 1.7, -1.6], [-6.6, 1.65, FZ], 42, 0), 0.08 * sstep(t)), -6 + 12 * sstep(t)); break;
    case 'twist': {
      c = glide(C([-6.7, 1.6, -1.2], [-6.7, 1.55, FZ], 44, 0), C([-6.75, 1.4, -2.7], [-6.75, 1.3, -4.6], 46, 0), sstep((f - 770) / 34));
      if (f >= BUTTON_F) c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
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
    case 'gene': return [8, dist([-6.85, 1.9, FZ])];
    case 'pink': return [8, dist([-7.0, 1.8, FZ])];
    case 'enzyme': return [6, dist(Lb(0, 1.8, -1.6))];
    case 'twist': return [8, f < 775 ? dist([-6.75, 1.8, FZ]) : dist([-6.75, 1.3, -4.6])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ creek: [walkX(f), 0, BANK], enzyme: LAB }[shotAt(f).id] || [-6.5, 0, -5]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const st = (f, id, who, pos, seed, expr = 'smile', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, walking, ph, expr = 'smile', opts = {}, extra = {}) => P(id, who, pos, { mode: walking ? 'march' : 'stand', phase: q2(ph % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 2 * idle(f, seed), ...opts }, extra);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      const wv = q1(0.5 + 0.5 * Math.sin(f * 0.3));
      A.push(st(f, 'dad', 'dad', [-7.95, 0, FZ], 3, f < 40 ? 'smile' : 'grin', { present: f > 50 ? wv : undefined }));
      A.push(st(f, 'ka', 'kidA', [-7.25, 0, FZ + 0.35], 5, 'grin', { headTilt: 6 * Math.sin(f * 0.2) }, { roll: 0.04 * Math.sin(f * 0.25) }));
      A.push(st(f, 'kb', 'kidB', [-6.55, 0, FZ + 0.35], 7, 'smile_closed', { present: f > 30 ? q1(0.5 + 0.5 * Math.sin(f * 0.35 + 1)) : undefined }));
      A.push(st(f, 'mom', 'mom', [-5.85, 0, FZ], 9, 'smile'));
      break;
    }
    case 'creek': {
      const x = walkX(f), walking = f > 122 && f < 222;
      A.push(walker(f, 'liz', 'liz', [x - 0.55, 0, BANK - 0.15], 11, walking, (f - 122) / 15, 'smile', {}, {}));
      A.push(walker(f, 'martin', 'martin', [x + 0.35, 0, BANK], 13, walking, (f - 122) / 15 + 0.5, f < 226 ? 'smile' : 'grin', { bundle: true, point: f > 228 ? q1(back(clamp((f - 228) / 10))) : undefined }));
      if (f >= 130) A.push(FX('yr1', 'year', [x + 0.0, 2.9, BANK + 0.4], q1(back(clamp((f - 130) / 10))), 0.9, { icon: '1820' }));
      break;
    }
    case 'gene': {
      A.push(st(f, 'martin', 'martin', [-7.4, 0, FZ], 13, f < SAME ? 'neutral' : 'shock', { headTilt: f < SAME ? 3 * idle(f, 13) : 6 * Math.sin(f * 0.4) }));
      A.push(st(f, 'liz', 'liz', [-6.3, 0, FZ], 11, f < SAME ? 'smile' : 'shock', { headTilt: f < SAME ? 3 * idle(f, 11) : -6 * Math.sin(f * 0.4) }));
      const glow = f >= SAME ? q1(0.6 + 0.4 * Math.sin(f * 0.5)) : 0, ph = q2(((f - 268) / 40) % 1);
      if (f >= GENE1) A.push(FX('bub1', 'bubble', [-7.6, 2.85, FZ + 0.2], q1(back(clamp((f - GENE1) / 10))), 0.72, { k: glow, ph }));
      if (f >= GENE2) A.push(FX('bub2', 'bubble', [-6.1, 2.85, FZ + 0.2], q1(back(clamp((f - GENE2) / 10))), 0.72, { k: glow, ph, flip: true }));
      if (f >= SAME && f < SAME + 18) A.push(FX('sp1', 'spark', [-6.85, 3.25, FZ + 0.3], q1((f - SAME) / 18), 0.5));
      break;
    }
    case 'kids': {
      A.push(st(f, 'martin', 'martin', [-8.25, 0, FZ - 0.3], 13, 'grin'));
      A.push(st(f, 'liz', 'liz', [-5.45, 0, FZ - 0.3], 11, f < 440 ? 'smile' : 'relief'));
      A.push(st(f, 'kn', 'kidN', [-7.85, 0, FZ + 0.6], 21, 'smile'));
      const kids = [['ka', 'kidA', -7.32], ['kb', 'kidB', -6.81], ['kc', 'kidC', -6.3], ['kd', 'kidD', -5.82]];
      kids.forEach(([id, who, x], i) => {
        if (f < POP[i]) return;
        const k = back(clamp((f - POP[i]) / 8));
        A.push(st(f, id, who, [x, 0.25 * Math.sin(Math.PI * clamp((f - POP[i]) / 10)), FZ + 0.6], 23 + i * 2, i % 2 ? 'grin' : 'smile_closed', { headTilt: 5 * Math.sin(f * 0.2 + i) }, { scale: 0.3 + 0.7 * k }));
        if (f < POP[i] + 14) A.push(FX('pf' + i, 'puff', [x, 0.7, FZ + 0.75], q1((f - POP[i]) / 14), 0.9));
      });
      break;
    }
    case 'doctor': {
      const k = docK(f), walking = f > 476 && f < 562;
      A.push(walker(f, 'doc', 'doctor', L3(DOC0, DOC1, k), 31, walking, (f - 476) / 15, 'smile', { bag: true, glasses: 1 }));
      A.push(walker(f, 'nur', 'nurse', L3(NUR0, NUR1, k), 33, walking, (f - 476) / 15 + 0.5, 'smile', { cap: 1 }));
      A.push(st(f, 'dad', 'dad', [-7.6, 0, FZ], 3, f < 540 ? 'neutral' : 'smile', { present: f > 545 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      A.push(st(f, 'mom', 'mom', [-6.8, 0, FZ - 0.1], 9, f < 540 ? 'nervous' : 'smile'));
      if (f >= 480) A.push(FX('yr2', 'year', [-6.0, 3.4, -5.5], q1(back(clamp((f - 480) / 10))), 1.0, { icon: '1960s' }));
      for (let i = 0; i < 3; i++) { const tt = ((f - 468) / 45 + i / 3) % 1; A.push(FX('sm' + i, 'smoke', [-9.9 + 0.3 * tt, 5.0 + 1.6 * tt, -10.8], q1(tt), 1.0 + 0.8 * tt, { seed: i + 1 })); }
      break;
    }
    case 'enzyme': {
      const peer = f < 625;
      A.push(st(f, 'doc', 'doctor', Lb(0.62, 0, -1.75), 31, peer ? 'neutral' : f < 650 ? 'shock' : 'stern', { glasses: 1, point: !peer ? q1(back(clamp((f - 625) / 8))) : undefined, headTilt: peer ? 8 + 3 * Math.sin(f * 0.15) : 4 * Math.sin(f * 0.3) }));
      A.push(st(f, 'nur', 'nurse', Lb(-0.62, 0, -1.7), 33, f < 632 ? 'smile' : 'shock', { cap: 1 }));
      A.push(FX('drop', 'blood', Lb(-0.02, 2.75, -1.1), q1(clamp((f - PIECE) / 30)), 0.85, { rotZ: 0.06 * Math.sin(f * 0.12) }));
      break;
    }
    case 'pink': {
      const turn = q1(clamp((f - TURN0) / (TURN1 - TURN0)));
      const sip = f >= SIP && f < SIP + 26 ? q1(Math.sin(Math.PI * clamp((f - SIP) / 26))) : undefined;
      A.push(st(f, 'dad', 'dad', [-7.15, 0, FZ], 3, f < TURN1 ? (f < SIP ? 'neutral' : 'nervous') : 'grin', { skin: skinMix(turn), sip, headTilt: f >= TURN1 ? 6 * Math.sin(f * 0.3) : 3 * idle(f, 3) }));
      A.push(st(f, 'doc', 'doctor', [-6.1, 0, FZ + 0.4], 31, f < TURN1 ? 'smile' : 'grin', { glasses: 1, give: f < SIP ? q1(back(clamp((f - GIVE) / 8))) : undefined }));
      if (f >= TURN0 && f < TURN1 + 10) for (let i = 0; i < 3; i++) A.push(FX('ps' + i, 'spark', [-7.15 + 0.35 * Math.cos(i * 2.1), 1.4 + 0.5 * i, FZ + 0.3], q1(clamp((f - TURN0 - i * 8) / 18)), 0.35));
      break;
    }
    case 'twist': {
      A.push(st(f, 'dad', 'dad', [-7.2, 0, FZ], 3, f < BUTTON_F ? 'grin' : 'shock', { skin: skinMix(1), headTilt: 4 * Math.sin(f * 0.2) }));
      A.push(st(f, 'mom', 'mom', [-6.3, 0, FZ], 9, f < BUTTON_F ? 'relief' : 'shock', { skin: skinMix(1) }));
      if (f >= BOTTLE) A.push(FX('bottle', 'bottle', [-6.75, 1.2 + 0.03 * Math.sin(f * 0.2), -4.6], 0, 0.55 * back(clamp((f - BOTTLE) / 10)) + 0.01, { ph: q2(((f) / 30) % 1), rotZ: 0.05 * Math.sin(f * 0.15) }));
      if (f >= BUTTON_F && f < BUTTON_F + 30) A.push(FX('bst', 'stars', [-6.75, 1.95, -4.5], q1((f - BUTTON_F) / 30), 0.7));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: 50, el: 32, sun: [1.0, 0.86, 0.66], sunI: 2.3, sky: '#6aa0d8', hor: '#f2dcb4', hemiSky: '#e8dcc0', hemiGnd: '#8a8050', hemiI: 1.15, fog: [70, 600], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
