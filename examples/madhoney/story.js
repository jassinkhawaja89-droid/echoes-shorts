// "Mad honey: the army beaten by bees" (Xenophon, Anabasis 4.8, 401 BC) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 841;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sstep = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const back = (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const lerp = (a, b, t) => a + (b - a) * t;
const L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const R = (s) => { const x = Math.sin(s * 127.1 + 1.3) * 43758.5453; return x - Math.floor(x); };
export const idle = (f, seed) => Math.sin(f * 0.11 + seed * 2.1) * 0.5 + Math.sin(f * 0.047 + seed) * 0.5;
export const blinkAt = (f, seed, every = 70) => { const p = (f + Math.floor(R(seed) * every)) % (every + Math.floor(R(seed + 1) * 25)); return p < 4 ? 1 : 0; };

// ---------- layout ----------
// village meadow at the origin: beehives in a row at z = -3.6, huts behind, path along x at z = +1.5; the Black Sea far away at -z
export const HIVES = [[-3.2, -3.6], [-1.6, -3.6], [0, -3.6], [1.6, -3.6], [3.2, -3.6]];
export const SHOTS = [
  { id: 'march', a: 0, b: 114, light: 'day' },
  { id: 'bees', a: 114, b: 235, light: 'day' },
  { id: 'eat', a: 235, b: 312, light: 'day' },
  { id: 'drunk', a: 312, b: 385, light: 'day' },
  { id: 'mad', a: 385, b: 446, light: 'gold' },
  { id: 'fall', a: 446, b: 508, light: 'gold' },
  { id: 'field', a: 508, b: 596, light: 'dusk' },
  { id: 'wake', a: 596, b: 685, light: 'dawn' },
  { id: 'alive', a: 685, b: 735, light: 'day' },
  { id: 'bee', a: 735, b: 841, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const CAL = 24, SPOT = 170, FALLS = [458, 470, 482, 494], SUN = 604, ALIVE = 694, BEES_F = 795, BUTTON_F = 816, HICS = [326, 344, 362];
export const FLASH = [[508, 6], [596, 8]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.75); } return v; };
export const KICKS = [[SPOT, 0.25], [ALIVE, 0.3], [BEES_F, 0.4], [BUTTON_F, 0.5], ...FALLS.map((x) => [x, 0.35]), ...HICS.map((x) => [x, 0.2])];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const colX = (f) => lerp(9, 1.5, f / 114); // head of the marching column

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'march': { const x = colX(f); c = C([x - 3.2, 1.25, 8.6], [x + 0.6, 1.45, 1.2], 46, lerp(-2, 1.5, t)); break; }
    case 'bees': c = glide(C([0.2, 1.2, 0.2], [0.0, 0.9, -3.6], 44, -2), C([0.6, 2.2, 6.4], [0.1, 1.2, -1.6], 46, 1.5), sstep((f - 120) / 70)); break;
    case 'eat': c = glide(C([0.1, 1.6, 4.4], [-0.1, 1.55, 0.2], 42, -1), C([0.0, 1.62, 3.5], [-0.1, 1.6, 0.2], 40, 1.5), sstep(t)); break;
    case 'drunk': c = C([lerp(-0.6, 0.6, t), 1.6, 5.6], [0, 1.4, 0.3], 44, 5 * Math.sin(f * 0.09)); break;
    case 'mad': c = glide(C([-0.8, 1.3, 5.0], [0, 1.6, 0.3], 44, -6), C([0.8, 1.4, 4.4], [0, 1.6, 0.3], 44, 6), sstep(t)); break;
    case 'fall': c = glide(C([0.0, 1.9, 6.4], [0, 1.0, 0.3], 44, 0), C([0.0, 2.3, 6.0], [0, 0.7, 0.4], 44, 0), sstep(t)); break;
    case 'field': c = glide(C([0, 3.0, 9.0], [0, 0.6, 2.0], 46, -1), C([0, 8.5, 13.5], [0, 0.2, 1.4], 48, 1), sstep((f - 512) / 80)); break;
    case 'wake': c = glide(C([0, 2.4, 8.4], [0, 1.4, 1.0], 46, 0), C([0, 1.75, 6.4], [0, 1.25, 1.0], 44, 0), sstep((f - 600) / 80)); break;
    case 'alive': c = glide(C([0, 1.7, 6.6], [0, 1.45, 0.8], 46, -1), C([0, 1.62, 5.6], [0, 1.45, 0.8], 44, 1), sstep(t)); break;
    case 'bee': { const k = sstep((f - 740) / 50);
      c = glide(C([0.3, 1.5, 4.0], [0.1, 1.2, -2.6], 44, -1), C([0.15, 1.45, 1.1], [0.05, 1.42, -2.0], 40, 1), k);
      if (f >= BUTTON_F) c.roll += 3 * easeOut((f - BUTTON_F) / 12); break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const beePos = (f) => { const k = sstep((f - 745) / 30); return [lerp(0.6, 0.05, k) + 0.04 * Math.sin(f * 0.2), lerp(1.7, 1.45, k) + 0.04 * Math.sin(f * 0.27), lerp(-3.0, -1.9, k)]; };
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'eat': return [8, dist([0, 1.55, 0.2])];
    case 'bees': return f < 130 ? [8, dist([0, 0.9, -3.4])] : [0, 10];
    case 'bee': return [7, dist(beePos(f))];
    case 'alive': return [3, dist([0, 1.5, 0.6])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id; if (s === 'march') return [colX(f) - 3, 0, 1]; return [0, 0, 0]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, type: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, a, d = 10) => q1(back(clamp((f - a) / d)));
const WHO = ['sp1', 'sp2', 'sp3', 'sp4'];
// a buzzing bee orbiting a point
const bee = (A, f, id, c, r, sp, ph, size = 0.28, o = {}) => { const a = f * sp + ph, x = c[0] + r * Math.cos(a), z = c[2] + 0.4 * r * Math.sin(a), y = c[1] + 0.15 * Math.sin(f * 0.3 + ph);
  A.push(FX(id, 'bee', [x, y, z], q1((f * 0.5 + ph) % 1), size, { flip: Math.sin(a) > 0, o })); };
const hiveBees = (A, f, n = 10) => { for (let i = 0; i < n; i++) { const h = HIVES[i % 5]; bee(A, f, 'b' + i, [h[0], 1.05 + 0.25 * (i % 3), h[1] + 0.3], 0.35 + 0.2 * (i % 2), 0.09 + 0.02 * (i % 4), i * 1.7); } };
// lying soldier (card rolled onto its side): roll +- ~1.45
const lying = (A, id, who, x, z, seed, side, k, o = {}) => A.push(per(id, who, [x, 0.02 + 0.32 * k, z], seed, { expr: 'dazed', mode: 'fall', headTilt: 0, ...o }, { roll: side * 1.45 * k, noBlob: k > 0.5 }));

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  switch (s) {
    case 'march': {
      const x0 = colX(f);
      for (let i = 0; i < 7; i++) { const x = x0 + i * 1.35, z = i % 2 ? 0.7 : 1.7;
        A.push(per('m' + i, WHO[i % 4], [x, 0, z], 11 + i * 7, { mode: 'march', phase: (f * 0.045 + i * 0.27) % 1, expr: i === 0 ? 'stern' : ['neutral', 'stern', 'smile'][i % 3], spear: true, shield: i % 2 === 0, headTilt: 2 * idle(f, i) })); }
      if (f >= CAL) A.push(FX('cal', 'year', [colX(f) + 0.95, 2.6, 0.5], pop(f, CAL, 12), 1.05, { o: { top: 'YEAR', big: '401 BC' } }));
      break; }
    case 'bees': {
      hiveBees(A, f, 12);
      const k = clamp((f - 132) / 50);
      [[-1.6, 0.8, 'sp1', 11], [0.1, 1.3, 'sp2', 18], [1.7, 0.7, 'sp3', 25]].forEach(([x, z, w, sd], i) => {
        const kk = clamp(k * 1.3 - i * 0.15), walk = kk < 1;
        A.push(per('s' + i, w, [x + 4.5 * (1 - kk) * (i - 1 || 1), 0, z + 2.5 * (1 - kk)], sd, { mode: walk ? 'stroll' : 'stand', phase: (f * 0.05 + i * 0.3) % 1, expr: f > SPOT ? (i === 1 ? 'grin' : 'lick') : 'neutral', point: i === 1 && f > SPOT ? q1(sstep((f - SPOT) / 10)) : undefined, spear: i !== 1 }));
      });
      if (f >= SPOT) A.push(FX('ex', 'mark', [0.2, 2.45, 1.4], pop(f, SPOT, 9), 0.45, { k: '!' }));
      break; }
    case 'eat': {
      hiveBees(A, f, 6);
      const ch = (sd) => q1(0.75 + 0.25 * Math.abs(Math.sin(f * 0.35 + sd)));
      A.push(per('s0', 'sp1', [-0.7, 0, 0.0], 11, { expr: Math.sin(f * 0.35) > 0 ? 'lick' : 'grin', comb: ch(0), headTilt: 4 * Math.sin(f * 0.3) }));
      A.push(per('s1', 'sp2', [0.55, 0, 0.35], 18, { expr: Math.sin(f * 0.35 + 1) > 0 ? 'laugh' : 'lick', combL: ch(1), comb: ch(2), headTilt: -4 * Math.sin(f * 0.3) }));
      A.push(per('s2', 'sp3', [-0.05, 0, -0.9], 25, { expr: 'lick', comb: ch(3) }));
      break; }
    case 'drunk': {
      [[-1.0, 0.2, 'sp1', 11], [0.4, 0.6, 'sp2', 18], [1.3, -0.4, 'sp3', 25], [-0.2, -1.0, 'sp4', 32]].forEach(([x, z, w, sd], i) => {
        const sw = Math.sin(f * 0.12 + i * 1.7);
        A.push(per('s' + i, w, [x + 0.35 * sw, 0, z + 0.2 * Math.cos(f * 0.1 + i)], sd, { mode: 'stroll', phase: (f * 0.04 + i * 0.3) % 1, expr: i % 2 ? 'dazed' : 'relief_open', headTilt: 10 * sw, comb: i === 1 ? 0.4 : undefined }, { roll: 0.14 * sw }));
      });
      HICS.forEach((h, i) => { if (f >= h && f < h + 16) A.push(FX('hic' + i, 'bubble', [[-1.0, 0.4, 1.3][i], 2.45, [0.4, 0.8, -0.2][i]], pop(f, h, 5), 0.55, { k: 'HIC!', tail: i % 2 ? 'r' : 'l', rot: (i - 1) * 8 })); });
      break; }
    case 'mad': {
      const j = (i) => Math.abs(Math.sin(f * 0.32 + i)) * 0.25;
      A.push(per('s0', 'sp1', [-0.9, j(0), 0.2], 11, { expr: 'laugh', flail: q1(0.5 + 0.5 * Math.sin(f * 0.5)), headTilt: 12 * Math.sin(f * 0.4) }, { roll: 0.12 * Math.sin(f * 0.4) }));
      A.push(per('s1', 'sp2', [0.7, j(2), 0.5], 18, { expr: 'dazed', cheer: q1(0.6 + 0.4 * Math.sin(f * 0.6)), headTilt: -12 * Math.sin(f * 0.45) }, { flip: Math.sin(f * 0.25) > 0, roll: -0.12 * Math.sin(f * 0.45) }));
      A.push(per('s2', 'sp3', [0.0, 0, -0.9], 25, { expr: 'laugh', mode: 'stroll', phase: (f * 0.08) % 1, flail: q1(0.5 + 0.5 * Math.sin(f * 0.7 + 1)) }, { roll: 0.2 * Math.sin(f * 0.3) }));
      for (let i = 0; i < 3; i++) A.push(FX('sw' + i, 'swirl', [[-0.9, 0.7, 0.0][i], 2.3 + 0.05 * Math.sin(f * 0.2 + i), [0.3, 0.6, -0.8][i]], q1((f * 0.05 + i * 0.3) % 1), 0.4));
      break; }
    case 'fall': {
      [[-1.3, 0.2, 'sp1', 11], [-0.2, 0.7, 'sp2', 18], [0.9, 0.1, 'sp3', 25], [1.8, -0.6, 'sp4', 32]].forEach(([x, z, w, sd], i) => {
        const k = sstep((f - FALLS[i]) / 8);
        if (k <= 0) A.push(per('s' + i, w, [x + 0.2 * Math.sin(f * 0.12 + i), 0, z], sd, { expr: 'dazed', headTilt: 10 * Math.sin(f * 0.15 + i) }, { roll: 0.15 * Math.sin(f * 0.15 + i) }));
        else lying(A, 's' + i, w, x, z, sd, i % 2 ? 1 : -1, k);
        if (f >= FALLS[i] + 6 && f < FALLS[i] + 24) A.push(FX('pf' + i, 'puff', [x, 0.25, z + 0.3], q1((f - FALLS[i] - 6) / 18), 1.3));
        if (f >= FALLS[i] + 8) A.push(FX('st' + i, 'stars', [x + (i % 2 ? 0.6 : -0.6), 0.75, z + 0.1], q1(((f - FALLS[i]) % 30) / 30), 0.9));
      });
      break; }
    case 'field': {
      for (let i = 0; i < 34; i++) { const x = -7 + R(i * 3) * 14, z = -1.5 + R(i * 5 + 2) * 9; if (Math.abs(x) < 0.6 && z > 5) continue;
        lying(A, 'L' + i, WHO[i % 4], x, z, 11 + i * 3, R(i + 7) < 0.5 ? 1 : -1, 1, { expr: i % 3 ? 'dazed' : 'pained' }); }
      for (let i = 0; i < 5; i++) A.push(FX('z' + i, 'zzz', [-5 + i * 2.4, 1.0, 0.5 + R(i) * 4], q1((f * 0.02 + i * 0.2) % 1), 0.9));
      break; }
    case 'wake': {
      const sunK = sstep((f - SUN) / 50);
      A.push(FX('sun', 'sun', [3.6, lerp(0.2, 4.6, sunK), -14], 1, 2.6, { glow: 1 }));
      [[-1.5, 0.4, 'sp1', 11], [-0.4, 1.0, 'sp2', 18], [0.7, 0.2, 'sp3', 25], [1.7, 0.8, 'sp4', 32], [-2.4, -0.8, 'sp2', 39], [2.5, -0.6, 'sp1', 46]].forEach(([x, z, w, sd], i) => {
        const up = sstep((f - 612 - i * 7) / 16), side = i % 2 ? 1 : -1;
        if (up < 1) lying(A, 's' + i, w, x, z, sd, side, 1 - up, { expr: up > 0.3 ? 'dazed' : 'neutral', blink: up < 0.1 ? 1 : 0 });
        else A.push(per('s' + i, w, [x, 0, z], sd, { expr: f > 650 + i * 3 ? (i % 2 ? 'shock' : 'relief') : 'dazed', tap: f < 650 + i * 3 ? q1(0.5 + 0.5 * Math.sin(f * 0.4)) : undefined, headTilt: 6 * Math.sin(f * 0.1 + i) }));
      });
      break; }
    case 'alive': {
      [[-1.9, 0.0], [-0.95, 0.5], [0.95, 0.5], [1.9, 0.0], [-1.4, -1.2], [1.4, -1.2], [0, -1.4]].forEach(([x, z], i) => {
        const ch = f > ALIVE + i * 2 ? q1(0.6 + 0.4 * Math.abs(Math.sin(f * 0.3 + i))) : undefined;
        A.push(per('s' + i, WHO[i % 4], [x, 0.08 * Math.abs(Math.sin(f * 0.3 + i)) * (ch ? 1 : 0), z], 11 + i * 7, { expr: ch ? (i % 2 ? 'laugh' : 'grin') : 'smile', cheer: ch }));
      });
      A.push(per('off', 'sp2', [0, 0, 0.7], 53, { expr: f > ALIVE ? 'grin' : 'smile', scroll: true }));
      if (f >= ALIVE) A.push(FX('sign', 'sign', [0, 2.55, 0.9], pop(f, ALIVE, 10), 1.25, { txt: 'ALL ALIVE!|NOT ONE DIED' }));
      break; }
    case 'bee': {
      hiveBees(A, f, 5);
      const p = beePos(f);
      A.push(FX('hero', 'bee', p, q1((f * 0.5) % 1), 0.42, { o: { helmet: 1, grin: f >= BEES_F ? 1 : 0, wink: f >= BUTTON_F ? 1 : 0 } }));
      [[-1.2, -5.6, 'sp1', 11], [1.0, -5.9, 'sp3', 25]].forEach(([x, z, w, sd], i) => A.push(per('s' + i, w, [x - 0.4 * sstep((f - 760) / 30) * (i ? -1 : 1), 0, z], sd, { expr: f > 770 ? 'shock' : 'nervous', shield: true, headTilt: 4 * Math.sin(f * 0.2 + i) })));
      if (f >= BUTTON_F) A.push(FX('spk', 'spark', [p[0] + 0.1, p[1] + 0.25, p[2] + 0.05], q1((f - BUTTON_F) / 20), 0.7));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 40, sun: [1.0, 0.97, 0.9], sunI: 2.3, sky: '#4a8ed0', hor: '#d4e6f2', hemiSky: '#c6dcf2', hemiGnd: '#a8b48a', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 22, sun: [1.0, 0.86, 0.66], sunI: 2.2, sky: '#6a9ad0', hor: '#f4dcbc', hemiSky: '#e8dccc', hemiGnd: '#b8b08a', hemiI: 1.2, fog: [120, 900], card: [1, 0.97, 0.93], sat: 1.1, gain: 1.0, sunDisc: 0 },
  dusk: { az: -75, el: 10, sun: [1.0, 0.62, 0.42], sunI: 1.8, sky: '#5a5a9a', hor: '#f0a070', hemiSky: '#a890b8', hemiGnd: '#8a7a6a', hemiI: 1.05, fog: [120, 900], card: [1, 0.88, 0.8], sat: 1.05, gain: 0.96, sunDisc: 0 },
  dawn: { az: 70, el: 12, sun: [1.0, 0.82, 0.7], sunI: 2.0, sky: '#7aa0d8', hor: '#f8d0b8', hemiSky: '#e0d0e0', hemiGnd: '#a8a888', hemiI: 1.2, fog: [120, 900], card: [1, 0.96, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
