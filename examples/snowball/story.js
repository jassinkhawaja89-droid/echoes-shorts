// "The Great Snowball Battle" (Dalton, Georgia, winter camp 1864: Tennessee vs Georgia, Col. George W. Gordon, prize: bacon) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 830;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout: creek along z at x = 0, Tennessee camp x < 0, Georgia camp x > 0 ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 175, light: 'snow' },
  { id: 'camp', a: 175, b: 280, light: 'snow' },
  { id: 'dare', a: 280, b: 430, light: 'snow' },
  { id: 'hit', a: 430, b: 500, light: 'snow' },
  { id: 'lines', a: 500, b: 598, light: 'snow' },
  { id: 'colonel', a: 598, b: 695, light: 'snow' },
  { id: 'win', a: 695, b: 758, light: 'snow' },
  { id: 'prize', a: 758, b: 830, light: 'snow' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[175, 6], [500, 6], [598, 6], [758, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const SIGN_F = 96, DARE_F = 300, PACK_F = 330, WIND_F = 372, THROW_F = 398, HIT_F = 444, WIN_F = 706, BACON_F = 786, BUTTON_F = 790;
export const KICKS = [[SIGN_F, 0.3], [THROW_F, 0.3], [HIT_F, 0.7], [WIN_F, 0.4], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const FLAGS = [[-3.6, 0, -1.8], [-1.2, 0, -3.4], [2.9, 0, -2.0], [1.4, 0, -3.6]];
export const worldAt = (f) => { const s = shotAt(f).id; return { shot: s, flags: s === 'lines' || s === 'colonel' || s === 'win' ? FLAGS : null }; };

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const GA0 = [2.7, 0, -1.4];                 // the Georgian who gets hit
const MEW = [-1.7, 0, 0.6];                 // the Tennessee thrower
const colX = (f) => lerp(-7.5, -1.6, sstep((f - 598) / 85));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C([-5.6, 2.3, 5.6], [1.2, 1.3, -1.4], 44, -1), C([-4.8, 2.1, 4.4], [1.4, 1.4, -1.4], 44, 1), sstep(t)); break;
    case 'camp': c = glide(C([-2.6, 1.9, 4.0], [-4.6, 1.3, -3.2], 44, 1), C([-3.2, 1.7, 3.0], [-4.7, 1.35, -3.2], 44, -1), sstep(t)); break;
    case 'dare': c = glide(C([-3.0, 1.8, 5.0], [-2.1, 1.45, -0.2], 44, -1), C([-2.7, 1.75, 4.2], [-1.9, 1.5, -0.2], 44, 1), sstep(t)); break;
    case 'hit': c = glide(C([2.1, 1.65, 2.6], [GA0[0], 1.5, GA0[2]], 40, 1), C([2.25, 1.6, 1.8], [GA0[0], 1.5, GA0[2]], 40, -1), easeOut(t)); break;
    case 'lines': c = glide(C([-7.4, 2.4, 6.0], [0.2, 1.5, -1.4], 44, -1), C([-6.2, 2.3, 4.6], [0.6, 1.5, -1.4], 44, 1), sstep(t)); break;
    case 'colonel': { const x = colX(f); c = C([x + 0.8, 1.9, 7.2 - 0.5 * t], [x, 1.6, 0.6], 44, -1 + 2 * t); break; }
    case 'win': c = glide(C([6.0, 2.2, 5.6], [-0.6, 1.35, -1.2], 44, 1), C([5.2, 2.1, 4.6], [-0.8, 1.4, -1.2], 44, -1), sstep(t)); break;
    case 'prize': {
      c = glide(C([-1.0, 1.8, 5.0], [-1.3, 1.6, -0.6], 44, -1), C([-1.15, 1.75, 4.0], [-1.3, 1.7, -0.6], 44, 1), sstep((f - 758) / 40));
      if (f >= BUTTON_F) { c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 3 * easeOut((f - BUTTON_F) / 8) }; }
      break; }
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
    case 'hit': return [6, dist([GA0[0], 1.5, GA0[2]])];
    case 'camp': return [4, dist([-4.6, 1.3, -2.4])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 0], camp: [-4, 0, -3], dare: [-1, 0, 0], hit: GA0, lines: [0, 0, 0], colonel: [colX(f), 0, 0], win: [0, 0, 0], prize: [-1, 0, 0] }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: q1(3 * idle(FF, seed)), ...o }, x);
const pop = (f, a, d = 10) => q1(back(clamp((f - a) / d)));
const snow = (f, A) => { const cam = camAt(f), L = cam.look, d = [L[0] - cam.pos[0], L[1] - cam.pos[1], L[2] - cam.pos[2]], n = Math.hypot(...d);
  for (let i = 0; i < 3; i++) { const r = 2.2 + i * 1.3, ox = (i - 1) * 0.9, y = 3.2 - ((f * 0.012 + i * 0.37) % 1) * 3.0;
    A.push(FX('snow' + i, 'snow', [cam.pos[0] + d[0] / n * r + ox, cam.pos[1] - 1.5 + y, cam.pos[2] + d[2] / n * r], 0, 1.3 + 0.4 * i, { seed: i + 3 })); } };
