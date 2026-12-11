// "The empress who hid her smile" (Josephine, black teeth from sugar cane) (Battle of Pelusium, 525 BC, legend told by Polyaenus) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 825;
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
export const PLANT = [60, 0, 0], CHURCH = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 110, light: 'salon' },
  { id: 'plant', a: 110, b: 247, light: 'tropic' },
  { id: 'wed', a: 247, b: 360, light: 'salon' },
  { id: 'shut', a: 360, b: 437, light: 'salon' },
  { id: 'emp', a: 437, b: 519, light: 'church' },
  { id: 'crown', a: 519, b: 601, light: 'church' },
  { id: 'heir', a: 601, b: 689, light: 'salon' },
  { id: 'twist', a: 689, b: 825, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const LOVE = 40, ISLE = 126, CANE = 196, BLACK = 318, CROWN = 448, CROWNED = 472, QM = 572, POINT = 618, DIV = 664, SUGAR = 712, BUTTON_F = 792;
export const FLASH = [[110, 6], [247, 5], [360, 5], [437, 6], [519, 5], [601, 6], [689, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[LOVE, 0.25], [ISLE, 0.3], [BLACK, 0.5], [CROWNED, 0.35], [QM, 0.3], [DIV, 0.6], [SUGAR, 0.3], [BUTTON_F, 0.55]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [x, y, z];
const P0 = (x, y, z) => [PLANT[0] + x, y, PLANT[2] + z];
const K0 = (x, y, z) => [CHURCH[0] + x, y, CHURCH[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(T0(0.0, 1.85, 2.2), T0(0, 1.7, -0.8), 40, -1), C(T0(0.2, 1.6, 5.4), T0(0.1, 1.4, -0.6), 50, 1), sstep((f - 12) / 90)); break;
    case 'plant': c = glide(C(P0(-1.2, 1.7, 6.8), P0(0.2, 1.4, -0.6), 48, -1), C(P0(0.2, 1.2, 3.4), P0(0.05, 1.0, 0.2), 44, 1), sstep(t)); break;
    case 'wed': {
      if (f < 306) c = glide(C(T0(0.3, 1.6, 4.6), T0(0.05, 1.35, -0.6), 46, -1), C(T0(0.0, 1.55, 3.8), T0(0.05, 1.35, -0.6), 44, 1), sstep((f - 247) / 59));
      else c = glide(C(T0(0.0, 1.55, 3.8), T0(0.05, 1.35, -0.6), 44, 1), C(T0(-0.5, 1.82, 1.6), T0(-0.5, 1.7, -0.6), 40, -2), easeOut((f - 306) / 16));
      break; }
    case 'shut': c = glide(C(T0(0.3, 1.75, 2.8), T0(0.35, 1.6, -0.6), 44, -1), C(T0(0.4, 1.72, 2.4), T0(0.35, 1.62, -0.6), 42, 1), sstep(t)); break;
    case 'emp': c = glide(C(K0(0.2, 2.0, 7.4), K0(0.2, 1.8, -1.2), 50, -1), C(K0(0.3, 1.7, 4.4), K0(0.3, 1.6, -1.0), 46, 1), sstep(t)); break;
    case 'crown': c = glide(C(K0(-0.1, 1.95, 2.1), K0(-0.2, 1.85, -1.0), 42, 1), C(K0(-0.15, 1.9, 1.7), K0(-0.2, 1.85, -1.0), 40, -1), sstep(t)); break;
    case 'heir': c = glide(C(T0(0.3, 1.6, 5.4), T0(0.6, 1.2, -1.0), 50, -1), C(T0(0.6, 1.5, 4.6), T0(0.6, 1.2, -1.0), 48, 1), sstep(t)); break;
    case 'twist': {
      if (f < 740) c = glide(C(P0(1.5, 1.75, 2.6), P0(1.25, 1.55, 0.5), 42, -1), C(P0(1.45, 1.7, 2.3), P0(1.3, 1.5, 0.5), 40, 1), sstep((f - 689) / 50));
      else c = glide(C(P0(1.45, 1.7, 2.3), P0(1.3, 1.5, 0.5), 40, 1), C(P0(0.9, 1.75, 3.8), P0(1.6, 1.55, -2.5), 50, -1), sstep((f - 740) / 50));
      c.roll += f >= BUTTON_F ? 2.5 * easeOut((f - BUTTON_F) / 10) : 0; break; }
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
    case 'hook': return [5, dist(T0(0, 1.7, -0.8))];
    case 'shut': return [6, dist(T0(0, 1.7, -0.6))];
    case 'crown': return [6, dist(K0(-0.2, 1.8, -1.0))];
    case 'wed': return f >= 306 ? [6, dist(T0(-0.5, 1.7, -0.6))] : [0, 10];
    case 'twist': return f < 740 ? [5, dist(P0(1.2, 1.5, 0.5))] : [0, 10];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 0], plant: PLANT, wed: [0, 0, 0], shut: [0, 0, 0], emp: CHURCH, crown: CHURCH, heir: [0.5, 0, 0], twist: [PLANT[0] + 1.5, 0, -2] }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const pp = (id, who, seed, f, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(pp('jos', 'jos', 11, f, T0(0, 0, -0.8), { expr: 'coy', headTilt: 0 }));
      A.push(pp('g1', 'gen1', 21, f, T0(-1.15, 0, -0.2), { expr: 'grin', cheer: f >= LOVE ? q1(0.3 + 0.2 * Math.sin(f * 0.3)) : undefined }));
      A.push(pp('g2', 'gen2', 22, f, T0(1.15, 0, -0.3), { expr: 'grin' }, { flip: true }));
      if (f >= LOVE) push(FX('h1', 'heart', T0(-1.0, 2.3, -0.1), q1(back((f - LOVE) / 8)), 0.32));
      if (f >= LOVE + 10) push(FX('h2', 'heart', T0(1.05, 2.35, -0.2), q1(back((f - LOVE - 10) / 8)), 0.3));
      break;
    }
    case 'plant': {
      if (f >= ISLE) push(FX('yr', 'sign', P0(0.1, 2.35, -1.4), q1(back((f - ISLE) / 8)), 1.45, { o: { text: 'MARTINIQUE', fs: 66 } }));
      const ch = f >= CANE;
      A.push(pp('kid', 'josk', 31, f, P0(0, 0, 0.3), { headTilt: 0, cane: ch ? q1(0.85 + 0.15 * Math.sin(f * 0.5)) : 0.2, expr: ch ? ((f >> 3) % 2 ? 'grin' : 'lick') : 'smile' }));
      break;
    }
    case 'wed': {
      const bl = f >= BLACK;
      A.push(pp('jos', 'jos', 11, f, T0(-0.5, 0, -0.6), { expr: bl ? 'blackteeth' : 'coy', headTilt: 0 }));
      A.push(pp('nap', 'nap', 41, f, T0(0.6, 0, -0.5), { expr: bl ? 'shock' : 'grin' }, { flip: true }));
      if (!bl) { push(FX('h1', 'heart', T0(0.05, 2.25, -0.5), q1(back((f - 255) / 8)), 0.3 + 0.03 * Math.sin(f * 0.3))); }
      break;
    }
    case 'shut': {
      A.push(pp('jos', 'jos', 11, f, T0(0, 0, -0.6), { expr: 'coy', headTilt: 0 }));
      A.push(pp('g2', 'gen2', 22, f, T0(0.75, 0, -0.2), { expr: 'laugh', headTilt: 6 * Math.sin(f * 0.5) }, { flip: true }));
      break;
    }
    case 'emp': {
      const on = f >= CROWNED;
      A.push(pp('jos', on ? 'jose' : 'jos', 11, f, K0(-0.2, 0, -1.0), { expr: 'coy', headTilt: 0 }));
      A.push(pp('nap', 'napc', 42, f, K0(1.0, 0, -1.3), { expr: 'grin', cheer: on ? q1(0.5 + 0.3 * Math.sin(f * 0.3)) : 0.2 }, { flip: true }));
      if (!on && f >= CROWN - 8) push(FX('cr', 'crown', K0(-0.2, lerp(3.2, 2.12, sstep((f - CROWN + 8) / 30)), -0.98), 0, 0.3));
      if (on && f < CROWNED + 20) push(FX('st', 'stars', K0(-0.2, 2.35, -0.95), q1((f - CROWNED) / 20), 0.6));
      break;
    }
    case 'crown': {
      A.push(pp('jos', 'jose', 11, f, K0(-0.2, 0, -1.0), { expr: f >= QM ? 'nervous' : 'coy', headTilt: 0 }));
      if (f >= QM) push(FX('qm', 'sign', K0(0.12, 2.36, -0.9), q1(back((f - QM) / 8)), 0.26, { o: { text: '?', fs: 200, bg: '#f8d84a' } }));
      break;
    }
    case 'heir': {
      const dv = f >= DIV;
      A.push(pp('nap', 'nap', 41, f, T0(-0.45, 0, -0.6), { expr: dv ? 'stern' : 'nervous', point: !dv && f >= POINT ? q1(0.8 + 0.2 * Math.sin(f * 0.3)) : undefined }, { flip: dv }));
      A.push(pp('jos', 'jose', 11, f, T0(0.35, 0, -0.4), { expr: dv ? 'shock' : 'nervous', headTilt: 0 }, { flip: true }));
      if (dv) push(FX('dv', 'sign', T0(0.0, 2.55, -0.7), q1(back((f - DIV) / 8)), 1.45, { o: { text: 'DIVORCE', sub: '1809', fs: 92 } }));
      break;
    }
    case 'twist': {
      const sg = f >= SUGAR, bt = f >= BUTTON_F;
      A.push(pp('jos', 'jose', 11, f, P0(1.2, 0, 0.5), { cane: sg ? q1(0.45 + 0.05 * Math.sin(f * 0.2)) : 0.1, expr: bt ? 'blackteeth' : sg ? 'nervous' : 'coy', headTilt: 0 }));
      if (bt && f < BUTTON_F + 22) push(FX('st', 'stars', P0(1.2, 2.25, 0.55), q1((f - BUTTON_F) / 22), 0.55));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  salon: { az: 35, el: 50, sun: [1.0, 0.92, 0.8], sunI: 2.0, sky: '#6a9ad8', hor: '#f0e0d0', hemiSky: '#f0e8e0', hemiGnd: '#c89a6a', hemiI: 1.35, fog: [90, 700], card: [1, 0.98, 0.96], sat: 1.08, gain: 1.0, sunDisc: 0 },
  tropic: { az: 25, el: 60, sun: [1.0, 0.96, 0.86], sunI: 2.5, sky: '#2a8ee8', hor: '#d0ecf8', hemiSky: '#cfe4f8', hemiGnd: '#9ac070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.12, gain: 1.0, sunDisc: 0 },
  church: { az: -35, el: 45, sun: [1.0, 0.88, 0.7], sunI: 1.9, sky: '#5a7ac0', hor: '#e8d8c0', hemiSky: '#e0d8f0', hemiGnd: '#b8a080', hemiI: 1.3, fog: [90, 700], card: [1, 0.97, 0.94], sat: 1.1, gain: 1.0, sunDisc: 0 },
  sunset: { az: -60, el: 18, sun: [1.0, 0.74, 0.5], sunI: 2.1, sky: '#7a7ac8', hor: '#f8c080', hemiSky: '#e0c8d8', hemiGnd: '#a8905a', hemiI: 1.2, fog: [90, 700], card: [1, 0.94, 0.86], sat: 1.12, gain: 1.0, sunDisc: 0.6 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
