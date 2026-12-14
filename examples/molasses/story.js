// "The Great Molasses Flood" (Boston, 1919) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 877;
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
export const TANK = [22, 0, -24], TANK_R = 9, TANK_H = 14;
const WALL_X = TANK[0] - TANK_R; // street-facing side of the tank

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 114, light: 'day' },
  { id: 'tank', a: 114, b: 276, light: 'day' },
  { id: 'leak', a: 276, b: 336, light: 'day' },
  { id: 'buckets', a: 336, b: 416, light: 'day' },
  { id: 'paint', a: 416, b: 512, light: 'day' },
  { id: 'burst', a: 512, b: 588, light: 'day' },
  { id: 'wave', a: 588, b: 701, light: 'day' },
  { id: 'lost', a: 701, b: 768, light: 'dusk' },
  { id: 'smell', a: 768, b: 877, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[112, 5], [699, 5], [766, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI)); } return v; };
export const BURST = 560, HOUSE_HIT = 640, EL_HIT = 646, BUTTON_F = 846;
export const KICKS = [[BURST, 1.0], [BURST + 8, 0.5], [HOUSE_HIT + 4, 0.7], [EL_HIT + 6, 0.7], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const paintY = (f) => 0.35 + 10.2 * sstep((f - 420) / 80);
export const waveZ = (f) => { const s = shotAt(f).id; if (s === 'hook') return -9 + 0.03 * f; if (s === 'wave') return -26 + 0.52 * (f - 588); return null; };
export const worldAt = (f) => {
  const s = shotAt(f).id, i = SHOTS.findIndex((x) => x.id === s);
  const coat = i < 4 ? 0 : s === 'paint' ? clamp((paintY(f) + 0.9) / TANK_H) : 1;
  const burst = s === 'burst' ? easeOut((f - BURST) / 22) : i > 5 ? 1 : 0;
  const flood = s === 'burst' ? clamp((f - BURST - 2) / 30) : i > 5 ? 1 : 0;
  const zf = waveZ(f);
  const house = s === 'wave' ? easeOut(clamp((zf - 1) / 5)) : s === 'lost' ? 1 : 0;
  const el = s === 'wave' ? back(clamp((f - EL_HIT) / 12), 1.2) : s === 'lost' ? 1 : 0;
  return { shot: s, coat, burst, flood, waveZ: zf, house, el, mess: s === 'lost', later: s === 'smell', plank: s === 'paint' ? paintY(f) : null };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });

