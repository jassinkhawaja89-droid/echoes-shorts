// "The beard tax" (Peter the Great, Moscow 1698 onward) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 894;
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
export const SQ = [0, 0, 0], HALL = [100, 0, 0], DESK = [200, 0, 0], GATE = [300, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 162, light: 'day' },
  { id: 'party', a: 162, b: 305, light: 'hall' },
  { id: 'law', a: 305, b: 408, light: 'day' },
  { id: 'merch', a: 408, b: 508, light: 'indoor' },
  { id: 'gate', a: 508, b: 603, light: 'day' },
  { id: 'token', a: 603, b: 718, light: 'day' },
  { id: 'police', a: 718, b: 808, light: 'day' },
  { id: 'twist', a: 808, b: 894, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const YR = 22, RAZ = 136, SH1 = 252, KEEP = 322, PRICE = 425, KOPEK = 528, GIVE = 548, TOK = 648, NO = 728, SH2 = 772, TAG = 830, BUTTON_F = 876;
export const FLASH = [[162, 6], [305, 6], [408, 6], [508, 6], [603, 6], [718, 6], [808, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[RAZ, 0.4], [SH1 + 4, 0.6], [KEEP, 0.3], [PRICE, 0.4], [KOPEK, 0.3], [TOK, 0.4], [SH2 + 4, 0.6], [TAG, 0.3], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const SQ_ = A0(SQ), HL = A0(HALL), DK = A0(DESK), GT = A0(GATE);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(SQ_(0.8, 1.9, 7.8), SQ_(0.2, 1.9, 0.0), 44, -1), C(SQ_(0.1, 1.75, 5.9), SQ_(-0.15, 1.75, 0.3), 42, 1), sstep(t)); break;
    case 'party': c = glide(C(HL(-0.6, 1.8, 6.0), HL(0.1, 1.6, 0.0), 44, 1), C(HL(0.0, 1.7, 4.6), HL(0.1, 1.65, 0.0), 42, -1), sstep(t)); break;
    case 'law': c = glide(C(SQ_(0.4, 1.5, 6.6), SQ_(0.0, 2.1, -0.5), 44, -1), C(SQ_(0.0, 1.6, 5.4), SQ_(0.0, 2.2, -0.5), 44, 1), sstep(t)); break;
    case 'merch': c = glide(C(DK(0.9, 1.8, 5.6), DK(0.25, 1.6, -0.6), 44, 1), C(DK(0.4, 1.7, 4.7), DK(0.25, 1.7, -0.6), 42, -1), sstep(t)); break;
    case 'gate': c = glide(C(GT(-0.6, 1.7, 6.6), GT(0.2, 1.8, 0.0), 44, -1), C(GT(0.3, 1.7, 5.4), GT(0.3, 1.8, 0.2), 42, 1), sstep(t)); break;
    case 'token': c = glide(C(SQ_(0.6, 1.6, 5.4), SQ_(0.25, 1.9, 0.6), 42, 1), C(SQ_(0.35, 1.8, 4.3), SQ_(0.2, 2.1, 0.6), 42, -1), sstep(t)); break;
    case 'police': c = glide(C(SQ_(-0.3, 1.7, 6.0), SQ_(0.0, 1.6, 0.3), 44, -1), C(SQ_(0.1, 1.65, 4.8), SQ_(0.0, 1.6, 0.3), 42, 1), sstep(t)); break;
    case 'twist': { c = glide(C(SQ_(0.35, 1.75, 5.6), SQ_(0.2, 1.6, 0.6), 42, -1), C(SQ_(0.25, 1.7, 4.7), SQ_(0.2, 1.65, 0.6), 42, 1), sstep(t));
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
    case 'hook': return [4, dist(SQ_(0, 1.7, 0.8))];
    case 'party': return [4, dist(HL(0.2, 1.6, 0.3))];
    case 'merch': return [4, dist(DK(0, 1.6, 0))];
    case 'token': return [5, dist(SQ_(0.2, 1.8, 0.8))];
    case 'police': return [4, dist(SQ_(0, 1.6, 0.5))];
    case 'twist': return [5, dist(SQ_(0.1, 1.6, 0.7))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: SQ, party: HALL, law: SQ, merch: DESK, gate: GATE, token: SQ, police: SQ, twist: SQ }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.2, tail = 'left', fs) => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail, fs } }) : null);
