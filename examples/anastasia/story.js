// "Anna Anderson, the woman who said she was Anastasia" (Berlin 1920 - Virginia 1984, DNA 1994) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 886;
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
// hospital ward (WARD), courtroom (COURT), Virginia house (HOUSE), DNA lab (LAB), factory (FACT); rooms open toward +z
export const WARD = [0, 0, 0], COURT = [100, 0, 0], HOUSE = [200, 0, 0], LAB = [300, 0, 0], FACT = [400, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 157, light: 'ward' },
  { id: 'patient', a: 157, b: 270, light: 'ward' },
  { id: 'claim', a: 270, b: 370, light: 'ward' },
  { id: 'rel', a: 370, b: 451, light: 'ward' },
  { id: 'court', a: 451, b: 535, light: 'warm' },
  { id: 'house', a: 535, b: 665, light: 'gold' },
  { id: 'lab', a: 665, b: 806, light: 'lab' },
  { id: 'twist', a: 806, b: 886, light: 'warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const CROWN = 120, PHOTO = 185, BUBBLE = 316, YES = 418, NO = 428, GAV1 = 466, GAV2 = 500, Y84 = 585, STILL = 612, DNA = 690, ANSWER = 772, DROP = 814, BUTTON_F = 852;
export const FLASH = [[157, 5], [370, 5], [451, 6], [535, 6], [665, 6], [806, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[CROWN, 0.25], [BUBBLE, 0.35], [GAV1, 0.5], [GAV2, 0.5], [STILL, 0.3], [ANSWER, 0.4], [DROP + 14, 0.5], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// gavel: raised 1 .. struck 0 around each strike
const gav = (f) => { let g = 0.3; for (const s of [GAV1, GAV2]) { const d = f - s; if (d > -10 && d < 0) g = 0.3 + 0.7 * sstep((d + 10) / 8); if (d >= 0 && d < 6) g = 0; } return g; };
export const worldAt = (f) => ({ shot: shotAt(f).id, gear: f * 0.03, belt: f * 0.02 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const W = A0(WARD), CT = A0(COURT), HS = A0(HOUSE), LB = A0(LAB), FC = A0(FACT);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(W(0.2, 1.7, 7.5), W(-0.6, 1.6, -1), 42, -1), C(W(-0.8, 1.5, 4.0), W(-1.1, 1.75, 0), 38, 1), sstep(t)); break;
    case 'patient': c = glide(C(W(0.1, 1.5, 6.6), W(-0.05, 1.5, 0.3), 44, 1), C(W(-0.05, 1.45, 6.0), W(-0.1, 1.5, 0.3), 44, -1), sstep(t)); break;
    case 'claim': c = glide(C(W(-0.4, 1.1, 4.2), W(-0.9, 1.9, 0), 40, -2), C(W(-0.6, 1.0, 3.4), W(-0.8, 2.0, 0), 42, 2), sstep(t)); break;
    case 'rel': c = glide(C(W(0.1, 1.6, 8.6), W(0.0, 1.6, 0.4), 44, 1), C(W(0.05, 1.55, 7.9), W(0.0, 1.6, 0.4), 44, -1), sstep(t)); break;
    case 'court': c = glide(C(CT(0.6, 1.7, 7.2), CT(-0.05, 1.7, -0.5), 44, -1), C(CT(0.3, 1.65, 6.2), CT(-0.05, 1.75, -0.5), 44, 1), sstep(t)); break;
    case 'house': c = glide(C(HS(0.8, 1.5, 7.4), HS(-0.1, 1.7, 0), 44, 1), C(HS(0.3, 1.45, 5.6), HS(-0.15, 1.75, 0.4), 42, -1), sstep(t)); break;
    case 'lab': c = glide(C(LB(0.6, 1.6, 5.8), LB(-0.1, 1.6, -1.2), 42, -1), C(LB(0.2, 1.55, 4.8), LB(-0.2, 1.65, -1.2), 40, 1), sstep(t)); break;
    case 'twist': c = glide(C(FC(0.8, 1.5, 5.6), FC(0.2, 1.6, -0.4), 42, 1), C(FC(0.4, 1.45, 3.9), FC(0.25, 1.6, -0.4), 40, -1), sstep(t));
      if (f >= BUTTON_F) c.roll += 2.5 * easeOut((f - BUTTON_F) / 10); break;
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
    case 'hook': return [4, dist(W(-1.1, 1.8, 0.2))];
    case 'claim': return [5, dist(W(-1.0, 1.8, 0.2))];
    case 'house': return [4, dist(HS(-0.2, 1.7, 0.4))];
    case 'lab': return [4, dist(LB(0.1, 1.7, -0.9))];
    case 'twist': return [5, dist(FC(0.3, 1.7, -0.3))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: WARD, patient: WARD, claim: WARD, rel: WARD, court: COURT, house: HOUSE, lab: LAB, twist: FACT }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.5, tail = 'left') => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail } }) : null);

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(per('anna', 'anna', W(-1.1, 0, 0.2), 11, { expr: f >= CROWN ? 'sly' : 'neutral', headTilt: f >= CROWN ? 6 + 3 * Math.sin(f * 0.1) : 2 * idle(f, 1), look: f < 60 ? 0.4 : 0 }));
      push(FX('yr', 'year', W(1.4, 2.25, -3.88), 0, 0.75, { o: { year: 1920 } }));
      if (f >= CROWN) push(FX('crn', 'crown', W(-1.1, 2.5 + 0.04 * Math.sin(f * 0.15), 0.25), q1(pop(f, CROWN)), 0.5 * pop(f, CROWN, 9) + 0.01));
      break; }
    case 'patient': {
      A.push(per('anna', 'anna', W(-0.85, 0, 0.2), 11, { expr: f > 230 ? 'sly' : 'nervous', headTilt: 4 * idle(f, 3) }));
      A.push(per('clara', 'clara', W(0.65, 0, 0.5), 23, { expr: f > PHOTO ? 'grin' : 'whistle', photo: f >= PHOTO ? 1 : 0, headTilt: f > PHOTO ? -6 + 3 * Math.sin(f * 0.2) : 2 }));
      break; }
    case 'claim': {
      A.push(per('anna', 'annaQ', W(-1.0, 0, 0.2), 11, { expr: f >= BUBBLE ? 'grin' : 'sly', cheer: f >= BUBBLE ? q1(0.3 + 0.2 * Math.sin(f * 0.2)) : undefined, headTilt: f >= BUBBLE ? 8 : 4 * idle(f, 2) }));
      push(bubble('sp', f, BUBBLE, W(-0.9, 2.8, 0.3), ['I AM', 'ANASTASIA!'], 1.15, 'left'));
      break; }
    case 'rel': {
      A.push(per('anna', 'annaQ', W(-0.15, 0, 0.0), 11, { expr: f >= NO ? 'nervous' : 'sly', headTilt: 4 * idle(f, 2) }));
      const walk = sstep((f - 372) / 26);
      A.push(per('aunt', 'aunt', W(lerp(-3.0, -1.2, walk), 0, 0.9), 31, { mode: walk < 1 ? 'stroll' : 'stand', phase: q1((f / 16) % 1), expr: f >= YES ? 'grin' : 'smile', cheer: f >= YES ? q1(0.5 + 0.3 * Math.sin(f * 0.3)) : undefined }));
      A.push(per('uncle', 'uncle', W(lerp(3.0, 1.1, walk), 0, 0.9), 41, { mode: walk < 1 ? 'stroll' : 'stand', phase: q1((f / 16) % 1), expr: f >= NO ? 'stern' : 'neutral', shrug: f >= NO ? q1(0.6 + 0.3 * Math.sin(f * 0.3)) : undefined }, { flip: true }));
      push(bubble('sy', f, YES, W(-1.1, 2.85, 1.0), ['YES!'], 0.8, 'right'));
      push(bubble('sn', f, NO, W(1.0, 2.85, 1.0), ['NO!'], 0.8, 'left'));
      break; }
    case 'court': {
      A.push(per('judge', 'judge', CT(0, 0.55, -2.6), 51, { expr: 'stern', gavel: q1(gav(f)), headTilt: 3 * idle(f, 5) }));
      A.push(per('anna', 'annaQ', CT(-0.75, 0, 1.4), 11, { expr: f > GAV2 ? 'nervous' : 'sly', headTilt: 4 * idle(f, 2) }));
      const k = sstep((f - 462) / 60), yr = Math.round(lerp(1938, 1970, k));
      push(FX('yr', 'year', CT(0.8, 2.6, -0.3), 0, 0.8, { o: { year: yr } }));
      for (const g of [GAV1, GAV2]) if (f >= g && f < g + 12) push(FX('st' + g, 'stars', CT(0.55, 1.62, -1.6), q1((f - g) / 12), 0.9));
      break; }
    case 'house': {
      A.push(per('anna', 'annaOld', HS(-0.2, 0, 0.4), 11, { expr: f >= STILL ? 'sly' : 'smile', point: f >= STILL ? q1(0.6 + 0.2 * Math.sin(f * 0.2)) : undefined, headTilt: f >= STILL ? 8 : 3 * idle(f, 2) }));
      push(FX('cat1', 'cat', HS(-1.0, 0.35, 1.1), 0, 0.75, { ph: q1((f / 40) % 1), expr: 'sly' }));
      push(FX('cat2', 'cat', HS(0.7, 0.35, 1.3), 0, 0.7, { ph: q1((f / 46 + 0.4) % 1), col: '#8a8a90', dk: '#5a5a60', expr: 'sly' }));
      if (f >= Y84) push(FX('yr', 'year', HS(0.7, 2.55, -0.2), q1(pop(f, Y84)), 0.6 * pop(f, Y84) + 0.01, { o: { year: 1984 } }));
      push(bubble('sp', f, STILL, HS(-0.3, 2.85, 0.5), ['I AM', 'ANASTASIA!'], 1.05, 'left'));
      break; }
    case 'lab': {
      A.push(per('sci', 'sci', LB(0.7, 0, -0.9), 61, { expr: f >= ANSWER ? 'shock' : 'neutral', tube: 1, headTilt: f >= ANSWER ? -8 : 3 * idle(f, 6) }));
      push(FX('yr', 'year', LB(0.9, 2.55, -2.4), q1(pop(f, 668)), 0.7, { o: { year: 1994 } }));
      if (f >= DNA && f < ANSWER) push(FX('dna', 'dna', LB(-0.6, 1.55, -1.1), q1((f * 0.02) % 1), 0.75 * pop(f, DNA, 10) + 0.01));
      if (f >= ANSWER) push(FX('res', 'result', LB(-0.6, 1.7, -1.0), q1(clamp((f - ANSWER) / 10)), 0.9 * pop(f, ANSWER) + 0.01, { o: { text: 'MATCH' } }));
      break; }
    case 'twist': {
      const crownOn = f < DROP;
      A.push(per('anna', 'worker', FC(0.3, 0, -0.3), 11, { expr: f >= BUTTON_F ? 'grin' : f >= DROP ? 'nervous' : 'sly', carry: 1, headTilt: f >= DROP ? -6 + 4 * Math.sin(f * 0.2) : 4 }));
      const k = clamp((f - DROP) / 14), cy = crownOn ? 2.42 : lerp(2.42, 0.1, easeIn(k));
      push(FX('crn', 'crown', FC(0.3 + 0.5 * k, cy, -0.25), 1, 0.42, { rotZ: crownOn ? 0 : 2.5 * k }));
      if (f >= DROP + 14 && f < DROP + 30) push(FX('pf', 'puff', FC(0.8, 0.3, -0.2), q1((f - DROP - 14) / 16), 0.8));
      if (f >= BUTTON_F) push(FX('spk', 'spark', FC(0.3, 1.9, -0.2), q1((f - BUTTON_F) / 20), 2.2));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  ward: { az: 30, el: 40, sun: [0.92, 0.96, 1.0], sunI: 1.8, sky: '#8aa8c8', hor: '#d8e2ea', hemiSky: '#d8e4f0', hemiGnd: '#b8b0a0', hemiI: 1.35, fog: [60, 400], card: [0.97, 0.98, 1.0], sat: 0.95, gain: 1.0, sunDisc: 0 },
  warm: { az: -35, el: 40, sun: [1.0, 0.9, 0.76], sunI: 2.0, sky: '#7aa0c8', hor: '#f0e0c4', hemiSky: '#f0e4d0', hemiGnd: '#a08060', hemiI: 1.25, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 20, sun: [1.0, 0.82, 0.6], sunI: 2.2, sky: '#6a8ac0', hor: '#f4d0a8', hemiSky: '#e8d4c0', hemiGnd: '#7a8a50', hemiI: 1.2, fog: [150, 900], card: [1, 0.95, 0.88], sat: 1.1, gain: 1.0, sunDisc: 0 },
  lab: { az: 20, el: 45, sun: [0.95, 0.98, 1.0], sunI: 1.9, sky: '#8ab0d0', hor: '#dce8f0', hemiSky: '#e0ecf6', hemiGnd: '#a0a8b0', hemiI: 1.4, fog: [60, 400], card: [0.98, 1.0, 1.0], sat: 1.0, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
