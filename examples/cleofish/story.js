// "Cleopatra catches Antony cheating at fishing" (Plutarch, Antony 29)
export const FPS = 30, N = 843;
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

// ---------- layout: harbour quay at HARB (quay top y 0.75, edge z = HARB-0.6, sea y 0.05) ----------
export const DAIS = [-6, 0, -6], BARB = [8, 0, -4], PL = [4, 0, -3], HARB = [0, 0, -700], CROP = [0, 0, 26], TRI = [2.4, 0, -8.0];
const Q = (x, y, z) => [HARB[0] + x, y, HARB[2] + z];
const QY = 0.75, SEA = 0.05;
const ANT = Q(0, QY, 0.3), CLEO = Q(-0.75, QY, 0.95);
const TIP = Q(0.8, 2.1, -1.6);
export const SHOTS = [
  { id: 'hook', a: 0, b: 134, light: 'day' },
  { id: 'alex', a: 134, b: 234, light: 'day' },
  { id: 'nothing', a: 234, b: 291, light: 'day' },
  { id: 'divers', a: 291, b: 396, light: 'day' },
  { id: 'notices', a: 396, b: 454, light: 'day' },
  { id: 'nextday', a: 454, b: 537, light: 'gold' },
  { id: 'first', a: 537, b: 606, light: 'gold' },
  { id: 'pull', a: 606, b: 712, light: 'gold' },
  { id: 'twist', a: 712, b: 843, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[454, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.75); } return v; };
