// "The Baychimo: the ghost ship of the Arctic" (Alaska 1931-1969) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 891;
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
// ICE zone at the origin (ship frozen in at SHIP, crew hut at HUT), open SEA at x = -300, fog sea with ice edge (GHOST) at x = 300, wheelhouse (WH) at x = 600
export const SHIP = [0, -0.9, -20], HUT = [10, 0, 2], SEA = [-300, 0, 0], GHOST = [300, 0, 0], WH = [600, 0, 0];
export const SHIP_S = 0.8;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 196, light: 'arctic' },
  { id: 'furs', a: 196, b: 297, light: 'sea' },
  { id: 'trap', a: 297, b: 359, light: 'arctic' },
  { id: 'hut', a: 359, b: 449, light: 'arctic' },
  { id: 'blizzard', a: 449, b: 520, light: 'storm' },
  { id: 'gone', a: 520, b: 586, light: 'dawn' },
  { id: 'hunters', a: 586, b: 691, light: 'mist' },
  { id: 'year', a: 691, b: 784, light: 'arctic' },
  { id: 'twist', a: 784, b: 891, light: 'wheel' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SINK = 150, CRUNCH = 333, STRUCK = 492, GONE = 560, POINT = 636, YEAR0 = 712, YEARS = [1931, 1940, 1946, 1953, 1962, 1969], BUTTON_F = 858;
export const FLASH = [[196, 6], [297, 5], [359, 6], [449, 5], [520, 6], [586, 5], [691, 6], [784, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[SINK, 0.4], [CRUNCH, 0.7], [STRUCK, 0.6], [GONE, 0.45], [POINT, 0.3], [YEAR0 + 35, 0.4], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ship pose per shot (main.js places the one ship model with this)
const shipAt = (f) => {
  const s = shotAt(f).id;
  switch (s) {
    case 'furs': { const x = lerp(-311, -299, (f - 196) / 101); return { pos: [x, -1.0 + 0.08 * Math.sin(f * 0.08), -16], ry: 0, roll: 0.025 * Math.sin(f * 0.06), pitch: 0.01 * Math.sin(f * 0.05), vis: 1, smoke: 1 }; }
    case 'gone': case 'twist': return { pos: SHIP, ry: 0, roll: 0, pitch: 0, vis: 0, smoke: 0 };
    case 'hunters': { const x = lerp(GHOST[0] + 5, GHOST[0] + 8, (f - 586) / 105); return { pos: [x, -1.1 + 0.1 * Math.sin(f * 0.05), -46], ry: 0.55, roll: 0.06 + 0.03 * Math.sin(f * 0.04), pitch: 0.02, vis: 1, smoke: 0, ghost: 1 }; }
    case 'year': return { pos: [SHIP[0], SHIP[1] - 0.1, SHIP[2]], ry: -0.35, roll: 0.05, pitch: 0, vis: 1, smoke: 0, ghost: 0.5 };
    default: { const creak = f >= SINK && f < SINK + 30 ? 0.04 * Math.sin((f - SINK) * 0.5) * (1 - (f - SINK) / 30) : 0;
      return { pos: SHIP, ry: 0, roll: 0.03 + creak, pitch: 0, vis: 1, smoke: 0 }; }
  }
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  const ice = s === 'trap' ? easeIn(clamp((f - 300) / 33)) : 1;
  const wheel = s === 'twist' ? 0.5 * Math.sin((f - 784) * 0.045) + (f >= BUTTON_F ? 1.2 * easeOut((f - BUTTON_F) / 14) : 0) : 0;
  return { shot: s, ship: shipAt(f), ice, wheel, hole: s === 'gone' ? 1 : 0, window: s === 'blizzard' ? 1 : 0, fire: s === 'hut' ? 1 : 0 };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const shake = (c, f, k) => ({ ...c, pos: [c.pos[0] + 0.05 * k * Math.sin(f * 1.7), c.pos[1] + 0.04 * k * Math.sin(f * 2.3 + 1), c.pos[2]], roll: c.roll + 1.2 * k * Math.sin(f * 1.3) });
const G0 = (x, y, z) => [GHOST[0] + x, y, GHOST[2] + z];
const W0 = (x, y, z) => [WH[0] + x, y, WH[2] + z];
const T0 = (x, y, z) => [x, y, z];
const sx = (f) => shipAt(f).pos[0];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(T0(-4, 9, 16), T0(0, 2.5, -18), 46, -1), C(T0(1.2, 2.2, 4.5), T0(0.2, 2.0, -16), 42, 1), sstep((f - 4) / 175)); if (f > SINK) c = creep(c, -0.04 * easeOut((f - SINK) / 20)); break;
    case 'furs': { const x = sx(f); c = glide(C([x + 0.4, 3.4, -6.6], [x + 1.4, 2.6, -15.0], 44, -1), C([x + 1.2, 3.2, -8.0], [x + 1.7, 2.5, -15.0], 42, 1), sstep(t)); break; }
    case 'trap': c = glide(C(T0(5, 2.2, -4), T0(1, 1.8, -17), 46, 0), C(T0(4, 1.9, -6.5), T0(1.6, 1.6, -15), 44, 1), sstep(t)); if (f >= CRUNCH) c = shake(c, f, 1 - clamp((f - CRUNCH) / 14)); break;
    case 'hut': c = glide(C(T0(11.0, 2.4, 17), T0(8.2, 1.4, -2), 44, -1), C(T0(9.4, 1.8, 13.6), T0(8.1, 1.35, -1), 42, 1), sstep(t)); break;
    case 'blizzard': c = glide(C(T0(13.5, 2.0, 12.5), T0(10, 1.4, 2), 44, -1), C(T0(12, 1.7, 10), T0(10, 1.3, 2.5), 42, 1), sstep(t)); c = shake(c, f, f >= STRUCK ? 0.35 : 0.12); break;
    case 'gone': { const k = sstep((f - 528) / 40); c = glide(C(T0(9.5, 1.75, 10.5), T0(8, 1.4, 4), 42, 0), C(T0(7.5, 2.4, 10), T0(1, 1.2, -18), 44, 1), k); break; }
    case 'hunters': c = glide(C(G0(-1.2, 1.5, 8.5), G0(1.5, 1.6, -30), 44, -1), C(G0(0.3, 1.7, 7.0), G0(2.6, 1.4, -38), 40, 1), sstep(t)); break;
    case 'year': c = glide(C(T0(9, 1.6, -3), T0(0, 3.5, -19), 46, -1), C(T0(7, 1.8, -6), T0(0.5, 3.4, -19), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(W0(0.3, 1.75, 3.4), W0(0, 1.3, -1.5), 46, -1), C(W0(0.1, 1.5, 1.6), W0(0, 1.25, -1.3), 44, 1), sstep((f - 786) / 80));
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
    case 'trap': return [4, dist(T0(2.5, 1.3, -11))];
    case 'hut': return [4, dist(T0(8, 1.3, 7))];
    case 'gone': return [f < 540 ? 5 : 0, dist(T0(8, 1.3, 5))];
    case 'twist': return [5, dist(W0(0, 1.3, -1.2))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, -12], furs: [sx(f), 0, -12], trap: [2, 0, -12], hut: [8, 0, 4], blizzard: [10, 0, 4], gone: [6, 0, -4], hunters: G0(2, 0, -12), year: [2, 0, -12], twist: W0(0, 0, -1) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const cap = (f, pos, o = {}, x = {}) => P('capt', 'capt', pos, { mode: 'stand', expr: 'neutral', seed: 7, blink: blinkAt(f, 7), headTilt: 3 * idle(f, 1), ...o }, x);
const crew = (n, f, pos, o = {}, x = {}) => P('crew' + n, 'crew' + n, pos, { mode: 'stand', expr: 'neutral', seed: 20 + n, blink: blinkAt(f, 20 + n), headTilt: 4 * idle(f, 3 + n), ...o }, x);
const hunter = (n, f, pos, o = {}, x = {}) => P('hunt' + n, 'hunt' + n, pos, { mode: 'stand', expr: 'neutral', seed: 40 + n, blink: blinkAt(f, 40 + n), headTilt: 3 * idle(f, 6 + n), ...o }, x);
// a sheet of blowing snow in front of the camera; dir = sideways drift speed (m per frame)
const snow = (A, f, cam, n, dir, fall, size = 1.8, seed = 0) => {
  const fw = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], L = Math.hypot(...fw);
  const F = fw.map((v) => v / L), H = Math.hypot(F[0], F[2]), Rt = [-F[2] / H, 0, F[0] / H];
  for (let i = 0; i < n; i++) {
    const d = 3.2 + i * 1.3, w = 2.2 + d * 0.5, ph = (((R(i + seed) * w * 2 + f * dir) % (w * 2)) + w * 2) % (w * 2), lat = ph - w, h = ((R(i * 3 + seed) * 6 - f * fall) % 6 + 6) % 6 - 3;
    A.push(FX('sn' + i, 'snow', [cam.pos[0] + F[0] * d + Rt[0] * lat, cam.pos[1] + F[1] * d + h * 0.6, cam.pos[2] + F[2] * d + Rt[2] * lat], 0, size, { seed: i + seed }));
  }
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], cam = camAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const w = sstep((f - 10) / 160), z = lerp(-12.5, -6.5, w), walking = f > 10 && f < 170;
      A.push(cap(f, T0(0.6, 0, z), { mode: walking ? 'stroll' : 'stand', phase: q2(((f - 10) / 18) % 1), expr: f >= SINK ? 'shock' : 'nervous', headTilt: f >= SINK ? 6 * Math.sin(f * 0.3) : 3 * idle(f, 1) }));
      if (f >= SINK && f < SINK + 16) push(FX('st', 'stars', T0(1.0, 2.5, z + 0.2), q1((f - SINK) / 16), 0.5));
      snow(A, f, cam, 3, 0.02, 0.01, 1.8);
      break;
    }
    case 'furs': {
      const x = sx(f), deck = shipAt(f).pos[1] + 3 * SHIP_S;
      const w = sstep((f - 200) / 80);
      A.push(crew(1, f, [x + lerp(1.0, 1.75, w), deck, -14.6], { mode: f > 200 && f < 280 ? 'stroll' : 'stand', phase: q2(((f - 200) / 18) % 1), bale: 1, expr: 'smile', headTilt: 4 * Math.sin(f * 0.12) }));
      break;
    }
    case 'trap': {
      const cr = f >= CRUNCH;
      A.push(cap(f, T0(2.2, 0, -12.2), { expr: cr ? 'shock' : 'nervous', shrug: cr ? q1(0.7 + 0.3 * Math.sin(f * 0.5)) : undefined, headTilt: cr ? 7 * Math.sin(f * 0.45) : 4 * Math.sin(f * 0.2) }));
      if (cr && f < CRUNCH + 16) { push(FX('st', 'stars', T0(2.6, 2.5, -12), q1((f - CRUNCH) / 16), 0.5)); push(FX('pf0', 'puff', T0(-1.5, 0.6, -16.2), q1((f - CRUNCH) / 16), 1.6)); push(FX('pf1', 'puff', T0(5.5, 0.6, -16.2), q1((f - CRUNCH) / 16), 1.4)); }
      break;
    }
    case 'hut': {
      A.push(cap(f, T0(7.7, 0, 6.9), { expr: 'neutral', point: f > 400 ? q1(0.7 + 0.2 * Math.sin(f * 0.15)) : undefined }, { flip: true }));
      A.push(crew(1, f, T0(8.6, 0, 7.5), { expr: 'smile', carry: 1, log: 1 }));
      const w = sstep((f - 362) / 70), x = lerp(10.0, 9.5, w);
      A.push(crew(2, f, T0(x, 0, 6.2), { mode: f < 430 ? 'stroll' : 'stand', phase: q2(((f - 362) / 16) % 1), expr: 'neutral', shrug: f > 432 ? 0.6 : undefined }, { flip: true }));
      snow(A, f, cam, 2, 0.015, 0.012, 1.8, 5);
      break;
    }
    case 'blizzard': {
      const w = sstep((f - 452) / 55), x = lerp(12.4, 10.7, w);
      if (f < 512) A.push(crew(2, f, T0(x, 0, 6.4 - 1.2 * w), { mode: 'stroll', phase: q2(((f - 449) / 14) % 1), tilt: -8, expr: 'pained', headTilt: -6 + 3 * Math.sin(f * 0.4) }, { flip: true }));
      snow(A, f, cam, 12, f >= STRUCK ? 0.16 : 0.09, 0.03, 2.2, 9);
      break;
    }
    case 'gone': {
      const g = f >= GONE;
      A.push(cap(f, T0(7.0, 0, 4.4), { expr: g ? 'shock' : 'neutral', headTilt: g ? 6 * Math.sin(f * 0.35) : 3 * idle(f, 1) }));
      A.push(crew(1, f, T0(8.4, 0, 5.0), { expr: g ? 'shock' : 'neutral', shrug: g ? q1(0.6 + 0.3 * Math.sin(f * 0.4)) : undefined }, { flip: true }));
      A.push(crew(2, f, T0(5.7, 0, 5.2), { expr: g ? 'pained' : 'neutral', point: g ? q1(0.7 + 0.2 * Math.sin(f * 0.3)) : undefined }, { flip: true }));
      if (g && f < GONE + 16) push(FX('st', 'stars', T0(7.3, 2.5, 4.6), q1((f - GONE) / 16), 0.5));
      snow(A, f, cam, 2, 0.01, 0.008, 1.8, 13);
      break;
    }
    case 'hunters': {
      const pt = f >= POINT;
      A.push(hunter(1, f, G0(-0.15, 0, 1.6), { expr: pt ? 'shock' : 'neutral', point: pt ? q1(0.8 + 0.2 * Math.sin(f * 0.25)) : undefined, headTilt: pt ? 5 * Math.sin(f * 0.3) : 3 * idle(f, 7) }));
      const w = sstep((f - 590) / 50);
      A.push(hunter(2, f, G0(lerp(1.9, 1.3, w), 0, 2.4), { mode: f < 640 ? 'stroll' : 'stand', phase: q2(((f - 590) / 18) % 1), expr: pt ? 'shock' : 'nervous' }, { flip: true }));
      snow(A, f, cam, 3, 0.012, 0.01, 1.8, 17);
      break;
    }
    case 'year': {
      const i = Math.min(YEARS.length - 1, Math.max(0, Math.floor((f - YEAR0) / 7)));
      const pop = back(clamp((f - (YEAR0 - 12)) / 10));
      if (f >= YEAR0 - 12) push(FX('yr', 'year', T0(2.4, 4.9, -15), q1(pop), 3.0 * Math.max(0.05, pop), { o: { year: YEARS[i] } }));
      const done = f >= YEAR0 + 35;
      A.push(hunter(1, f, T0(4.2, 0, -10.2), { expr: done ? 'shock' : 'neutral', cheer: done ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }, { flip: true }));
      A.push(hunter(2, f, T0(5.6, 0, -9.4), { expr: done ? 'grin' : 'smile', point: q1(0.7 + 0.2 * Math.sin(f * 0.2)) }, { flip: true }));
      snow(A, f, cam, 3, 0.012, 0.01, 1.8, 21);
      break;
    }
    case 'twist': {
      if (f >= BUTTON_F && f < BUTTON_F + 14) push(FX('pf', 'puff', W0(0.5, 1.6, -1.0), q1((f - BUTTON_F) / 14), 0.6));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  arctic: { az: 30, el: 22, sun: [1.0, 0.93, 0.82], sunI: 2.0, sky: '#7aa8d4', hor: '#e4eef6', hemiSky: '#d0e2f4', hemiGnd: '#c8d4e0', hemiI: 1.25, fog: [60, 420], card: [1, 1, 1], sat: 1.04, gain: 1.0, sunDisc: 0 },
  sea: { az: 40, el: 30, sun: [1.0, 0.95, 0.86], sunI: 2.2, sky: '#5a94cc', hor: '#dce8f0', hemiSky: '#c6dcf2', hemiGnd: '#7a9ab0', hemiI: 1.15, fog: [80, 600], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  storm: { az: 40, el: 55, sun: [0.75, 0.8, 1.0], sunI: 1.0, sky: '#1c2436', hor: '#4a5468', hemiSky: '#9aa8c8', hemiGnd: '#6a7488', hemiI: 1.5, fog: [8, 70], card: [0.9, 0.92, 1.0], sat: 0.9, gain: 1.0, sunDisc: 0 },
  dawn: { az: -60, el: 12, sun: [1.0, 0.78, 0.62], sunI: 1.9, sky: '#8aa0c8', hor: '#f4d0c0', hemiSky: '#e0d0e0', hemiGnd: '#c0c8d8', hemiI: 1.25, fog: [50, 380], card: [1, 0.97, 0.95], sat: 1.05, gain: 1.0, sunDisc: 0 },
  mist: { az: 20, el: 25, sun: [0.95, 0.95, 1.0], sunI: 1.5, sky: '#a8bccc', hor: '#dfe6ea', hemiSky: '#e0e8f0', hemiGnd: '#b8c4cc', hemiI: 1.4, fog: [12, 95], card: [1, 1, 1], sat: 0.95, gain: 1.0, sunDisc: 0 },
  wheel: { az: 20, el: 40, sun: [0.85, 0.9, 1.0], sunI: 1.3, sky: '#9ab0c8', hor: '#dfe6ea', hemiSky: '#e8ecf4', hemiGnd: '#9a8060', hemiI: 1.6, fog: [40, 300], card: [1, 1, 1], sat: 1.0, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
