// "Hiroo Onoda: the soldier who kept fighting for 29 years" (Lubang 1944-1974) — pure functions of the frame number (30 fps).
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
export const JUNGLE = [0, 0, 0], BEACH = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 168, light: 'jungle' },
  { id: 'sent', a: 168, b: 320, light: 'beach' },
  { id: 'orders', a: 320, b: 392, light: 'beach' },
  { id: 'leaflets', a: 392, b: 495, light: 'jungle' },
  { id: 'trick', a: 495, b: 550, light: 'jungle' },
  { id: 'hiker', a: 550, b: 660, light: 'jungle' },
  { id: 'only', a: 660, b: 737, light: 'jungle' },
  { id: 'twist', a: 737, b: 885, light: 'jungle' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const MEET = 590, ARRIVE = 790, OVER_F = 840, BUTTON_F = 866;
export const FLASH = [[168, 6], [320, 5], [392, 6], [495, 5], [550, 6], [660, 5], [737, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[150, 0.5], [336, 0.5], [MEET, 0.7], [672, 0.4], [OVER_F, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// boat at the beach (sent), small plane over the jungle (twist)
export const planeAt = (f) => { if (shotAt(f).id !== 'twist' || f > 800) return { on: 0 }; const k = (f - 737) / 50;
  return { on: 1, x: lerp(-11, 11, k), y: 11.2 - 0.6 * k, z: -1.5, roll: 0.1 * Math.sin(f * 0.2), pitch: -0.05, prop: f * 1.7 }; };
export const worldAt = (f) => ({ shot: shotAt(f).id, plane: planeAt(f), boat: shotAt(f).id === 'sent' || shotAt(f).id === 'orders' ? 0.05 * Math.sin(f * 0.08) : null });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const J0 = at(JUNGLE), B0 = at(BEACH);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(J0(0.4, 1.9, 6.2), J0(0, 1.7, -1), 46, -1), C(J0(0.1, 1.55, 4.2), J0(0, 1.45, -0.6), 44, 1), sstep(f / 150)); break;
    case 'sent': c = glide(C(B0(-1.8, 1.8, 6.6), B0(-1.2, 1.3, -1.5), 48, -1), C(B0(-0.2, 1.6, 5.6), B0(0.2, 1.3, -0.5), 46, 1), sstep(t)); break;
    case 'orders': c = glide(C(B0(-0.1, 1.65, 5.0), B0(-0.1, 1.45, 0), 48, -1), C(B0(-0.1, 1.6, 4.4), B0(-0.1, 1.5, 0), 46, 1), sstep(t)); break;
    case 'leaflets': c = glide(C(J0(5.0, 1.4, 4.6), J0(5.0, 2.6, -0.5), 50, -1), C(J0(5.0, 1.6, 4.4), J0(5.0, 1.45, -0.3), 48, 1), sstep((f - 400) / 60)); break;
    case 'trick': c = glide(C(J0(5.0, 1.6, 3.6), J0(5.0, 1.5, 0), 42, -1), C(J0(5.0, 1.55, 3.0), J0(5.0, 1.55, 0), 40, 1), sstep(t)); break;
    case 'hiker': c = glide(C(J0(-5.3, 1.7, 5.6), J0(-5.4, 1.3, -0.3), 50, -1), C(J0(-5.0, 1.6, 5.2), J0(-5.0, 1.35, -0.3), 50, 1), sstep(t)); break;
    case 'only': c = glide(C(J0(-5.0, 1.6, 5.2), J0(-5.0, 1.45, -0.3), 50, -1), C(J0(-4.95, 1.6, 4.7), J0(-4.95, 1.5, -0.3), 50, 1), sstep(t)); break;
    case 'twist': {
      const A = C(J0(0.0, 1.6, 7.5), J0(0.0, 11.0, -1.5), 56, -1), B = C(J0(0.3, 1.65, 5.2), J0(0.2, 1.4, -0.3), 48, 1);
      c = glide(A, B, sstep((f - 770) / 30));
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
    case 'hook': return [4, dist(J0(0, 1.4, -0.4))];
    case 'trick': return [5, dist(J0(5, 1.5, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id;
  return { hook: J0(0, 0, -0.5), sent: B0(0, 0, -0.5), orders: B0(0, 0, 0), leaflets: J0(5, 0, 0), trick: J0(5, 0, 0), hiker: J0(-5, 0, 0), only: J0(-5, 0, 0), twist: J0(0, 0, 0) }[s]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ono = (f, who, pos, o = {}, x = {}) => P('onoda', who, pos, { mode: 'stand', expr: 'stern', seed: 7, blink: blinkAt(f, 7), headTilt: 4 * idle(f, 1), ...o }, x);
const bubble = (id, f, a, pos, lines, tail, size = 1.1) => f >= a ? FX(id, 'speech', pos, q1(back(clamp((f - a) / 10), 1.4)), size, { o: { lines, tail } }) : null;

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(ono(f, 'onodaOld', J0(0, 0, -0.5), { mode: 'stand', expr: f < 150 ? 'stern' : 'shock', look: q1(Math.sin(f * 0.09)), headTilt: 5 * Math.sin(f * 0.13) }));
      const k = clamp((f - 25) / 115), yr = 1945 + Math.floor(29 * k);
      push(FX('cal', 'year', J0(0.05, 2.75, -0.45), 1, 0.85, { o: { year: yr }, rotZ: f >= 140 ? 0.06 * Math.sin((f - 140) * 0.8) * Math.exp(-(f - 140) / 12) : 0 }));
      if (f >= 150 && f < 166) push(FX('st', 'stars', J0(0, 2.2, -0.4), q1((f - 150) / 16), 0.5));
      break;
    }
    case 'sent': {
      const k = sstep((f - 185) / 90);
      A.push(ono(f, 'onoda', B0(lerp(-1.9, 0.3, k), 0, lerp(-1.4, -0.3, k)), { mode: k > 0.02 && k < 0.98 ? 'march' : 'stand', phase: q1((f * 0.045) % 1), expr: k < 1 ? 'stern' : 'grin', salute: f > 290 ? q1(Math.min(1, (f - 290) / 8)) : undefined }));
      push(FX('cal', 'year', B0(-1.1, 2.9, -1.6), q1(back(clamp((f - 180) / 12), 1.4)), 0.8, { o: { year: 1944 } }));
      break;
    }
    case 'orders': {
      A.push(P('major', 'major', B0(-0.75, 0, -0.2), { mode: 'stand', expr: 'stern', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 6), point: q1(Math.min(1, (f - 326) / 8)) }));
      A.push(ono(f, 'onoda', B0(0.6, 0, -0.1), { expr: f < 340 ? 'stern' : 'grin', salute: 1 }, { flip: true }));
      push(bubble('ord', f, 334, B0(-0.55, 2.55, -0.1), ['NEVER', 'SURRENDER!'], 'left', 1.05));
      break;
    }
    case 'leaflets': {
      A.push(ono(f, 'onoda', J0(5.0, 0, -0.2), { expr: f < 440 ? 'shock' : 'nervous', look: q1(0.3 * Math.sin(f * 0.1)), headTilt: 6 * Math.sin(f * 0.12) }));
      for (let i = 0; i < 9; i++) { const a = 392 + i * 7, d = f - a; if (d < 0) continue;
        const x = 5.0 + (R(i) - 0.5) * 3.2 + 0.4 * Math.sin(d * 0.08 + i), y = Math.max(0.12, 4.2 - d * 0.045), z = -0.6 + (R(i * 3) - 0.5) * 1.6;
        push(FX('lf' + i, 'leaflet', [x, y, z], 1, 0.38, { rotZ: y > 0.12 ? 0.5 * Math.sin(d * 0.15 + i) : (R(i * 5) - 0.5) * 0.4 })); }
      break;
    }
    case 'trick': {
      A.push(ono(f, 'onoda', J0(5.0, 0, -0.2), { expr: 'sly', headTilt: 10 * Math.sin(f * 0.35), pointL: q1(0.6 + 0.4 * Math.sin(f * 0.4)) }));
      push(bubble('tr', f, 502, J0(5.35, 2.5, -0.15), ['A TRICK!'], 'left', 0.95));
      for (let i = 0; i < 4; i++) push(FX('lg' + i, 'leaflet', J0(4.0 + i * 0.7, 0.1, 0.4 - (i % 2) * 0.5), 1, 0.38, { rotZ: (R(i * 7) - 0.5) * 0.5 }));
      break;
    }
    case 'hiker': {
      const k = sstep((f - 552) / 34);
      A.push(P('hiker', 'hiker', J0(lerp(-7.4, -5.75, k), 0, 0.1), { mode: k < 1 ? 'march' : 'stand', phase: q1((f * 0.05) % 1), expr: f < MEET ? 'smile' : 'shock', seed: 21, blink: blinkAt(f, 21), headTilt: 4 * idle(f, 3), pack: 1, wave: f < MEET - 6 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined, shrug: f >= MEET ? 1 : undefined }));
      const j = easeOut((f - MEET + 6) / 8);
      A.push(ono(f, 'onodaOld', J0(-4.3, f < MEET - 6 ? -0.6 : lerp(-0.6, 0.0, j), -0.6 + 0.6 * j), { expr: 'shock', headTilt: 6 * Math.sin(f * 0.3) }, { flip: true }));
      if (f >= MEET && f < MEET + 16) push(FX('st', 'stars', J0(-5.0, 2.4, -0.2), q1((f - MEET) / 16), 0.55));
      push(FX('cal', 'year', J0(-5.2, 2.95, -1.2), q1(back(clamp((f - 556) / 12), 1.4)), 0.75, { o: { year: 1974 } }));
      break;
    }
    case 'only': {
      A.push(P('hiker', 'hiker', J0(-5.75, 0, 0.1), { mode: 'stand', expr: 'nervous', seed: 21, blink: blinkAt(f, 21), headTilt: 4 * idle(f, 3), pack: 1, shrug: 1 }));
      A.push(ono(f, 'onodaOld', J0(-4.3, 0, 0.0), { expr: 'stern', headTilt: 8 * Math.sin(f * 0.25) }, { flip: true }));
      push(bubble('only', f, 668, J0(-4.75, 2.6, 0.05), ['ONLY MY', 'COMMANDER!'], 'right', 1.05));
      break;
    }
    case 'twist': {
      const k = sstep((f - 772) / 30);
      A.push(P('major', 'majorOld', J0(lerp(-2.6, -0.65, k), 0, -0.15), { mode: k > 0.02 && k < 0.98 ? 'stroll' : 'stand', phase: q1((f * 0.05) % 1), expr: f < OVER_F ? 'smile' : 'smile_closed', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 6), books: 1 }));
      const sal = f >= 812 ? q1(Math.min(1, (f - 812) / 8)) : undefined;
      A.push(ono(f, 'onodaOld', J0(0.75, 0, -0.1), { expr: f < OVER_F + 14 ? 'stern' : 'relief', salute: f < OVER_F + 14 ? sal : (sal ? q1(1 - Math.min(1, (f - OVER_F - 14) / 8)) : undefined), headTilt: f >= OVER_F + 14 ? 6 * Math.sin(f * 0.2) : 0 }, { flip: true }));
      push(bubble('over', f, OVER_F, J0(-0.5, 2.55, -0.1), ["IT'S OVER."], 'left', 1.0));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('st', 'stars', J0(0.75, 2.4, -0.05), q1((f - BUTTON_F) / 16), 0.5));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  jungle: { az: 30, el: 58, sun: [1.0, 0.95, 0.8], sunI: 2.1, sky: '#6ab0d8', hor: '#cfe4d8', hemiSky: '#c8e4d0', hemiGnd: '#6a8a4a', hemiI: 1.25, fog: [40, 500], card: [1, 1, 0.98], sat: 1.1, gain: 1.0, sunDisc: 0 },
  beach: { az: 40, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.3, sky: '#4aa0dc', hor: '#d8eef4', hemiSky: '#c6e0f4', hemiGnd: '#d8c08a', hemiI: 1.15, fog: [90, 800], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
