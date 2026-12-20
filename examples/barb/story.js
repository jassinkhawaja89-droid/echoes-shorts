// "The submarine that sank a train" (USS Barb, Karafuto, night of 22-23 July 1945) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 892;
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

// ---------- layout: sea at z < 0, beach z 0..12, railway along x at z = RZ, hills behind ----------
export const RZ = 16, NCAR = 6, CAR_L = 8.6, LOCO_OFF = 8.8;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 134, light: 'dusk' },
  { id: 'prowl', a: 134, b: 251, light: 'dusk' },
  { id: 'row', a: 251, b: 366, light: 'night' },
  { id: 'bury', a: 366, b: 486, light: 'night' },
  { id: 'trigger', a: 486, b: 566, light: 'night' },
  { id: 'back', a: 566, b: 662, light: 'night' },
  { id: 'boom', a: 662, b: 696, light: 'night' },
  { id: 'pile', a: 696, b: 779, light: 'night' },
  { id: 'end', a: 779, b: 892, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[249, 5], [668, 4]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const BOOM = 669, BUTTON_F = 866;
export const KICKS = [[BOOM, 1.2], [BOOM + 7, 0.7], [706, 0.5], [722, 0.5], [738, 0.5], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// train: loco centre x; cars behind it
export const locoX = (f) => { const s = shotAt(f).id; if (s === 'hook') return -8 + 0.12 * f; return 0.9 * (Math.min(f, BOOM) - BOOM); };
const pileT = (f, i) => clamp((f - BOOM - 4 - i * 7) / 10);
export const trainAt = (f) => {
  const s = shotAt(f).id, lx = locoX(f), out = { loco: [lx, 0, 0, 0, 0], cars: [] };
  const after = f >= BOOM && s !== 'hook';
  if (after) { const t = clamp((f - BOOM) / 26); out.loco = [lx + 3 * easeOut(t), 4.5 * Math.sin(Math.PI * t) + 0.6 * easeOut(t), -0.5 * easeOut(t), 0.35 * easeOut(t), 1.2 * easeOut(t)]; } // x, y, rotZ, rotX, z shift
  for (let i = 0; i < NCAR; i++) {
    const run = lx - LOCO_OFF - i * CAR_L;
    if (!after) { out.cars.push([run, 0, 0, 0, 0]); continue; }
    const k = back(pileT(f, i), 1.2), tgt = -3.6 - i * 4.4;
    const moving = run + 0.9 * Math.min(f - BOOM, 4 + i * 7);
    out.cars.push([lerp(moving, tgt, k), (i % 2 ? 2.2 : 0.7) * k, (i % 2 ? -0.55 : 0.45) * k, (i % 2 ? 0.12 : -0.1) * k, (i % 2 ? -0.6 : 0.5) * k]);
  }
  return out;
};
export const subAt = (f) => { const s = shotAt(f).id; if (s === 'hook') return [-10 + 0.04 * f, -34]; if (s === 'prowl') return [-30 + 0.11 * (f - 134), -36]; if (s === 'end') return [-6 + 0.03 * (f - 779), -36]; return [-8, -60]; };
const boatsAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'row') { const t = (f - 251) / 115; return [[-3.2, -18 + 14 * t], [3.0, -20 + 14 * t]]; }
  if (s === 'back' || s === 'boom' || s === 'pile') { const t = (f - 566) / 96; return [[-2.6, -5 - 9 * t], [2.8, -3.5 - 9 * t]]; }
  return null;
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  return { shot: s, train: trainAt(f), sub: subAt(f), boats: boatsAt(f), charge: s === 'bury' ? clamp((f - 420) / 20) : ['trigger', 'back'].includes(s) ? 1 : 0, crater: f >= BOOM && s !== 'hook' && s !== 'end', f };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });

