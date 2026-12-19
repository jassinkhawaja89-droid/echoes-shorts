// "Piper Cub pistol fight" (April 1945) — pure functions of the frame number (30 fps).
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
// pasture PAST at the origin (cows), Storch comes to rest at SL, the Cub stops at CL
export const PAST = [0, 0, 0], SL = [8, 0, -9], CL = [-8, 0, 3], SYAW = 2.68;

export const SHOTS = [
  { id: 'hook', a: 0, b: 128, light: 'day' },
  { id: 'cub', a: 128, b: 286, light: 'day' },
  { id: 'storch', a: 286, b: 361, light: 'day' },
  { id: 'dive', a: 361, b: 462, light: 'day' },
  { id: 'fire', a: 462, b: 548, light: 'day' },
  { id: 'hits', a: 548, b: 579, light: 'day' },
  { id: 'spin', a: 579, b: 660, light: 'day' },
  { id: 'land', a: 660, b: 722, light: 'day' },
  { id: 'surr', a: 722, b: 775, light: 'day' },
  { id: 'end', a: 775, b: 889, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const CAL = 140, SEE = 296, OPEN = 425, RELOAD = 508, MAGDROP = 516, CRASH = 634, TOUCH = 690, STOP = 712, OUT = 704, HANDS = 728, MEDAL = 790, BUTTON_F = 852;
// shots fired: [frame, who] (0 = Francies, 1 = Martin)
export const SHOTS_FIRED = [[24, 1], [34, 0], [46, 1], [58, 0], [70, 1], [82, 0], [94, 1],
  [468, 1], [474, 0], [480, 1], [487, 0], [493, 1], [500, 0], [506, 1], [530, 1], [535, 0], [541, 1], [546, 0]];
export const HITS = [552, 558, 564, 570];
export const FLASH = [[128, 6], [579, 6], [660, 5], [775, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[OPEN, 0.3], [CRASH, 0.8], [TOUCH, 0.4], [HANDS, 0.3], [MEDAL, 0.4], [BUTTON_F, 0.6], ...HITS.map((h) => [h, 0.25])];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- planes: {on, x, y, z, yaw, pitch, roll, prop, door} (x forward, Euler order YZX) ----------
const OFF = { on: 0, x: 0, y: -80, z: 0, yaw: 0, pitch: 0, roll: 0, prop: 0, door: 0 };
export const cubAt = (f) => {
  const s = shotAt(f).id;
  if (f < 579) {
    const dv = sstep((f - 365) / 80), x = -200 + 1.2 * f;
    const y = 42 - 12 * dv + 0.25 * Math.sin(f * 0.05);
    const pitch = -0.32 * Math.sin(Math.PI * clamp((f - 365) / 85)) + 0.02 * Math.sin(f * 0.07);
    return { on: 1, x, y, z: 0, yaw: 0, pitch, roll: 0.04 * Math.sin(f * 0.045), prop: f * 1.9, door: f >= 548 ? 1 : easeOut((f - OPEN) / 8) };
  }
  if (s === 'land' || s === 'surr' || s === 'end') {
    if (f >= STOP) return { on: 1, x: CL[0], y: 2.4, z: s === 'end' ? -1.5 : CL[2], yaw: 0, pitch: 0.1, roll: 0, prop: s === 'end' ? 0 : f * 0.4 * clamp((760 - f) / 40), door: 1 };
    const t = (f - 660) / (STOP - 660), x = lerp(-70, CL[0], 1 - (1 - t) ** 2);
    const y = f < TOUCH ? lerp(14, 2.4, sstep((f - 660) / (TOUCH - 660))) : 2.4 + 0.15 * Math.abs(Math.sin((f - TOUCH) * 0.5)) * (1 - (f - TOUCH) / 22);
    return { on: 1, x, y, z: CL[2], yaw: 0, pitch: f < TOUCH ? 0.02 : 0.1, roll: 0, prop: f * 1.6, door: 1 };
  }
  return OFF;
};
// Storch: relative to the Cub in the air, then its own spin into the pasture
export const storchAt = (f) => {
  const s = shotAt(f).id, C = cubAt(f);
  if (s === 'storch' || s === 'dive' || s === 'fire' || s === 'hits') {
    let rel;
    if (s === 'storch') rel = L3([42, -14, 4], [24, -13, 6], (f - 286) / 75);
    else if (s === 'dive') rel = L3([24, -13, 6], [5, -3.5, 10], sstep((f - 361) / 101));
    else rel = [5 - 0.01 * (f - 462), -3.5 + 0.3 * Math.sin(f * 0.06), 10];
    return { on: 1, x: C.x + rel[0], y: C.y + rel[1], z: rel[2], yaw: 0, pitch: 0.02 * Math.sin(f * 0.08), roll: s === 'hits' ? 0.15 * Math.sin(f * 0.6) : 0.05 * Math.sin(f * 0.06), prop: f * 1.8, smoke: s === 'hits' && f >= HITS[1] };
  }
  if (s === 'spin') {
    const t = clamp((f - 579) / (CRASH - 579)), a = t * 6.5;
    if (f < CRASH) return { on: 1, x: lerp(-30, SL[0], t) + 6 * Math.cos(a) * (1 - t), y: lerp(34, 2.6, t * t * 0.6 + t * 0.4), z: SL[2] + 6 * Math.sin(a) * (1 - t), yaw: SYAW - 9.1 * (1 - t), pitch: -0.55, roll: 0.5, prop: f * 0.6, smoke: true };
  }
  if (s === 'spin' || s === 'land' || s === 'surr') return { on: 1, x: SL[0], y: 2.1, z: SL[2], yaw: SYAW, pitch: -0.32, roll: 0.22, prop: 0, smoke: false, rest: 1 };
  return OFF;
};
/** local -> world for a plane state (Euler YZX: Ry * Rz * Rx) */
export const toWorld = (P, l) => {
  let [x, y, z] = l;
  let c = Math.cos(P.roll), s = Math.sin(P.roll); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(P.pitch); s = Math.sin(P.pitch); [x, y] = [x * c - y * s, x * s + y * c];
  c = Math.cos(P.yaw); s = Math.sin(P.yaw); [x, z] = [x * c + z * s, -x * s + z * c];
  return [P.x + x, P.y + y, P.z + z];
};
export const SEAT_F = [0.45, -1.1, 0], SEAT_M = [-1.45, -1.1, 0];
// smoke trail: positions of the Storch at earlier frames
const trailAt = (f) => { const r = []; const s = shotAt(f).id; if (s !== 'spin' && s !== 'hits') return r;
  for (let k = 3; k < 40; k += 5) { const g = f - k; if (g < 552 || shotAt(g).id !== s) break; const P = storchAt(g); if (!P.on || !P.smoke) break; r.push({ pos: toWorld(P, [1.6, 0.3, 0]), age: k / 40, seed: g }); } return r; };
export const worldAt = (f) => ({ shot: shotAt(f).id, cub: cubAt(f), storch: storchAt(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  const Cb = cubAt(f), St = storchAt(f), cub = [Cb.x, Cb.y, Cb.z];
  let c;
  switch (s.id) {
    case 'hook': { const k = sstep((f - 70) / 58);
      c = C(add3(cub, [lerp(-0.3, 3, k), lerp(0.4, 1.2, k), lerp(6.4, 19, k)]), add3(cub, [lerp(-0.3, -1.2, k), lerp(0.35, 0.3, k), 0]), lerp(46, 48, k), lerp(-2, 2, t)); break; }
    case 'cub': { const k = sstep((f - 200) / 80);
      c = C(add3(cub, [lerp(14, 1.8, k), lerp(-4, 0.4, k), lerp(30, 6.5, k)]), add3(cub, [lerp(-1, -0.2, k), lerp(0.5, 0.1, k), 0]), lerp(46, 42, k), lerp(-3, 1, t)); break; }
    case 'storch': { const S = [St.x, St.y, St.z];
      c = C(add3(cub, [lerp(-13, -11, t), lerp(4.5, 4, t), lerp(2.5, 3.5, t)]), L3(add3(cub, [6, -3, 2]), S, 0.55 + 0.1 * t), 46, lerp(-2, 2, t)); break; }
    case 'dive': { const k = sstep((f - 361) / 40);
      c = C(toWorld(Cb, [lerp(-3, -0.45, k), lerp(1.6, 0.45, k), lerp(11, 5.4, k)]), toWorld(Cb, [-0.5, 0.35, 0]), 46, lerp(-6, 1, k) + (Cb.pitch * 57) * 0.5); break; }
    case 'fire': c = C(toWorld(Cb, [lerp(-0.2, -0.4, t), lerp(0.5, 0.4, t), lerp(6.5, 6.1, t)]), toWorld(Cb, [-0.3, 0.35, 0]), 46, lerp(-1, 2, t)); break;
    case 'hits': { const S = [St.x, St.y, St.z]; c = C(add3(S, [lerp(-4, -2.5, t), -2.2, 13]), add3(S, [0.6, 0.2, 0]), 42, lerp(3, -3, t)); break; }
    case 'spin': { const S = [St.x, St.y, St.z], G = [SL[0] - 1, 2.0, SL[2]];
      c = C([lerp(-6, -3, t), lerp(1.4, 2.2, t), 20], f < CRASH ? L3(G, S, 0.8 * (1 - sstep((f - 610) / 24))) : G, 48, lerp(-3, 2, t)); break; }
    case 'land': { const cx = Math.max(cubAt(f).x, -40) - 2.5; c = C([cx + 2 * t, 3.0, 33], [cx + 4 * sstep((f - 708) / 14), 2.0, 2], 44, lerp(-2, 1, t)); break; }
    case 'surr': c = glide(C([-4.0, 1.7, 10.5], [3.8, 1.35, -3.0], 42, -1), C([-3.2, 1.6, 9.0], [4.0, 1.35, -3.0], 40, 1.5), sstep(t)); break;
    case 'end': { const k = sstep((f - 775) / 100);
      c = C([lerp(-6.0, -6.2, k), lerp(1.7, 1.55, k), lerp(17.5, 13.9, k)], [-6.25, lerp(1.6, 1.5, k), 8.4], 46, lerp(-1, 1, k));
      if (f >= BUTTON_F) c.roll += 3.5 * easeOut((f - BUTTON_F) / 12); break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f), Cb = cubAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'fire': case 'dive': return [5, dist(toWorld(Cb, [-0.5, 0.2, 0]))];
    case 'surr': return [4, dist([4.2, 1.4, -3])];
    case 'end': return [5, dist([-6.3, 1.6, 8.3])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, Cb = cubAt(f), St = storchAt(f);
  if (s === 'storch' || s === 'hits') return [St.x, St.y, St.z];
  if (f < 579) return [Cb.x, Cb.y, Cb.z];
  return [0, 0, 0]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, type: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const fireK = (f, who) => { for (const [a, w] of SHOTS_FIRED) if (w === who && f >= a && f < a + 5) return q1((f - a) / 5); return 0; };
const lastShot = (f, who) => { let r = null; for (const [a, w] of SHOTS_FIRED) if (w === who && f >= a && f < a + 8) r = a; return r; };
const SC = 0.88; // cabin card scale

const cows = (f, A, list) => list.forEach(([x, z, flip, seed, size = 2.6]) => {
  const look = clamp((f - 640) / 10) * (seed % 2 ? 1 : 0.6);
  A.push(FX('cow' + seed, 'cow', [x, 0.253 * size, z], 1, size, { flip, o: { look: q1(look), chew: q1((f * 0.05 + seed) % 1), moo: seed === 2 && f > 650 && f < 668 ? 1 : 0 }, cast: 1 }));
});
const COWS = [[-6, 11, false, 1, 3.0], [2.5, 10, true, 2, 3.0], [16, -6, true, 3], [-14, -6, false, 4], [0, -15, false, 5], [-12, 8, true, 6, 2.6]];

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const Cb = cubAt(f);
  const inCab = (id, who, seat, seed, o, ex = {}) => A.push(per(id, who, toWorld(Cb, seat), seed, o, { scale: SC, noBlob: true, roll: -Cb.pitch * 0.6, ...ex }));
  const bang = (who, seat, off = [0.42, 0.98, 0.15]) => { const a = lastShot(f, who); if (a === null) return; const p = toWorld(Cb, [seat[0] + off[0] * SC * 1.2, seat[1] + off[1] * SC * 1.25, seat[2] + off[2]]);
    A.push(FX('bang' + who, 'bang', p, q1((f - a) / 8), 1.0, { seed: a % 7, o: { text: 'BANG!' } })); };
  switch (s) {
    case 'hook': case 'fire': {
      const hook = s === 'hook';
      const reload = !hook && f >= RELOAD && f < 528;
      const fk = (w) => fireK(f, w);
      inCab('fran', 'francies', SEAT_F, 11, { expr: hook ? 'grin' : 'stern', pistol: reload ? undefined : q1(hook ? 0.9 : 0.55), aim: undefined, fire: fk(0), reload: reload ? q1(clamp((f - RELOAD) / 10)) : undefined, headTilt: 4 * Math.sin(f * 0.2) });
      inCab('mart', 'martin', SEAT_M, 23, { expr: reload ? 'nervous' : hook ? 'grin' : 'stern', aim: reload ? undefined : q1(0.6 + 0.3 * Math.sin(f * 0.1)), fire: fk(1), reload: reload ? q1(clamp((f - RELOAD - 4) / 10)) : undefined, headTilt: 3 * Math.sin(f * 0.17) });
      bang(0, SEAT_F, [0.4, 1.12, 0.2]); bang(1, SEAT_M, [0.62, 0.86, 0.2]);
      if (!hook && f >= MAGDROP && f < MAGDROP + 26) { const d = (f - MAGDROP) / 30; A.push(FX('mag', 'mag', toWorld(Cb, [SEAT_M[0] + 0.2, -0.1 - 4 * d * d, 0.95 + 0.4 * d]), 1, 0.22, { rotZ: d * 5 })); }
      break; }
    case 'cub': {
      const wave = f > 238 ? q1(0.5 + 0.5 * Math.sin(f * 0.35)) : undefined;
      inCab('fran', 'francies', SEAT_F, 11, { expr: 'grin', cheerL: wave, headTilt: 4 * idle(f, 1) });
      inCab('mart', 'martin', SEAT_M, 23, { expr: 'smile', headTilt: 3 * idle(f, 2) });
      if (f >= CAL) A.push(FX('cal', 'year', toWorld(Cb, [5.5, 3.6, 3]), q1(back(clamp((f - CAL) / 12))), 2.6, { o: { top: 'APRIL', big: 1945 } }));
      break; }
    case 'storch': {
      if (f >= SEE) A.push(FX('mark', 'mark', toWorld(Cb, [-1.5, 3.0, 1.5]), q1(back(clamp((f - SEE) / 10))), 1.6));
      break; }
    case 'dive': {
      const open = f >= OPEN;
      inCab('fran', 'francies', SEAT_F, 11, { expr: 'stern', headTilt: -6 + 3 * Math.sin(f * 0.1) });
      inCab('mart', 'martin', [SEAT_M[0], SEAT_M[1] + (open ? 0.06 : 0), open ? 0.35 : 0], 23, { expr: open ? 'grin' : 'shock', pistol: q1(open ? 0.6 : 0.2), headTilt: open ? 8 : -4 }, { roll: -Cb.pitch * 0.6 + (open ? -0.12 : 0) });
      break; }
    case 'hits': {
      const St = storchAt(f);
      HITS.forEach((h, i) => { if (f >= h && f < h + 8) A.push(FX('hit' + i, 'bang', toWorld(St, [[1.2, 0.6, 0.9], [0.2, 0.9, 0.9], [2.4, 0.1, 0.9], [-0.6, 0.4, 0.9]][i]), q1((f - h) / 8), 1.1, { seed: i * 3, o: {} })); });
      for (const p of trailAt(f)) A.push(FX('sm' + (p.seed % 12), 'smoke', p.pos, q1(p.age), 1.6 + 1.6 * p.age));
      break; }
    case 'spin': {
      cows(f, A, COWS);
      for (const p of trailAt(f)) A.push(FX('sm' + (p.seed % 12), 'smoke', p.pos, q1(p.age), 2.2 + 2.0 * p.age));
      if (f >= CRASH && f < CRASH + 20) A.push(FX('puff', 'puff', [SL[0], 0.4, SL[2] + 1.5], q1((f - CRASH) / 20), 6));
      if (f >= CRASH + 4) A.push(FX('stars', 'stars', [SL[0], 4.4, SL[2] + 1.0], q1(((f - CRASH) % 30) / 30), 3.6));
      break; }
    case 'land': case 'surr': {
      cows(f, A, s === 'surr' ? COWS.slice(2, 5) : COWS);
      if (s === 'land' && f >= TOUCH && f < TOUCH + 16) A.push(FX('dust', 'puff', [cubAt(f).x + 0.8, 0.3, CL[2] + 1.5], q1((f - TOUCH) / 16), 3));
      A.push(FX('stars', 'stars', [SL[0], 4.4, SL[2] + 1.0], q1((f % 30) / 30), 3.6));
      if (f >= OUT) {
        const up = clamp((f - HANDS + 10) / 10), k = clamp((f - OUT) / 14);
        A.push(per('gp', 'gpilot', [lerp(SL[0] - 1.5, 3.4, k), 0, lerp(SL[2] + 2.5, -2.6, k)], 31, { expr: up > 0 ? 'nervous' : 'dazed', mode: k < 1 ? 'stroll' : 'stand', phase: (f * 0.06) % 1, handsUp: up > 0 ? q1(up) : undefined, headTilt: 4 * Math.sin(f * 0.2) }));
        A.push(per('go', 'gobs', [lerp(SL[0] - 0.2, 5.3, k), 0, lerp(SL[2] + 2.0, -3.6, k)], 41, { expr: up > 0 ? 'pained' : 'dazed', mode: k < 1 ? 'stroll' : 'stand', phase: (f * 0.06 + 0.3) % 1, handsUp: up > 0 ? q1(up * 0.9) : undefined, headTilt: -4 + 4 * Math.sin(f * 0.25) }));
      }
      if (f >= STOP + 4) {
        const k = clamp((f - STOP - 4) / 16);
        A.push(per('fran', 'francies', [lerp(CL[0] + 1, -1.57, k), 0, lerp(CL[2] + 1.6, 5.18, k)], 11, { expr: 'stern', mode: k < 1 ? 'stroll' : 'stand', phase: (f * 0.06) % 1, aim: f > HANDS - 8 ? q1(0.4) : undefined, pistol: f > HANDS - 8 ? undefined : 0.3 }));
        A.push(per('mart', 'martin', [lerp(CL[0] - 0.5, -1.5, k), 0, lerp(CL[2] + 2.0, 3.6, k)], 23, { expr: 'grin', mode: k < 1 ? 'stroll' : 'stand', phase: (f * 0.06 + 0.5) % 1, aim: f > HANDS - 4 ? q1(0.3) : undefined, pistol: f > HANDS - 4 ? undefined : 0.3 }));
      }
      if (s === 'surr' && f >= HANDS && f < HANDS + 18) A.push(FX('mark', 'mark', [4.3, 3.3, -3.2], q1(back(clamp((f - HANDS) / 10))), 1.2));
      break; }
    case 'end': {
      cows(f, A, [[-11.5, 3.5, false, 6, 2.2]]);
      const ch = f > 840 ? q1(0.6 + 0.4 * Math.abs(Math.sin(f * 0.25))) : undefined;
      A.push(per('fran', 'francies', [-6.95, 0, 8.2], 11, { expr: f > 800 ? 'grin' : 'smile', pistol: q1(0.85 + 0.1 * Math.sin(f * 0.15)), cheerL: ch, headTilt: 5 * idle(f, 1) }));
      A.push(per('mart', 'martin', [-5.55, 0, 8.4], 23, { expr: f > 800 ? 'laugh' : 'grin', pistol: q1(0.85 + 0.1 * Math.sin(f * 0.15 + 1)), cheerL: ch, headTilt: -4 * idle(f, 2) }));
      if (f >= MEDAL) A.push(FX('medal', 'medal', [-6.25, 2.55 + 0.05 * Math.sin(f * 0.1), 8.0], q1(back(clamp((f - MEDAL) / 14))), 1.05));
      if (f >= BUTTON_F) A.push(FX('spk', 'spark', [-6.25, 3.0, 8.1], q1((f - BUTTON_F) / 22), 2.0));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 38, sun: [1.0, 0.97, 0.9], sunI: 2.3, sky: '#4a8ed0', hor: '#d4e6f2', hemiSky: '#c6dcf2', hemiGnd: '#a8b48a', hemiI: 1.15, fog: [160, 1200], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 20, sun: [1.0, 0.86, 0.66], sunI: 2.2, sky: '#6a9ad0', hor: '#f4dcbc', hemiSky: '#e8dccc', hemiGnd: '#b8b08a', hemiI: 1.2, fog: [150, 1100], card: [1, 0.97, 0.93], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
