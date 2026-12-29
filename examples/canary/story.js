// "The canary in the coal mine" (British pits, retired 1986) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 787;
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
export const TUN = [0, 0, 0], SHA = [100, 0, 0], PIT = [200, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 138, light: 'mine' },
  { id: 'gas', a: 138, b: 252, light: 'mine' },
  { id: 'down', a: 252, b: 318, light: 'shaft' },
  { id: 'felt', a: 318, b: 397, light: 'mine' },
  { id: 'fell', a: 397, b: 489, light: 'mine' },
  { id: 'run', a: 489, b: 563, light: 'mine' },
  { id: 'oxy', a: 563, b: 650, light: 'day' },
  { id: 'retire', a: 650, b: 787, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const SNIFF = 185, NOSMELL = 215, DIZZY = 352, FALL = 410, BANG = 418, RUN = 440, REV = 612, Y86 = 662, BEEP = 690, RETIRE = 738, BUTTON_F = 762;
export const FLASH = [[138, 6], [252, 6], [318, 6], [397, 5], [489, 5], [563, 8], [650, 8]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[NOSMELL, 0.3], [FALL + 10, 0.6], [BANG, 0.4], [REV, 0.4], [Y86, 0.3], [RETIRE, 0.5], [BUTTON_F, 0.4]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const liftY = (f) => lerp(9, 0, sstep((f - 252) / 62));
export const worldAt = (f) => ({ shot: shotAt(f).id, lift: shotAt(f).id === 'down' ? liftY(f) : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
export const TN = A0(TUN), SH = A0(SHA), PT_ = A0(PIT);
const walkZ = (f) => lerp(-7.5, -3.2, (f - 0) / 138);
const runZ = (f, z0, z1, a, b) => lerp(z0, z1, clamp((f - a) / (b - a)));

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const z = walkZ(f); c = C(TN(0.35, 1.55, z + 4.6 - 0.4 * t), TN(0.1, 1.45, z), 44, -1 + 2 * t); break; }
    case 'gas': c = glide(C(TN(1.0, 1.6, 0.6), TN(-0.1, 1.4, -4.5), 44, 1), C(TN(0.7, 1.5, 0.0), TN(-0.2, 1.45, -4.0), 42, -1), sstep(t)); break;
    case 'down': { const y = liftY(f); c = C(SH(0.25, y + 1.6, 3.3 - 0.4 * t), SH(0.0, y + 1.35, 0), 46, -1.5 + 3 * t); break; }
    case 'felt': c = glide(C(TN(0.9, 1.75, -0.4), TN(0.35, 1.7, -3.0), 40, -1), C(TN(0.6, 1.72, -1.2), TN(0.35, 1.68, -3.0), 38, 2), sstep(t)); break;
    case 'fell': c = glide(C(TN(0.2, 1.7, 0.9), TN(-0.2, 1.5, -3.5), 44, 0), C(TN(0.15, 1.6, 1.4), TN(-0.15, 1.45, -2.5), 46, -2), easeOut(t)); break;
    case 'run': { const z = runZ(f, -5.5, -1.2, 489, 563); c = C(TN(0.3, 1.55, z + 3.6), TN(0.0, 1.4, z), 46, 2 * Math.sin(f * 0.3)); break; }
    case 'oxy': c = glide(C(PT_(0.2, 1.7, 4.2), PT_(0.0, 1.45, -0.4), 42, -1), C(PT_(0.05, 1.6, 3.2), PT_(0.0, 1.5, -0.4), 40, 1), sstep(t)); break;
    case 'retire': { c = glide(C(PT_(0.6, 2.0, 6.2), PT_(0.2, 1.6, -0.5), 44, 1), C(PT_(0.2, 1.9, 5.0), PT_(0.1, 1.75, -0.5), 44, -1), sstep(t));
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
    case 'hook': return [4, dist(TN(0.1, 1.5, walkZ(f)))];
    case 'felt': return [7, dist(TN(0.35, 1.7, -3.0))];
    case 'oxy': return [4, dist(PT_(0, 1.3, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: TUN, gas: TUN, down: SHA, felt: TUN, fell: TUN, run: TUN, oxy: PIT, retire: PIT }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(FF, seed), headTilt: 2 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const notes = (A, f, f0, base, n = 3) => { for (let i = 0; i < n; i++) { const t = ((f - f0) / 40 + i / n) % 1; if (f < f0) continue;
  A.push(FX('nt' + i, 'note', [base[0] + 0.25 * Math.sin(t * 6 + i), base[1] + 0.7 * t, base[2] + 0.05 * i], 0, 0.16 * Math.sin(Math.PI * t) + 0.01)); } };
const gas = (A, f, base, n, seed, drift = 0.012) => { for (let i = 0; i < n; i++) { const z = base[2] + ((f * drift + i * 1.7) % 6) - 3, x = base[0] + 0.5 * Math.sin(i * 2.1 + f * 0.02), y = base[1] + 0.35 * Math.sin(i * 1.3 + seed);
  A.push(FX('gs' + i, 'gas', [x, y, z], q1((f * 0.01 + i * 0.3) % 1), 1.1 + 0.3 * (i % 2), { seed: i + seed })); } };

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const z = walkZ(f), ph = q1((f / 18) % 1);
      A.push(per('m1', 'm1', TN(0.35, 0, z), 11, { mode: 'stroll', phase: ph, cage: 'ok', expr: 'smile_closed' }));
      A.push(per('m2', 'm2', TN(-0.45, 0, z - 0.7), 12, { mode: 'stroll', phase: q1((f / 18 + 0.5) % 1), expr: 'whistle' }));
      notes(A, f, 10, TN(0.95, 1.55, z + 0.1));
      break; }
    case 'gas': {
      A.push(per('m1', 'm1', TN(0.45, 0, -3.4), 11, { cage: 'ok', expr: f > NOSMELL ? 'nervous' : 'neutral', look: -0.5 }));
      A.push(per('m2', 'm2', TN(-0.45, 0, -3.9), 12, { expr: f < SNIFF ? 'neutral' : f < NOSMELL ? 'whistle' : 'nervous', shrug: f > NOSMELL ? q1(0.6 + 0.4 * Math.sin(f * 0.2)) : undefined, headTilt: f > SNIFF && f < NOSMELL ? 8 * Math.sin(f * 0.4) : 2 * idle(f, 2) }, { flip: true }));
      gas(A, f, TN(0, 1.3, -6.0), 4, 3, 0.02);
      if (f >= NOSMELL) push(FX('q', 'mark', TN(-0.45, 2.55, -3.7), 0, 0.5 * pop(f, NOSMELL) + 0.01, { o: { ch: '?' } }));
      break; }
    case 'down': {
      const y = liftY(f);
      A.push(per('m1', 'm1', SH(0.4, y + 0.12, -0.2), 11, { cage: 'ok', expr: 'smile_closed' }, { noBlob: true }));
      A.push(per('m2', 'm2', SH(-0.45, y + 0.12, -0.5), 12, { expr: 'neutral', look: 0.6 }, { noBlob: true }));
      A.push(per('m3', 'm3', SH(-0.05, y + 0.12, -0.85), 13, { expr: 'whistle' }, { noBlob: true }));
      notes(A, f, 255, SH(1.0, y + 1.5, -0.1), 2);
      break; }
    case 'felt': {
      const dz = f >= DIZZY;
      push(FX('cage', 'cage', TN(0.35, 1.72, -3.0), 0, 0.62, { k: { dizzy: dz ? 1 : 0, sing: dz ? 0 : (Math.floor(f / 8) % 2) }, rotZ: dz ? 0.06 * Math.sin(f * 0.25) : 0.02 * Math.sin(f * 0.1) }));
      gas(A, f, TN(-0.3, 1.6, -3.4), 3, 7, 0.015);
      A.push(per('m1', 'm1', TN(-0.6, 0, -5.6), 11, { expr: 'whistle' }));
      A.push(per('m2', 'm2', TN(0.9, 0, -6.4), 12, { expr: 'neutral' }, { flip: true }));
      if (!dz) notes(A, f, 320, TN(0.75, 1.95, -2.9), 2);
      break; }
    case 'fell': {
      const k = clamp((f - FALL) / 12);
      push(FX('cage', 'cage', TN(-0.3, 1.55, -1.1), 0, 0.6, { k: { fall: q1(k * k), dizzy: 1 }, rotZ: 0.05 * Math.sin(f * 0.3) }));
      const run = f >= RUN, rz = runZ(f, -4.6, -3.0, RUN, 489);
      A.push(per('m1', 'm1', TN(0.5, 0, run ? rz : -4.6), 11, { mode: run ? 'march' : 'stand', phase: q1((f / 10) % 1), expr: f >= BANG ? 'shock' : 'neutral', look: f >= BANG && !run ? -0.8 : 0 }));
      A.push(per('m2', 'm2', TN(-0.1, 0, run ? rz - 0.8 : -5.4), 12, { mode: run ? 'march' : 'stand', phase: q1((f / 10 + 0.5) % 1), expr: f >= BANG ? 'shock' : 'neutral' }));
      if (f >= BANG) push(FX('bang', 'mark', TN(0.55, 2.15, -3.9), 0, 0.6 * pop(f, BANG) + 0.01, { o: { ch: '!' } }));
      break; }
    case 'run': {
      const z = runZ(f, -5.5, -1.2, 489, 563);
      A.push(per('m1', 'm1', TN(0.3, 0, z), 11, { mode: 'march', phase: q1((f / 10) % 1), cage: 'down', expr: 'nervous', look: -0.8 }));
      A.push(per('m2', 'm2', TN(-0.5, 0, z - 1.0), 12, { mode: 'march', phase: q1((f / 10 + 0.5) % 1), expr: 'shock' }));
      A.push(per('m3', 'm3', TN(0.1, 0, z - 2.2), 13, { mode: 'march', phase: q1((f / 10 + 0.25) % 1), expr: 'shock' }));
      break; }
    case 'oxy': {
      const rev = clamp((f - REV + 10) / 16);
      push(FX('oxy', 'oxy', PT_(0, 1.08, 0.15), 0, 0.85, { k: { rev: q1(rev) }, ph: q1((f % 20) / 20) }));
      A.push(per('m1', 'm1', PT_(0.42, 0, -0.85), 11, { expr: f > REV + 6 ? 'relief' : 'nervous', look: -0.6 }, { flip: true }));
      A.push(per('m2', 'm2', PT_(-0.48, 0, -1.0), 12, { expr: f > REV + 6 ? 'grin' : 'nervous', cheer: f > REV + 6 ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined, look: 0.6 }));
      if (f >= REV && f < REV + 16) push(FX('spk', 'spark', PT_(0, 1.25, 0.3), q1((f - REV) / 18), 1.1));
      break; }
    case 'retire': {
      A.push(per('n1', 'm86', PT_(0.85, 0, -0.6), 21, { det: f >= BEEP && f < BEEP + 30 ? 2 : 1, expr: 'smile', look: -0.6 }, { flip: true }));
      A.push(per('n2', 'm86b', PT_(-0.9, 0, -0.8), 22, { expr: f >= RETIRE ? 'relief' : 'smile', waveL: f >= RETIRE ? q1(0.5 + 0.5 * Math.sin(f * 0.35)) : undefined }));
      push(FX('cage', 'cage', PT_(-0.05, 1.04, 0.05), 0, 0.72, { k: { sing: Math.floor(f / 7) % 2 } }));
      notes(A, f, 660, PT_(0.25, 1.75, 0.3), 3);
      if (f >= Y86) push(FX('yr', 'year', PT_(-0.75, 2.75, -0.2), 0, 0.55 * pop(f, Y86) + 0.01, { o: { year: 1986 } }));
      if (f >= BEEP && f < BEEP + 30) push(FX('beep', 'beep', PT_(1.0, 2.55, -0.2), 0, 0.5 * pop(f, BEEP, 5) + 0.01));
      if (f >= RETIRE) push(FX('ban', 'banner', PT_(0.05, 2.45, 0.4), q1(pop(f, RETIRE, 10)), 1.3, { o: { text: 'RETIRED' } }));
      if (f >= RETIRE) for (let i = 0; i < 3; i++) push(FX('cf' + i, 'confetti', PT_(-0.6 + i * 0.6, 2.1 - 0.004 * (f - RETIRE), 0.6 + 0.1 * i), q1(((f - RETIRE) / 40 + i * 0.3) % 1), 0.8, { seed: i }));
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('spk', 'spark', PT_(0, 2.05, 0.45), q1((f - BUTTON_F) / 18), 0.9));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  mine: { az: 10, el: 70, sun: [1.0, 0.82, 0.55], sunI: 0.9, sky: '#1a1614', hor: '#241e1a', hemiSky: '#e0b880', hemiGnd: '#3a2e24', hemiI: 1.25, fog: [7, 26], card: [0.96, 0.88, 0.76], sat: 1.0, gain: 1.0, sunDisc: 0 },
  shaft: { az: 0, el: 80, sun: [1.0, 0.85, 0.6], sunI: 1.0, sky: '#1a1614', hor: '#241e1a', hemiSky: '#e8c090', hemiGnd: '#3a2e24', hemiI: 1.3, fog: [8, 30], card: [0.97, 0.9, 0.8], sat: 1.0, gain: 1.0, sunDisc: 0 },
  day: { az: 35, el: 40, sun: [1.0, 0.96, 0.9], sunI: 2.1, sky: '#6a9ad0', hor: '#dce6f0', hemiSky: '#c6dcf2', hemiGnd: '#a89a80', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  gold: { az: -50, el: 22, sun: [1.0, 0.8, 0.55], sunI: 2.0, sky: '#5a86c0', hor: '#f0c898', hemiSky: '#d8d0e0', hemiGnd: '#a08060', hemiI: 1.2, fog: [150, 1100], card: [1, 0.96, 0.9], sat: 1.08, gain: 1.0, sunDisc: 1 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