const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([-4, 7.5, 34], [-2, 2.2, -24], 46, -2), C([2, 8.5, 31], [0, 1.8, -24], 44, 1), sstep(t));
    case 'prowl': { const sx = subAt(f)[0]; return glide(C([sx - 12, 1.6, -22], [sx + 2, 3, -36], 46, 0), C([sx - 4, 2.2, -21], [sx + 4, 3.4, -36], 44, -1), sstep(t)); }
    case 'row': return glide(C([0, 2.4, -28], [0, 1.2, 4], 46, 0), C([0.5, 2.0, -16], [0, 1.4, 8], 44, 1), sstep(t));
    case 'bury': return creep(C([-1.6, 1.9, RZ + 7.2], [-0.6, 0.9, RZ], 44, 0), 0.12 * sstep(t));
    case 'trigger': return creep(C([1.2, 1.2, RZ + 3.2], [0, 0.35, RZ + 0.2], 44, 0), 0.25 * sstep(t));
    case 'back': return glide(C([1.5, 2.2, -19], [-1, 1.2, 0], 46, 0), C([1, 2.4, -21], [-9, 2.4, 14], 44, 0), sstep((f - 580) / 70));
    case 'boom': return C([-3, 5, RZ + 24], [0, 3.5, RZ], 48, 0);
    case 'pile': return creep(C([-6, 6.5, RZ + 25], [-10, 2.5, RZ], 48, 0), 0.1 * sstep(t));
    case 'end': { const sx = subAt(f)[0]; let c = creep(C([sx - 5.2, 3.2, -20], [sx - 0.6, 4.4, -36], 44, 0), 0.12 * sstep(t)); if (f >= BUTTON_F) c = { ...c, roll: 2 * easeOut((f - BUTTON_F) / 10) }; return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'bury': return [8, dist([0.2, 1.0, RZ + 0.6])];
    case 'trigger': return [8, dist([0, 0.35, RZ + 0.3])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; if (s === 'prowl' || s === 'end') { const [x, z] = subAt(f); return [x, 0, z]; } if (s === 'row' || s === 'back') return [0, 0, -6]; if (s === 'pile' || s === 'boom') return [-8, 0, RZ]; return [0, 0, RZ - 4]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, extra);
const sit = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'sit', expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, { noBlob: true, ...extra });
const front = (f, d, dx, dy) => { const c = camRaw(f), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...fw); const n = fw.map((v) => v / L); const r = [-n[2], 0, n[0]]; const rl = Math.hypot(r[0], r[2]); return [c.pos[0] + n[0] * d + r[0] / rl * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + r[2] / rl * dx]; };
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
export const TOWER_Y = 4.1; // standing height on the conning tower

