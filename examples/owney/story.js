// "Owney the postal dog" (Albany 1888 - world trip 1895) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 871;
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
export const PO = [-120, 0, 0], GH = [120, 0, 0], RZ = -60, LEWX = 300;
const GLOBE = [40, 2.7, RZ - 2.5];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 140, light: 'day' },
  { id: 'adopt', a: 140, b: 297, light: 'day' },
  { id: 'bags', a: 297, b: 398, light: 'indoor' },
  { id: 'train', a: 398, b: 490, light: 'day' },
  { id: 'tags', a: 490, b: 566, light: 'indoor' },
  { id: 'jacket', a: 566, b: 659, light: 'day' },
  { id: 'world', a: 659, b: 768, light: 'gold' },
  { id: 'stamp', a: 768, b: 871, light: 'indoor' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const TICKET = 96, ADOPT = 240, HOP = 330, JUMP = 425, TAG_T = [503, 516, 529, 542], JACKET = 622, FLY = 818, STAMP = 838;
export const FLASH = [[140, 5], [297, 6], [398, 5], [490, 6], [566, 5], [659, 6], [768, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[TICKET, 0.5], [ADOPT, 0.3], [HOP + 10, 0.4], [JUMP + 10, 0.5], [JACKET, 0.5], [STAMP, 0.8]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const trainX = (f) => { const s = shotAt(f).id; if (s === 'hook') return -14 + f * 0.22; if (s === 'train') return 20 + 3.0 * easeIn((f - 432) / 58) * Math.max(0, (f - 432) / 58) * 6; return -14; };
export const worldAt = (f) => ({ shot: shotAt(f).id, trainX: trainX(f), door: 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const P0 = (x, y, z) => [PO[0] + x, y, PO[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const x = trainX(f); c = C([x + 0.2 - 0.8 * t, 2.0, RZ + 5.0 - 0.9 * t], [x - 0.1, 1.6, RZ + 1.0], 44, -1 + 2 * t); break; }
    case 'adopt': c = glide(C([4.8, 2.4, 6.5], [5.2, 1.4, -1.0], 46, -1), C([5.5, 1.3, 3.6], [5.6, 0.9, -1.0], 44, 1), sstep((f - 142) / 110)); break;
    case 'bags': c = glide(C(P0(-1.0, 1.7, 3.8), P0(-1.4, 1.0, -1.2), 44, -1), C(P0(-1.3, 1.6, 2.6), P0(-1.6, 1.05, -1.3), 42, 1), sstep(t)); break;
    case 'train': { const x = trainX(f); c = glide(C([20.3, 1.6, RZ + 5.6], [20.1, 1.1, RZ + 1.2], 46, -1), C([x + 0.6, 2.0, RZ + 5.2], [x + 0.1, 1.5, RZ + 0.9], 46, 1), sstep((f - 400) / 60)); break; }
    case 'tags': c = glide(C(P0(0.2, 1.4, 3.6), P0(0.2, 0.85, 0), 44, -1), C(P0(0.2, 1.3, 2.7), P0(0.2, 0.8, 0.1), 42, 1), sstep(t)); break;
    case 'jacket': c = glide(C([3.4, 1.6, 4.8], [3.4, 1.0, 0.3], 44, 1), C([3.4, 1.0, 2.6], [3.4, 0.55, 0.3], 42, -1), sstep(t)); if (f >= JACKET) c = creep(c, -0.04 * easeOut((f - JACKET) / 12)); break;
    case 'world': c = glide(C([GLOBE[0] - 0.4, 1.8, GLOBE[2] + 8.0], [GLOBE[0], 2.9, GLOBE[2]], 44, -1), C([GLOBE[0] + 0.3, 2.4, GLOBE[2] + 6.4], [GLOBE[0], 2.9, GLOBE[2]], 44, 1), sstep(t)); break;
    case 'stamp': {
      c = glide(C(P0(1.6, 1.75, 2.6), P0(1.6, 1.45, -1.0), 44, -1), C(P0(1.65, 1.6, 1.5), P0(1.65, 1.5, -1.1), 42, 1), sstep((f - 770) / 70));
      if (f >= STAMP) c = creep(c, 0.08 * easeOut((f - STAMP) / 10));
      c.roll += f >= STAMP ? 2 * easeOut((f - STAMP) / 10) : 0; break; }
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
    case 'adopt': return [f > 220 ? 5 : 0, dist([5.6, 0.8, -1.0])];
    case 'bags': return [5, dist(P0(-1.7, 1.2, -1.4))];
    case 'tags': return [6, dist(P0(0.2, 0.6, 0.2))];
    case 'jacket': return [5, dist([3.4, 0.5, 0.4])];
    case 'stamp': return [5, dist(P0(1.55, 1.5, -1.1))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: [trainX(f), 0, RZ], adopt: [5.5, 0, -1], bags: P0(-1.5, 0, -1.2), train: [trainX(f), 0, RZ], tags: P0(0.2, 0, 0), jacket: [3.4, 0, 0.3], world: [GLOBE[0], 0, GLOBE[2]], stamp: P0(1.5, 0, -1) }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
// Owney: dog card 0.6 m wide, card centre 0.2 m above the paws
const DS = 0.6, DH = 0.2;
const dog = (f, feet, o = {}, x = {}) => FX('owney', 'dog', [feet[0], feet[1] + DH, feet[2]], 0, DS, { o: { wag: q2((f / 9) % 1), ears: 0.5, ...o }, ...x });
const clerk = (id, who, f, pos, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'smile', seed: id.length * 7 + 3, blink: blinkAt(f, id.length * 7), headTilt: 3 * idle(f, id.length), ...o }, x);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const x = trainX(f);
      push(dog(f, [x - 0.35, 1.05, RZ + 0.95], { mouth: f >= TICKET ? q1(0.5 + 0.5 * Math.sin(f * 0.4)) : 0, ears: q1(0.6 + 0.4 * Math.sin(f * 0.7)) }));
      A.push(P('mailman', 'mailman', [x + 0.45, 1.05, RZ + 0.6], { mode: 'stand', expr: f >= TICKET ? 'laugh' : 'smile', seed: 21, blink: blinkAt(f, 21), headTilt: 3 * idle(f, 4), shrug: f >= TICKET ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }, { flip: true, noBlob: true }));
      if (f >= TICKET - 6) push(FX('tick', 'ticket', [x - 0.2, 2.05, RZ + 1.1], q1(back(clamp((f - TICKET + 6) / 10))), 0.75));
      for (let i = 0; i < 4; i++) { const tt = ((f) / 20 + i / 4) % 1; push(FX('stm' + i, 'steam', [x + 8.4 + 2.3 - 3.5 * tt, 3.9 + 1.4 * tt, RZ], q1(tt), 1.6 + 1.2 * tt)); }
      break;
    }
    case 'adopt': {
      const w = sstep((f - 150) / 80), walking = f > 150 && f < 228;
      const dx = lerp(3.6, 5.15, w), hop = walking ? 0.05 * Math.abs(Math.sin(f * 0.6)) : 0;
      push(dog(f, [dx, hop, -0.75], { ears: walking ? q1(0.5 + 0.3 * Math.sin(f * 0.6)) : 0.4, mouth: f >= ADOPT ? 0.6 : 0 }));
      const ad = f >= ADOPT;
      A.push(clerk('clerk', 'clerk', f, [6.1, 0, -1.2], { expr: ad ? 'grin' : f > 200 ? 'shock' : 'neutral', present: ad ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }, { flip: true }));
      if (ad) push(FX('heart', 'heart', [5.75, 2.25 + 0.15 * clamp((f - ADOPT) / 30), -1.0], 0, 0.32 * back(clamp((f - ADOPT) / 8))));
      break;
    }
    case 'bags': {
      const top = P0(-1.9, 1.05, -1.35), start = P0(-0.7, 0, -0.6);
      let feet = start, sl = false;
      if (f >= HOP && f < HOP + 12) { const k = (f - HOP) / 12; feet = L3(start, top, k); feet = [feet[0], feet[1] + 0.5 * Math.sin(Math.PI * k), feet[2]]; }
      else if (f >= HOP + 12) { feet = top; sl = f > 368; }
      push(dog(f, feet, { flip: false, sleep: sl ? 1 : 0, ears: sl ? 0.2 : 0.6, mouth: !sl && f >= HOP + 12 ? 0.5 : 0 }, { flip: f < HOP }));
      A.push(clerk('clerk2', 'clerk2', f, P0(0.35, 0, -0.4), { expr: f >= HOP + 12 ? 'laugh' : 'smile' }, { flip: true }));
      if (f >= HOP + 14) push(FX('heart', 'heart', P0(-1.75, 1.75 + 0.12 * Math.sin(f * 0.15), -1.25), 0, 0.26 * back(clamp((f - HOP - 14) / 8))));
      break;
    }
    case 'train': {
      const x = trainX(f);
      let feet = [20.0, 0, RZ + 2.2];
      if (f >= JUMP && f < JUMP + 12) { const k = (f - JUMP) / 12; feet = L3([20.0, 0, RZ + 2.2], [x - 0.3, 1.05, RZ + 0.95], k); feet = [feet[0], feet[1] + 0.6 * Math.sin(Math.PI * k), feet[2]]; }
      else if (f >= JUMP + 12) feet = [x - 0.3, 1.05, RZ + 0.95];
      push(dog(f, feet, { mouth: f >= JUMP + 12 ? q1(0.5 + 0.5 * Math.sin(f * 0.35)) : 0.3, ears: f >= 440 ? q1(0.6 + 0.4 * Math.sin(f * 0.8)) : 0.5 }));
      A.push(P('mailman', 'mailman', [x + 0.45, 1.05, RZ + 0.6], { mode: 'stand', expr: 'grin', seed: 21, blink: blinkAt(f, 21), headTilt: 3 * idle(f, 4), present: f > JUMP + 12 ? q1(0.5 + 0.5 * Math.sin(f * 0.35)) : undefined }, { flip: true, noBlob: true }));
      for (let i = 0; i < 4; i++) { const tt = ((f - 398) / 20 + i / 4) % 1; push(FX('stm' + i, 'steam', [x + 8.4 + 2.3 - 3.5 * tt, 3.9 + 1.4 * tt, RZ], q1(tt), 1.6 + 1.2 * tt)); }
      if (f > 450) push(FX('spd', 'speed', [x - 1.6, 1.8, RZ + 1.4], q1(0.5 + 0.5 * Math.sin(f * 0.9)), 1.0));
      break;
    }
    case 'tags': {
      const n = TAG_T.filter((t) => f >= t + 6).length;
      push(dog(f, P0(0.2, 0, 0.35), { tags: n + 1, mouth: n ? 0.5 : 0, ears: 0.6 }));
      A.push(clerk('clerk', 'clerk', f, P0(-0.5, 0, -0.35), { expr: n ? 'grin' : 'smile', toss: q1(TAG_T.some((t) => f >= t - 4 && f < t + 4) ? 1 : 0.2) }));
      A.push(clerk('clerk3', 'clerk3', f, P0(0.9, 0, -0.3), { expr: n > 1 ? 'laugh' : 'smile', present: n > 1 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }, { flip: true }));
      TAG_T.forEach((t0, i) => { if (f >= t0 && f < t0 + 6) { const k = (f - t0) / 6; const from = i % 2 ? P0(0.7, 1.4, -0.2) : P0(-0.3, 1.4, -0.2); push(FX('tg' + (i % 2), 'tag', L3(from, P0(0.4, 0.42, 0.45), easeIn(k)), 0, 0.13, { seed: i })); } });
      break;
    }
    case 'jacket': {
      const on = f >= JACKET;
      push(dog(f, [3.4, 0, 0.3], { tags: on ? 0 : 7, jacket: on ? 1 : 0, mouth: on ? 0.7 : 0.2, ears: on ? 0.9 : 0.3 }));
      A.push(clerk('clerk2', 'clerk2', f, [2.65, 0, -0.5], { expr: on ? 'laugh' : 'shock', present: on ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      A.push(clerk('mailman', 'mailman', f, [4.15, 0, -0.45], { expr: on ? 'grin' : 'smile', shrug: !on ? 0.8 : undefined }, { flip: true }));
      if (on && f < JACKET + 14) push(FX('pf', 'puff', [3.4, 0.35, 0.45], q1((f - JACKET) / 14), 0.9));
      if (on && f >= JACKET + 8 && f < JACKET + 26) push(FX('st', 'stars', [3.4, 1.0, 0.4], q1((f - JACKET - 8) / 18), 0.6));
      break;
    }
    case 'world': {
      const r = 2.6 * 250 / 600 + 0.18, a = lerp(-1.1, 1.1, (f - 662) / 100), k = clamp((f - 662) / 95);
      push(FX('globe', 'globe', GLOBE, q1(k), 2.6, { rot: q2((f - 659) * 0.004) }));
      push(FX('owney', 'dog', [GLOBE[0] + r * Math.sin(a), GLOBE[1] + r * Math.cos(a), GLOBE[2] + 0.05], 0, 0.45, { rotZ: -a, o: { wag: q2((f / 7) % 1), ears: q1(0.5 + 0.4 * Math.sin(f * 0.6)), mouth: 0.6, jacket: 1 } }));
      break;
    }
    case 'stamp': {
      push(FX('env', 'envelope', P0(1.25, 1.16 + 0.42, -1.25), 0, 1.15));
      const st = f >= FLY ? L3(P0(2.6, 2.6, 0.2), P0(1.55, 1.62, -1.2), easeIn((f - FLY) / (STAMP - FLY))) : null;
      if (st) push(FX('bst', 'bigstamp', st, 0, f >= STAMP ? 0.42 : 0.42 + 0.3 * (1 - (f - FLY) / (STAMP - FLY)), { rotZ: f >= STAMP ? 0.04 : 0.5 * (1 - (f - FLY) / (STAMP - FLY)) }));
      push(dog(f, P0(2.0, 1.16, -0.95), { jacket: 1, mouth: f >= STAMP ? q1(0.6 + 0.4 * Math.sin(f * 0.5)) : 0.2, ears: f >= STAMP ? 0.9 : 0.5 }, { flip: true }));
      if (f >= STAMP && f < STAMP + 16) push(FX('st', 'stars', P0(1.55, 2.05, -1.1), q1((f - STAMP) / 16), 0.55));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 70, sun: [1.0, 0.94, 0.84], sunI: 1.3, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.7, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.06, gain: 1.02, sunDisc: 0 },
  gold: { az: -40, el: 24, sun: [1.0, 0.82, 0.6], sunI: 2.2, sky: '#6a9ad0', hor: '#f4d0a0', hemiSky: '#b8c4e0', hemiGnd: '#b09060', hemiI: 1.1, fog: [80, 600], card: [1, 0.97, 0.92], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
