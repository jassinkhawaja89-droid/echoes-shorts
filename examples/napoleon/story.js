// "Napoleon and the rabbits" (1807 rabbit hunt arranged by Berthier) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 872;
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
// meadow at the origin: cage row along z = CAGEZ, carriage (side to +z) at CAR, farm yard (FARM) at x = 120
export const CAGEX = [-2.4, -0.8, 0.8, 2.4], CAGEZ = -2, CAR = [7, 0, -1.2], FARM = [120, 0, 0];
export const DOOR_W = 1.0, FLOOR = 0.62;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 156, light: 'day' },
  { id: 'staff', a: 156, b: 317, light: 'day' },
  { id: 'cages', a: 317, b: 416, light: 'day' },
  { id: 'tame', a: 416, b: 486, light: 'farm' },
  { id: 'open', a: 486, b: 574, light: 'day' },
  { id: 'charge', a: 574, b: 667, light: 'day' },
  { id: 'flee', a: 667, b: 743, light: 'day' },
  { id: 'twist', a: 743, b: 872, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const BUN = 124, PEACE = 268, OPEN0 = 500, NORUN = 540, DINNER = 632, DOOR0 = 684, CLIMB = 700, SHUT = 724, POP = 834, BUTTON_F = 838;
export const FLASH = [[156, 6], [317, 5], [416, 6], [486, 5], [574, 6], [667, 5], [743, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[BUN, 0.6], [PEACE, 0.3], [OPEN0, 0.35], [NORUN, 0.3], [DINNER, 0.5], [SHUT, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// cage doors (front panels hinge down) 0..1 per cage
const cageOpen = (f, i) => { const s = shotAt(f).id; if (s === 'open') return easeOut(clamp((f - OPEN0 - i * 5) / 9)); if (s === 'charge' || s === 'flee' || s === 'twist') return 1; return 0; };
const carDoor = (f) => { const s = shotAt(f).id; if (s !== 'flee') return 0; if (f < SHUT) return easeOut(clamp((f - DOOR0) / 10)); return 1 - easeIn(clamp((f - SHUT) / 6)); };
export const worldAt = (f) => ({ shot: shotAt(f).id, cages: CAGEX.map((_, i) => cageOpen(f, i)), door: carDoor(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const T0 = (x, y, z) => [x, y, z];
const F0 = (x, y, z) => [FARM[0] + x, y, FARM[2] + z];
const K0 = (x, y, z) => [CAR[0] + x, y, CAR[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(T0(0.2, 1.9, 9.5), T0(0, 1.5, 1.5), 44, -1), C(T0(0.1, 1.45, 6.0), T0(0.1, 1.25, 1.8), 42, 1), sstep((f - 2) / 120)); if (f > BUN) c = creep(c, -0.07 * easeOut((f - BUN) / 16)); break;
    case 'staff': c = glide(C(T0(1.2, 1.8, 8.2), T0(0.4, 1.35, 1.8), 44, -1), C(T0(0.5, 1.55, 6.4), T0(0.35, 1.3, 1.9), 42, 1), sstep(t)); break;
    case 'cages': c = glide(C(T0(-2.6, 1.1, 1.6), T0(-1.6, 0.45, CAGEZ), 46, -1), C(T0(1.2, 1.0, 1.3), T0(2.0, 0.45, CAGEZ), 44, 1), sstep(t)); break;
    case 'tame': c = glide(C(F0(0.3, 1.5, 5.6), F0(0, 1.0, 0.5), 44, -1), C(F0(0.1, 1.3, 4.3), F0(0, 0.95, 0.5), 42, 1), sstep(t)); break;
    case 'open': c = glide(C(T0(1.2, 1.25, 3.4), T0(1.3, 0.75, CAGEZ), 46, -1), C(T0(1.5, 1.45, 4.2), T0(1.6, 0.9, CAGEZ + 0.4), 46, 1), sstep(t)); break;
    case 'charge': c = glide(C(T0(0.2, 0.7, -1.6), T0(0.2, 1.2, 5.0), 46, -1), C(T0(0.2, 0.9, 0.6), T0(0.2, 1.3, 5.2), 44, 1), sstep(t)); break;
    case 'flee': c = glide(C(T0(5.6, 1.9, 7.4), T0(6.3, 1.3, 0), 46, -1), C(T0(6.6, 1.8, 6.4), T0(7.1, 1.4, -0.4), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(K0(-0.3, 1.8, 7.0), K0(0, 1.5, 0), 44, -1), C(K0(0.0, 1.95, 4.6), K0(0, 1.75, 0), 42, 1), sstep((f - 745) / 85));
      if (f >= BUTTON_F) c = creep(c, 0.07 * easeOut((f - BUTTON_F) / 10));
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
    case 'hook': return [5, dist(T0(0, 1.3, 2))];
    case 'staff': return [4, dist(T0(0.3, 1.3, 2))];
    case 'tame': return [5, dist(F0(0, 1.0, 0.6))];
    case 'twist': return [4, dist(K0(0, 1.7, 0.8))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [0, 0, 2], staff: [0, 0, 2], cages: [0, 0, CAGEZ], tame: FARM, open: [0, 0, 0], charge: [0, 0, 3], flee: [5, 0, 0], twist: CAR }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const nap = (f, pos, o = {}, x = {}) => P('nap', 'nap', pos, { mode: 'stand', expr: 'stern', seed: 5, blink: blinkAt(f, 5), headTilt: 3 * idle(f, 1), ...o }, x);
const ber = (f, pos, o = {}, x = {}) => P('ber', 'ber', pos, { mode: 'stand', expr: 'smile', seed: 17, blink: blinkAt(f, 17), headTilt: 3 * idle(f, 4), ...o }, x);
const farmer = (f, pos, o = {}, x = {}) => P('farmer', 'farmer', pos, { mode: 'stand', expr: 'grin', seed: 29, blink: blinkAt(f, 29), headTilt: 4 * idle(f, 6), ...o }, x);
// rabbit sitting (bouncing) at base; card centre sits s*0.4 above the feet
const RS = 0.5;
const bunny = (id, f, base, ph, flip = false, s = RS, hopK = 1) => { const b = Math.abs(Math.sin(f * 0.22 + ph)) * hopK; return FX(id, 'rabbit', [base[0], base[1] + s * 0.4 + 0.08 * b, base[2]], 0, s, { o: { hop: q1(b), ears: q1(0.6 + 0.4 * Math.abs(Math.sin(f * 0.13 + ph))) }, flip }); };
// rabbit hopping from a to b over frames [t0, t1] with hop arcs every `per` frames
const hopper = (id, f, a, b, t0, t1, per = 10, flip = false, s = RS) => {
  const k = clamp((f - t0) / (t1 - t0)), p = ((f - t0) / per) % 1, arc = f > t0 && f < t1 ? Math.sin(Math.PI * p) : 0;
  const pos = L3(a, b, k); return FX(id, 'rabbit', [pos[0], pos[1] + s * 0.4 + 0.35 * arc, pos[2]], 0, s, { o: { hop: q1(arc), ears: 1 }, flip });
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const up = f >= BUN;
      A.push(nap(f, T0(0, 0, 2), { expr: up ? 'shock' : 'sly', cheer: up ? undefined : q1(0.6 + 0.4 * Math.sin(f * 0.12)), shrug: up ? q1(0.7 + 0.3 * Math.sin(f * 0.4)) : undefined, headTilt: up ? 6 * Math.sin(f * 0.35) : 3 * idle(f, 1) }));
      if (up) { const k = back(clamp((f - BUN) / 8)); push(bunny('rb0', f, T0(0.75, 0, 2.6), 0, true, RS * Math.max(0.05, k)));
        if (f < BUN + 14) push(FX('pf0', 'puff', T0(0.75, 0.3, 2.65), q1((f - BUN) / 14), 0.7));
        if (f < BUN + 16) push(FX('st', 'stars', T0(0.1, 2.45, 2.1), q1((f - BUN) / 16), 0.5)); }
      break;
    }
    case 'staff': {
      const w = sstep((f - 158) / 60), x = lerp(2.4, 0.85, w);
      A.push(nap(f, T0(-0.45, 0, 2), { expr: f >= PEACE ? 'grin' : 'neutral', point: f >= PEACE ? q1(0.7 + 0.2 * Math.sin(f * 0.2)) : undefined }));
      A.push(ber(f, T0(x, 0, 2.2), { mode: f > 158 && f < 218 ? 'stroll' : 'stand', phase: q2(((f - 158) / 16) % 1), paper: 1, expr: f >= PEACE ? 'grin' : 'smile', headTilt: f > 230 ? 5 * Math.sin(f * 0.18) : 3 * idle(f, 4) }, { flip: true }));
      break;
    }
    case 'cages': {
      CAGEX.forEach((cx, i) => { push(bunny('rb' + (2 * i), f, T0(cx - 0.18, 0.08, CAGEZ - 0.05), i * 1.3, i % 2 === 0, RS * 0.75, 0.5)); push(bunny('rb' + (2 * i + 1), f, T0(cx + 0.2, 0.08, CAGEZ - 0.12), i * 2.1 + 1, i % 2 === 1, RS * 0.7, 0.5)); });
      break;
    }
    case 'tame': {
      A.push(farmer(f, F0(0, 0, 0.2), { carrot: q1(0.6 + 0.4 * Math.sin(f * 0.2)), headTilt: 6 * Math.sin(f * 0.15) }));
      push(bunny('rb0', f, F0(-0.7, 0, 0.9), 0.3, false));
      push(bunny('rb1', f, F0(0.75, 0, 1.0), 1.9, true));
      push(hopper('rb2', f, F0(-1.8, 0, 1.6), F0(-0.25, 0, 1.4), 420, 470, 12, false));
      break;
    }
    case 'open': {
      CAGEX.forEach((cx, i) => { const t0 = OPEN0 + i * 5 + 8;
        [[-0.18, 0.4, 0], [0.2, 0.75, 1]].forEach(([dx, dz, j]) => { const id = 'rb' + (2 * i + j);
          if (f < t0) push(bunny(id, f, T0(cx + dx, 0.08, CAGEZ - 0.05 - 0.07 * j), i * 1.3 + j, (i + j) % 2 === 0, RS * 0.75, 0.5));
          else push(hopper(id, f, T0(cx + dx, 0.08, CAGEZ - 0.05), T0(cx + dx * 1.5, 0, CAGEZ + dz + 0.4), t0, t0 + 14 + j * 4, 9, (i + j) % 2 === 0, RS * 0.85)); }); });
      const nr = f >= NORUN;
      A.push(ber(f, T0(1.75, 0, -0.4), { expr: nr ? 'nervous' : 'smile', shrug: nr ? q1(0.6 + 0.3 * Math.sin(f * 0.3)) : undefined, headTilt: nr ? 6 * Math.sin(f * 0.25) : 3 * idle(f, 4) }, { flip: true }));
      if (nr && f < NORUN + 14) push(FX('pf1', 'puff', T0(3.4, 2.3, 0.7), q1((f - NORUN) / 14), 0.4));
      break;
    }
    case 'charge': {
      const sh = f >= 600;
      A.push(nap(f, T0(0.2, 0, 5.2), { expr: sh ? (f >= DINNER ? 'pained' : 'shock') : 'neutral', shrug: sh ? q1(0.7 + 0.3 * Math.sin(f * 0.5)) : undefined, headTilt: sh ? 7 * Math.sin(f * 0.4) : 3 * idle(f, 1) }));
      for (let i = 0; i < 9; i++) { const x0 = -1.6 + (i % 5) * 0.8 + 0.2 * R(i), z0 = -0.2 + Math.floor(i / 5) * 0.7 - R(i + 3) * 0.6, t0 = 576 + i * 3;
        const tx = 0.2 + (R(i + 7) - 0.5) * 1.6, tz = 4.1 + R(i + 9) * 0.5;
        push(hopper('rb' + i, f, T0(x0, 0, z0), T0(tx, 0, tz), t0, t0 + 60, 9 + (i % 3), x0 > 0.2)); }
      if (f >= DINNER && f < DINNER + 16) push(FX('st', 'stars', T0(0.5, 2.5, 5.2), q1((f - DINNER) / 16), 0.5));
      break;
    }
    case 'flee': {
      // run to the carriage door, then step up and in
      let pos, sc = 1, mode = 'march';
      const door = K0(0.15, 0, 1.45);
      if (f < CLIMB) { const k = sstep((f - 668) / 30); pos = L3(T0(3.2, 0, 1.9), door, k); if (f >= 698) mode = 'stand'; }
      else { const k = easeOut(clamp((f - CLIMB) / 14)); pos = [door[0], FLOOR * Math.sin(Math.PI / 2 * k) + 0.08 * Math.sin(Math.PI * k), lerp(door[2], CAR[2] - 0.1, k)]; sc = lerp(1, 0.82, k); mode = 'stand'; }
      A.push(nap(f, pos, { mode, phase: q2(((f - 668) / 10) % 1), expr: 'shock', tilt: f < CLIMB ? 8 : 0, headTilt: 6 * Math.sin(f * 0.5) }, { scale: sc, noBlob: f >= CLIMB }));
      for (let i = 0; i < 5; i++) push(hopper('rb' + i, f, T0(0.6 + i * 0.5 - R(i) * 0.4, 0, 2.4 + R(i + 2)), K0(-1.6 + i * 0.6, 0, 2.2 + 0.4 * R(i + 4)), 668 + i * 4, 735, 9 + (i % 3), true));
      break;
    }
    case 'twist': {
      const pop = f >= POP;
      A.push(nap(f, [CAR[0] - 0.12, FLOOR, CAR[2] - 0.1], { expr: f >= BUTTON_F ? 'shock' : 'nervous', headTilt: f >= BUTTON_F ? 8 * Math.sin(f * 0.5) : 5 * Math.sin(f * 0.18) }, { scale: 0.82, noBlob: true }));
      for (let i = 0; i < 7; i++) { const x = -1.5 + i * 0.5, z = 1.45 + 0.35 * ((i * 5) % 3) / 2; push(bunny('rb' + i, f, K0(x, 0, z), i * 1.7, i % 2 === 1)); }
      if (pop) { const k = back(clamp((f - POP) / 8)); push(bunny('rb9', f, K0(0.32, 1.72, 0.55), 0.4, true, RS * Math.max(0.05, k), 0.3)); if (f < POP + 14) push(FX('pf0', 'puff', K0(0.32, 1.9, 0.6), q1((f - POP) / 14), 0.5)); }
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('st', 'stars', K0(-0.15, 2.85, 0.6), q1((f - BUTTON_F) / 16), 0.45));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  farm: { az: -40, el: 35, sun: [1.0, 0.9, 0.74], sunI: 2.2, sky: '#6aa8d8', hor: '#f0e0c8', hemiSky: '#d8dcec', hemiGnd: '#b89868', hemiI: 1.2, fog: [90, 700], card: [1, 0.98, 0.95], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