const boatCrew = (f, A, rowDir = 1) => {
  const b = boatsAt(f); if (!b) return;
  b.forEach(([x, z], bi) => { for (let k = 0; k < 4; k++) { const ph = Math.sin(f * 0.22 + bi); A.push(sit(f, `b${bi}${k}`, k === 0 && bi === 0 ? 'cdr' : 'sailor' + ((bi * 4 + k) % 3), [x - 1.05 + k * 0.7, 0.02 + 0.04 * Math.sin(f * 0.1 + bi), z + 0.05 * k], 30 + bi * 4 + k, k % 2 ? 'stern' : 'neutral', { row: q1(ph * rowDir) })); } });
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const yk = pop(f, 20, 100); if (yk > 0) push(FX('yr', 'year', front(f, 6, -0.6, 1.4), q1(yk), 1.3, { txt: '1945' }));
      const [sx, sz] = subAt(f); push(stand(f, 'hk1', 'cdr', [sx + 1.6, TOWER_Y, sz + 0.2], 3, 'sly', { bino: 1 }, { noBlob: true, scale: 1.6 }));
      push(FX('hl', 'glow', [locoX(f) + 4.6, 2.2, RZ + 1.4], q1((f * 0.2) % 1), 2.4));
      break;
    }
    case 'prowl': {
      const [sx, sz] = subAt(f);
      push(stand(f, 'pc', 'cdr', [sx + 0.9, TOWER_Y, sz + 0.5], 11, f < 200 ? 'neutral' : 'sly', { bino: f < 200 ? 1 : 0 }, { noBlob: true }));
      push(stand(f, 'ps', 'sailor0', [sx + 2.3, TOWER_Y, sz + 0.3], 13, 'neutral', {}, { noBlob: true, flip: true }));
      break;
    }
    case 'row': {
      boatCrew(f, A);
      const mk = pop(f, 256, 366); if (mk > 0) push(FX('moon', 'moon', [10, 16, 40], 0, 9 * mk));
      const ck = pop(f, 258, 312); if (ck > 0) push(FX('mid', 'clock', front(f, 6, 0.6, 1.5), q1(ck), 1.5));
      for (let i = 0; i < 4; i++) { const ph = ((f / 14) + i / 4) % 1; const b = boatsAt(f)[i % 2]; push(FX('rs' + i, 'splash', [b[0] + (i < 2 ? -1.6 : 1.6), 0.3, b[1] + 0.4], q1(ph), 0.9, { seed: i })); }
      break;
    }
    case 'bury': {
      const dig = Math.sin(f * 0.3);
      push(stand(f, 'd1', 'sailor1', [-1.25, 0.4, RZ + 1.6], 41, 'stern', { shovel: q1(dig) }));
      push(stand(f, 'd2', 'sailor2', [-0.05, 0.4, RZ + 1.5], 43, f < 430 ? 'neutral' : 'sly', { box: f < 424 ? 1 : 0 }));
      push(stand(f, 'd3', 'cdr', [-1.9, 0.4, RZ - 0.9], 45, 'nervous', { bino: 1 }));
      for (let i = 0; i < 3; i++) { const ph = ((f / 12) + i / 3) % 1; push(FX('dt' + i, 'dirt', [-0.6 + i * 0.2, 0.5, RZ + 1.0], q1(ph), 0.8, { seed: i })); }
      break;
    }
    case 'trigger': {
      const tk = pop(f, 500, 566); if (tk > 0) push(FX('tg', 'trigger', front(f, 3.4, 0, 0.72), q1(clamp((f - 506) / 40)), 1.2 * tk));
      break;
    }
    case 'back': {
      boatCrew(f, A, -1);
      for (let i = 0; i < 4; i++) { const ph = ((f / 14) + i / 4) % 1; const b = boatsAt(f)[i % 2]; push(FX('rs' + i, 'splash', [b[0] + (i < 2 ? -1.6 : 1.6), 0.3, b[1] - 0.4], q1(ph), 0.9, { seed: i })); }
      push(FX('hl', 'glow', [locoX(f) + 4.6, 2.2, RZ + 1.4], q1((f * 0.2) % 1), 3.2));
      push(FX('moon', 'moon', [14, 16, 60], 0, 8));
      break;
    }
    case 'boom': {
      const t = (f - BOOM) / 20;
      if (f < BOOM) push(FX('hl', 'glow', [locoX(f) + 4.6, 2.2, RZ + 1.4], 0.5, 3.2));
      if (t >= 0 && t < 1) push(FX('bang', 'bang', [0, 4, RZ + 1.5], q1(t), 12));
      if (t >= 0) push(FX('bw', 'boomword', front(f, 9, 0, 2.6), q1(clamp(t * 1.4)), 4.4));
      for (let i = 0; i < 3; i++) { const tt = (f - BOOM - 2 - i * 5) / 26; if (tt > 0 && tt < 1) push(FX('sm' + i, 'smoke', [-2 + i * 2.5, 2 + i, RZ - 1 - i], q1(tt), 8, { seed: i + 2 })); }
      break;
    }
    case 'pile': {
      for (let i = 0; i < NCAR; i++) { const t0 = BOOM + 14 + i * 7, tt = (f - t0) / 16; if (tt > 0 && tt < 1) push(FX('ps' + i, 'stars', [-3.6 - i * 4.4, 3.5 + (i % 2) * 1.5, RZ + 2], q1(tt), 2.6)); }
      for (let i = 0; i < 2; i++) { const tt = (f - 696 + i * 10) / 60; if (tt > 0 && tt < 1) push(FX('psm' + i, 'smoke', [-4 - i * 10, 3 + i, RZ - 2], q1(tt), 9, { seed: i + 5 })); }
      const dk = pop(f, 714, 779); if (dk > 0) push(FX('dom', 'count', front(f, 9, 0, 3.4), q1(dk), 3.2, { txt: 'CRASH!|LIKE DOMINOES' }));
      break;
    }
    case 'end': {
      const [sx, sz] = subAt(f);
      ['sailor0', 'cdr', 'sailor1', 'sailor2'].forEach((w, i) => push(stand(f, 'e' + i, w, [sx - 0.9 + i * 0.9, TOWER_Y, sz + 0.4 + (i % 2) * 0.2], 50 + i, i === 1 ? (f < BUTTON_F ? 'grin' : 'wink') : 'laugh', { cheer: q1(0.5 + 0.5 * Math.sin(f * 0.25 + i)) }, { noBlob: true })));
      const ck = pop(f, 790, 892); if (ck > 0) push(FX('only', 'count', front(f, 8, 0, 2.5), q1(ck), 2.5, { txt: 'ONLY ONE|TRAIN SUNK BY A SUB' }));
      push(FX('flag', 'flag', [sx + 2.1, TOWER_Y + 3.2, sz], q1((f * 0.08) % 1), 2.0));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('bst', 'stars', [sx + 0.4, TOWER_Y + 2.2, sz + 0.6], q1((f - BUTTON_F) / 16), 1.6));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  dusk: { az: -60, el: 16, sun: [1.0, 0.74, 0.58], sunI: 2.0, sky: '#3a4a7a', hor: '#e8a07a', hemiSky: '#9aa0c8', hemiGnd: '#5a4a40', hemiI: 1.15, fog: [80, 700], card: [0.95, 0.9, 0.9], sat: 1.05, gain: 1.0, sunDisc: 0 },
  night: { az: -30, el: 40, sun: [0.62, 0.7, 1.0], sunI: 1.3, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5868a8', hemiGnd: '#2a2a3a', hemiI: 1.15, fog: [90, 600], card: [0.84, 0.88, 1.0], sat: 0.98, gain: 1.08, sunDisc: 0 },
  dawn: { az: 60, el: 18, sun: [1.0, 0.82, 0.62], sunI: 2.3, sky: '#6a9ad8', hor: '#f4c8a0', hemiSky: '#e0d0c0', hemiGnd: '#6a6a60', hemiI: 1.15, fog: [80, 700], card: [1, 0.96, 0.9], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
