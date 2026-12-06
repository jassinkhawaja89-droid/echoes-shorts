// "The wig craze of Joseon Korea" (gache, 1700s) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 865;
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
export const YARD = [0, 0, 0], ROOM = [-120, 0, 0], PAL = [120, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 140, light: 'day' },
  { id: 'braids', a: 140, b: 249, light: 'indoor' },
  { id: 'bigger', a: 249, b: 318, light: 'day' },
  { id: 'debt', a: 318, b: 398, light: 'indoor' },
  { id: 'king1', a: 398, b: 458, light: 'hall' },
  { id: 'kept', a: 458, b: 520, light: 'day' },
  { id: 'king2', a: 520, b: 664, light: 'hall' },
  { id: 'end', a: 664, b: 865, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const WIGW = 106, GROW = [160, 184, 207, 229], COINS = 282, PAY = 334, NO = 413, LAUGH = 470, KPT = 538, PRINT = 572, SHRINK = 672, PIN = 768, GEMS = [812, 825, 838], BUTTON_F = 840;
export const FLASH = [[140, 6], [249, 5], [318, 5], [398, 6], [458, 5], [520, 6], [664, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[WIGW, 0.4], [GROW[3], 0.4], [NO, 0.6], [LAUGH, 0.3], [KPT, 0.4], [SHRINK + 4, 0.5], [GEMS[0], 0.3], [GEMS[1], 0.3], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const Y0 = (x, y, z) => [YARD[0] + x, y, YARD[2] + z];
const R0 = (x, y, z) => [ROOM[0] + x, y, ROOM[2] + z];
const P0 = (x, y, z) => [PAL[0] + x, y, PAL[2] + z];

// walkers in 'bigger' and 'kept' move along x
const walkX = (f, a, x0, x1, dur) => lerp(x0, x1, clamp((f - a) / dur));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(Y0(0.1, 1.9, 2.6), Y0(0, 2.05, 0), 40, -2), C(Y0(0.3, 1.6, 4.9), Y0(0, 1.55, 0), 42, 1), sstep((f - 4) / 120)); break;
    case 'braids': c = glide(C(R0(0, 1.7, 5.0), R0(0, 1.5, 0), 42, -1), C(R0(0.1, 1.85, 3.9), R0(0, 1.75, 0), 42, 1), sstep(t)); break;
    case 'bigger': { const cx = walkX(f, 249, -0.6, 0.9, 69); c = glide(C(Y0(cx - 0.3, 1.6, 6.4), Y0(cx, 1.55, 0), 46, -1), C(Y0(cx + 0.3, 1.55, 5.7), Y0(cx + 0.3, 1.6, 0), 46, 1), sstep(t)); break; }
    case 'debt': c = glide(C(R0(-0.2, 1.7, 5.0), R0(0, 1.3, 0), 44, -1), C(R0(0.2, 1.55, 4.2), R0(0.2, 1.3, 0), 44, 1), sstep(t)); break;
    case 'king1': c = glide(C(P0(0, 1.4, 5.2), P0(0, 1.6, -1), 42, 0), C(P0(0.2, 1.55, 3.6), P0(0.1, 1.55, -1.1), 42, 2), sstep((f - 400) / 40)); break;
    case 'kept': { const cx = walkX(f, 458, -0.6, 0.6, 62); c = glide(C(Y0(cx - 0.3, 1.5, 5.6), Y0(cx, 1.5, 0.3), 46, 1), C(Y0(cx + 0.3, 1.6, 5.2), Y0(cx + 0.2, 1.5, 0.3), 46, -1), sstep(t)); break; }
    case 'king2': {
      c = glide(C(P0(-0.3, 1.55, 3.8), P0(0, 1.55, -1.1), 42, -1), C(P0(0, 1.7, 5.6), P0(0, 1.7, -0.5), 46, 1), sstep((f - PRINT + 8) / 40));
      break; }
    case 'end': {
      c = glide(C(Y0(0.3, 1.65, 4.6), Y0(0.3, 1.6, 0.2), 44, -1), C(Y0(0.25, 1.75, 3.3), Y0(0.15, 1.75, 0.1), 42, 1), sstep((f - 666) / 150));
      if (f >= BUTTON_F) c = creep(c, 0.06 * easeOut((f - BUTTON_F) / 10));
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
    case 'hook': return [6, dist(Y0(0, 1.8, 0))];
    case 'braids': return [5, dist(R0(0, 1.6, 0))];
    case 'debt': return [5, dist(R0(0, 1.4, 0))];
    case 'king1': return [5, dist(P0(0, 1.6, -1.1))];
    case 'end': return [6, dist(Y0(0, 1.8, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: Y0(0, 0, 0), braids: R0(0, 0, 0), bigger: Y0(0, 0, 0), debt: R0(0, 0, 0), king1: P0(0, 0, -1), kept: Y0(0, 0, 0), king2: P0(0, 0, -1), end: Y0(0, 0, 0) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const lady = (f, pos, o = {}, x = {}) => P('lady', 'lady', pos, { mode: 'stand', expr: 'smile', seed: 7, blink: blinkAt(f, 7), headTilt: 2 * idle(f, 1), wig: 1, ...o }, x);
const husband = (f, pos, o = {}, x = {}) => P('husb', 'husband', pos, { mode: 'stand', expr: 'neutral', seed: 23, blink: blinkAt(f, 23), headTilt: 2 * idle(f, 6), ...o }, x);
const spark = (id, f, t0, pos, s = 0.35) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), s) : null);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const up = f >= WIGW;
      A.push(lady(f, Y0(0, 0, 0), { expr: up ? 'grin' : 'smile', headTilt: up ? 3 * Math.sin(f * 0.2) : 2 * idle(f, 1) }));
      push(spark('sp0', f, WIGW, Y0(-0.35, 2.45, 0.15)));
      push(spark('sp1', f, WIGW + 5, Y0(0.32, 2.2, 0.15), 0.28));
      push(spark('sp2', f, WIGW + 10, Y0(0.05, 2.62, 0.15), 0.3));
      A.push(P('plain', 'plain', Y0(-1.3, 0, -1.6), { mode: 'stand', expr: 'shock', seed: 31, blink: blinkAt(f, 31), headTilt: 3 * idle(f, 3), wig: 0.15 }));
      break;
    }
    case 'braids': {
      const n = GROW.filter((t) => f >= t + 6).length, k = 0.25 + 0.1875 * n;
      A.push(lady(f, R0(0, 0, 0), { wig: q2(k), expr: n >= 3 ? 'grin' : 'smile', headTilt: 0 }));
      A.push(P('maid1', 'maid1', R0(-0.62, 0, 0.35), { mode: 'stand', expr: 'nervous', seed: 41, blink: blinkAt(f, 41), headTilt: 3 * idle(f, 4), wig: 0, reach: q1(0.5 + 0.5 * Math.sin(f * 0.2)) }));
      A.push(P('maid2', 'maid2', R0(0.62, 0, 0.35), { mode: 'stand', expr: 'smile', seed: 43, blink: blinkAt(f, 43), headTilt: 3 * idle(f, 5), wig: 0, reach: q1(0.5 + 0.5 * Math.sin(f * 0.2 + 2)) }, { flip: true }));
      GROW.forEach((t0, i) => {
        const top = R0(0, 2.05 + 0.13 * i, 0.08), from = R0(i % 2 ? 0.75 : -0.75, 2.6, 0.4);
        if (f >= t0 - 8 && f < t0 + 6) { const kk = clamp((f - t0 + 8) / 14); push(FX('br' + (i % 2), 'braid', L3(from, top, sstep(kk)), 0, 0.42, { rotZ: (i % 2 ? -1 : 1) * 0.3 * (1 - kk) })); }
        if (f >= t0 + 6 && f < t0 + 18) push(FX('pf' + (i % 2), 'puff', [top[0], top[1], top[2] + 0.1], q1((f - t0 - 6) / 12), 0.5));
      });
      break;
    }
    case 'bigger': {
      const ph = q2(((f - 249) / 16) % 1), dx = walkX(f, 249, -0.6, 0.9, 69);
      const W3 = [['plain', -1.0, 0.25, 31, 0.3, 'neutral'], ['rival', 0.0, 0.6, 33, 0.65, 'smile'], ['lady', 1.0, 1.0, 7, 1, 'grin']];
      W3.forEach(([who, x, wig, sd, k, ex], i) => {
        A.push(P(who === 'lady' ? 'lady' : who, who, Y0(x + dx, 0, 0.2 - 0.25 * i), { mode: 'stroll', phase: q2((ph + i * 0.3) % 1), expr: ex, seed: sd, blink: blinkAt(f, sd), headTilt: 0, wig }));
        const t0 = COINS + i * 6;
        if (f >= t0) { const kk = back(clamp((f - t0) / 8)); for (let c = 0; c <= i; c++) push(FX('cn' + i + c, 'coin', Y0(x + dx + (c - i / 2) * 0.28, 2.3 + 0.3 * wig + 0.05 * Math.sin(f * 0.2 + c), 0.25 - 0.25 * i), 0, 0.22 * Math.max(0.05, kk), { rot: ((f * 0.04 + c * 0.3) % 1) })); }
      });
      break;
    }
    case 'debt': {
      const paid = f >= PAY;
      A.push(husband(f, R0(-0.5, 0, 0.2), { expr: paid ? 'pained' : 'nervous', pouch: 1, headTilt: paid ? 5 * Math.sin(f * 0.4) : 3 * idle(f, 6) }));
      A.push(P('merch', 'merchant', R0(0.65, 0, 0.0), { mode: 'stand', expr: paid ? 'grin' : 'smile', seed: 51, blink: blinkAt(f, 51), headTilt: 3 * idle(f, 7), scroll: 1 }, { flip: true }));
      A.push(lady(f, R0(-0.05, 0, -1.0), { expr: 'smile', wig: 1, headTilt: 0 }));
      for (let i = 0; i < 6; i++) { const t0 = PAY + i * 8; if (f < t0 || f > t0 + 16) continue; const k = (f - t0) / 16;
        const p = L3(R0(-0.2, 1.2, 0.3), R0(0.45, 1.1, 0.15), k); push(FX('cf' + (i % 3), 'coin', [p[0], p[1] + 0.35 * Math.sin(Math.PI * k), p[2]], 0, 0.15, { rot: (k * 2 + i * 0.3) % 1 })); }
      break;
    }
    case 'king1': {
      const pt = f >= NO - 4;
      A.push(P('yj', 'yeongjo', P0(0, 0, -1.1), { mode: 'stand', expr: pt ? 'stern' : 'neutral', seed: 61, blink: blinkAt(f, 61), headTilt: 0, point: pt ? q1(0.75 + 0.25 * Math.sin(f * 0.2)) : undefined }));
      if (f >= NO) push(FX('bub', 'speech', P0(0.55, 2.55, -0.9), q1(back(clamp((f - NO) / 9))), 1.0, { o: { lines: ['NO MORE', 'WIGS!'], tail: 'left' } }));
      break;
    }
    case 'kept': {
      const ph = q2(((f - 458) / 16) % 1), dx = walkX(f, 458, -0.8, 0.6, 62), lg = f >= LAUGH;
      [['lady', -0.5, 7, 1], ['rival', 0.5, 33, 0.7]].forEach(([who, x, sd, wig], i) => {
        A.push(P(who, who, Y0(x + dx, 0, 0.3 - 0.3 * i), { mode: 'stroll', phase: q2((ph + i * 0.5) % 1), expr: lg ? 'laugh' : 'smile', seed: sd, blink: blinkAt(f, sd), headTilt: lg ? 5 * Math.sin(f * 0.3 + i) : 0, wig })); });
      break;
    }
    case 'king2': {
      const pt = f >= KPT;
      A.push(P('jj', 'jeongjo', P0(0, 0, -1.1), { mode: 'stand', expr: pt ? 'stern' : 'neutral', seed: 71, blink: blinkAt(f, 71), headTilt: 0, point: pt ? q1(0.8 + 0.2 * Math.sin(f * 0.2)) : undefined }));
      if (pt && f < KPT + 16) push(FX('st', 'stars', P0(0.6, 2.4, -0.9), q1((f - KPT) / 16), 0.5));
      if (f >= PRINT) for (let i = 0; i < 7; i++) { const t0 = PRINT + i * 9; if (f < t0) continue; const k = (f - t0) / 45;
        if (k > 1.3) continue;
        const x = (R(i * 3) - 0.5) * 2.4 + 0.25 * Math.sin(f * 0.1 + i), y = 2.6 - 1.0 * k + 0.15 * Math.sin(f * 0.15 + i), z = -0.6 + 3.6 * k;
        push(FX('dc' + i, 'decree', P0(x, y, z), 0, 0.55, { rotZ: 0.5 * Math.sin(f * 0.12 + i * 2), o: { text: 'NO WIGS!' } })); }
      break;
    }
    case 'end': {
      const sh = clamp((f - SHRINK) / 16), wig = q2(1 - sstep(sh));
      const pinK = f >= PIN ? back(clamp((f - PIN) / 14)) : 0;
      const gems = GEMS.filter((t) => f >= t).length;
      const pin = f >= SHRINK + 16 ? { size: q1(0.25 + 0.75 * pinK), gems } : undefined;
      A.push(lady(f, Y0(0, 0, 0), { wig, pin, expr: f < SHRINK + 16 ? 'shock' : f >= PIN ? 'grin' : 'smile', headTilt: 0 }));
      if (f >= SHRINK && f < SHRINK + 16) push(FX('pf', 'puff', Y0(0, 2.2, 0.15), q1((f - SHRINK) / 16), 0.9));
      const bs = f >= BUTTON_F;
      A.push(husband(f, Y0(0.62, 0, 0.35), { expr: bs ? 'shock' : f >= PIN ? 'pained' : 'neutral', pouch: 1, headTilt: bs ? 6 * Math.sin(f * 0.4) : 2 * idle(f, 6) }, { flip: true }));
      for (let i = 0; i < 5; i++) { const t0 = PIN - 16 + i * 7; if (f < t0 || f > t0 + 16) continue; const k = (f - t0) / 16;
        const p = L3(Y0(0.45, 1.1, 0.45), Y0(-0.2, 1.75, 0.1), k); push(FX('cf' + (i % 3), 'coin', [p[0], p[1] + 0.3 * Math.sin(Math.PI * k), p[2]], 0, 0.13, { rot: (k * 2 + i * 0.3) % 1 })); }
      GEMS.forEach((t0, i) => push(spark('gs' + i, f, t0, Y0(-0.3 + 0.06 * i, 1.75 + (i - 1) * 0.06, 0.2), 0.3)));
      if (bs && f < BUTTON_F + 16) push(FX('st', 'stars', Y0(0.62, 2.3, 0.4), q1((f - BUTTON_F) / 16), 0.5));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -40, el: 30, sun: [1.0, 0.86, 0.66], sunI: 2.2, sky: '#6a9ad0', hor: '#f0d8b0', hemiSky: '#e8d4c0', hemiGnd: '#b89060', hemiI: 1.2, fog: [80, 600], card: [1, 0.98, 0.94], sat: 1.1, gain: 1.02, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.92, 0.8], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.7, fog: [60, 400], card: [1, 0.97, 0.93], sat: 1.06, gain: 1.02, sunDisc: 0 },
  hall: { az: -30, el: 60, sun: [1.0, 0.95, 0.85], sunI: 1.5, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f0ecf4', hemiGnd: '#b8a078', hemiI: 1.6, fog: [60, 400], card: [1, 0.99, 0.96], sat: 1.08, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
