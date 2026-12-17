// "Sudan has more pyramids than Egypt" (Kush / Meroe; Ferlini 1830s) - pure functions of the frame number (30 fps).
export const FPS = 30, N = 887;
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
export const G = [0, 0, 600];            // Giza viewpoint (look +z)
export const SMALL = [0.95, 0, 2.4];     // small pyramid the treasure hunter attacks
export const HUN = [-0.2, 0, 4.0];
const g3 = (x, y, z) => [G[0] + x, y, G[2] + z];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 122, light: 'day' },
  { id: 'sudan', a: 122, b: 210, light: 'day' },
  { id: 'egypt', a: 210, b: 306, light: 'gold' },
  { id: 'kush', a: 306, b: 424, light: 'gold' },
  { id: 'steep', a: 424, b: 512, light: 'day' },
  { id: 'tops', a: 512, b: 590, light: 'day' },
  { id: 'hunter', a: 590, b: 742, light: 'day' },
  { id: 'thieves', a: 742, b: 808, light: 'night' },
  { id: 'heads', a: 808, b: 887, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[120, 5], [304, 5], [740, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const STAMP = 92, N200 = 176, N120 = 240, PHAR = 392, Q = 548, HITS = [628, 660, 690], GOLD = 706, POPS = [836, 846, 856], BUTTON_F = 858;
export const KICKS = [[STAMP, 0.6], [HITS[0], 0.4], [HITS[1], 0.4], [HITS[2], 0.8], [POPS[0], 0.4], [POPS[1], 0.4], [POPS[2], 0.6], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => {
  const s = shotAt(f).id, tips = {};
  if (s === 'hunter' && f >= HITS[2]) tips.sm = clamp((f - HITS[2]) / 20);
  if (s === 'heads') { tips.sm = 1; for (const [k, a] of [['h2', POPS[0]], ['t3', POPS[1]], ['h3', POPS[2]]]) if (f >= a) tips[k] = clamp((f - a) / 18); }
  return { shot: s, tips };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C(g3(-0.2, 1.8, -7.8), g3(-0.15, 1.95, 4), 42, -1), C(g3(-0.1, 1.75, -7.1), g3(-0.15, 1.9, 4), 42, 1), sstep(t));
    case 'sudan': return glide(C([1.5, 2.0, 12], [0, 3.5, -6], 44, 0), C([3, 8.5, 26], [0, 3.5, -14], 46, -1), sstep((f - 124) / 80));
    case 'egypt': return glide(C(g3(-2.5, 2.0, -11), g3(1, 6, 40), 46, 1), C(g3(-2.3, 1.95, -10.3), g3(0.4, 6.3, 40), 46, -1), sstep(t));
    case 'kush': return glide(C([-1.2, 1.7, 10.4], [-1.9, 1.9, 3], 42, -1), C([-1.5, 1.65, 9.4], [-1.9, 2.0, 3], 42, 1), sstep(t));
    case 'steep': { const x = lerp(9, -5, sstep(t)); return C([x, 0.9, 0.5], [x - 2.5, 4.2, -12], 46, lerp(-2, 2, t)); }
    case 'tops': return glide(C([-2.4, 1.7, 3.0], [-3.2, 2.2, -6], 42, 0), C([-2.6, 1.9, 2.4], [-3.2, 5.6, -6], 42, -2), sstep((f - 514) / 50));
    case 'hunter': return glide(C([-0.6, 1.8, 8.4], [0.35, 1.6, 2.6], 44, -1), C([-0.4, 1.75, 7.6], [0.35, 1.65, 2.6], 44, 1), sstep(t));
    case 'thieves': return glide(C(g3(-3.6, 1.75, 5.6), g3(-3.3, 2.6, 15), 44, 0), C(g3(-3.5, 1.7, 6.2), g3(-3.3, 2.7, 15), 44, -1), sstep(t));
    case 'heads': { let c = glide(C([0.1, 2.0, 5.8], [-0.5, 4.7, -12], 46, 0), C([0.2, 2.1, 5.2], [-0.5, 4.9, -12], 46, 0), sstep(t)); if (f >= BUTTON_F) c = { ...c, roll: 2.5 * easeOut((f - BUTTON_F) / 10) }; return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [6, dist(g3(0, 1.8, -2))];
    case 'kush': return [6, dist([-1.9, 1.9, 4.6])];
    case 'hunter': return [5, dist([-0.2, 1.8, 4.0])];
    case 'thieves': return [4, dist(g3(-3.4, 1.6, 12.5))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; return (s === 'hook' || s === 'egypt' || s === 'thieves') ? g3(0, 0, 8) : [0, 0, -4]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 22 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const sign = (f, id, pos, t0, size, o) => { const k = pop(f, t0, 9999); return k > 0 ? FX(id, 'sign', pos, q1(k), size, { o }) : null; };
// pickaxe swing: raise for 10 frames before each hit, strike on the hit, hold low briefly
const pickAt = (f) => { for (const h of HITS) { if (f >= h - 12 && f < h) return q1(back((f - h + 12) / 12)); if (f >= h && f < h + 8) return q1(lerp(0, 0.3, (f - h) / 8)); } return 0.3; };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const hit = f >= STAMP;
      push(stand(f, 'gd', 'guide', g3(-0.6, 0, -3.0), 3, hit ? 'shock' : 'grin', hit ? { shrug: 1 } : { point: q1(0.6 + 0.2 * Math.sin(f * 0.15)) }, { flip: false }));
      push(sign(f, 'n1', g3(0.3, 2.35, -2.5), 6, 0.85, { text: 'No. 1', fs: 120, sub: 'MOST PYRAMIDS' }));
      if (hit) push(FX('sx', 'stampx', g3(0.3, 2.35, -2.55), q1(clamp((f - STAMP) / 5)), 0.7));
      push(stars(f, 'st', g3(-0.6, 2.4, -2.95), STAMP + 2, 0.5, 14));
      break;
    }
    case 'sudan': {
      push(sign(f, 'n2', [0.2, 9.8, -12], N200, 6.5, { text: '200+', fs: 150, sub: 'PYRAMIDS IN SUDAN' }));
      push(walker(f, 'k1', 'kush1', [-1.5 + 0.02 * (f - 122), 0, 5.5], 11, 'smile'), walker(f, 'k2', 'kush2', [-2.6 + 0.02 * (f - 122), 0, 6.2], 12, 'smile'));
      push(spark(f, 'sp', [2.4, 10.8, -12], N200 + 6, 0.8));
      break;
    }
    case 'egypt': {
      push(stand(f, 'gd', 'guide', g3(-2.6, 0, -6.0), 3, f < N120 + 10 ? 'neutral' : 'nervous', f < N120 + 10 ? {} : { shrug: q1(0.6 + 0.3 * Math.sin(f * 0.2)) }));
      push(sign(f, 'n3', g3(0.6, 7.5, 14), N120, 4.4, { text: '~120', fs: 150, sub: 'PYRAMIDS IN EGYPT' }));
      break;
    }
    case 'kush': {
      const ph = f >= PHAR;
      push(stand(f, 'kg', 'king', [-1.9, 0, 4.6], 21, ph ? 'grin' : 'smile', ph ? { cheer: q1(0.4 + 0.3 * Math.sin(f * 0.25)) } : { point: 0.4 }));
      push(stand(f, 'a1', 'kush1', [-3.1, 0, 3.9], 22, ph ? 'laugh' : 'smile', ph ? { cheer: q1(0.5 + 0.5 * Math.sin(f * 0.3)) } : {}), stand(f, 'a2', 'kush2', [-0.75, 0, 4.0], 23, ph ? 'grin' : 'smile', ph ? { cheer: q1(0.5 + 0.5 * Math.sin(f * 0.3 + 1)) } : {}, { flip: true }));
      push(sign(f, 'ph', [-1.9, 3.2, 4.2], PHAR, 1.3, { text: 'PHARAOHS', fs: 76, sub: 'OF EGYPT TOO' }));
      push(spark(f, 'sp1', [-1.4, 2.6, 4.8], PHAR + 4, 0.3), spark(f, 'sp2', [-2.5, 2.2, 4.8], PHAR + 12, 0.25));
      break;
    }
    case 'steep': {
      push(walker(f, 'k1', 'kush1', [lerp(6, -2, (f - 424) / 88), 0, -2.0], 31, 'smile', {}, { flip: true }));
      break;
    }
    case 'tops': {
      const k = pop(f, Q, 9999); if (k > 0) push(FX('q', 'q', [-3.15, 6.3, -5.4], q1(k), 1.1));
      push(stand(f, 'k2', 'kush2', [-2.0, 0, -1.2], 41, f < Q ? 'neutral' : 'shock', f < Q ? {} : { shrug: 1 }));
      break;
    }
    case 'hunter': {
      const after = f >= HITS[2];
      push(stand(f, 'hu', 'hunter', HUN, 51, f >= GOLD ? 'grin' : 'stern', { pick: pickAt(f) }));
      for (const h of HITS) push(puff(f, 'pf' + h, [SMALL[0] - 0.2, 1.85, SMALL[2] + 0.6], h, 0.6), stars(f, 'st' + h, [SMALL[0] - 0.2, 2.15, SMALL[2] + 0.6], h, 0.5, 12));
      if (after) push(puff(f, 'pf2', [SMALL[0] + 1.2, 0.4, SMALL[2] + 0.4], HITS[2] + 18, 0.8));
      const th = pop(f, GOLD, 9999); if (th > 0) push(FX('th', 'thought', [HUN[0] + 0.25, 2.75, HUN[2] + 0.05], q1(th), 1.05));
      break;
    }
    case 'thieves': {
      for (let i = 0; i < 2; i++) { const t0 = 746 + i * 16, u = clamp((f - t0) / 60);
        if (f >= t0) push(walker(f, 'th' + i, i ? 'thief2' : 'thief1', g3(-3.0 - 0.9 * u + i * 0.6, 0, 13.9 - 2.4 * u - i * 0.2), 61 + i, 'sly', { sack: 1 }, { flip: false })); }
      push(FX('moon', 'moon', g3(8, 14, 40), 0, 4, { glow: true }));
      break;
    }
    case 'heads': {
      for (const [k, a, pos] of [['h2', POPS[0], [3.6, 6.4, -8.6]], ['t3', POPS[1], [1.0, 7.0, -18.6]], ['h3', POPS[2], [-4.8, 6.7, -13.6]]]) push(puff(f, 'pp' + k, pos, a, 2.2), stars(f, 'ps' + k, [pos[0], pos[1] + 0.8, pos[2]], a, 1.4, 14));
      push(stand(f, 'hu', 'hunter', [-0.45, 0, 0.75], 51, f < POPS[0] ? 'sly' : 'grin', { pick: 0.3 }));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 55, sun: [1.0, 0.95, 0.84], sunI: 2.5, sky: '#3e94e0', hor: '#f0e0c4', hemiSky: '#c6dcf2', hemiGnd: '#c8a070', hemiI: 1.15, fog: [160, 1000], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: 60, el: 30, sun: [1.0, 0.86, 0.64], sunI: 2.3, sky: '#6aa0d8', hor: '#f4d8a8', hemiSky: '#e8d8c0', hemiGnd: '#b08a50', hemiI: 1.15, fog: [140, 900], card: [1, 0.97, 0.9], sat: 1.08, gain: 1.0, sunDisc: 0 },
  night: { az: -30, el: 40, sun: [0.6, 0.68, 1.0], sunI: 1.1, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5060a0', hemiGnd: '#3a3440', hemiI: 1.05, fog: [90, 600], card: [0.8, 0.84, 1.0], sat: 0.98, gain: 1.05, sunDisc: 0, stars: 1 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [120, 800], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