export const POINT = 40, YANK1 = 92, CAST = 176, EMPTY = 248, D1 = 300, D2 = 314, HANG = 332, YANK2 = 364, NOTICE = 402, WALK = 470, D3 = 546, HANG2 = 560, DIVE = 588, YANK3 = 612, SALT = 650, LAUGH = 664, BUBBLE = 766, DROP = 806, BONK = 818;
export const KICKS = [[POINT, 0.3], [YANK1, 0.4], [YANK2, 0.5], [YANK3, 0.7], [SALT, 0.5], [BONK, 0.9]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// hook position per frame: y of the hook (top of the fish card) and what hangs on it
const FISH_W = 0.34, FISH_H = FISH_W * 360 / 200;
const hookAt = (f) => {
  const s = shotAt(f).id, hx = TIP[0] + 0.05, hz = TIP[2] - 0.05;
  const up = (y0, y1, t0, d) => lerp(y0, y1, easeOut((f - t0) / d));
  switch (s) {
    case 'hook': return { p: [hx, f < YANK1 ? SEA - 0.2 : up(SEA - 0.2, 1.45, YANK1, 8), hz], fish: 'fresh' };
    case 'alex': return { p: [hx, f < CAST ? 1.4 : up(1.4, SEA - 0.2, CAST, 10), hz], fish: null };
    case 'nothing': return { p: [hx, f < EMPTY ? SEA - 0.2 : up(SEA - 0.2, 1.2, EMPTY, 8), hz], fish: null };
    case 'divers': return { p: [hx, f < YANK2 ? SEA + 0.1 : up(SEA + 0.1, 2.0, YANK2, 10), hz], fish: f >= HANG + 14 ? 'fresh' : null };
    case 'notices': case 'nextday': return { p: [hx, SEA - 0.2, hz], fish: null };
    case 'first': return { p: [hx, SEA + 0.1, hz], fish: f >= HANG2 + 14 ? 'salt' : null };
    case 'pull': return { p: [hx, f < YANK3 ? SEA - 0.2 : up(SEA - 0.2, 1.55, YANK3, 10), hz], fish: 'salt' };
    case 'twist': return null;
  }
};
export const worldAt = (f) => { const h = hookAt(f), rodUp = shotAt(f).id === 'twist' ? null : 1;
  return { f, shot: shotAt(f).id, boat: null, rod: h ? { pos: ANT, flip: false, hx: 0.42, hy: 1.2, tip: [TIP[0], TIP[1] + (h.p[1] > 1 ? 0.15 : 0) + 0.03 * Math.sin(f * 0.13), TIP[2]], hook: h.p } : null }; };

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C(Q(0.4, 2.1, 6.4), Q(0.05, 1.5, -0.3), 44, -1), C(Q(0.35, 2.0, 5.6), Q(0.05, 1.55, -0.3), 44, 1), sstep(t));
    case 'alex': return glide(C(Q(3, 3.5, 9), Q(-38, 14, -60), 46, 0), C(Q(0.6, 2.1, 5.8), Q(0.05, 1.4, -0.3), 44, -1), sstep((f - 140) / 70));
    case 'nothing': return glide(C(Q(0.9, 1.9, 4.6), Q(0.35, 1.3, -0.6), 42, 1), C(Q(0.8, 1.85, 4.1), Q(0.35, 1.3, -0.6), 42, -1), sstep(t));
    case 'divers': { const a = C(Q(2.6, 1.0, -6.4), Q(0.8, 0.5, -1.8), 44, -1), b = C(Q(2.4, 1.0, -5.9), Q(0.8, 0.55, -1.8), 44, 1), c2 = C(Q(0.4, 2.0, 5.4), Q(0.1, 1.5, -0.3), 44, 0);
      return f < YANK2 ? glide(a, b, sstep((f - 291) / 70)) : glide(b, c2, sstep((f - YANK2) / 18)); }
    case 'notices': return glide(C(Q(-0.5, 1.9, 3.9), Q(-0.75, 1.75, 0.95), 38, 1), C(Q(-0.6, 1.85, 3.4), Q(-0.75, 1.8, 0.95), 38, -1), sstep(t));
    case 'nextday': return glide(C(Q(-0.7, 2.2, 7.8), Q(-1.1, 1.3, 0.4), 46, -1), C(Q(-0.8, 2.1, 7.2), Q(-1.0, 1.3, 0.4), 46, 1), sstep(t));
    case 'first': return glide(C(Q(2.4, 1.0, -6.3), Q(0.6, 0.5, -1.8), 44, 1), C(Q(2.2, 1.0, -5.8), Q(0.6, 0.55, -1.8), 44, -1), sstep(t));
    case 'pull': return glide(C(Q(-0.55, 2.1, 7.6), Q(-0.6, 1.5, 0.0), 46, -1), C(Q(-0.6, 2.0, 7.0), Q(-0.6, 1.55, 0.0), 46, 1), sstep(t));
    case 'twist': { const a = C(Q(0.2, 2.0, 5.4), Q(-0.6, 1.75, 0.3), 44, 1), b = C(Q(0.0, 1.95, 4.4), Q(-0.55, 1.8, 0.3), 42, -1);
      let c = glide(a, b, sstep((f - 712) / 90)); if (f >= BONK) c = { ...c, roll: c.roll + 2.2 * easeOut((f - BONK) / 10) }; return c; }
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
    case 'notices': return [7, dist(Q(-0.75, 1.8, 0.95))];
    case 'divers': case 'first': return f < YANK2 || s === 'first' ? [4, dist(Q(0.7, 0.4, -1.8))] : [0, 10];
    default: return [0, 10];
  }
};
export const focusAt = (f) => Q(0, 0, -0.5);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);
const spark = (f, id, pos, t0, size = 0.3) => (f >= t0 && f < t0 + 14 ? FX(id, 'spark', pos, q1((f - t0) / 14), size) : null);
const splash = (f, id, pos, t0, size = 0.6) => (f >= t0 && f < t0 + 16 ? FX(id, 'splash', pos, q1((f - t0) / 16), size, { seed: 3 }) : null);
const speech = (id, pos, k, lines, tail = 'left', size = 1.0) => (k > 0 ? FX(id, 'speech', pos, q1(k), size, { txt: lines.join('|'), tail }) : null);
const fishAt = (f, id, hook, kind, wig = 0) => FX(id, 'fish', [hook[0], hook[1] - FISH_H / 2, hook[2]], 0, FISH_W, { o: { salt: kind === 'salt', wig: q1(wig) } });
// diver in the water: only head and shoulders above the surface (card sinks by `sink` m)
const diver = (f, id, who, x, z, up, seed, expr = 'grin') => (up > 0.02 ? P(id, who, Q(x, SEA - 1.25 - 0.9 * (1 - up), z), { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 5 * Math.sin(f * 0.2 + seed) }, { noBlob: true }) : null);
const ant = (f, expr, opts = {}) => stand(f, 'ant', 'anto', ANT, 11, expr, { rod: 0.5, ...opts });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  const h = hookAt(f);
  if (h && h.fish) push(fishAt(f, 'fish', h.p, h.fish, Math.sin(f * 0.5) * (h.fish === 'fresh' ? 1 : 0.4)));
  switch (s) {
    case 'hook': {
      push(ant(f, f >= YANK1 + 4 ? 'grin' : 'nervous', { rod: f >= YANK1 ? 1 : 0.5 }));
      push(stand(f, 'cl', 'cleo', CLEO, 21, f >= POINT ? 'sly' : 'neutral', f >= POINT ? { point: q1(back((f - POINT) / 8)) } : {}));
      push(splash(f, 'sp', Q(0.85, 0.25, -1.65), YANK1, 0.6), spark(f, 'sk', Q(1.0, 1.9, -1.5), YANK1 + 8, 0.25));
      break;
    }
    case 'alex': {
      push(ant(f, 'grin', { rod: f < CAST ? 1 : q1(1 - easeOut((f - CAST) / 8) * 0.5) }));
      push(stand(f, 'cl', 'cleo', CLEO, 21, 'smile', {}));
      push(stand(f, 'f1', 'fr1', Q(-1.5, QY, 1.5), 31, 'smile', {}));
      push(splash(f, 'sp', Q(0.85, 0.25, -1.65), CAST + 9, 0.5));
      break;
    }
    case 'nothing': {
      push(ant(f, f >= EMPTY + 6 ? 'pained' : 'neutral', { rod: f >= EMPTY ? 1 : 0.5, headTilt: f >= EMPTY + 6 ? -6 : 0 }));
      push(stand(f, 'cl', 'cleo', CLEO, 21, f >= EMPTY + 10 ? 'sly' : 'smile', {}));
      push(splash(f, 'sp', Q(0.85, 0.25, -1.65), EMPTY, 0.4));
      break;
    }
    case 'divers': {
      const u1 = sstep((f - D1) / 10) * (1 - sstep((f - 352) / 10)), u2 = sstep((f - D2) / 10) * (1 - sstep((f - 356) / 10));
      push(diver(f, 'd1', 'div1', 0.35, -1.9, u1, 41), diver(f, 'd2', 'div1', 1.35, -2.1, u2, 42, 'sly'));
      push(splash(f, 'ds1', Q(0.35, 0.25, -1.8), D1, 0.5), splash(f, 'ds2', Q(1.35, 0.25, -2.0), D2, 0.5));
      if (f >= HANG && f < HANG + 14) { const k = (f - HANG) / 14; push(FX('fm', 'fish', [lerp(Q(0.35, 0, 0)[0], h.p[0], k), SEA + 0.2 + 0.25 * Math.sin(k * Math.PI), TIP[2] - 0.05], 0, FISH_W, { o: { wig: q1(Math.sin(f)) } })); }
      push(splash(f, 'ys', Q(0.85, 0.25, -1.65), YANK2, 0.6));
      if (f >= YANK2 + 6) push(ant(f, 'laugh', { rod: 1, headTilt: 5 * Math.sin(f * 0.4) }));
      if (f >= YANK2 + 6) push(stand(f, 'cl', 'cleo', CLEO, 21, 'smile', {}));
      break;
    }
    case 'notices': {
      push(stand(f, 'cl', 'cleo', CLEO, 21, f >= NOTICE + 4 ? 'sly' : 'neutral', { headTilt: f >= NOTICE + 4 ? 7 : 0 }));
      push(spark(f, 'ns', Q(-0.5, 2.35, 1.1), NOTICE + 10, 0.2));
      push(ant(f, 'grin', { rod: 0.5 }));
      break;
    }
    case 'nextday': {
      push(ant(f, 'grin', { rod: 0.5 }));
      push(stand(f, 'cl', 'cleo', CLEO, 21, 'sly', { point: q1(0.4 + 0.2 * Math.sin(f * 0.2)) }));
      const k = sstep((f - WALK) / 45);
      push(walker(f, 'f1', 'fr1', Q(lerp(-4.0, -1.6, k), QY, 1.4), 31, 'smile'), walker(f, 'f2', 'fr2', Q(lerp(-4.7, -2.2, k), QY, 0.7), 32, 'grin'), walker(f, 'f3', 'fr3', Q(lerp(-5.3, -2.7, k), QY, 1.8), 33, 'smile'));
      break;
    }
    case 'first': {
      const u = sstep((f - D3) / 10) * (1 - sstep((f - DIVE) / 8));
      push(diver(f, 'd3', 'div2', 0.4, -1.9, u, 43, f > HANG2 + 14 ? 'grin' : 'sly'));
      push(splash(f, 'ds3', Q(0.4, 0.25, -1.8), D3, 0.5), splash(f, 'dv3', Q(0.4, 0.25, -1.8), DIVE + 4, 0.6));
      if (f >= HANG2 && f < HANG2 + 14) { const k = (f - HANG2) / 14; push(FX('fm', 'fish', [lerp(Q(0.4, 0, 0)[0], h.p[0], k), SEA + 0.2 + 0.25 * Math.sin(k * Math.PI), TIP[2] - 0.05], 0, FISH_W, { o: { salt: true } })); }
      break;
    }
    case 'pull': {
      push(ant(f, f >= SALT ? 'shock' : f >= YANK3 ? 'grin' : 'neutral', { rod: f >= YANK3 ? 1 : 0.5, headTilt: f >= SALT ? 6 * Math.sin((f - SALT) * 0.5) * Math.exp(-(f - SALT) / 20) : 0 }));
      push(splash(f, 'ys', Q(0.85, 0.25, -1.65), YANK3, 0.6));
      for (let i = 0; i < 5; i++) push(spark(f, 'ss' + i, Q(0.8 + (i % 2) * 0.4, 1.3 + 0.1 * i, -1.9), SALT + i * 4, 0.16));
      const lg = f >= LAUGH, tl = lg ? 6 * Math.sin(f * 0.6) : 0;
      push(stand(f, 'cl', 'cleo', CLEO, 21, lg ? 'laugh' : 'sly', { headTilt: tl }));
      push(stand(f, 'f1', 'fr1', Q(-1.5, QY, 1.5), 31, lg ? 'laugh' : 'smile', { headTilt: -tl }));
      push(stand(f, 'f2', 'fr2', Q(-1.95, QY, 0.6), 32, lg ? 'laugh' : 'grin', { headTilt: tl, cheer: lg ? q1(0.5 + 0.4 * Math.sin(f * 0.5)) : undefined }));
      break;
    }
    case 'twist': {
      const bonk = f >= BONK;
      push(stand(f, 'ant', 'anto', Q(-0.15, QY, 0.3), 11, bonk ? 'dazed' : 'pained', { headTilt: bonk ? 6 * Math.sin(f * 0.3) : -4 }));
      push(stand(f, 'cl', 'cleo', Q(-1.05, QY, 0.5), 21, 'sly', f >= BUBBLE - 30 ? { point: q1(back((f - BUBBLE + 30) / 8) * 0.6) } : {}));
      push(speech('sb', Q(-0.6, 2.62, 0.6), pop(f, BUBBLE, 840), ['YOUR CATCH:', 'KINGDOMS!'], 'left', 0.8));
      if (f >= DROP && f < BONK + 2) { const k = clamp((f - DROP) / (BONK - DROP)); push(FX('ff', 'fish', Q(-0.15, lerp(3.6, 2.45, easeIn(k)), 0.35), 0, FISH_W * 0.8, { o: { salt: true }, rotZ: 2.6 })); }
      push(stars(f, 'bs', Q(-0.15, 2.45, 0.4), BONK, 0.6, 22), puff(f, 'bp', Q(-0.15, 2.3, 0.4), BONK, 0.4));
      if (f >= BONK + 2) push(FX('fl', 'fish', Q(0.35, QY + 0.08, 0.6), 0, FISH_W * 0.8, { o: { salt: true }, rotZ: 1.57 }));
      break;
    }
  }
  return A;
};
// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [90, 800], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
  gold: { az: 20+35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 0.1+2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [90, 800], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  dusk: { az: -60, el: 16, sun: [1.0, 0.74, 0.58], sunI: 2.0, sky: '#5a4a8a', hor: '#e8a07a', hemiSky: '#9aa0c8', hemiGnd: '#5a4a40', hemiI: 1.2, fog: [80, 700], card: [0.97, 0.92, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  night: { az: -30, el: 40, sun: [0.62, 0.7, 1.0], sunI: 1.3, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5868a8', hemiGnd: '#2a2a3a', hemiI: 1.2, fog: [90, 600], card: [0.86, 0.9, 1.0], sat: 0.98, gain: 1.1, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