const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([0.6, 0.7, 9.5], [0, 3.4, -6], 50, -3), C([0.3, 1.0, 7.0], [0, 2.8, -5], 48, 2), sstep(t));
    case 'tank': return glide(C([9, 1.7, -6], [20, 9, -24], 46, 0), C([12, 20, 14], [24, 5, -26], 44, -1), sstep((f - 118) / 150));
    case 'leak': return creep(C([7.4, 1.9, -20.6], [13, 2.1, -23.9], 42, 0), 0.16 * sstep(t));
    case 'buckets': return creep(C([6.6, 1.55, -20.0], [12.3, 1.3, -24.0], 42, 1), 0.15 * sstep(t));
    case 'paint': {
      const py = paintY(f), a = C([6.9, py + 1.0, -21.4], [WALL_X - 0.6, py + 1.1, -24], 44, 0);
      return f < 488 ? a : glide(a, C([-2, 7, -4], [19, 7, -24], 44, 0), sstep((f - 488) / 22));
    }
    case 'burst': return creep(C([-2, 14, 14], [18, 5, -24], 44, 0), 0.08 * sstep(t));
    case 'wave': {
      const z = 22 + 0.12 * (f - 588), p = [-2.5, 2.2, z];
      const l1 = [0, 2.6, -10], l2 = [8, 3.2, 4], l3 = [5.5, 5.2, 7];
      const look = f < 618 ? l1 : f < 642 ? L3(l1, l2, sstep((f - 618) / 22)) : f < 668 ? l2 : L3(l2, [2, 3.4, 20], sstep((f - 668) / 26));
      return C(p, look, 46, f > 640 ? 2 : 0);
    }
    case 'lost': return creep(C([-2.6, 2.3, 20], [2.2, 2.4, 3], 44, 0), 0.14 * sstep(t));
    case 'smell': { let c = creep(C([0.5, 1.55, 13.6], [0.2, 1.3, 8], 42, 0), 0.2 + 0.35 * sstep((f - 768) / 90)); if (f >= BUTTON_F) c = { ...c, roll: 2 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'leak': return [8, dist([12.6, 2.4, -23.6])];
    case 'buckets': return [8, dist([12.2, 1.2, -23.6])];
    case 'paint': return f < 488 ? [8, dist([12.2, paintY(f) + 1.2, -24])] : [0, 10];
    case 'smell': return [8, dist([0.3, 1.6, 8])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ tank: [16, 0, -18], leak: TANK, buckets: TANK, paint: TANK, burst: [10, 0, -16] }[shotAt(f).id] || [0, 0, 0]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, extra);
const runner = (f, id, who, pos, seed, expr = 'shock', flip = false, opts = {}) => P(id, who, [pos[0], pos[1] + 0.05 * Math.abs(Math.sin(f * 0.42 + seed)), pos[2]], { mode: 'march', phase: q1((f / 10 + seed * 0.3) % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 6 * Math.sin(f * 0.21 + seed), ...opts }, { flip, roll: 0.06 * Math.sin(f * 0.42 + seed) });
const walker = (f, id, who, pos, seed, expr = 'smile', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), headTilt: 4 * idle(f, seed), ...opts }, extra);
// a card held in front of the camera: d metres ahead, dx right, dy up
const front = (f, d, dx, dy) => { const c = camRaw(f), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...fw); const n = fw.map((v) => v / L); const r = [-n[2], 0, n[0]]; const rl = Math.hypot(r[0], r[2]); return [c.pos[0] + n[0] * d + r[0] / rl * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + r[2] / rl * dx]; };
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
// molasses streak down the wall + drips falling from it into a bucket at height yb
const STREAKS = [[-23.55, 2.45], [-24.6, 2.6]];
const streaks = (f, A, t0, grow = 30) => STREAKS.forEach(([z, y], i) => { const t = clamp((f - t0 - i * 8) / grow); if (t > 0) A.push(FX('sk' + i, 'streak', [WALL_X - 0.12, y, z], q1(t), 0.7)); });
const drips = (f, A, yb = 0.05, t0 = 290) => STREAKS.forEach(([z, y], i) => { for (let k = 0; k < 3; k++) { const ph = ((f - t0) / 16 + k / 3 + i * 0.17) % 1; if (f < t0 + 8 * i) continue; const y0 = y - 1.5; A.push(FX('dp' + i + k, 'drip', [WALL_X - 0.14, y0 - (y0 - yb) * ph * ph, z], q1(ph), 0.22)); } });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const zf = waveZ(f);
      [['w1', -1.4, 2.6], ['lady', 0.6, 3.6], ['w3', 1.9, 1.4], ['kid', -0.3, 4.6]].forEach(([w, x, dz], i) => push(runner(f, 'h' + i, w, [x + 0.3 * Math.sin(f * 0.05 + i), 0, zf + 3.4 + dz + 0.02 * f], 5 + i, i === 3 ? 'nervous' : 'shock')));
      for (let i = 0; i < 4; i++) { const ph = ((f / 18) + i / 4) % 1; push(FX('sp' + i, 'splat', [-4 + i * 2.6, 4.6, zf + 1.6], q1(ph), 2.2, { seed: i + 1 })); }
      break;
    }
    case 'tank': {
      push(walker(f, 'tw1', 'w2', [10.5, 0, -14 + 0.02 * (f - 114)], 13, 'neutral'));
      const yk = pop(f, 122, 196); if (yk > 0) push(FX('yr', 'year', front(f, 5.5, -0.55, 1.0), q1(yk), 1.3, { txt: '1919' }));
      const ck = pop(f, 204, 276); if (ck > 0) push(FX('ct', 'count', front(f, 6.5, 0, -0.9), q1(ck), 2.2, { txt: '2,000,000|GALLONS OF MOLASSES' }));
      break;
    }
    case 'leak': {
      streaks(f, A, 282); drips(f, A, 0.05, 300);
      push(stand(f, 'lw', 'w1', [11.2, 0, -22.6], 21, f < 296 ? 'neutral' : f < 314 ? 'shock' : 'nervous', { headTilt: f > 296 ? -6 : 3 * idle(f, 2) }));
      break;
    }
    case 'buckets': {
      streaks(f, A, 0, 1);
      push(stand(f, 'bl', 'lady', [12.0, 0, -23.95], 31, f < 380 ? 'smile' : 'smile_closed', { bucket: 1 }));
      push(stand(f, 'bk', 'kid', [11.85, 0, -25.0], 33, f < 362 ? 'grin' : 'lick', { bucket: 1 }));
      push(walker(f, 'bw', 'w4', [10.6, 0, -22.4 + 0.004 * (f - 336)], 35, 'grin', { bucket: 0.5 }));
      break;
    }
    case 'paint': {
      const py = paintY(f);
      push(stand(f, 'pp', 'painter', [WALL_X - 0.55, py + 0.06, -24.1], 41, 'whistle', { brush: q1(0.5 + 0.5 * Math.sin(f * 0.35)) }, { noBlob: true }));
      push(stand(f, 'pb', 'w3', [8.6, 0, -18.5], 43, f < 470 ? 'neutral' : 'sly'));
      break;
    }
    case 'burst': {
      const ck = pop(f, 516, 550); if (ck > 0) push(FX('cal', 'calendar', front(f, 6, 0, 0.6), 0, 1.6 * ck, { day: 15, month: 'JAN', year: '1919', mark: q1(clamp((f - 526) / 14)) }));
      push(stand(f, 'bs', 'w2', [1.2, 0, -10.5], 51, f < BURST ? 'neutral' : 'shock', {}, { flip: true }));
      push(stand(f, 'bs2', 'lady2', [3.0, 0, -13.5], 53, f < BURST + 2 ? 'smile' : 'shock'));
      if (f >= BURST) {
        const t = (f - BURST) / 18;
        if (t < 1) push(FX('bang', 'bang', [WALL_X - 1, 6, -24], q1(t), 9));
        for (let i = 0; i < 4; i++) if (t < 1.2) push(FX('rv' + i, 'stars', [WALL_X - 0.5, 3 + i * 2.6, -27 + i * 2.2], q1(clamp(t / 1.2)), 2.4));
        for (let i = 0; i < 3; i++) { const tt = (f - BURST - 4 - i * 6) / 22; if (tt > 0 && tt < 1) push(FX('sm' + i, 'smoke', [WALL_X - 4 - i * 2, 2 + i, -22 - i * 2], q1(tt), 6, { seed: i + 2, col: '#b89878' })); }
        for (let i = 0; i < 3; i++) { const ph = ((f - BURST) / 14 + i / 3) % 1; push(FX('ss' + i, 'splat', [WALL_X - 5 - i * 2.5, 2.5, -25 + i * 2], q1(ph), 4, { seed: i + 4 })); }
      }
      break;
    }
    case 'wave': {
      const zf = waveZ(f);
      [['w1', -1.2, 6.5], ['lady2', 1.0, 8], ['w4', 2.4, 5.5]].forEach(([w, x, dz], i) => { const out = clamp((f - 612) / 40); push(runner(f, 'r' + i, w, [x + (i === 0 ? -5 : 5) * out, 0, zf + dz], 61 + i, 'shock')); });
      for (let i = 0; i < 5; i++) { const ph = ((f / 16) + i / 5) % 1; push(FX('wsp' + i, 'splat', [-5 + i * 3.6, 4.7, zf + 1.8], q1(ph), 2.4, { seed: i + 1 })); }
      if (f >= HOUSE_HIT) { const t = (f - HOUSE_HIT) / 20; if (t < 1) { push(FX('hb', 'smoke', [9.5, 3, 4], q1(t), 7, { seed: 3, col: '#c8b48a' })); push(FX('hs', 'stars', [9, 6, 3], q1(t), 3)); } }
      if (f >= EL_HIT) { const t = (f - EL_HIT) / 18; if (t < 1) push(FX('es', 'stars', [4.6, 6.5, 8], q1(t), 3)); }
      break;
    }
    case 'lost': {
      push(stand(f, 'm1', 'w1_bare', [-0.7, 0.06, 11.6], 71, 'neutral', { capInHand: 1, headTilt: -7, blink: f > 735 ? 1 : blinkAt(f, 71) }));
      push(stand(f, 'm2', 'lady', [0.6, 0.06, 12.4], 73, 'neutral', { headTilt: -6 }));
      push(stand(f, 'm3', 'w3_bare', [1.9, 0.06, 11.2], 75, 'neutral', { headTilt: -5 }, { flip: true }));
      break;
    }
    case 'smell': {
      const k = sstep((f - 768) / 30), stop = f > 798;
      const pos = [-2.2 + 2.5 * k, 0, 8];
      const expr = f < 800 ? 'smile' : f < 812 ? 'neutral' : f < BUTTON_F ? 'smile_closed' : 'grin';
      push(stop ? stand(f, 'sm', 'later', pos, 81, expr, { headTilt: f > 806 && f < BUTTON_F ? 9 + 2 * Math.sin(f * 0.5) : 4 * idle(f, 8) }) : walker(f, 'sm', 'later', pos, 81, expr));
      for (let i = 0; i < 3; i++) { const t0 = 786 + i * 7, ph = ((f - t0) / 40) % 1; if (f > t0) push(FX('sl' + i, 'smell', [[-0.45, 1.05, 0.3][i], 1.2 + 0.7 * ph, [7.7, 7.7, 7.4][i]], q1(ph), 0.55)); }
      push(walker(f, 'sk', 'kid2', [3.6 - 0.025 * (f - 768), 0, 2.5], 83, 'grin', {}, { flip: true }));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('bst', 'stars', [0.3, 2.35, 8.1], q1((f - BUTTON_F) / 16), 1.1));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 30, el: 50, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 25, sun: [1.0, 0.82, 0.6], sunI: 2.3, sky: '#d89a68', hor: '#f4d2a4', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [60, 500], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
  dusk: { az: -50, el: 18, sun: [0.9, 0.82, 0.78], sunI: 1.9, sky: '#5a6478', hor: '#b0a8a8', hemiSky: '#9aa0b0', hemiGnd: '#5a4a40', hemiI: 1.1, fog: [50, 400], card: [0.86, 0.86, 0.9], sat: 0.8, gain: 0.98, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
