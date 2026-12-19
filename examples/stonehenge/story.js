// "The Man Who Bought Stonehenge" (Cecil Chubb, Salisbury auction 21 Sept 1915, gift 1918) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 880;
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
// Stonehenge ring centred at STONE (camera side = +z), Shrewton lane VIL, parlour HOME, Salisbury theatre HALL (stage at -z, audience +z)
export const STONE = [0, 0, 0], VIL = [200, 0, 0], HOME = [300, 0, 0], HALL = [400, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 160, light: 'day' },
  { id: 'village', a: 160, b: 240, light: 'day' },
  { id: 'home', a: 240, b: 360, light: 'warm' },
  { id: 'lot', a: 360, b: 450, light: 'hall' },
  { id: 'bid', a: 450, b: 540, light: 'hall' },
  { id: 'sold', a: 540, b: 640, light: 'hall' },
  { id: 'gift', a: 640, b: 737, light: 'gold' },
  { id: 'sir', a: 737, b: 880, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const YR15 = 14, BOUGHT = 124, THINK = 314, LOT = 389, FOREIGN = 474, BID = 520, PRICE = 550, SOLD = 610, YR18 = 648, GIVE = 686, SIR = 774, VISC = 820, BUTTON_F = 852;
export const FLASH = [[160, 6], [240, 6], [360, 6], [640, 6], [737, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[BOUGHT, 0.35], [THINK, 0.25], [LOT, 0.3], [BID, 0.4], [PRICE, 0.3], [SOLD, 0.7], [GIVE, 0.3], [SIR, 0.4], [VISC, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// gavel: rests 0.3, wind up 1 .. struck 0 at SOLD (and a little tap at PRICE)
const gav = (f) => { let g = 0.3; for (const s of [PRICE + 4, SOLD]) { const d = f - s; if (d > -10 && d < 0) g = 0.3 + 0.7 * sstep((d + 10) / 8); if (d >= 0 && d < 6) g = 0; } return g; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const ST = A0(STONE), VL = A0(VIL), HM = A0(HOME), HL = A0(HALL);
export const CHUBB0 = ST(0.4, 0, 19.5);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const k = sstep((f - 70) / 80);
      c = glide(C(ST(0.9, 1.55, 24.8), ST(0.3, 1.75, 19.5), 40, -1), C(ST(1.4, 3.2, 34.5), ST(0.0, 3.6, 10), 44, 1.5), k); break; }
    case 'village': c = glide(C(VL(-2.8, 1.7, 6.6), VL(-2.3, 1.7, -1.5), 44, 1), C(VL(-0.2, 1.4, 6.4), VL(0.3, 1.5, -0.5), 44, -1), sstep(t)); break;
    case 'home': c = glide(C(HM(0.3, 1.6, 6.8), HM(0.0, 1.55, 0.3), 42, -1), C(HM(0.1, 1.55, 5.6), HM(-0.1, 1.75, 0.3), 42, 1), sstep(t)); break;
    case 'lot': c = glide(C(HL(0.8, 1.7, 6.5), HL(-0.2, 2.1, -3.4), 44, 1), C(HL(-0.5, 2.5, 4.0), HL(-0.5, 2.4, -3.4), 42, -1), sstep(t)); break;
    case 'bid': c = glide(C(HL(-0.3, 2.6, -3.9), HL(-0.1, 1.55, 2.4), 44, -1), C(HL(0.05, 2.4, -2.6), HL(-0.05, 1.6, 2.4), 42, 1.5), sstep(t)); break;
    case 'sold': c = glide(C(HL(1.4, 2.2, 4.4), HL(0.5, 2.4, -3.3), 42, 1), C(HL(0.5, 2.4, 2.9), HL(0.45, 2.55, -3.3), 42, -1), sstep(t)); break;
    case 'gift': c = glide(C(ST(-0.9, 1.6, 26.5), ST(-0.4, 1.9, 19.5), 42, -1), C(ST(-0.2, 1.5, 25.0), ST(-0.4, 2.0, 19.5), 42, 1), sstep(t)); break;
    case 'sir': { const k = sstep(t);
      c = glide(C(ST(0.4, 1.6, 23.6), ST(0.4, 1.9, 19.5), 40, -1), C(ST(0.7, 2.4, 29.0), ST(0.2, 2.7, 17), 44, 1), k);
      if (f >= BUTTON_F) c.roll += 2.5 * easeOut((f - BUTTON_F) / 10); break; }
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
    case 'hook': return f < 90 ? [5, dist(ST(0.4, 1.8, 19.5))] : [0, 10];
    case 'home': return [4, dist(HM(0, 1.7, 0.6))];
    case 'bid': return [5, dist(HL(0.3, 1.7, 2.2))];
    case 'sold': return [5, dist(HL(0.5, 2.5, -3.5))];
    case 'gift': return [4, dist(ST(-0.4, 1.8, 19.5))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: ST(0, 0, 14), village: VIL, home: HOME, lot: HALL, bid: HALL, sold: HALL, gift: ST(0, 0, 16), sir: ST(0, 0, 16) }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.5, tail = 'left', fs) => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail, fs } }) : null);

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const up = f >= BOUGHT;
      A.push(per('chubb', 'chubb', CHUBB0, 11, { expr: up ? 'grin' : 'smile', cheer: up ? q1(0.5 + 0.4 * Math.abs(Math.sin((f - BOUGHT) * 0.18))) : undefined, point: up ? undefined : q1(0.35 + 0.15 * Math.sin(f * 0.08)), headTilt: up ? 6 * Math.sin(f * 0.2) : 3 * idle(f, 1) }));
      if (f >= YR15) push(FX('yr', 'year', ST(-0.75, 2.25, 19.2), q1(pop(f, YR15)), 0.55 * pop(f, YR15) + 0.01, { o: { year: 1915 } }));
      if (f >= BOUGHT) push(FX('tag', 'tag', ST(1.57, 3.0, 15.75), q1(pop(f, BOUGHT)), 1.5 * pop(f, BOUGHT, 9) + 0.01, { rot: 8 * Math.sin((f - BOUGHT) * 0.16) * Math.exp(-(f - BOUGHT) / 40) }));
      break; }
    case 'village': {
      const w = clamp((f - 160) / 80);
      A.push(per('kid', 'kid', VL(lerp(-3.0, 0.0, w), 0, 1.0), 21, { mode: 'stroll', phase: q1((f / 18) % 1), expr: 'grin', headTilt: 3 * idle(f, 2) }));
      A.push(per('fred', 'fred', VL(-1.3, 0, -1.6), 31, { expr: 'smile', wave: f > 190 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      break; }
    case 'home': {
      A.push(per('mary', 'mary', HM(-0.65, 0, 0.6), 41, { expr: f >= THINK ? 'stern' : 'smile', point: q1(0.55 + 0.25 * Math.abs(Math.sin(f * 0.12))), headTilt: f >= THINK ? -6 : 3 * idle(f, 4) }));
      A.push(per('chubb', 'chubb', HM(0.6, 0, 0.9), 11, { expr: f >= THINK + 10 ? 'nervous' : 'smile', headTilt: f >= THINK + 10 ? 5 * Math.sin(f * 0.25) : 3 * idle(f, 1) }));
      if (f >= THINK) push(FX('th', 'thought', HM(-0.35, 2.75, 0.7), q1(pop(f, THINK, 10)), 1.25));
      break; }
    case 'lot': {
      A.push(per('auct', 'auct', HL(0.6, 0.9, -3.6), 51, { expr: f >= LOT ? 'grin' : 'smile', point: f >= LOT - 4 ? undefined : q1(0.3 + 0.1 * Math.sin(f * 0.1)), gavel: f >= LOT - 4 ? undefined : undefined, headTilt: 3 * idle(f, 5) }, { flip: true }));
      if (f >= LOT && f < LOT + 20) push(FX('st0', 'spark', HL(-2.15, 3.0, -3.2), q1((f - LOT) / 20), 0.9));
      break; }
    case 'bid': {
      A.push(per('mono', 'mono', HL(-0.6, 0, 1.6), 61, { expr: f >= FOREIGN ? 'sly' : 'neutral', catalogue: f >= FOREIGN ? q1(Math.min(1, (f - FOREIGN) / 8)) : 0, headTilt: 0 }));
      A.push(per('chubb', 'chubb', HL(0.6, 0, 2.2), 11, { expr: f >= BID ? 'grin' : 'nervous', raise: f >= BID - 4 ? q1(back(clamp((f - BID + 4) / 8))) : undefined, headTilt: f >= BID ? 4 : -4 + 3 * Math.sin(f * 0.2) }));
      push(per('b1', 'bid1', HL(-1.6, 0, 3.6), 71, { expr: 'neutral', look: f >= FOREIGN ? -0.4 : 0 }));
      push(per('b2', 'bid2', HL(1.7, 0, 3.8), 81, { expr: f >= BID ? 'shock' : 'neutral' }));
      push(per('b3', 'bid3', HL(-0.2, 0, 4.4), 91, { expr: 'smile' }));
      break; }
    case 'sold': {
      A.push(per('auct', 'auct', HL(0.6, 0.9, -3.6), 51, { expr: f >= SOLD ? 'grin' : 'stern', gavel: q1(gav(f)), headTilt: 3 * idle(f, 5) }));
      if (f >= PRICE) push(FX('pr', 'price', HL(-0.3, 3.3, -3.1), q1(pop(f, PRICE)), 1.0 * pop(f, PRICE) + 0.01, { o: { text: '£6,600' } }));
      push(bubble('sb', f, SOLD, HL(1.3, 3.35, -3.0), ['SOLD!'], 1.0, 'left'));
      if (f >= SOLD && f < SOLD + 14) push(FX('stS', 'stars', HL(1.15, 2.05, -2.85), q1((f - SOLD) / 14), 0.9));
      break; }
    case 'gift': {
      const given = f >= GIVE;
      A.push(per('chubb', 'chubb', ST(-1.0, 0, 19.5), 11, { expr: 'smile', scroll: !given, wave: given ? q1(0.5 + 0.4 * Math.sin(f * 0.25)) : undefined, headTilt: 3 * idle(f, 1) }));
      A.push(per('off', 'official', ST(0.3, 0, 19.3), 71, { expr: given ? 'grin' : 'neutral', scroll: given, headTilt: 3 * idle(f, 7) }));
      if (f >= YR18) push(FX('yr', 'year', ST(-0.4, 2.55, 19.0), q1(pop(f, YR18)), 0.55 * pop(f, YR18) + 0.01, { o: { year: 1918 } }));
      if (f >= GIVE && f < GIVE + 20) push(FX('spG', 'spark', ST(0.3, 1.0, 19.45), q1((f - GIVE) / 20), 0.85));
      break; }
    case 'sir': {
      A.push(per('chubb', 'chubbSir', ST(0.4, 0, 19.5), 11, { expr: f >= VISC ? 'laugh' : 'grin', cheer: f >= VISC ? q1(0.5 + 0.4 * Math.abs(Math.sin(f * 0.2))) : undefined, headTilt: 4 * Math.sin(f * 0.15) }));
      const cheer = (i) => f >= VISC - 4 ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.22 + i))) : undefined;
      push(per('l1', 'farmer', ST(-1.25, 0, 18.4), 101, { expr: 'grin', cheer: cheer(1) }));
      push(per('l2', 'wife2', ST(1.95, 0, 18.5), 111, { expr: 'grin', cheer: cheer(2) }));
      push(per('l3', 'farmer2', ST(-2.4, 0, 17.3), 121, { expr: 'laugh', cheer: cheer(3) }));
      push(per('l4', 'bid1', ST(3.0, 0, 17.0), 131, { expr: 'grin', cheer: cheer(4) }));
      if (f >= SIR) push(FX('bn', 'banner', ST(0.4, 2.7, 19.6), q1(pop(f, SIR, 10)), 1.5, { o: { text: 'SIR CECIL' } }));
      push(bubble('vb', f, VISC, ST(-0.75, 3.55, 18.6), ['VISCOUNT', 'STONEHENGE!'], 1.5, 'right', 58));
      if (f >= VISC) push(FX('cf', 'confetti', ST(0.4, 2.6, 18.8), q1(((f - VISC) / 60) % 1), 2.6, { seed: 3 }));
      if (f >= BUTTON_F) push(FX('spk', 'spark', ST(0.4, 2.0, 19.7), q1((f - BUTTON_F) / 20), 2.0));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 34, sun: [1.0, 0.97, 0.92], sunI: 2.2, sky: '#5a9ad4', hor: '#dce8f2', hemiSky: '#c6dcf2', hemiGnd: '#a8b48a', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  warm: { az: -35, el: 40, sun: [1.0, 0.9, 0.76], sunI: 2.0, sky: '#7aa0c8', hor: '#f0e0c4', hemiSky: '#f0e4d0', hemiGnd: '#a08060', hemiI: 1.25, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  hall: { az: 10, el: 55, sun: [1.0, 0.88, 0.7], sunI: 1.9, sky: '#3a3040', hor: '#6a5040', hemiSky: '#f0d8b8', hemiGnd: '#8a5040', hemiI: 1.3, fog: [60, 400], card: [1, 0.96, 0.9], sat: 1.08, gain: 1.0, sunDisc: 0 },
  gold: { az: -55, el: 22, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a94c8', hor: '#f4d8b0', hemiSky: '#e8d8c4', hemiGnd: '#8a9a5a', hemiI: 1.2, fog: [150, 1000], card: [1, 0.96, 0.9], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