const PETER = { scale: 1.1 };
const razorAt = (f, sh) => (f < sh - 10 ? 0.6 : f < sh + 8 ? q1(0.6 + 0.4 * Math.sin(Math.PI * (f - sh + 10) / 18)) : 0.25);
const arc = (a, b, t, h) => { const p = L3(a, b, t); p[1] += h * Math.sin(Math.PI * t); return p; };

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const w = sstep((f - 10) / 95), walking = f > 10 && f < 105, up = f >= RAZ - 12;
      A.push(per('peter', 'peter', SQ_(lerp(2.6, 0.55, w), 0, 1.0), 11, { mode: walking ? 'stroll' : 'stand', phase: q1(((f - 10) / 20) % 1), expr: up ? 'sly' : 'smile', razor: up ? q1(0.4 + 0.6 * clamp((f - RAZ + 12) / 10)) : 0.1, look: -1 }, { ...PETER, flip: true }));
      A.push(per('b1', 'boy1', SQ_(-0.55, 0, 0.45), 21, { expr: f >= RAZ ? 'shock' : 'smile', clutch: f >= RAZ + 4 ? true : undefined, look: 1 }));
      A.push(per('b2', 'boy2', SQ_(-1.2, 0, -0.15), 22, { expr: f >= RAZ + 3 ? 'shock' : 'neutral', look: 1 }));
      if (f >= YR) push(FX('yr', 'year', SQ_(-0.45, 2.95, 0.3), q1(pop(f, YR)), 0.55 * pop(f, YR) + 0.01, { o: { year: 1698 } }));
      if (f >= RAZ && f < RAZ + 16) push(FX('gl', 'glint', SQ_(0.22, 1.7, 1.15), q1((f - RAZ) / 16), 0.6));
      break; }
    case 'party': {
      const shaved = f >= SH1 + 4;
      A.push(per('peter', 'peter', HL(0.62, 0, 0.45), 11, { expr: shaved ? 'laugh' : 'sly', razor: razorAt(f, SH1), look: -1, headTilt: shaved ? 5 * Math.sin(f * 0.3) : 3 * idle(f, 1) }, { ...PETER, flip: true }));
      A.push(per('b1', shaved ? 'boy1_shaved' : 'boy1', HL(-0.12, 0, 0.25), 21, { expr: shaved ? 'shock' : f > SH1 - 25 ? 'nervous' : 'smile', look: 1, headTilt: shaved ? -6 : 3 * idle(f, 2) }));
      A.push(per('b3', 'boy3', HL(-0.95, 0, -0.35), 23, { expr: f > SH1 ? 'shock' : 'nervous', clutch: true, look: 1 }));
      if (f >= SH1 && f < SH1 + 14) push(FX('pf', 'puff', HL(-0.12, 1.55, 0.4), q1((f - SH1) / 14), 0.8));
      if (f >= SH1 + 4 && f < SH1 + 22) push(FX('st', 'stars', HL(-0.12, 2.35, 0.35), q1((f - SH1 - 4) / 18), 0.7));
      break; }
    case 'law': {
      const k = clamp((f - KEEP + 14) / 22, 0, 3) + clamp((f - KEEP - 10) / 22, 0, 1) + clamp((f - KEEP - 34) / 22, 0, 1);
      A.push(per('her', 'herald', SQ_(0.05, 0, -0.6), 31, { expr: 'neutral', scroll: true, headTilt: 2 * Math.sin(f * 0.2) }));
      A.push(per('t1', 'town1', SQ_(-0.85, 0, 0.9), 32, { expr: f > KEEP + 40 ? 'shock' : 'neutral', look: 0.5, clutch: f > KEEP + 40 ? true : undefined }));
      A.push(per('b3', 'boy3', SQ_(0.85, 0, 1.1), 23, { expr: f > KEEP + 50 ? 'pained' : 'neutral', look: -0.5 }));
      if (f >= KEEP - 14) push(FX('sc', 'scroll', SQ_(0.0, 3.0, -0.3), 1, 1.7 * pop(f, KEEP - 14) + 0.01, { k: q1(Math.min(3, clamp((f - KEEP + 6) / 20) + clamp((f - KEEP - 18) / 20) + clamp((f - KEEP - 44) / 20))), txt: 'BY ORDER:|KEEP YOUR BEARD?|PAY THE TAX!' }));
      break; }
    case 'merch': {
      const g = f >= 418 && f < 476;
      A.push(per('clk', 'clerk', DK(0.95, 0, -2.15), 41, { expr: f >= PRICE ? 'grin' : 'neutral', quill: q1((f * 0.05) % 1), headTilt: 3 * idle(f, 3) }, { flip: true }));
      A.push(per('mer', 'merch', DK(-0.3, 0, 0.25), 42, { expr: f >= PRICE + 10 ? 'pained' : 'smile', give: g ? q1(0.5 + 0.5 * Math.sin(f * 0.5)) : 0, coinHand: g ? 'gold' : undefined, look: 0.6 }));
      for (let i = 0; i < 6; i++) { const t0 = 420 + i * 9, t = (f - t0) / 10; if (t >= 0 && t < 1) push(FX('c' + (i % 2), 'coin', arc(DK(0.1, 1.35, 0.3), DK(-0.4, 1.45, -1.0), t, 0.5), 0, 0.22, { rot: q1(t * 2) })); }
      if (f >= PRICE) push(FX('pr', 'sign', DK(0.2, 2.75, -0.5), q1(pop(f, PRICE)), 1.35, { txt: '100 ROUBLES|EVERY YEAR' }));
      break; }
    case 'gate': {
      const paid = f >= GIVE + 10;
      A.push(per('grd', 'guard', GT(0.85, 0, 0.55), 51, { expr: paid ? 'grin' : 'stern', point: !paid ? q1(0.3 + 0.1 * Math.sin(f * 0.15)) : undefined, look: -1 }, { flip: true }));
      A.push(per('pea', 'peas', GT(-0.25, 0, 0.95), 52, { expr: paid ? 'nervous' : 'neutral', give: f >= GIVE - 12 && f < GIVE + 2 ? q1(clamp((f - GIVE + 12) / 8)) : undefined, coinHand: f >= GIVE - 12 && f < GIVE ? 'copper' : undefined, look: 1 }));
      if (f >= GIVE && f < GIVE + 10) { const t = (f - GIVE) / 10; push(FX('cp', 'coin', arc(GT(0.25, 1.35, 1.0), GT(0.7, 1.35, 0.6), t, 0.35), 0, 0.2, { rot: q1(t * 2) })); }
      if (f >= KOPEK) push(FX('kp', 'sign', GT(0.25, 2.8, 0.4), q1(pop(f, KOPEK)), 1.3, { txt: '1 KOPEK|AT EVERY GATE' }));
      break; }
    case 'token': {
      const up = clamp((f - 612) / 12);
      A.push(per('mer', 'merch', SQ_(0.45, 0, 0.85), 42, { expr: f >= TOK ? 'grin' : 'smile', token: q1(sstep(up)), headTilt: f >= TOK ? 4 * Math.sin(f * 0.15) : 2 }));
      if (f >= TOK) push(FX('tk', 'token', SQ_(0.12, 2.95, 0.7), q1(pop(f, TOK, 10)), 1.25, { rotZ: 0.05 * Math.sin((f - TOK) * 0.12) }));
      for (let i = 0; i < 3; i++) { const t0 = TOK + 8 + i * 13, ph = ((f - t0) % 40) / 16; if (f >= t0 && ph < 1) push(FX('gk' + i, 'glint', SQ_(0.12 + [0.55, -0.5, 0.35][i], 2.95 + [0.45, 0.2, -0.4][i], 0.75), q1(ph), 0.35)); }
      break; }
    case 'police': {
      const shaved = f >= SH2 + 4;
      A.push(per('ref', shaved ? 'refus_shaved' : 'refus', SQ_(-0.05, 0, 0.6), 61, { expr: shaved ? 'shock' : 'stern', cross: !shaved ? true : undefined, headTilt: !shaved && f < 760 ? 10 * Math.sin(f * 0.4) : shaved ? -6 : 0 }));
      A.push(per('pol', 'police', SQ_(0.8, 0, 0.45), 62, { expr: shaved ? 'grin' : 'stern', razor: razorAt(f, SH2), look: -1 }, { flip: true }));
      A.push(per('pol2', 'police', SQ_(-0.85, 0, 0.3), 63, { expr: shaved ? 'laugh' : 'stern', look: 1, point: f < SH2 ? 0.5 : undefined }));
      push(f < SH2 - 14 ? bubble('no', f, NO, SQ_(-0.55, 2.55, 0.65), ['NO!'], 0.85, 'right') : null);
      if (f >= SH2 && f < SH2 + 14) push(FX('pf', 'puff', SQ_(-0.05, 1.55, 0.7), q1((f - SH2) / 14), 0.8));
      if (f >= SH2 + 4 && f < SH2 + 22) push(FX('st', 'stars', SQ_(-0.05, 2.35, 0.65), q1((f - SH2 - 4) / 18), 0.7));
      break; }
    case 'twist': {
      A.push(per('mer', 'merch', SQ_(-0.3, 0, 0.8), 42, { expr: 'grin', stroke: q1(0.5 + 0.5 * Math.sin(f * 0.25)), headTilt: 5 }));
      A.push(per('peter', 'peter', SQ_(0.75, 0, 0.55), 11, { expr: f >= BUTTON_F ? 'wink' : 'sly', razor: 0.3, look: -1 }, { ...PETER, flip: true }));
      if (f >= TAG) push(FX('tg', 'ptag', SQ_(-0.3, 1.0, 0.95), q1(pop(f, TAG, 10)), 0.55, { txt: 'LUXURY', rot: q1(10 * Math.sin((f - TAG) * 0.2) * Math.exp(-(f - TAG) / 40)) }));
      for (let i = 0; i < 3; i++) { const t0 = TAG + 8 + i * 11, ph = ((f - t0) % 36) / 15; if (f >= t0 && ph < 1) push(FX('gk' + i, 'glint', SQ_(-0.3 + [-0.45, 0.42, -0.35][i], [1.55, 1.25, 0.85][i], 1.0), q1(ph), 0.3)); }
      if (f >= BUTTON_F && f < BUTTON_F + 16) push(FX('gl', 'glint', SQ_(0.3, 1.95, 0.65), q1((f - BUTTON_F) / 16), 0.5));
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
