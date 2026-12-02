// "Einstein's brain in a cider box" (Princeton 1955 / Wichita 1978) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 885;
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
export const OFFICE = [0, 0, 0], STUDY = [-120, 0, 0], LAB = [120, 0, 0], HALL = [160, 0, 0], HOSP = [-240, 0, 0];
export const BOX = [1.5, 0, -1.3]; // cider box in the Wichita office (0.6 x 0.45 x 0.45), cooler on top

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 140, light: 'office' },
  { id: 'study', a: 140, b: 255, light: 'study' },
  { id: 'keep', a: 255, b: 341, light: 'lab' },
  { id: 'family', a: 341, b: 408, light: 'lab' },
  { id: 'cut', a: 408, b: 502, light: 'lab' },
  { id: 'fired', a: 502, b: 552, light: 'day' },
  { id: 'drive', a: 552, b: 606, light: 'day' },
  { id: 'reporter', a: 606, b: 716, light: 'office' },
  { id: 'point', a: 716, b: 818, light: 'office' },
  { id: 'twist', a: 818, b: 885, light: 'office' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const HOOK_POP = 96, DIM = 212, DOOR_F = 612, SLIDE = 822, RISE = 838, BUTTON_F = 862;
export const FLASH = [[140, 6], [255, 6], [341, 5], [408, 6], [502, 5], [552, 5], [606, 6], [716, 5], [818, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[40, 0.3], [70, 0.35], [HOOK_POP, 0.7], [DOOR_F + 14, 0.4], [SLIDE + 10, 0.4], [RISE + 10, 0.6], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- world state ----------
// cooler on the box: hook = hops at 40/70, lifts at HOOK_POP; twist = slides off to the right and drops to the floor
const hop = (f, a, h) => { const d = f - a; return d >= 0 && d < 10 ? h * Math.sin(Math.PI * d / 10) : 0; };
export const coolerAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') { const up = f >= HOOK_POP ? 0.22 * back(clamp((f - HOOK_POP) / 10), 2) : 0;
    return { dx: 0, dy: hop(f, 40, 0.06) + hop(f, 70, 0.09) + up, tilt: f >= HOOK_POP ? 0.25 * easeOut((f - HOOK_POP) / 10) + 0.03 * Math.sin(f * 0.4) : 0.05 * Math.sin(f * 1.3) * (hop(f, 40, 1) + hop(f, 70, 1)) }; }
  if (s === 'twist') { const k = sstep((f - SLIDE) / 14); return { dx: 0.8 * k, dy: -0.45 * easeIn((f - SLIDE - 8) / 8) * (k > 0.5 ? 1 : 0), tilt: -0.3 * Math.sin(Math.PI * k) }; }
  return { dx: 0, dy: 0, tilt: 0 };
};
export const flapsAt = (f) => { const s = shotAt(f).id; if (s === 'hook') return f >= HOOK_POP ? 0.5 * easeOut((f - HOOK_POP) / 10) : 0; if (s === 'twist') return 1.9 * back(clamp((f - SLIDE - 12) / 12), 1.2); return 0; };
export const doorAt = (f) => { const s = shotAt(f).id; if (s === 'reporter') return 1.3 * easeOut((f - DOOR_F) / 16); if (s === 'point' || s === 'twist') return 1.3; return 0; };
export const lampAt = (f) => shotAt(f).id === 'study' ? 1 - sstep((f - DIM) / 20) : 1;

// ---------- car (drives along +x on the Kansas road) ----------
const V = 0.5, X0 = 270;
export const carAt = (f) => {
  if (shotAt(f).id !== 'drive') return { on: 0 };
  const x = X0 + V * (f - 552);
  return { on: 1, x, z: 0, v: V, wheel: x / 0.42, bounce: 0.03 * Math.abs(Math.sin(f * 1.1)), pitch: 0.012 * Math.sin(f * 0.7) };
};
export const worldAt = (f) => ({ shot: shotAt(f).id, car: carAt(f), cooler: coolerAt(f), flaps: flapsAt(f), door: doorAt(f), lamp: lampAt(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const O0 = at(OFFICE), S0 = at(STUDY), L0 = at(LAB), H0 = at(HALL), P0 = at(HOSP);
const shift = (c, dx) => ({ ...c, pos: [c.pos[0] + dx, c.pos[1], c.pos[2]], look: [c.look[0] + dx, c.look[1], c.look[2]] });

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), K = carAt(f);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(O0(0.9, 1.25, 2.6), O0(1.45, 0.55, -1.3), 42, -2), C(O0(1.25, 0.95, 1.05), O0(1.5, 0.6, -1.3), 40, 1), sstep(f / 120)); break;
    case 'study': c = glide(C(S0(-0.6, 1.9, 3.6), S0(-0.3, 1.8, -2.3), 44, -1), C(S0(0.1, 1.45, 3.2), S0(0.5, 1.0, -0.8), 44, 1), sstep(t)); break;
    case 'keep': c = glide(C(L0(-1.1, 1.65, 3.6), L0(-1.5, 1.4, 0), 42, -1), C(L0(-1.4, 1.6, 2.7), L0(-1.5, 1.45, 0), 40, 1), sstep(t)); break;
    case 'family': c = glide(C(H0(-0.6, 1.5, 4.4), H0(-0.2, 1.1, -0.8), 46, -1), C(H0(0.3, 1.5, 4.2), H0(0.2, 1.1, -0.8), 46, 1), sstep(t)); break;
    case 'cut': c = glide(C(L0(0.0, 1.6, 4.6), L0(0.4, 1.35, -1.2), 50, -1), C(L0(0.35, 1.55, 4.2), L0(0.55, 1.4, -1.3), 48, 1), sstep(t)); break;
    case 'fired': c = glide(C(P0(-0.3, 1.6, 6.0), P0(-0.1, 1.35, -0.3), 50, -1), C(P0(0.2, 1.5, 5.6), P0(0.3, 1.3, -0.2), 50, 1), sstep(t)); break;
    case 'drive': c = shift(glide(C([-1.0, 1.9, 7.6], [-0.3, 1.25, 0], 48, -1), C([-0.2, 1.8, 7.0], [-0.2, 1.25, 0], 48, 1), sstep(t)), K.x); break;
    case 'reporter': c = glide(C(O0(-0.5, 1.65, 5.2), O0(-0.6, 1.35, -1.0), 50, -1), C(O0(-0.5, 1.6, 4.6), O0(-0.55, 1.35, -0.9), 50, 1), sstep(t)); break;
    case 'point': c = glide(C(O0(-0.2, 1.6, 4.4), O0(-0.1, 1.35, -0.6), 50, -1), C(O0(0.8, 1.2, 3.0), O0(1.3, 0.75, -1.1), 44, 1), sstep((f - 735) / 60)); break;
    case 'twist': {
      c = glide(C(O0(0.9, 1.35, 3.3), O0(1.1, 0.95, -1.2), 48, -1), C(O0(1.0, 1.25, 2.9), O0(1.15, 0.95, -1.2), 48, 1), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  if (K.on) c = { ...c, pos: [c.pos[0], c.pos[1] + 0.012 * Math.sin(f * 2.1), c.pos[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [5, dist(O0(1.5, 0.6, -1.2))];
    case 'keep': return [5, dist(L0(-1.5, 1.4, 0.2))];
    case 'twist': return [4, dist(O0(1.5, 0.8, -1.2))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, K = carAt(f);
  if (K.on) return [K.x, 0, 0];
  return { hook: O0(1, 0, -1), reporter: O0(0, 0, -1), point: O0(0.6, 0, -1), twist: O0(1.2, 0, -1), study: S0(0, 0, -1), keep: L0(-1, 0, 0), family: H0(0, 0, -0.5), cut: L0(0.6, 0, -1), fired: P0(0.3, 0, 0) }[s]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const harvey = (f, pos, o = {}, x = {}) => P('harvey', 'harvey', pos, { mode: 'stand', expr: 'sly', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
const old = (f, pos, o = {}, x = {}) => P('old', 'harveyOld', pos, { mode: 'stand', expr: 'smile', seed: 9, blink: blinkAt(f, 9), headTilt: 4 * idle(f, 2), ...o }, x);
const rep = (f, pos, o = {}, x = {}) => P('rep', 'reporter', pos, { mode: 'stand', expr: 'neutral', seed: 21, blink: blinkAt(f, 21), headTilt: 4 * idle(f, 3), note: q1((f * 0.05) % 1) + 0.01, ...o }, x);
// jar card: 300 x 360, size 0.3 -> 0.36 m tall; jar bottom sits 0.386 * height below the card centre
const jarY = (size) => 0.386 * size * 1.2;
const boxJar = (f, k, glow) => { const A = [];
  const y = 0.12 + 0.5 * k, sz = 0.42;
  if (glow > 0) A.push(FX('glow', 'glow', [BOX[0], y + 0.28, BOX[2] - 0.1], 1, 1.1 * glow, { rotZ: f * 0.02 }));
  A.push(FX('bigjar', 'jar', [BOX[0], y + jarY(sz), BOX[2] + 0.02], 1, sz, { o: { wob: 6 * Math.sin(f * 0.5) * (1 - k * 0.5) } }));
  return A; };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], K = carAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      if (f >= HOOK_POP - 2) A.push(...boxJar(f, 0.55 * easeOut((f - HOOK_POP + 2) / 14), 0.8));
      if (f >= HOOK_POP && f < HOOK_POP + 16) push(FX('st', 'stars', O0(1.5, 1.35, -1.2), q1((f - HOOK_POP) / 16), 0.6));
      break;
    }
    case 'study': break;
    case 'keep': {
      const k = sstep((f - 275) / 25);
      A.push(harvey(f, L0(-1.5, 0, 0.2), { expr: f < 300 ? 'sly' : 'grin', jar: q1(k), look: q1(Math.sin(f * 0.12)) }));
      if (f >= 302 && f < 318) push(FX('st', 'stars', L0(-1.1, 2.3, 0.25), q1((f - 302) / 16), 0.45));
      break;
    }
    case 'family': {
      const wx = lerp(-1.9, 1.7, (f - 341) / 67);
      A.push(P('son', 'son', H0(-0.6, 0.42, -1.45), { mode: 'sit', expr: f < 375 ? 'neutral' : 'nervous', seed: 11, blink: blinkAt(f, 11), headTilt: 3 * idle(f, 4), look: q1(Math.min(1, (f - 350) / 20)) }));
      A.push(P('lady', 'lady', H0(0.25, 0.42, -1.45), { mode: 'sit', expr: f < 375 ? 'neutral' : 'nervous', seed: 12, blink: blinkAt(f, 12), headTilt: 3 * idle(f, 5), look: q1(Math.min(1, (f - 352) / 20)) }));
      A.push(harvey(f, H0(wx, 0, 0.55), { mode: 'stroll', phase: q1((f * 0.045) % 1), expr: 'whistle', jar: 0.3 }));
      if (f >= 372) push(FX('q', 'speech', H0(-0.15, 2.25, -1.4), q1(back(clamp((f - 372) / 10), 1.4)), 1.0, { o: { lines: ['???'], tail: 'left' } }));
      break;
    }
    case 'cut': {
      A.push(harvey(f, L0(-0.15, 0, 0.5), { expr: 'grin', note: q1((f * 0.06) % 1) + 0.01, look: 0.6 }));
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const n = r * 6 + i, a = 418 + n * 4;
        if (f >= a) push(FX('j' + n, 'jar', L0(0.3 + i * 0.4, 0.92 + r * 0.55 + jarY(0.3), -1.95), q1(Math.min(1, (f - a) / 8)), 0.3)); }
      if (f >= 470) push(FX('cnt', 'speech', L0(0.1, 2.45, 0.3), q1(back(clamp((f - 470) / 10), 1.4)), 0.9, { o: { lines: ['240!'], tail: 'left' } }));
      break;
    }
    case 'fired': {
      A.push(P('boss', 'boss', P0(-1.0, 0, -0.6), { mode: 'stand', expr: 'stern', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 6), point: q1(Math.min(1, (f - 504) / 8)) }));
      const wx = lerp(-0.1, 1.5, sstep((f - 510) / 42));
      A.push(harvey(f, P0(wx, 0, 0.4), { mode: f > 512 ? 'stroll' : 'stand', phase: q1((f * 0.05) % 1), expr: 'nervous', jarbox: q1((f * 0.05) % 1) + 0.01 }));
      break;
    }
    case 'drive': {
      A.push(harvey(f, [K.x + 0.35, 0.62 + K.bounce, K.z + 0.05], { mode: 'sit', expr: 'grin', headTilt: 5 * Math.sin(f * 0.3) }));
      for (let i = 0; i < 3; i++) push(FX('cj' + i, 'jar', [K.x - 1.0 + (i - 1) * 0.32, 1.1 + jarY(0.28) + 0.04 * Math.abs(Math.sin(f * 0.9 + i)), K.z + 0.1], 1, 0.28, { o: { wob: 12 * Math.sin(f * 0.8 + i * 2) } }));
      for (let i = 0; i < 3; i++) { const ph = ((f * 0.08) + i / 3) % 1; push(FX('du' + i, 'puff', [K.x - 1.8 - 2.5 * ph, 0.35, K.z + 0.6], q1(0.3 + 0.6 * ph), 0.9)); }
      break;
    }
    case 'reporter': {
      const k = sstep((f - 640) / 30);
      A.push(rep(f, O0(-1.6, 0, lerp(-2.05, -1.1, k)), { mode: k > 0 && k < 1 ? 'stroll' : 'stand', phase: q1((f * 0.05) % 1) }));
      A.push(old(f, O0(0.25, 0, -0.2), { expr: f < DOOR_F + 10 ? 'smile' : f < 660 ? 'shock' : 'nervous', look: -0.8 }));
      if (f >= DOOR_F + 10 && f < DOOR_F + 26) push(FX('st', 'stars', O0(0.25, 2.45, -0.15), q1((f - DOOR_F - 10) / 16), 0.45));
      break;
    }
    case 'point': {
      A.push(rep(f, O0(-0.8, 0, -0.6), { expr: f < 780 ? 'neutral' : 'shock', look: 0.8 }));
      A.push(old(f, O0(0.35, 0, -0.3), { expr: 'smile', point: q1(Math.min(1, (f - 728) / 12)), look: 0.8 }));
      break;
    }
    case 'twist': {
      A.push(rep(f, O0(0.7, 0, -0.55), { expr: 'shock', note: undefined, shrug: 1, look: 0.8 }));
      if (f >= RISE - 4) A.push(...boxJar(f, easeOut((f - RISE + 4) / 16), 1));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('st', 'stars', O0(0.7, 2.45, -0.5), q1((f - BUTTON_F) / 16), 0.45));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  office: { az: 25, el: 60, sun: [1.0, 0.88, 0.7], sunI: 1.5, sky: '#3a2e2a', hor: '#5a4436', hemiSky: '#f4e0c8', hemiGnd: '#8a6a4a', hemiI: 1.5, fog: [40, 300], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.02, sunDisc: 0 },
  study: { az: 20, el: 62, sun: [1.0, 0.86, 0.66], sunI: 1.5, sky: '#2e2622', hor: '#4a3a30', hemiSky: '#f0dcc0', hemiGnd: '#7a5a40', hemiI: 1.5, fog: [40, 300], card: [1, 0.96, 0.9], sat: 1.05, gain: 1.0, sunDisc: 0 },
  lab: { az: 30, el: 65, sun: [0.95, 1.0, 1.0], sunI: 1.4, sky: '#4a5a5a', hor: '#7a8a8a', hemiSky: '#e8f4f4', hemiGnd: '#8a9a96', hemiI: 1.6, fog: [40, 300], card: [1, 1, 1], sat: 1.02, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => { const L = LIGHTS[shotAt(f).light], k = lampAt(f);
  return k < 1 ? { ...L, sunI: L.sunI * (0.45 + 0.55 * k), hemiI: L.hemiI * (0.55 + 0.45 * k), sat: L.sat * (0.7 + 0.3 * k) } : L; };
