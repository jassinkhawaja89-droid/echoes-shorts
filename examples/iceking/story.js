// "The Ice King" (Frederic Tudor: Martinique 1806, debtors' prison 1812-13, Calcutta 1833) — pure functions of the frame number (30 fps).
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
export const SEA = [300, 0, 0];          // quay edge at z = 0 (land z > 0), sea z < 0
export const PRISON = [-200, 0, 0];      // cell, bars at z + 1.2
export const PILE = [SEA[0] - 1.2, 0, SEA[2] + 3.0];
const SX = SEA[0], SZ = SEA[2], PX = PRISON[0], PZ = PRISON[2];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 110, light: 'winter' },
  { id: 'pond', a: 110, b: 248, light: 'winter' },
  { id: 'ship', a: 248, b: 326, light: 'day' },
  { id: 'paper', a: 326, b: 428, light: 'winter' },
  { id: 'melt', a: 428, b: 522, light: 'hot' },
  { id: 'prison', a: 522, b: 596, light: 'dim' },
  { id: 'india', a: 596, b: 706, light: 'day' },
  { id: 'arrive', a: 706, b: 804, light: 'hot' },
  { id: 'king', a: 804, b: 891, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[108, 5], [426, 5], [704, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const HAHA = 40, YEAR1 = 124, PAPER = 362, HAHA2 = 396, CLANG = 530, YEAR2 = 606, GLEAM = 742, CROWN = 830, CROWN_ON = 852, BUTTON_F = 862;
export const KICKS = [[HAHA, 0.35], [PAPER, 0.4], [CLANG, 0.6], [CROWN_ON, 0.6], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const shipAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'ship') return { pos: [SX - 10 + 9 * ((f - 248) / 78), 0, SZ - 14], ry: 0 };
  if (s === 'india') return { pos: [SX - 8 + 10 * ((f - 596) / 110), 0, SZ - 16], ry: 0.15 };
  if (s === 'melt' || s === 'arrive') return { pos: [SX + 1, 0, SZ - 6], ry: 0 };
  return null;
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  const zone = s === 'melt' ? 'mart' : s === 'arrive' ? 'cal' : 'none';
  const melt = s === 'melt' ? lerp(0.08, 0.8, sstep((f - 436) / 80)) : 0;
  return { shot: s, zone, melt, ship: shipAt(f) };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([0.3, 1.6, 7.6], [0, 1.15, 2.0], 40, -1), C([0.1, 1.5, 6.4], [0, 1.1, 2.0], 40, 1), sstep(t));
    case 'pond': return glide(C([7, 6, 9], [0, 0.4, -4], 44, 0), C([3.2, 2.2, 3.6], [-0.6, 0.9, -3.2], 42, -1), sstep((f - 112) / 128));
    case 'ship': { const sp = shipAt(f).pos; return C([sp[0] + 15 - 1.5 * t, 3.4, sp[2] + 16], [sp[0] + 0.5, 3.6, sp[2]], 44, 0); }
    case 'paper': return glide(C([0.6, 1.5, 6.2], [0.4, 1.15, 1.5], 40, 1), C([0.4, 1.45, 5.4], [0.35, 1.2, 1.5], 40, -1), sstep(t));
    case 'melt': return glide(C([SX - 0.5, 1.8, SZ + 11.5], [SX - 0.8, 1.0, SZ + 3.2], 42, -1), C([SX - 0.6, 1.6, SZ + 10.2], [SX - 0.8, 0.9, SZ + 3.2], 42, 1), sstep(t));
    case 'prison': return glide(C([PX - 0.62, 1.5, PZ + 5.2], [PX - 0.7, 1.0, PZ - 1.3], 40, 1), C([PX - 0.66, 1.35, PZ + 4.2], [PX - 0.7, 0.95, PZ - 1.3], 40, -1), sstep(t));
    case 'india': { const sp = shipAt(f).pos; return C([sp[0] + 16 - 2 * t, 3.0 + 0.6 * t, sp[2] + 16 - t], [sp[0] + 0.3, 3.6, sp[2]], 44, 0); }
    case 'arrive': return glide(C([SX - 0.2, 1.8, SZ + 11.5], [SX - 0.9, 1.1, SZ + 3.0], 42, 1), C([SX - 0.5, 1.6, SZ + 10.0], [SX - 0.9, 1.0, SZ + 3.0], 42, -1), sstep(t));
    case 'king': { let c = glide(C([0.2, 1.6, 7.8], [0, 1.3, 1.8], 40, -1), C([0.05, 1.5, 6.0], [0, 1.45, 1.8], 40, 0), sstep((f - 806) / 60)); if (f >= BUTTON_F) c = { ...c, roll: 2.0 * easeOut((f - BUTTON_F) / 10) }; return c; }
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
    case 'hook': return [6, dist([0, 1.1, 2.0])];
    case 'prison': return [5, dist([PX - 0.7, 1.0, PZ - 1.3])];
    case 'king': return [6, dist([0, 1.3, 1.8])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; return s === 'ship' || s === 'india' ? [SX, 0, SZ - 8] : s === 'melt' || s === 'arrive' ? [SX, 0, SZ + 3] : s === 'prison' ? PRISON : [0, 0, -1]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const sparkLoop = (f, id, pos, ph, size = 0.3, per = 24) => { const t = ((f + ph) % per) / per; return t < 0.6 ? FX(id, 'spark', pos, q1(t / 0.6), size) : null; };
const laugh = (f, seed) => ({ expr: 'laugh', headTilt: 6 * Math.sin(f * 0.5 + seed), cheer: undefined });
const sun = (pos, s = 3) => FX('sunfx', 'sun', pos, 0, s, { glow: true });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const lol = f >= HAHA;
      push(stand(f, 'tu', 'tudor', [0, 0, 2.0], 1, lol ? 'nervous' : 'grin', { ice: 1 }));
      push(stand(f, 't1', 'town1', [-1.15, 0, 2.5], 2, lol ? 'laugh' : 'smile', lol ? { point: q1(0.7 + 0.2 * Math.sin(f * 0.4)), headTilt: 6 * Math.sin(f * 0.5) } : {}));
      push(stand(f, 't2', 'town2', [1.15, 0, 2.4], 3, lol ? 'laugh' : 'smile', lol ? { headTilt: 6 * Math.sin(f * 0.5 + 1), shrug: 0.6 } : {}, { flip: true }));
      push(stand(f, 't3', 'town3', [0.55, 0, 0.6], 4, lol ? 'laugh' : 'neutral', lol ? { cheer: q1(0.4 + 0.3 * Math.sin(f * 0.5)), headTilt: 5 * Math.sin(f * 0.45 + 2) } : {}));
      push(FX('hh', 'haha', [-0.35, 2.55, 2.6], q1(pop(f, HAHA, 106)), 0.9));
      break;
    }
    case 'pond': {
      push(stand(f, 'w1', 'work1', [-2.2, 0, -4.2], 11, 'neutral', { saw: q1((f / 16) % 1) }));
      push(stand(f, 'w2', 'work2', [-3.4, 0, -6.4], 12, 'neutral', { saw: q1((f / 16 + 0.5) % 1) }, { flip: true }));
      push(stand(f, 'w3', 'work1', [1.0, 0, -0.1], 13, 'grin', { ice: 1 }, { flip: true }));
      push(stand(f, 'tu', 'tudor', [-0.4, 0, -2.6], 1, 'grin', { point: q1(0.6 + 0.25 * Math.sin(f * 0.15)) }));
      push(FX('yr', 'year', [0.3, 3.1, -1.0], q1(pop(f, YEAR1, 246)), 0.8, { o: { year: 1806 } }));
      break;
    }
    case 'ship': {
      const sp = shipAt(f).pos;
      push(stand(f, 'tu', 'tudor', [sp[0] + 0.6, 1.2, sp[2] + 1.0], 1, 'grin', { cheer: q1(0.5 + 0.4 * Math.sin(f * 0.3)) }, { noBlob: true }));
      push(sun([sp[0] + 3, 9, sp[2] - 20], 4));
      break;
    }
    case 'paper': {
      const lol = f >= HAHA2;
      push(stand(f, 'r1', 'town1', [0.15, 0, 1.5], 2, f < 340 ? 'neutral' : f < HAHA2 ? 'smile' : 'laugh', { news: 1, headTilt: f >= HAHA2 ? 5 * Math.sin(f * 0.5) : 0 }));
      push(stand(f, 'r2', 'town2', [1.25, 0, 1.0], 3, lol ? 'laugh' : 'smile', lol ? { headTilt: 6 * Math.sin(f * 0.5 + 1), shrug: 0.5 } : {}, { flip: true }));
      push(stand(f, 'r3', 'work2', [-1.05, 0, 0.8], 12, lol ? 'laugh' : 'smile', lol ? { cheer: q1(0.4 + 0.3 * Math.sin(f * 0.5)) } : {}));
      const pk = pop(f, PAPER, 394); if (pk > 0) push(FX('pp', 'paper', [0.38, 1.6, 3.2], q1(pk), 0.6 * pk, {}));
      push(FX('hh', 'haha', [0.95, 2.55, 1.2], q1(pop(f, HAHA2, 424)), 0.75));
      break;
    }
    case 'melt': {
      push(stand(f, 'tu', 'tudor', [SX - 0.1, 0, SZ + 4.6], 1, f < 470 ? 'nervous' : 'pained', { headTilt: 4 * idle(f, 1) }, { flip: true }));
      push(FX('sw', 'sweat', [SX - 0.1, 2.0, SZ + 4.7], q1((f / 20) % 1), 0.55));
      push(stand(f, 'l1', 'loc1', [SX - 1.7, 0, SZ + 1.5], 21, f < 480 ? 'neutral' : 'shock', f >= 480 ? { shrug: 0.8 } : {}));
      push(stand(f, 'l2', 'loc2', [SX - 2.9, 0, SZ + 4.4], 22, 'smile', { headTilt: 4 * idle(f, 22) }, { flip: true }));
      push(FX('dr1', 'drips', [PILE[0] - 0.6, 0.55, PILE[2] + 0.45], q1((f / 18) % 1), 0.35), FX('dr2', 'drips', [PILE[0] + 0.6, 0.45, PILE[2] + 0.45], q1((f / 18 + 0.5) % 1), 0.35));
      push(sun([SX - 3, 7.5, SZ - 12], 3.2));
      break;
    }
    case 'prison': {
      const sigh = f >= 556;
      push(P('tu', 'tudorP', [PX - 0.7, 0.45, PZ - 1.35], { mode: 'sit', expr: sigh ? 'pained' : 'nervous', seed: 1, blink: blinkAt(f, 1), headTilt: sigh ? -8 + 2 * Math.sin(f * 0.1) : 3 * idle(f, 1) }, { noBlob: true }));
      push(puff(f, 'cl', [PX + 1.4, 1.8, PZ + 1.25], CLANG, 0.5), stars(f, 'cs', [PX + 1.4, 1.8, PZ + 1.3], CLANG, 0.5, 14));
      break;
    }
    case 'india': {
      const sp = shipAt(f).pos;
      push(FX('yr', 'year', [sp[0] + 10.5, 5.0, sp[2] + 10.5], q1(pop(f, YEAR2, 700)), 0.9, { o: { year: 1833 } }));
      push(sun([sp[0] + 6, 10, sp[2] - 22], 4));
      break;
    }
    case 'arrive': {
      const wow = f >= GLEAM - 10;
      push(stand(f, 'i1', 'ind1', [SX - 1.8, 0, SZ + 1.5], 31, wow ? 'grin' : 'shock', wow ? { cheer: q1(0.6 + 0.4 * Math.sin(f * 0.35)) } : {}));
      push(stand(f, 'i2', 'ind2', [SX + 0.6, 0, SZ + 4.6], 32, wow ? 'laugh' : 'shock', { ice: 1 }, { flip: true }));
      push(stand(f, 'i3', 'ind3', [SX - 2.9, 0, SZ + 4.3], 33, wow ? 'relief' : 'neutral', wow ? { cheer: q1(0.5 + 0.4 * Math.sin(f * 0.4 + 1)) } : {}, { flip: true }));
      for (let i = 0; i < 5; i++) push(sparkLoop(f, 'gl' + i, [PILE[0] - 1.0 + i * 0.5, 0.6 + (i % 2) * 0.5, PILE[2] + 0.4], i * 5, 0.3));
      push(stars(f, 'gs', [PILE[0], 1.2, PILE[2] + 0.5], GLEAM, 0.8, 18));
      push(sun([SX - 3, 7.5, SZ - 12], 3.2));
      break;
    }
    case 'king': {
      const on = f >= CROWN_ON;
      push(stand(f, 'tu', on ? 'tudorK' : 'tudor', [0, 0, 1.8], 1, on ? 'laugh' : 'grin', on ? { cheer: q1(0.7 + 0.3 * Math.sin(f * 0.4)), headTilt: 0 } : { ice: 1, headTilt: 0 }));
      [['town1', -1.2, 2.3, false], ['town2', 1.2, 2.2, true], ['town3', -0.7, 0.6, false], ['work1', 0.8, 0.5, true]].forEach(([w, x, z, fl], i) =>
        push(stand(f, 'c' + i, w, [x, 0, z], 41 + i, i % 2 ? 'laugh' : 'grin', { cheer: q1(0.5 + 0.4 * Math.sin(f * 0.35 + i)) }, { flip: fl })));
      if (f >= CROWN && f < CROWN_ON) { const k = sstep((f - CROWN) / (CROWN_ON - CROWN)); push(FX('cr', 'crown', [0, lerp(3.4, 2.15, k), 1.85], 0, 0.42)); }
      push(puff(f, 'cp', [0, 2.0, 1.9], CROWN_ON - 2, 0.6), stars(f, 'bs', [0, 2.2, 1.95], BUTTON_F, 0.8, 18));
      push(spark(f, 'k1', [-0.6, 2.4, 1.9], CROWN_ON + 2, 0.3), spark(f, 'k2', [0.6, 2.3, 1.9], CROWN_ON + 8, 0.3));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  winter: { az: 30, el: 30, sun: [0.95, 0.95, 1.0], sunI: 2.2, sky: '#8ab4dc', hor: '#e8f0f8', hemiSky: '#dce8f4', hemiGnd: '#b0b8c8', hemiI: 1.2, fog: [80, 600], card: [0.97, 0.98, 1.0], sat: 1.02, gain: 1.0, sunDisc: 0 },
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#3a8ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [150, 1000], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  hot: { az: 20, el: 62, sun: [1.0, 0.92, 0.75], sunI: 2.6, sky: '#3a9ae8', hor: '#f8e8c0', hemiSky: '#f0e0c0', hemiGnd: '#b0905a', hemiI: 1.2, fog: [150, 1000], card: [1, 0.98, 0.94], sat: 1.14, gain: 1.02, sunDisc: 0 },
  dim: { az: -20, el: 40, sun: [0.85, 0.88, 1.0], sunI: 2.0, sky: '#4a5a70', hor: '#8a94a4', hemiSky: '#c0c8d8', hemiGnd: '#7a7468', hemiI: 1.6, fog: [40, 300], card: [0.95, 0.96, 1.0], sat: 0.98, gain: 1.15, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
