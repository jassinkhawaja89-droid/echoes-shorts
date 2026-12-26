// "69 children" (Mrs. Vassilyev of Shuya, 1725-1765, report 1782) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 881;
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
export const SQ = [0, 0, 0], HALL = [100, 0, 0], DESK = [200, 0, 0], GATE = [300, 0, 0], IZBA = [400, 0, 0], INT = [500, 0, 0], NURS = [600, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 116, light: 'day' },
  { id: 'alone', a: 116, b: 192, light: 'indoor' },
  { id: 'births', a: 192, b: 325, light: 'day' },
  { id: 'nursery', a: 325, b: 515, light: 'indoor' },
  { id: 'monk', a: 515, b: 605, light: 'indoor' },
  { id: 'moscow', a: 605, b: 695, light: 'day' },
  { id: 'court', a: 695, b: 775, light: 'hall' },
  { id: 'twist', a: 775, b: 881, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SIX9 = 66, X2 = 166, TW = 330, TR = 393, QU = 454, YR = 612, CALL = 735, TAG = 800, QM = 838, BUTTON_F = 852;
export const FLASH = [[116, 6], [192, 6], [325, 6], [515, 6], [605, 6], [695, 6], [775, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[SIX9, 0.4], [X2, 0.4], [306, 0.4], [TW, 0.3], [TR, 0.3], [QU, 0.4], [YR, 0.3], [CALL, 0.4], [QM, 0.4], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });
// count 1 -> 27 between f 236 and f 306
export const countAt = (f) => Math.max(1, Math.min(27, 1 + Math.floor(26 * sstep((f - 236) / 70) + 0.0001)));

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const SQ_ = A0(SQ), HL = A0(HALL), DK = A0(DESK), ST = A0(GATE), IZ = A0(IZBA), IN = A0(INT), NU = A0(NURS);
// nursery dolly: camera x follows the cluster in focus
const nursX = (f) => f < 388 ? lerp(-5.6, -4.6, (f - 325) / 63) : f < 398 ? lerp(-4.6, -0.3, sstep((f - 388) / 10)) : f < 449 ? lerp(-0.3, 0.5, (f - 398) / 51) : f < 459 ? lerp(0.5, 4.7, sstep((f - 449) / 10)) : lerp(4.7, 5.5, (f - 459) / 56);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(IZ(0.05, 1.85, 4.0), IZ(0, 1.7, 0.6), 40, -1), C(IZ(0.1, 2.3, 9.6), IZ(0, 1.35, 0.0), 44, 1), sstep((t - 0.05) / 0.85)); break;
    case 'alone': c = glide(C(IN(0.3, 1.7, 5.6), IN(0.0, 1.55, 0.0), 42, 1), C(IN(0.05, 1.65, 4.3), IN(0.0, 1.6, 0.0), 40, -1), sstep(t)); break;
    case 'births': c = glide(C(ST(1.6, 1.9, 7.4), ST(-0.6, 1.8, 0.0), 44, -1), C(ST(0.7, 1.75, 5.6), ST(-0.5, 1.9, 0.0), 42, 1), sstep(t)); break;
    case 'nursery': { const x = nursX(f); c = C(NU(x, 1.95, 5.5), NU(x, 1.25, -0.2), 44, 1.2 * Math.sin(f * 0.04)); break; }
    case 'monk': c = glide(C(DK(1.9, 1.9, 5.8), DK(1.4, 1.7, -0.8), 44, 1), C(DK(1.6, 1.85, 4.7), DK(1.45, 1.8, -0.8), 42, -1), sstep(t)); break;
    case 'moscow': c = glide(C(SQ_(0.6, 1.7, 7.0), SQ_(0.0, 2.0, -0.4), 44, -1), C(SQ_(0.1, 1.7, 5.4), SQ_(0.0, 2.1, -0.4), 42, 1), sstep(t)); break;
    case 'court': c = glide(C(HL(-0.5, 1.8, 6.0), HL(0.15, 1.6, 0.0), 44, 1), C(HL(0.0, 1.7, 4.8), HL(0.15, 1.65, 0.0), 42, -1), sstep(t)); break;
    case 'twist': { c = glide(C(IZ(0.3, 2.0, 7.2), IZ(0.0, 1.8, 0.3), 44, -1), C(IZ(0.1, 1.95, 5.6), IZ(0.0, 1.95, 0.4), 42, 1), sstep(t));
      if (f >= BUTTON_F) c.roll += 2 * easeOut((f - BUTTON_F) / 10); break; }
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
    case 'hook': return [f < 40 ? 6 : 2, dist(IZ(0, 1.8, 0.6))];
    case 'alone': return [4, dist(IN(0, 1.6, 0.3))];
    case 'monk': return [4, dist(DK(2.3, 1.7, -1.0))];
    case 'court': return [4, dist(HL(0.1, 1.6, 0.3))];
    case 'twist': return [3, dist(IZ(0, 1.7, 0.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: IZBA, alone: INT, births: GATE, nursery: NURS, monk: DESK, moscow: SQ, court: HALL, twist: IZBA }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const KIDS = ['kidA', 'kidB', 'kidC', 'kidD', 'kidE', 'kidF'];
// kids around the mother in the yard: [x, z, pop frame]; staged in depth, none in front of her
const KPOS = [[-0.95, 0.35, 22], [0.95, 0.4, 26], [-1.6, -0.3, 34], [1.6, -0.25, 38], [-0.5, -0.9, 44], [0.55, -0.95, 48], [-2.3, -1.0, 54], [2.3, -1.0, 58], [-1.2, -1.7, 62], [1.25, -1.75, 66],
  [-3.0, -1.9, 70], [3.0, -1.8, 74], [-0.1, -2.2, 78], [-2.1, -2.5, 82], [2.1, -2.5, 86], [-3.7, -2.7, 90], [3.7, -2.6, 92], [-1.0, -3.0, 95], [1.0, -3.0, 98]];
const kid = (i, P, f, f0, ex = {}) => {
  const k = pop(f, f0, 7); if (k <= 0.02) return null;
  return per('kid' + i, KIDS[i % 6], P, 100 + i, { expr: ['grin', 'smile', 'laugh', 'grin', 'smile_closed', 'relief'][i % 6], headTilt: 6 * Math.sin(f * 0.16 + i), cheer: i % 3 === 0 ? q1(0.5 + 0.5 * Math.sin(f * 0.25 + i)) : undefined, ...ex }, { scale: 0.78 * k, noBlob: k < 0.5 });
};

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(per('mom', 'mother', IZ(0, 0, 0.6), 11, { expr: f >= SIX9 ? 'relief_open' : 'smile', look: 0, headTilt: f >= SIX9 ? 4 * Math.sin(f * 0.2) : 3 * idle(f, 1), shrug: f >= 24 && f < SIX9 ? q1(clamp((f - 24) / 10)) : undefined, cheer: f >= SIX9 ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }));
      KPOS.forEach(([x, z, f0], i) => push(kid(i, IZ(x, 0, z), f, f0)));
      if (f >= SIX9) push(FX('six9', 'signT', IZ(0, 3.4, 0.2), q1(pop(f, SIX9, 9)), 1.85, { o: { text: '69', sub: 'CHILDREN', fs: 150 } }));
      break; }
    case 'alone': {
      A.push(per('mom', 'mother', IN(0, 0, 0.3), 11, { expr: f >= X2 ? 'relief' : 'smile_closed', twins: f >= X2 ? 'awake' : true, headTilt: 4 * Math.sin(f * 0.08) }));
      if (f >= X2) push(FX('x2', 'signT', IN(0.05, 2.72, 0.1), q1(pop(f, X2, 9)), 1.0, { o: { text: 'x2', sub: 'EVERY TIME', fs: 140 } }));
      if (f >= X2 && f < X2 + 16) push(FX('gl', 'glint', IN(0.55, 1.5, 0.5), q1((f - X2) / 16), 0.5));
      break; }
    case 'births': {
      const w = sstep((f - 200) / 50);
      A.push(per('mom', 'mother', ST(lerp(1.4, 0.15, w), 0, 0.5), 11, { mode: f > 200 && f < 250 ? 'stroll' : 'stand', phase: q1(((f - 200) / 18) % 1), expr: f > 296 ? 'dazed' : f > 260 ? 'nervous' : 'smile', headTilt: f > 296 ? 8 * Math.sin(f * 0.3) : 3 * idle(f, 2) }, { flip: f < 250 }));
      push(kid(0, ST(1.05, 0, -0.4), f, 205, { cheer: undefined }));
      push(kid(1, ST(-0.9, 0, -0.6), f, 215, { cheer: undefined }));
      if (f >= 230) { const n = countAt(f), last = 236 + Math.floor(clamp((n - 1) / 26) * 70);
        push(FX('cnt', 'counter', ST(0.25, 3.05, 0.1), q1(pop(f, 230, 9)), 1.25, { o: { n, lab: 'BIRTHS', bump: f >= 306 ? q1(Math.max(0, 1 - (f - 306) / 8)) : 0 } })); }
      if (f >= 306 && f < 324) push(FX('st', 'stars', ST(0.15, 2.45, 0.6), q1((f - 306) / 18), 0.7));
      break; }
    case 'nursery': {
      const mx = nursX(f);
      const mexpr = f < TR ? 'grin' : f < QU ? 'nervous' : f < 480 ? 'shock' : 'dazed';
      A.push(per('mom', 'mother', NU(mx + 0.05, 0, -1.25), 11, { expr: mexpr, mode: (f > 386 && f < 400) || (f > 447 && f < 461) ? 'stroll' : 'stand', phase: q1((f / 12) % 1), headTilt: mexpr === 'dazed' ? 8 * Math.sin(f * 0.25) : 3 * idle(f, 3), clutch: f >= QU + 6 ? true : undefined }));
      const groups = [[-5, 2, TW], [0, 3, TR], [5, 4, QU]];
      groups.forEach(([cx, n, f0], gi) => {
        for (let sd = 0; sd < 2; sd++) {
          const x = cx + (sd ? 0.68 : -0.68), pops = [];
          for (let i = 0; i < n; i++) pops.push(q1(pop(f, f0 + 4 + sd * 8 + i * 3, 6)));
          if (f >= f0 + 2) push(FX('bb' + gi + sd, 'babies', NU(x, 0.9, 0), 1, 1.15, { o: { n, pop: pops, seed: gi * 2 + sd, awake: (Math.floor(f / 20) + gi + sd) % (n + 1) } }));
        }
      });
      const txt = f < TR ? '16 PAIRS|OF TWINS' : f < QU ? '7 SETS|OF TRIPLETS' : '4 SETS|OF QUADRUPLETS';
      const f0 = f < TR ? TW : f < QU ? TR : QU, cx = f < TR ? -5 : f < QU ? 0 : 5;
      push(FX('sg', 'sign', NU(cx, 2.75, -0.4), q1(pop(f, f0, 9)), 1.55, { txt }));
      break; }
    case 'monk': {
      A.push(per('monk', 'monk', DK(2.35, 0, -1.0), 41, { expr: f > 560 ? 'smile_closed' : 'neutral', quill: q1((f * 0.06) % 1), headTilt: 3 * idle(f, 3) }));
      if (f >= 522) push(FX('sc', 'scroll', DK(1.25, 2.95, -0.6), 1, 1.75 * pop(f, 522) + 0.01, { k: q1(Math.min(4, clamp((f - 530) / 14) + clamp((f - 548) / 14) + clamp((f - 566) / 14) + clamp((f - 584) / 14))), txt: 'TWINS  TWINS|TRIPLETS|QUADRUPLETS|... 69!' }));
      break; }
    case 'moscow': {
      A.push(per('her', 'herald', SQ_(0.05, 0, -0.6), 31, { expr: f > 650 ? 'shock' : 'neutral', scroll: true, headTilt: 2 * Math.sin(f * 0.2) }));
      A.push(per('t1', 'town1', SQ_(-0.72, 0, 1.0), 32, { expr: f > 660 ? 'shock' : 'neutral', look: 0.5, clutch: f > 660 ? true : undefined }));
      A.push(per('b3', 'boy3', SQ_(0.72, 0, 1.1), 23, { expr: f > 668 ? 'shock' : 'smile', look: -0.5 }));
      if (f >= YR) push(FX('yr', 'year', SQ_(0.0, 3.0, -0.3), q1(pop(f, YR)), 0.95 * pop(f, YR) + 0.01, { o: { year: 1782 } }));
      break; }
    case 'court': {
      const k = sstep((f - 700) / 30);
      A.push(per('hus', 'husband', HL(lerp(-1.6, -0.2, k), 0, 0.35), 51, { mode: f > 700 && f < 730 ? 'stroll' : 'stand', phase: q1(((f - 700) / 18) % 1), expr: f >= CALL ? 'shock' : 'nervous', capHold: true, headTilt: f >= CALL ? -6 : 5 * Math.sin(f * 0.15) }));
      A.push(per('her', 'herald', HL(0.75, 0, 0.45), 31, { expr: 'stern', point: f >= CALL - 10 ? q1(clamp((f - CALL + 10) / 8)) : undefined, look: -1 }, { flip: true }));
      A.push(per('b2', 'boy2', HL(1.2, 0, -0.6), 22, { expr: f > CALL ? 'grin' : 'neutral', look: -1 }));
      if (f >= CALL) push(FX('cb', 'speech', HL(0.4, 2.8, 0.4), q1(pop(f, CALL)), 1.0, { o: { lines: ['TO COURT!'], tail: 'right' } }));
      break; }
    case 'twist': {
      A.push(per('mom', 'mother', IZ(0, 0, 0.6), 11, { expr: f >= QM ? 'nervous' : 'smile', shrug: f >= BUTTON_F - 6 ? q1(clamp((f - BUTTON_F + 6) / 6)) : undefined, headTilt: f >= BUTTON_F ? 6 : 3 * idle(f, 4) }));
      [[-1.0, 0.25], [1.0, 0.3], [-1.7, -0.5], [1.75, -0.45], [-0.55, -1.0], [0.6, -1.05]].forEach(([x, z], i) => push(kid(i, IZ(x, 0, z), f, 775, { cheer: undefined, expr: f >= QM ? 'shock' : 'smile' })));
      if (f >= TAG) push(FX('tag', 'name', IZ(0, 3.05, 0.45), q1(pop(f, TAG, 10)), 1.0, { rot: q1(10 * Math.sin((f - TAG) * 0.2) * Math.exp(-(f - TAG) / 40)) }));
      if (f >= QM) push(FX('qm', 'q', IZ(0.62, 2.4, 0.9), q1(pop(f, QM, 8)), 0.5));
      if (f >= QM) push(FX('qm2', 'q', IZ(-0.62, 2.3, 0.9), q1(pop(f, QM + 5, 8)), 0.42));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('gl', 'glint', IZ(0.3, 2.0, 0.85), q1((f - BUTTON_F) / 16), 0.5));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 42, sun: [1.0, 0.96, 0.9], sunI: 2.2, sky: '#5a9ad4', hor: '#dce8f2', hemiSky: '#c6dcf2', hemiGnd: '#a8a080', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.06, gain: 1.0, sunDisc: 0 },
  hall: { az: 10, el: 55, sun: [1.0, 0.88, 0.7], sunI: 1.8, sky: '#3a3040', hor: '#6a5040', hemiSky: '#f0d8b8', hemiGnd: '#8a5040', hemiI: 1.35, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
  gold: { az: -55, el: 22, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a94c8', hor: '#f4d8b0', hemiSky: '#e8d8c4', hemiGnd: '#8a9a5a', hemiI: 1.2, fog: [150, 1000], card: [1, 0.96, 0.9], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