/** ball in flight from p0 to p1 between frames f0..f0+d, with a splat on arrival */
const flight = (id, f, f0, p0, p1, A, d = 18, arc = 1.0) => { const t = (f - f0) / d;
  if (t >= 0 && t < 1) A.push(FX(id, 'ball', [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t) + arc * 4 * t * (1 - t), lerp(p0[2], p1[2], t)], 0, 0.3));
  if (t >= 1 && t < 1.6) A.push(FX(id + 's', 'splat', [p1[0], p1[1], p1[2] + 0.1], q1((t - 1) / 0.6), 0.8)); };
// soldiers on both banks; TN (left) face right, GA (right) are flipped and face left
const TN = [['t1', 'tenn', [-1.7, 0, 0.4], 11], ['t2', 'tenn2', [-2.6, 0, -0.9], 12], ['t3', 'tenn3', [-3.3, 0, 1.0], 13], ['t4', 'tenn', [-4.2, 0, -0.4], 14], ['t5', 'tenn2', [-2.0, 0, -2.4], 15], ['t6', 'tenn3', [-5.0, 0, 1.2], 16]];
const GA = [['g1', 'ga', [1.7, 0, 0.2], 21], ['g2', 'ga2', [2.6, 0, -1.1], 22], ['g3', 'ga3', [3.4, 0, 0.9], 23], ['g4', 'ga', [4.2, 0, -0.5], 24], ['g5', 'ga2', [2.0, 0, -2.6], 25], ['g6', 'ga3', [5.0, 0, 1.1], 26]];
/** both sides throwing on a cycle; win > 0 covers GA with snow and stops their throws */
const battle = (f, A, n = 6, win = 0) => {
  const side = (list, dir, sideK) => list.slice(0, n).forEach(([id, who, pos, seed], i) => {
    const per0 = 40 + 7 * i, ph = ((f + seed * 13) % per0) / per0, k = ph < 0.55 ? 0 : clamp((ph - 0.55) / 0.12);
    const out = sideK === 'ga' && win > 0;
    A.push(per(id, who, pos, seed, out ? { expr: 'dazed', snowy: q1(win), headTilt: q1(6 * Math.sin(f * 0.2 + i)) } : { expr: k > 0 ? 'grin' : 'stern', throwR: q1(k), ball: k < 0.5 ? 1 : 0 }, { flip: dir < 0 }));
    if (!out) { const f0 = f - ((f + seed * 13) % per0) + Math.round(per0 * 0.62); const tgt = (sideK === 'tn' ? GA : TN)[(i + 1) % n][2];
      flight(id + 'b', f, f0 - per0, [pos[0] + 0.45 * dir, 1.9, pos[2] + 0.05], [tgt[0], 1.5, tgt[2] + 0.1], A, 20, 1.1);
      flight(id + 'c', f, f0, [pos[0] + 0.45 * dir, 1.9, pos[2] + 0.05], [tgt[0], 1.5, tgt[2] + 0.1], A, 20, 1.1); }
  });
  side(TN, 1, 'tn'); side(GA, -1, 'ga');
};

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      battle(f, A, 6);
      if (f >= SIGN_F) A.push(FX('sign', 'count', [-0.6, 3.3, -0.8], pop(f, SIGN_F), 1.6, { k: '1864|ZERO BULLETS', glow: true }));
      break; }
    case 'camp': {
      A.push(per('t2', 'tenn2', [-5.4, 0, -2.0], 12, { expr: 'smile', cross: true }));
      A.push(per('t3', 'tenn3', [-3.8, 0, -1.9], 13, { expr: 'smile', headTilt: q1(4 * idle(f, 3)) }, { flip: true }));
      A.push(per('t5', 'tenn', [-7.2, 0, -4.0], 15, { expr: 'neutral', mode: 'stroll', phase: Math.round(((f / 24) % 1) * 8) / 8 }));
      for (let i = 0; i < 2; i++) { const t = ((f - 175) / 40 + i / 2) % 1; A.push(FX('sm' + i, 'smoke', [-4.6 + 0.2 * Math.sin(t * 5), 0.9 + 1.6 * t, -2.6], q1(t), 0.7)); }
      snow(f, A);
      break; }
    case 'dare': {
      const k = f < WIND_F ? undefined : f < THROW_F ? 0 : q1(clamp((f - THROW_F) / 5));
      A.push(per('t1', 'tenn', [MEW[0], 0, MEW[2]], 11, f < PACK_F ? { expr: 'sly' } : f < WIND_F ? { expr: 'grin', pack: 1 } : { expr: f < THROW_F ? 'sly' : 'grin', throwR: k, ball: f < THROW_F ? 1 : 0 }));
      A.push(per('t2', 'tenn2', [-2.9, 0, -0.2], 12, { expr: 'laugh', point: f > DARE_F - 6 ? q1(0.8 + 0.15 * Math.sin(f * 0.2)) : undefined }));
      A.push(per('g1', 'ga', [GA0[0], 0, GA0[2]], 21, { expr: 'neutral' }, { flip: true }));
      if (f >= DARE_F) A.push(FX('dare', 'bubble', [-2.6, 2.75, 0.0], pop(f, DARE_F), 1.3, { k: 'BET YOU|CAN\'T!', tail: 'l' }));
      flight('mb', f, THROW_F, [MEW[0] + 0.45, 1.95, MEW[2] + 0.05], [GA0[0] - 0.1, 1.55, GA0[2] + 0.1], A, 46, 1.4);
      break; }
    case 'hit': {
      const hit = f >= HIT_F;
      A.push(per('g1', 'ga', [GA0[0], 0, GA0[2]], 21, { expr: hit ? 'shock' : 'neutral', snowy: hit ? 0.5 : undefined, headTilt: hit ? q1(10 * Math.sin((f - HIT_F) * 0.5) * Math.max(0, 1 - (f - HIT_F) / 30)) : q1(2 * idle(f, 2)) }, { flip: true }));
      { const t = (f - 430) / (HIT_F - 430); if (t >= 0 && t < 1) A.push(FX('mb', 'ball', [lerp(GA0[0] - 1.6, GA0[0] - 0.05, t), lerp(1.75, 1.45, t), GA0[2] + 0.12], 0, 0.2)); }
      if (hit && f < HIT_F + 16) A.push(FX('mbs', 'splat', [GA0[0] - 0.05, 1.45, GA0[2] + 0.15], q1((f - HIT_F) / 16), 0.9));
      if (hit) A.push(FX('st', 'stars', [GA0[0], 2.15, GA0[2] + 0.1], q1(((f - HIT_F) / 24) % 1), 0.8));
      break; }
    case 'lines': {
      TN.forEach(([id, who, pos, seed], i) => A.push(per(id, who, pos, seed, { expr: 'grin', cheer: i % 2 ? q1(0.5 + 0.4 * Math.sin(f * 0.18 + i)) : undefined, pack: i % 2 ? undefined : 1 })));
      GA.forEach(([id, who, pos, seed], i) => A.push(per(id, who, pos, seed, { expr: 'stern', cheer: i % 2 ? undefined : q1(0.5 + 0.4 * Math.sin(f * 0.18 + i)), pack: i % 2 ? 1 : undefined }, { flip: true })));
      break; }
    case 'colonel': {
      const x = colX(f), mv = f < 683;
      A.push(FX('horse', 'horse', [x, 0.4 * 2.6, 1.0], 0, 2.6, { o: { gait: mv ? Math.round(((f / 14) % 1) * 8) / 8 : 0, head: 0.8, tail: 0.7 }, cast: true }));
      A.push(per('col', 'colonel', [x - 0.06, 0.62, 0.92], 31, { expr: 'grin', bandana: q1(((f / 20) % 1)) }, { noBlob: true }));
      TN.slice(0, 4).forEach(([id, who, pos, seed], i) => A.push(per(id, who, [pos[0], 0, pos[2] - 1.4], seed, { expr: 'laugh', cheer: q1(0.5 + 0.4 * Math.sin(f * 0.2 + i)) })));
      break; }
    case 'win': {
      battle(f, A, 6, clamp((f - 695) / 12));
      TN.forEach(([id], i) => { const a = A.find((x) => x.id === id); if (a && f >= WIN_F) a.opts = { ...a.opts, throwR: undefined, ball: 0, cheer: q1(0.6 + 0.3 * Math.sin(f * 0.25 + i)), expr: 'laugh' }; });
      if (f >= WIN_F) A.push(FX('win', 'count', [0.6, 3.2, -0.8], pop(f, WIN_F), 1.6, { k: 'TENNESSEE|WINS THE DAY', glow: true }));
      break; }
    case 'prize': {
      A.push(per('t1', 'tenn', [-1.3, 0, -0.6], 11, { expr: f >= BACON_F ? 'laugh' : 'grin', bacon: q1(f >= BACON_F ? back((f - BACON_F) / 8) : 0.3) }));
      A.push(per('t2', 'tenn2', [-2.3, 0, -1.2], 12, { expr: 'laugh', cheer: q1(0.5 + 0.4 * Math.sin(f * 0.22)) }));
      A.push(per('t3', 'tenn3', [-0.4, 0, -1.3], 13, { expr: 'grin', cheer: q1(0.5 + 0.4 * Math.sin(f * 0.22 + 2)) }, { flip: true }));
      if (f >= BACON_F) { A.push(FX('bac', 'bacon', [-1.3, 3.0, -0.4], pop(f, BACON_F), 1.4, { glow: true })); A.push(FX('sp', 'spark', [-0.4, 2.6, -0.3], q1(((f - BACON_F) / 16) % 1), 0.5, { glow: true })); }
      snow(f, A);
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  snow: { az: 30, el: 32, sun: [1.0, 0.97, 0.94], sunI: 1.7, sky: '#8eaccc', hor: '#e4ecf2', hemiSky: '#dce8f4', hemiGnd: '#c8ccd4', hemiI: 1.45, fog: [40, 380], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
