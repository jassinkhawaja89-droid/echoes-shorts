// "Nellie Bly: Ten Days in a Mad-House" (New York 1887) — pure functions of the frame number (30 fps).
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
export const WARD = [-120, 0, 0], ROOM = [120, 0, 0], COURT = [240, 0, 0], DOORX = 1.5;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 219, light: 'ward' },
  { id: 'mirror', a: 219, b: 336, light: 'night' },
  { id: 'board', a: 336, b: 454, light: 'indoor' },
  { id: 'court', a: 454, b: 558, light: 'hall' },
  { id: 'ward', a: 558, b: 669, light: 'ward' },
  { id: 'out', a: 669, b: 760, light: 'day' },
  { id: 'twist', a: 760, b: 857, light: 'ward' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SLAM = 110, WINK = 168, COPS = 412, STRIKE = 514, NORMAL = 622, PAPER_F = 800, LAND = 816, BUTTON_F = 826;
export const FLASH = [[219, 6], [336, 5], [454, 6], [558, 5], [669, 6], [760, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[SLAM, 0.6], [WINK, 0.3], [COPS + 8, 0.4], [STRIKE, 0.7], [LAND, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// door of the ward: open (0.9) until it slams shut at SLAM
export const worldAt = (f) => ({ shot: shotAt(f).id, door: shotAt(f).id === 'hook' ? (f < SLAM - 10 ? 0.9 : 0.9 * (1 - easeIn((f - SLAM + 10) / 10))) : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const W0 = (x, y, z) => [WARD[0] + x, y, WARD[2] + z];
const R0 = (x, y, z) => [ROOM[0] + x, y, ROOM[2] + z];
const K0 = (x, y, z) => [COURT[0] + x, y, COURT[2] + z];
const T0 = (x, y, z) => [x, y, z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': {
      const A = C(W0(0.7, 1.9, 6.0), W0(0.6, 1.25, -1.2), 46, -1), B = C(W0(0.35, 1.6, 4.4), W0(0.5, 1.2, -1.0), 44, 1), D = C(W0(0.05, 1.6, 2.6), W0(0.0, 1.45, -0.6), 40, 0);
      c = f < 125 ? glide(A, B, sstep(f / 110)) : glide(B, D, sstep((f - 125) / 45));
      if (f >= WINK) c = creep(c, 0.05 * easeOut((f - WINK) / 20));
      break; }
    case 'mirror': c = glide(C(R0(-2.45, 1.65, 3.0), R0(-2.6, 1.55, -1), 40, -1), C(R0(-2.55, 1.6, 2.35), R0(-2.6, 1.55, -1), 40, 1), sstep(t)); break;
    case 'board': c = glide(C(R0(-0.3, 1.8, 6.6), R0(0.3, 1.2, 0), 46, -1), C(R0(0.55, 1.6, 5.6), R0(0.6, 1.2, 0), 46, 1), sstep(t)); break;
    case 'court': {
      c = glide(C(K0(0, 1.4, 6.2), K0(0, 1.9, -2), 46, 0), C(K0(0.1, 1.6, 5.2), K0(0.05, 1.6, -2), 44, 1), sstep((f - 456) / 55));
      if (f >= STRIKE) c = creep(c, 0.08 * easeOut((f - STRIKE) / 10));
      break; }
    case 'ward': c = glide(C(W0(-0.6, 1.7, 4.4), W0(-0.1, 1.25, -0.8), 44, -1), C(W0(-0.1, 1.55, 3.4), W0(0.0, 1.2, -0.8), 44, 1), sstep(t)); break;
    case 'out': c = glide(C(T0(-1.5, 2.6, 9.5), T0(0, 2.0, -6), 46, -1), C(T0(-0.4, 1.6, 6.2), T0(0.2, 1.4, -1), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(W0(0, 1.7, 4.0), W0(0, 1.4, -0.8), 44, -1), C(W0(0.05, 1.6, 3.3), W0(0.05, 1.35, -0.8), 44, 1), sstep((f - 762) / 60));
      if (f >= BUTTON_F) c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [f > 140 ? 7 : 0, dist(W0(0, 1.5, -0.6))];
    case 'mirror': return [5, dist(R0(-2.6, 1.5, -0.9))];
    case 'ward': return [5, dist(W0(0, 1.3, -0.6))];
    case 'twist': return [5, dist(W0(0, 1.4, -0.7))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: W0(0, 0, -0.5), mirror: R0(-2.6, 0, -1), board: R0(0.3, 0, 0), court: K0(0, 0, -1.5), ward: W0(0, 0, -0.6), out: [0, 0, -1], twist: W0(0, 0, -0.6) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const nellie = (f, pos, o = {}, x = {}) => P('nellie', 'nellie', pos, { mode: 'stand', expr: 'smile', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
const doc = (who, sd, f, pos, o = {}, x = {}) => P(who, who, pos, { mode: 'stand', expr: 'neutral', seed: sd, blink: blinkAt(f, sd), headTilt: 3 * idle(f, sd), ...o }, x);
const CRAZY = ['shock', 'dazed', 'laugh', 'pained', 'whistle', 'shock'];
// gavel height: idles low, swings up, strikes at STRIKE, rests, lifts a little
const gavelAt = (f) => f < STRIKE - 14 ? 0.3 + 0.08 * Math.sin(f * 0.15) : f < STRIKE - 4 ? 0.3 + 0.7 * sstep((f - STRIKE + 14) / 10) : f < STRIKE ? 1 - (f - STRIKE + 4) / 4 : 0.3 * easeOut((f - STRIKE - 10) / 20);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const shut = f >= SLAM, wk = f >= WINK;
      const look = f >= SLAM - 12 && f < SLAM + 20;
      A.push(nellie(f, W0(0, 0, -0.6), { expr: wk ? (f < WINK + 22 ? 'wink' : 'sly') : shut ? 'nervous' : 'neutral', look: look ? 0.8 : 0, note: wk ? q2(((f - WINK) / 16) % 1) + 1 : undefined,
        headTilt: shut && f < SLAM + 16 ? 7 * Math.sin((f - SLAM) * 0.6) : wk ? 5 * Math.sin(f * 0.18) : 4 * idle(f, 1) }));
      if (shut && f < SLAM + 14) push(FX('pf', 'puff', W0(DOORX, 1.0, -1.7), q1((f - SLAM) / 14), 0.7));
      if (wk && f < WINK + 16) push(FX('st', 'stars', W0(0.4, 2.15, -0.4), q1((f - WINK) / 16), 0.45));
      break;
    }
    case 'mirror': {
      const i = Math.floor((f - 222) / 17) % CRAZY.length, ph = ((f - 222) % 17) / 17;
      A.push(nellie(f, R0(-2.6, 0, -0.9), { expr: f < 226 ? 'neutral' : CRAZY[i], headTilt: 12 * Math.sin(f * 0.35), look: q1(Math.sin(f * 0.2)), shrug: i % 2 ? q1(0.6 + 0.4 * ph) : undefined, cheer: i % 2 ? undefined : q1(0.5 + 0.5 * Math.sin(f * 0.3)) }));
      break;
    }
    case 'board': {
      const cp = f >= COPS;
      A.push(nellie(f, R0(0.45, 0, -0.4), { expr: CRAZY[Math.floor(f / 14) % 3], cheer: q1(0.6 + 0.4 * Math.sin(f * 0.32)), headTilt: 14 * Math.sin(f * 0.3) }));
      A.push(P('lady1', 'lady1', R0(-0.65, 0, -0.9), { mode: 'stand', expr: 'shock', seed: 12, blink: blinkAt(f, 12), headTilt: 4 * Math.sin(f * 0.2), shrug: q1(0.8 + 0.2 * Math.sin(f * 0.4)) }));
      A.push(P('lady2', 'lady2', R0(-0.05, 0, -1.35), { mode: 'stand', expr: f > 360 ? 'nervous' : 'shock', seed: 14, blink: blinkAt(f, 14), headTilt: 5 * Math.sin(f * 0.25 + 1), point: q1(0.7 + 0.2 * Math.sin(f * 0.2)) }));
      if (cp) { const w = sstep((f - COPS) / 26), x = lerp(2.9, 1.3, w);
        A.push(P('cop', 'cop', R0(x, 0, 0.2), { mode: f < COPS + 26 ? 'march' : 'stand', phase: q2(((f - COPS) / 14) % 1), expr: 'stern', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 4), point: f > COPS + 26 ? q1(0.8 + 0.2 * Math.sin(f * 0.2)) : undefined }, { flip: true }));
        if (f >= COPS + 26 && f < COPS + 42) push(FX('st', 'stars', R0(0.55, 2.35, -0.3), q1((f - COPS - 26) / 16), 0.45)); }
      break;
    }
    case 'court': {
      const st = f >= STRIKE;
      A.push(P('judge', 'judge', K0(0, 0.45, -2.75), { mode: 'stand', expr: st ? 'stern' : 'neutral', seed: 41, blink: blinkAt(f, 41), headTilt: 3 * idle(f, 9), gavel: q1(clamp(gavelAt(f))) }));
      A.push(doc('doc1', 23, f, K0(-0.8, 0, -0.7), { expr: f > 470 ? 'stern' : 'neutral', point: f > 470 ? q1(0.75 + 0.15 * Math.sin(f * 0.2)) : undefined, headTilt: f > 470 ? 6 * Math.sin(f * 0.3) : 2 }));
      A.push(doc('doc2', 29, f, K0(0.8, 0, -0.6), { expr: f > 490 ? 'sly' : 'neutral', headTilt: f > 490 ? 6 * Math.sin(f * 0.3 + 1) : 2, scratch: f < 490 ? q1(0.5 + 0.5 * Math.sin(f * 0.5)) : undefined }, { flip: true }));
      if (st && f < STRIKE + 16) push(FX('st', 'stars', K0(0.45, 1.75, -2.0), q1((f - STRIKE) / 16), 0.55));
      if (f >= STRIKE + 2) push(FX('sp', 'speech', K0(-0.55, 2.95, -2.3), q1(back(clamp((f - STRIKE - 2) / 9))), 1.2, { o: { lines: ['INSANE!'], tail: 'right' } }));
      break;
    }
    case 'ward': {
      const nm = f >= NORMAL;
      A.push(nellie(f, W0(-0.45, 0, -0.5), { expr: nm ? 'smile_closed' : 'smile', paper: 1, headTilt: 3 * idle(f, 1) }));
      A.push(P('nurse', 'nurse', W0(0.65, 0, -0.9), { mode: 'stand', expr: nm ? 'sly' : 'stern', seed: 51, blink: blinkAt(f, 51), headTilt: nm ? 7 * Math.sin(f * 0.25) : 3 * idle(f, 3), note: q2(((f - 558) / 12) % 1) + 1 }, { flip: true }));
      break;
    }
    case 'out': {
      const w = sstep((f - 672) / 70), z = lerp(-4.2, -1.2, w), walking = f > 672 && f < 742;
      A.push(nellie(f, T0(-0.35, 0, z), { mode: walking ? 'stroll' : 'stand', phase: q2(((f - 672) / 16) % 1), expr: 'grin', wave: walking ? undefined : q1(0.6 + 0.4 * Math.sin(f * 0.35)), headTilt: 4 * idle(f, 1) }));
      A.push(P('editor', 'editor', T0(0.75, 0, -0.6), { mode: 'stand', expr: 'grin', seed: 61, blink: blinkAt(f, 61), headTilt: 4 * idle(f, 6), wave: q1(0.6 + 0.4 * Math.sin(f * 0.3 + 1)) }, { flip: true }));
      break;
    }
    case 'twist': {
      const land = f >= LAND, bt = f >= BUTTON_F;
      A.push(doc('doc1', 23, f, W0(-0.5, 0, -0.85), { expr: bt ? 'shock' : 'nervous', scratch: bt ? undefined : q1(0.5 + 0.5 * Math.sin(f * 0.5)), shrug: bt ? 1 : undefined, headTilt: bt ? 8 * Math.sin(f * 0.5) : 4 * idle(f, 3) }));
      A.push(doc('doc2', 29, f, W0(0.55, 0, -0.95), { expr: bt ? 'shock' : 'dazed', shrug: q1(bt ? 1 : 0.6 + 0.3 * Math.sin(f * 0.3)), headTilt: bt ? 8 * Math.sin(f * 0.5 + 1) : 4 * idle(f, 5) }, { flip: true }));
      if (f >= PAPER_F) { const k = easeOut((f - PAPER_F) / (LAND - PAPER_F)), y = lerp(3.4, 1.25, k);
        push(FX('np', 'paper', W0(0.02, y, -0.2), 0, 0.85, { rotZ: land ? 0.05 * Math.sin(f * 0.2) : 0.7 * (1 - k) * Math.sin(f * 0.4), o: { text: 'SANE!' } })); }
      if (land && f < LAND + 12) push(FX('pf', 'puff', W0(0, 1.0, -0.1), q1((f - LAND) / 12), 0.6));
      if (bt && f < BUTTON_F + 16) push(FX('st', 'stars', W0(-0.4, 2.3, -0.6), q1((f - BUTTON_F) / 16), 0.5));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.92, 0.8], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.7, fog: [60, 400], card: [1, 0.97, 0.93], sat: 1.06, gain: 1.02, sunDisc: 0 },
  ward: { az: -25, el: 65, sun: [0.9, 0.95, 1.0], sunI: 1.3, sky: '#bcd8ec', hor: '#d8e4e4', hemiSky: '#e4eef0', hemiGnd: '#98a090', hemiI: 1.7, fog: [60, 400], card: [0.97, 0.99, 1], sat: 1.0, gain: 1.02, sunDisc: 0 },
  hall: { az: -30, el: 60, sun: [1.0, 0.95, 0.85], sunI: 1.5, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f0ecf4', hemiGnd: '#b8a078', hemiI: 1.6, fog: [60, 400], card: [1, 0.99, 0.96], sat: 1.08, gain: 1.02, sunDisc: 0 },
  night: { az: 40, el: 62, sun: [1.0, 0.8, 0.55], sunI: 1.3, sky: '#1a2440', hor: '#2a3456', hemiSky: '#a0aee0', hemiGnd: '#7a6050', hemiI: 1.65, fog: [40, 300], card: [0.97, 0.94, 0.93], sat: 1.02, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
