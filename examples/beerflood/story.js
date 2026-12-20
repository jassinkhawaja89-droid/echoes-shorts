// "The London Beer Flood" (St Giles, 17 Oct 1814) — pure functions of the frame number (30 fps).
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
export const TANK = [22, 0, -24], TANK_R = 5, TANK_H = 9;
export const SIDE = [[27, 0, -34.5, -1], [27, 0, -13.5, 1]]; // side vats (x, y, z, topple direction in z)
export const WALL_X = 11.5;
export const HOOP_Y = [1.4, 3.4, 5.4, 7.6], SLIP = 2;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 101, light: 'day' },
  { id: 'vat', a: 101, b: 248, light: 'day' },
  { id: 'hoop', a: 248, b: 344, light: 'day' },
  { id: 'burst', a: 344, b: 420, light: 'golden' },
  { id: 'smash', a: 420, b: 490, light: 'golden' },
  { id: 'wall', a: 490, b: 570, light: 'golden' },
  { id: 'street', a: 570, b: 652, light: 'golden' },
  { id: 'houses', a: 652, b: 708, light: 'golden' },
  { id: 'jury', a: 708, b: 794, light: 'dusk' },
  { id: 'tax', a: 794, b: 889, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[99, 5], [342, 6], [706, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const SLIP0 = 288, CLANG = 314, BURST = 398, SMASH1 = 440, SMASH2 = 452, WALL_HIT = 524, HOUSE1 = 664, HOUSE2 = 678, BUTTON_F = 864;
export const KICKS = [[CLANG, 0.4], [BURST, 1.0], [BURST + 8, 0.5], [SMASH1 + 10, 0.6], [SMASH2 + 10, 0.6], [WALL_HIT, 0.9], [HOUSE1, 0.6], [HOUSE2, 0.6], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const waveZ = (f) => { const s = shotAt(f).id; if (s === 'hook') return -9 + 0.03 * f; if (s === 'street') return -22 + 0.4 * (f - 570); if (s === 'houses') return -6 + 0.3 * (f - 652); return null; };
export const worldAt = (f) => {
  const s = shotAt(f).id, i = SHOTS.findIndex((x) => x.id === s);
  const hoop = s === 'hoop' ? easeIn((f - SLIP0) / (CLANG - SLIP0)) : i > 2 ? 1 : 0;
  const burst = s === 'burst' ? easeOut((f - BURST) / 22) : i > 3 ? 1 : 0;
  const flood = s === 'burst' ? clamp((f - BURST - 2) / 30) : i > 3 ? 1 : 0;
  const side1 = s === 'smash' ? easeIn(clamp((f - SMASH1) / 12)) : i > 4 ? 1 : 0;
  const side2 = s === 'smash' ? easeIn(clamp((f - SMASH2) / 12)) : i > 4 ? 1 : 0;
  const wall = s === 'wall' ? clamp((f - WALL_HIT) / 34) : i > 5 ? 1 : 0;
  const h1 = s === 'houses' ? easeOut(clamp((f - HOUSE1) / 14)) : i > 7 ? 1 : 0;
  const h2 = s === 'houses' ? easeOut(clamp((f - HOUSE2) / 14)) : i > 7 ? 1 : 0;
  return { shot: s, hoop, burst, flood, side1, side2, wall, h1, h2, waveZ: waveZ(f), mess: i > 7, streetWet: i > 7 };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
export const hoopY = (f) => { const w = worldAt(f); return HOOP_Y[SLIP] - (HOOP_Y[SLIP] - 0.12) * w.hoop; };

const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([0.6, 0.7, 9.5], [0, 3.4, -6], 50, -3), C([0.3, 1.0, 7.0], [0, 2.8, -5], 48, 2), sstep(t));
    case 'vat': return glide(C([15.2, 1.4, -4.5], [21, 6.0, -24], 48, -2), C([15.0, 11, 0.5], [22, 3.5, -24], 44, 0), sstep((f - 104) / 140));
    case 'hoop': { const hy = hoopY(f); const ly = f < SLIP0 ? 4.2 : 4.2 - 1.6 * clamp((f - SLIP0) / (CLANG - SLIP0));
      return creep(C([11.8, 2.2, -6], [18.4, ly, -20.5], 44, 0), 0.1 * sstep(t)); }
    case 'burst': return creep(C([-2, 16, -20], [22, 2.5, -24], 44, 0), 0.08 * sstep(t));
    case 'smash': return glide(C([24, 12, -63], [24, 2.5, -24], 46, 0), C([23, 13, -61], [24, 2.2, -25], 48, -2), sstep(t));
    case 'wall': return creep(C([-2.6, 2.0, -11], [11, 2.6, -25], 46, 0), 0.1 * sstep(t));
    case 'street': {
      const z = 20 + 0.1 * (f - 570), p = [-2.5, 2.2, z];
      const l1 = [0, 2.6, -10], l2 = [-6, 4.4, 10];
      const look = f < 600 ? l1 : f < 626 ? L3(l1, l2, sstep((f - 600) / 26)) : l2;
      return C(p, look, 46, 0);
    }
    case 'houses': return creep(C([-6, 9, 17], [10.5, 2.0, -1], 48, 0), 0.08 * sstep(t));
    case 'jury': return creep(C([-2.4, 1.7, 17.5], [0.6, 1.9, 10.5], 42, 0), 0.18 * sstep(t));
    case 'tax': { let c = creep(C([0.4, 1.6, 15.2], [0.2, 1.75, 9], 42, 0), 0.15 + 0.3 * sstep(t)); if (f >= BUTTON_F) c = { ...c, roll: 2 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'hoop': return [7, dist([17, hoopY(f), -23.5])];
    case 'jury': return [8, dist([0.4, 1.6, 10.5])];
    case 'tax': return [8, dist([0.2, 1.6, 9])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ vat: [18, 0, -20], hoop: TANK, burst: [14, 0, -18], smash: [18, 0, -22], wall: [8, 0, -22], houses: [6, 0, 2] }[shotAt(f).id] || [0, 0, 6]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, extra);
const runner = (f, id, who, pos, seed, expr = 'shock', flip = false, opts = {}) => P(id, who, [pos[0], pos[1] + 0.05 * Math.abs(Math.sin(f * 0.42 + seed)), pos[2]], { mode: 'march', phase: q1((f / 10 + seed * 0.3) % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 6 * Math.sin(f * 0.21 + seed), ...opts }, { flip, roll: 0.06 * Math.sin(f * 0.42 + seed) });
const walker = (f, id, who, pos, seed, expr = 'smile', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, extra);
const front = (f, d, dx, dy) => { const c = camRaw(f), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...fw); const n = fw.map((v) => v / L); const r = [-n[2], 0, n[0]]; const rl = Math.hypot(r[0], r[2]); return [c.pos[0] + n[0] * d + r[0] / rl * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + r[2] / rl * dx]; };
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const zf = waveZ(f);
      [['m1', -1.4, 2.6], ['lady', 0.6, 3.6], ['m2', 1.9, 1.4], ['kid', -0.3, 4.6]].forEach(([w, x, dz], i) => push(runner(f, 'h' + i, w, [x + 0.3 * Math.sin(f * 0.05 + i), 0, zf + 3.4 + dz + 0.02 * f], 5 + i, i === 3 ? 'nervous' : 'shock')));
      for (let i = 0; i < 4; i++) { const ph = ((f / 18) + i / 4) % 1; push(FX('sp' + i, 'splat', [-4 + i * 2.6, 4.6, zf + 1.6], q1(ph), 2.2, { seed: i + 1 })); }
      break;
    }
    case 'vat': {
      push(walker(f, 'vw', 'brewer', [15.8 + 0.006 * (f - 101), 0, -14.5], 13, 'smile'));
      push(stand(f, 'vc', 'clerk', [17.4, 0, -17.6], 15, 'smile', {}, { flip: true }));
      const yk = pop(f, 108, 170); if (yk > 0) push(FX('yr', 'year', front(f, 5.5, -0.55, 1.0), q1(yk), 1.3, { txt: '1814' }));
      const ck = pop(f, 178, 246); if (ck > 0) push(FX('ct', 'count', front(f, 6.5, 0, -0.9), q1(ck), 2.2, { txt: '1,000,000|PINTS OF BEER' }));
      break;
    }
    case 'hoop': {
      const expr = f < CLANG - 4 ? (f < SLIP0 ? 'neutral' : 'nervous') : 'shock';
      push(stand(f, 'hc', 'clerk', [13.6, 0, -11.3], 21, expr, { headTilt: f > SLIP0 ? -6 : 3 * idle(f, 2) }));
      if (f >= CLANG && f < CLANG + 18) push(FX('hst', 'stars', [17.8, 0.5, -18.6], q1((f - CLANG) / 18), 1.4));
      if (f >= CLANG && f < CLANG + 16) push(FX('hcl', 'clang', [16.8, 2.2, -16.4], q1((f - CLANG) / 16), 1.3));
      break;
    }
    case 'burst': {
      const ck = pop(f, 348, 384); if (ck > 0) push(FX('hr', 'count', front(f, 7, 0, 0.8), q1(ck), 2.4, { txt: 'ONE HOUR|LATER...' }));
      push(stand(f, 'bw1', 'brewer', [14.6, 0, -19.0], 51, f < BURST ? 'neutral' : 'shock', {}, { flip: true }));
      push(stand(f, 'bw2', 'brewer2', [14.2, 0, -30.0], 53, f < BURST + 2 ? 'smile' : 'shock'));
      if (f >= BURST) {
        const t = (f - BURST) / 18;
        if (t < 1) push(FX('bang', 'bang', [TANK[0] - TANK_R - 1, 4.5, -24], q1(t), 7));
        for (let i = 0; i < 3; i++) if (t < 1.2) push(FX('rv' + i, 'stars', [TANK[0] - TANK_R - 0.5, 2.5 + i * 2.2, -26 + i * 2], q1(clamp(t / 1.2)), 2.2));
        for (let i = 0; i < 3; i++) { const ph = ((f - BURST) / 14 + i / 3) % 1; push(FX('ss' + i, 'splat', [TANK[0] - TANK_R - 2.5 - i * 1.5, 2.5, -26 + i * 2], q1(ph), 3.5, { seed: i + 4 })); }
      }
      break;
    }
    case 'smash': {
      for (const [k, F0, sv] of [[1, SMASH1, SIDE[0]], [2, SMASH2, SIDE[1]]]) {
        const t = (f - F0 - 10) / 18;
        if (t > 0 && t < 1) { push(FX('sst' + k, 'stars', [sv[0] - 3, 1.5, sv[2] + sv[3] * 4], q1(t), 2.6)); push(FX('ssm' + k, 'smoke', [sv[0] - 3.5, 1, sv[2] + sv[3] * 4.5], q1(t), 4.5, { seed: k + 2, col: '#e8dcb8' })); }
        for (let i = 0; i < 2; i++) { const ph = ((f - F0) / 14 + i / 2) % 1; if (f > F0 + 8) push(FX('ssp' + k + i, 'splat', [sv[0] - 4 - i * 1.5, 2.0, sv[2] + sv[3] * (3 + i)], q1(ph), 3, { seed: k * 3 + i })); }
      }
      break;
    }
    case 'wall': {
      const run = clamp((f - WALL_HIT - 4) / 30);
      push(stand(f, 'wa', 'lady2', [5.2 - 4 * run, 0, -19.5 + 2 * run], 61, f < WALL_HIT ? 'smile' : 'shock', {}, { flip: f >= WALL_HIT }));
      push(f < WALL_HIT ? walker(f, 'wb', 'm3', [4.6, 0, -24 + 0.01 * (f - 490)], 63, 'neutral') : runner(f, 'wb', 'm3', [4.6 - 5 * run, 0, -24 + 3 * run], 63, 'shock', true));
      if (f >= WALL_HIT) { const t = (f - WALL_HIT) / 20; if (t < 1) { push(FX('wsm', 'smoke', [WALL_X - 1, 2.5, -24], q1(t), 7, { seed: 5, col: '#c89a6a' })); push(FX('wst', 'stars', [WALL_X - 1.5, 3.5, -22.5], q1(t), 3)); } }
      for (let i = 0; i < 4; i++) { const ph = ((f - WALL_HIT) / 15 + i / 4) % 1; if (f > WALL_HIT + 6) push(FX('wsp' + i, 'splat', [WALL_X - 4 - i * 1.2, 2.6, -27 + i * 2.2], q1(ph), 3, { seed: i + 7 })); }
      break;
    }
    case 'street': {
      const zf = waveZ(f);
      [['m1', -1.2, 15.5], ['lady', 1.0, 17], ['m2', 2.4, 14.5]].forEach(([w, x, dz], i) => { const out = clamp((f - 612) / 40); push(runner(f, 'r' + i, w, [x + (i === 0 ? -4.5 : 4.5) * out, 0, zf + dz], 61 + i, 'shock')); });
      for (let i = 0; i < 5; i++) { const ph = ((f / 16) + i / 5) % 1; push(FX('wsp' + i, 'splat', [-5 + i * 3.6, 4.7, zf + 1.8], q1(ph), 2.4, { seed: i + 1 })); }
      break;
    }
    case 'houses': {
      for (const [k, F0, z] of [[1, HOUSE1, -3], [2, HOUSE2, 4]]) { const t = (f - F0) / 20; if (t > 0 && t < 1) { push(FX('hb' + k, 'smoke', [9.5, 3, z], q1(t), 7, { seed: 3 + k, col: '#c8b48a' })); push(FX('hs' + k, 'stars', [9, 5.5, z], q1(t), 3)); } }
      for (let i = 0; i < 4; i++) { const ph = ((f / 16) + i / 4) % 1; push(FX('hsp' + i, 'splat', [-3 + i * 3.6, 4.5, waveZ(f) + 1.8], q1(ph), 2.4, { seed: i + 3 })); }
      break;
    }
    case 'jury': {
      const vk = pop(f, 748, 792);
      push(stand(f, 'jf', 'foreman', [0.2, 0.06, 10.6], 71, f < 752 ? 'stern' : 'sly', { paperUp: f > 740 ? 1 : clamp((f - 724) / 16) }));
      push(stand(f, 'j1', 'm1', [-1.2, 0.06, 11.8], 73, f < 760 ? 'neutral' : 'shock', { shrug: f > 762 ? 1 : 0 }, { flip: true }));
      push(stand(f, 'j2', 'lady', [1.5, 0.06, 12.2], 75, f < 764 ? 'nervous' : 'shock'));
      if (vk > 0) push(FX('vd', 'count', front(f, 4.2, 0, 0.75), q1(vk), 1.6, { txt: 'ACT OF GOD|THE JURY DECIDED' }));
      break;
    }
    case 'tax': {
      const expr = f < 820 ? 'smile' : f < BUTTON_F ? 'grin' : 'laugh';
      push(stand(f, 'ow', 'owner', [0.2, 0, 9], 81, expr, { paperUp: clamp((f - 812) / 12), headTilt: f > 830 ? 6 * Math.sin(f * 0.3) : 4 * idle(f, 8) }));
      const tk = pop(f, 822, 889); if (tk > 0) push(FX('tx', 'count', front(f, 4.6, 0, 0.95), q1(tk), 1.55, { txt: 'BEER TAX|REFUNDED' }));
      for (let i = 0; i < 7; i++) { const t0 = 836 + i * 4, ph = (f - t0) / 26; if (ph > 0 && ph < 1) push(FX('co' + i, 'coin', [-0.9 + R(i) * 2.2, 3.2 - 3.0 * ph * ph, 9.4 + R(i + 3) * 0.4], q1((f * 0.25 + i) % 1), 0.32)); }
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('bst', 'stars', [0.85, 1.95, 9.2], q1((f - BUTTON_F) / 16), 1.1));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 25, sun: [1.0, 0.82, 0.6], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
  dusk: { az: -50, el: 18, sun: [0.9, 0.82, 0.78], sunI: 1.9, sky: '#5a6478', hor: '#b0a8a8', hemiSky: '#9aa0b0', hemiGnd: '#5a4a40', hemiI: 1.1, fog: [50, 400], card: [0.86, 0.86, 0.9], sat: 0.85, gain: 0.98, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
