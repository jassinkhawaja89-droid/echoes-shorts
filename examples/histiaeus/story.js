// "The tattooed message" (Histiaeus, Herodotus V.35, 499 BC) (Battle of Pelusium, 525 BC, legend told by Polyaenus) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 889;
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
export const PALACE = [120, 0, 0], ROOM = [180, 0, 0], MILETUS = [240, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 152, light: 'room' },
  { id: 'king', a: 152, b: 311, light: 'palace' },
  { id: 'road', a: 311, b: 373, light: 'desert' },
  { id: 'shave', a: 373, b: 456, light: 'room' },
  { id: 'tattoo', a: 456, b: 530, light: 'room' },
  { id: 'grow', a: 530, b: 607, light: 'room' },
  { id: 'walk', a: 607, b: 680, light: 'desert' },
  { id: 'miletus', a: 680, b: 789, light: 'coast' },
  { id: 'twist', a: 789, b: 889, light: 'evening' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const HEAD = 118, YEAR = 168, NO = 262, GUARD = 330, CUT = 398, INK0 = 466, WAVE = 640, CUT2 = 702, REVOLT = 758, BUTTON_F = 843;
export const FLASH = [[152, 6], [311, 5], [373, 6], [456, 5], [530, 5], [607, 6], [680, 6], [789, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[HEAD, 0.3], [YEAR, 0.3], [NO, 0.3], [GUARD, 0.35], [CUT, 0.4], [CUT2, 0.4], [REVOLT, 0.6], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [x, y, z];
const P0 = (x, y, z) => [PALACE[0] + x, y, PALACE[2] + z];
const R0 = (x, y, z) => [ROOM[0] + x, y, ROOM[2] + z];
const M0 = (x, y, z) => [MILETUS[0] + x, y, MILETUS[2] + z];
const walkX = (f) => lerp(-2.6, 1.6, (f - 607) / 73);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(R0(0.05, 2.0, 1.5), R0(0.02, 1.72, -0.3), 40, -1), C(R0(-0.45, 1.55, 4.1), R0(-0.45, 1.3, -0.1), 46, 1), sstep((f - 20) / 120)); break;
    case 'king': c = glide(C(P0(-0.4, 1.8, 8.6), P0(0.1, 1.6, -1.0), 50, -1), C(P0(0.3, 1.55, 6.4), P0(0.2, 1.5, -0.8), 48, 1), sstep(t)); break;
    case 'road': c = glide(C(T0(-1.2, 1.3, 5.6), T0(1.2, 1.25, 0.0), 46, 1), C(T0(0.6, 1.2, 4.4), T0(1.5, 1.2, 0.0), 44, -1), sstep(t)); break;
    case 'shave': c = glide(C(R0(0.1, 1.6, 3.4), R0(-0.05, 1.45, -0.1), 44, -1), C(R0(0.0, 1.6, 2.7), R0(-0.05, 1.5, -0.1), 42, 1), sstep(t)); break;
    case 'tattoo': c = glide(C(R0(0.05, 1.95, 1.75), R0(0.12, 1.72, -0.3), 42, -1), C(R0(0.12, 1.92, 1.4), R0(0.17, 1.74, -0.3), 40, 1), sstep(t)); break;
    case 'grow': c = glide(C(R0(0.3, 1.6, 3.8), R0(-0.2, 1.55, -0.1), 46, 1), C(R0(-0.05, 1.6, 3.1), R0(-0.2, 1.6, -0.1), 44, -1), sstep(t)); break;
    case 'walk': { const x = walkX(f); c = C(T0(x + 0.7, 1.3, 4.6), T0(x + 0.5, 1.15, 0.4), 46, 0); c.roll = 1.2 * Math.sin(t * 3); break; }
    case 'miletus': {
      if (f < 742) c = glide(C(M0(-0.05, 1.6, 3.4), M0(-0.1, 1.45, -0.2), 46, -1), C(M0(0.25, 1.95, 1.9), M0(0.3, 1.75, -0.4), 40, 1), sstep((f - 690) / 50));
      else c = glide(C(M0(0.25, 1.95, 1.9), M0(0.3, 1.75, -0.4), 40, 1), C(M0(0.1, 1.85, 3.6), M0(0.15, 1.95, -0.4), 46, -1), easeOut((f - 742) / 22));
      break; }
    case 'twist': c = glide(C(M0(0.4, 1.7, 6.6), M0(0, 1.5, -0.5), 48, -1), C(M0(0.05, 1.6, 3.6), M0(0, 1.45, 0.4), 44, 1), sstep((f - 791) / 80)); c.roll += f >= BUTTON_F ? 2.5 * easeOut((f - BUTTON_F) / 10) : 0; break;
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
    case 'hook': return [6, dist(R0(0, 1.7, -0.2))];
    case 'tattoo': return [7, dist(R0(0.25, 1.75, -0.3))];
    case 'shave': return [4, dist(R0(0.3, 1.6, -0.3))];
    case 'miletus': return [5, dist(M0(0.3, 1.7, -0.4))];
    case 'twist': return [4, dist(M0(0, 1.4, 0.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: ROOM, king: PALACE, road: [1, 0, 0], shave: ROOM, tattoo: ROOM, grow: ROOM, walk: [walkX(f), 0, 0], miletus: MILETUS, twist: MILETUS }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const pp = (id, who, seed, f, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
// slave: head never tilts when bald (marks stay on the scalp)
const sl = (f, pos, scalp, o = {}, x = {}) => pp('slave', 'slave', 11, f, pos, { scalp, headTilt: 0, ...o }, x);
const puffs = (A, f, f0, base) => { for (let i = 0; i < 3; i++) { const t = (f - f0 - i * 3) / 14; if (t >= 0 && t <= 1) A.push(FX('pf' + i, 'puff', [base[0] + (i - 1) * 0.22, base[1] + 0.1 * i, base[2] + 0.05], q1(t), 0.55)); } };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(sl(f, R0(0, 0, -0.2), { hair: 0, tat: 1 }, { expr: f >= HEAD ? 'shock' : 'nervous' }));
      A.push(pp('hist', 'hist', 21, f, R0(-0.95, 0, 0.15), { quill: q2((f / 30) % 1), expr: 'sly' }));
      if (f >= HEAD) push(FX('st', 'stars', R0(0.0, 2.25, -0.15), q1(((f - HEAD) / 26) % 1), 0.6));
      break;
    }
    case 'king': {
      if (f >= YEAR) push(FX('yr', 'sign', P0(-0.2, 3.1, -1.6), q1(back((f - YEAR) / 8)), 1.5, { o: { text: '499 BC', sub: 'PERSIA', fs: 110 } }));
      const no = f >= NO;
      A.push(pp('king', 'king', 31, f, P0(-0.2, 0, -1.1), { point: no ? q1(0.75 + 0.25 * Math.sin(f * 0.6)) : undefined, expr: no ? 'stern' : 'sly', headTilt: 0 }));
      A.push(pp('hist', 'hist', 21, f, P0(1.05, 0, -0.3), { expr: no ? 'nervous' : 'smile', shrug: no ? q1(0.6 + 0.4 * Math.sin(f * 0.2)) : undefined }, { flip: true }));
      A.push(pp('g1', 'per1', 61, f, P0(-1.9, 0, -0.7), { bow: 0, expr: 'stern' }));
      A.push(pp('g2', 'per2', 62, f, P0(2.3, 0, -1.3), { bow: 0, expr: 'stern' }, { flip: true }));
      break;
    }
    case 'road': {
      const up = easeOut((f - GUARD) / 9);
      A.push(pp('g1', 'per1', 61, f, T0(0.7, 0, 0.1), { bow: q1(up), expr: 'stern' }));
      A.push(pp('g3', 'per3', 63, f, T0(2.1, 0, 0.3), { bow: q1(up), expr: 'stern' }, { flip: true }));
      break;
    }
    case 'shave': {
      const cut = f >= CUT;
      A.push(sl(f, R0(0.35, 0, -0.3), { hair: cut ? 0 : 1, tat: 0 }, { expr: cut ? 'shock' : 'nervous' }));
      A.push(pp('hist', 'hist', 21, f, R0(-0.6, 0, 0.15), { razor: q1(0.75 + 0.25 * Math.sin(f * 0.5)), expr: 'grin' }));
      puffs(A, f, CUT, R0(0.35, 1.85, -0.25));
      break;
    }
    case 'tattoo': {
      const k = clamp((f - INK0) / 56);
      A.push(sl(f, R0(0.25, 0, -0.3), { hair: 0, tat: q2(k) }, { expr: 'pained' }));
      A.push(pp('hist', 'hist', 21, f, R0(-0.5, 0, 0.1), { quill: q2((f / 12) % 1), expr: 'sly' }));
      break;
    }
    case 'grow': {
      const k = clamp((f - 538) / 58);
      A.push(sl(f, R0(0.05, 0, -0.2), { hair: q2(k), tat: 1 }, { expr: 'neutral' }));
      A.push(pp('hist', 'hist', 21, f, R0(-0.95, 0, 0.3), { expr: 'whistle', headTilt: 6 * Math.sin(f * 0.2) }));
      for (let i = 0; i < 3; i++) { const t0 = 534 + i * 24, u = (f - t0) / 24; if (u >= 0 && u < 1) {
        const a = Math.PI * (1 - u); push(FX(i % 2 ? 'mo' : 'su', i % 2 ? 'moon' : 'sun', R0(0.05 + Math.cos(a) * 1.0, 1.95 + Math.sin(a) * 0.55, -0.6), 0, 0.45)); } }
      break;
    }
    case 'walk': {
      const x = walkX(f), past = f >= WAVE;
      A.push(sl(f, T0(x, 0, 0.6), { hair: 1, tat: 1 }, { mode: 'march', phase: q2(((f - 607) / 16) % 1), expr: past ? 'smile' : 'nervous' }));
      A.push(pp('g1', 'per1', 61, f, T0(0.6, 0, -0.3), { bow: 0, expr: past ? 'neutral' : 'stern', headTilt: past ? 4 * Math.sin(f * 0.2) : 0 }));
      A.push(pp('g2', 'per2', 62, f, T0(2.4, 0, -0.2), { bow: 0, expr: 'neutral', shrug: past ? q1(0.7) : undefined }, { flip: true }));
      break;
    }
    case 'miletus': {
      const cut = f >= CUT2, rv = f >= REVOLT;
      A.push(sl(f, M0(0.3, 0, -0.4), { hair: cut ? 0 : 1, tat: 1 }, { expr: cut ? 'nervous' : 'smile' }));
      A.push(pp('aris', 'aris', 41, f, M0(-0.45, 0, 0.05), { razor: cut ? 0.5 : q1(0.75 + 0.25 * Math.sin(f * 0.5)), expr: rv ? 'grin' : cut ? 'shock' : 'neutral' }));
      puffs(A, f, CUT2, M0(0.3, 1.85, -0.35));
      if (rv) push(FX('rv', 'sign', M0(0.2, 2.62, -0.5), q1(back((f - REVOLT) / 8)), 1.35, { o: { text: 'REVOLT!', fs: 86, bg: '#c8282e', fg: '#ffffff' } }));
      break;
    }
    case 'twist': {
      A.push(sl(f, M0(0, 0, 0.6), { hair: 0, tat: 1 }, { expr: f >= BUTTON_F ? 'nervous' : 'smile', shrug: f >= BUTTON_F ? q1(easeOut((f - BUTTON_F) / 8)) : undefined }));
      [['aris', 'aris', 41, -1.3, -0.6], ['c1', 'gre1', 51, -0.45, -1.3], ['c2', 'gre2', 52, 0.55, -1.2], ['c3', 'gre3', 53, 1.45, -0.7]].forEach(([id, w, sd, x, z], i) =>
        A.push(pp(id, w, sd, f, M0(x, 0, z), { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.3 + i)), expr: 'grin', headTilt: 5 * Math.sin(f * 0.25 + i) }, { flip: i % 2 === 1 })));
      push(FX('b1', 'banner', M0(-2.0, 1.5, -1.6), 0, 0.85, { o: { style: 'gre', ph: q2((f / 40) % 1) } }));
      push(FX('b2', 'banner', M0(2.1, 1.5, -1.5), 0, 0.85, { o: { style: 'gre', ph: q2((f / 40 + 0.5) % 1) } }));
      if (f >= BUTTON_F && f < BUTTON_F + 26) push(FX('st', 'stars', M0(0, 2.2, 0.62), q1((f - BUTTON_F) / 26), 0.55));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  desert: { az: 30, el: 55, sun: [1.0, 0.94, 0.8], sunI: 2.4, sky: '#4a96d8', hor: '#f0e0c0', hemiSky: '#c8dcf0', hemiGnd: '#d8b880', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  palace: { az: -30, el: 50, sun: [1.0, 0.9, 0.74], sunI: 2.2, sky: '#5a9ad4', hor: '#f0dcc0', hemiSky: '#e8dcc8', hemiGnd: '#c8a070', hemiI: 1.3, fog: [90, 700], card: [1, 0.98, 0.95], sat: 1.1, gain: 1.0, sunDisc: 0 },
  room: { az: 40, el: 48, sun: [1.0, 0.86, 0.66], sunI: 2.0, sky: '#5a8ad0', hor: '#f0d8b0', hemiSky: '#f0dcc0', hemiGnd: '#c8885a', hemiI: 1.35, fog: [90, 700], card: [1, 0.97, 0.92], sat: 1.1, gain: 1.0, sunDisc: 0 },
  coast: { az: 20, el: 58, sun: [1.0, 0.96, 0.88], sunI: 2.4, sky: '#3a8ee0', hor: '#d8ecf8', hemiSky: '#cfe4f8', hemiGnd: '#d8c8a8', hemiI: 1.2, fog: [90, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  evening: { az: -60, el: 22, sun: [1.0, 0.78, 0.55], sunI: 2.0, sky: '#6a8ac8', hor: '#f4c890', hemiSky: '#d8c8d8', hemiGnd: '#c89a6a', hemiI: 1.2, fog: [90, 700], card: [1, 0.95, 0.88], sat: 1.12, gain: 1.0, sunDisc: 0.6 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
