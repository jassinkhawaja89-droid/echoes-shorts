// "Hanoi's Rat Bounty" (1902: French colonial sewers, 1 cent per rat tail, 20,112 tails on 21 June, tailless rats, rat farms outside the city) — pure functions of the frame (30 fps).
export const FPS = 30, N = 790;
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
export const STR = [0, 0, 0], PARK = [200, 0, 0], OFF = [300, 0, 0], ARC = [400, 0, 0], MIN = [500, 0, 0], SEW = [600, 0, 0], FARM = [700, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 132, light: 'day' },
  { id: 'more', a: 132, b: 172, light: 'day' },
  { id: 'sewer', a: 172, b: 267, light: 'sewer' },
  { id: 'bounty', a: 267, b: 380, light: 'indoor' },
  { id: 'count', a: 380, b: 480, light: 'indoor' },
  { id: 'notail', a: 480, b: 562, light: 'day' },
  { id: 'snip', a: 562, b: 666, light: 'golden' },
  { id: 'farm', a: 666, b: 790, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[172, 6], [267, 6], [480, 6], [562, 6], [666, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const YEAR_F = 30, COIN_F = 80, MORE_F = 140, POSTER_F = 300, CENT_F = 328, STAMP_F = 352, DROP_F = 392, NUM_F = 425, NOTAIL_F = 500, Q_F = 520, SNIP_F = 584, LOVE_F = 630, BABY_F = 648, REVEAL_F = 712, BUTTON_F = 742;
export const KICKS = [[MORE_F, 0.5], [CENT_F, 0.3], [STAMP_F, 0.5], [NUM_F, 0.4], [SNIP_F, 0.5], [BABY_F, 0.3], [BUTTON_F, 0.8]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const SR = A0(STR), OF = A0(OFF), SW = A0(SEW), FM = A0(FARM), AL = A0([12, 0, 0]);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(SR(-0.8, 1.7, 6.6), SR(-0.2, 1.4, 0.0), 44, -1), C(SR(0.3, 1.6, 5.4), SR(0.1, 1.4, 0.0), 44, 1), sstep(t)); break;
    case 'more': c = glide(C(SR(0.4, 0.9, 4.4), SR(0.2, 0.9, 0.0), 44, 2), C(SR(0.2, 0.8, 3.8), SR(0.1, 0.95, 0.0), 44, -2), easeOut(t)); break;
    case 'sewer': c = glide(C(SW(0.0, 1.05, 3.4), SW(0.0, 0.55, -4), 48, -1), C(SW(0.05, 0.95, 1.4), SW(0.0, 0.5, -6), 48, 1.5), sstep(t)); break;
    case 'bounty': c = glide(C(OF(0.5, 1.8, 4.6), OF(-0.2, 1.6, -1.6), 44, 1), C(OF(0.2, 1.75, 3.8), OF(-0.2, 1.65, -1.6), 44, -1), sstep(t)); break;
    case 'count': c = glide(C(OF(0.6, 1.7, 3.9), OF(0.2, 1.3, -1.2), 44, -1), C(OF(0.4, 1.6, 3.3), OF(0.2, 1.35, -1.2), 44, 1), sstep(t)); break;
    case 'notail': c = glide(C(SR(3.4, 1.0, 4.8), SR(2.9, 0.85, 0.0), 44, 0), C(SR(2.8, 1.1, 4.3), SR(2.8, 0.95, 0.0), 44, 1), sstep(t)); break;
    case 'snip': c = glide(C(AL(0.4, 1.3, 4.0), AL(0.2, 1.0, 0.0), 44, -1), C(AL(1.2, 1.15, 4.2), AL(1.05, 0.9, 0.0), 44, 1), sstep(t)); break;
    case 'farm': {
      const k = sstep((f - REVEAL_F + 30) / 50);
      c = glide(C(FM(0.3, 1.6, 4.4), FM(0.2, 1.4, 0.0), 44, 0), C(FM(0.0, 3.4, 5.6), FM(0.0, 0.8, -3.0), 48, 1), k);
      if (f >= BUTTON_F) { c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 3 * easeOut((f - BUTTON_F) / 8) }; }
      break;
    }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'bounty': return [5, dist(OF(-0.2, 1.6, -1.8))];
    case 'count': return [4, dist(OF(0.2, 1.4, -1.2))];
    case 'snip': return [5, dist(AL(0.5, 0.9, 0))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: STR, more: STR, sewer: SW(0, 0, -5), bounty: OFF, count: OFF, notail: SR(3.5, 0, 0), snip: AL(0.5, 0, 0), farm: FM(0, 0, -2) }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 4) / 4 % 1;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: q1(3 * idle(FF, seed)), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
/** rat card standing on the ground (y0 = floor height); dir -1 runs left (flipped) */
const rat = (id, pos, size, o = {}, dir = 1, y0 = 0) => FX(id, 'rat', [pos[0], y0 + 0.2875 * size, pos[2]], 0, size, { o, flip: dir < 0, cast: true });
/** n rats running across x0..x1 at speed v (m/frame), wrapping */
const runners = (pre, n, x0, x1, z0, z1, v, f, size, o = {}, B = SR, y0 = 0) => {
  const A = [];
  for (let i = 0; i < n; i++) { const dir = R(i * 5 + pre.length) < 0.5 ? 1 : -1, span = x1 - x0; let x = ((R(i * 7) * span + dir * v * f * (0.8 + 0.4 * R(i))) % span + span) % span + x0;
    A.push(rat(pre + i, B(x, 0, z0 + (z1 - z0) * R(i * 11)), size * (0.85 + 0.3 * R(i * 3)), { run: ph4(f / 6 + R(i)), expr: 'grin', ...o }, dir, y0)); }
  return A;
};

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      A.push(per('off', 'official', SR(0.15, 0, -0.9), 11, { expr: f >= COIN_F ? 'grin' : 'stern', coin: f >= COIN_F ? q1(back((f - COIN_F) / 8)) : undefined, headTilt: q1(3 * idle(f, 1)) }));
      A.push(per('h1', 'hunter', SR(-1.15, 0, -0.3), 21, { expr: f >= COIN_F + 6 ? 'grin' : 'smile', cheer: f >= COIN_F + 6 ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }));
      A.push(per('h2', 'hunter2', SR(1.3, 0, -0.2), 22, { expr: f >= COIN_F + 6 ? 'laugh' : 'smile', cheer: f >= COIN_F + 8 ? q1(0.6 + 0.4 * Math.sin(f * 0.3 + 1)) : undefined }, { flip: true }));
      A.push(...runners('hr', 4, -2.4, 2.4, 0.5, 1.1, 0.04, f, 0.42));
      if (f >= YEAR_F) push(FX('yr', 'count', SR(0.1, 2.85, -0.6), q1(pop(f, YEAR_F)), 1.25, { txt: '1902|HANOI' }));
      break; }
    case 'more': {
      A.push(per('off', 'official', SR(0.15, 0, -0.9), 11, { expr: f >= MORE_F ? 'shock' : 'grin', headTilt: f >= MORE_F ? -6 : 2 }));
      const n = 4 + Math.round(10 * clamp((f - 134) / 26));
      A.push(...runners('mr', n, -1.6, 1.8, 0.1, 1.0, 0.05, f, 0.4));
      if (f >= MORE_F) push(FX('mk', 'mark', SR(0.55, 2.35, -0.8), q1(pop(f, MORE_F)), 0.45, { k: '!' }));
      break; }
    case 'sewer': {
      for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, z = -0.3 - i * 0.6 - R(i) * 0.4; A.push(rat('sw' + i, SW(side * (0.8 + 0.12 * R(i + 3)), 0, z), 0.5, { run: ph4(f / 10 + R(i)), expr: i % 3 ? 'happy' : 'sly', blink: blinkAt(f, i) }, side > 0 ? -1 : 1, 0.32)); }
      for (let i = 0; i < 3; i++) { const t = ((f - 172) / 40 + i / 3) % 1; push(FX('ht' + i, 'heart', SW(-0.8 + 0.8 * i, 0.9 + 0.7 * t, -1.5 - i * 1.0), 0, 0.2 * (1 - t * 0.5))); }
      break; }
    case 'bounty': {
      const k = f < STAMP_F - 10 ? 0 : f < STAMP_F ? easeIn((f - STAMP_F + 10) / 10) : 1 - 0.6 * sstep((f - STAMP_F - 6) / 14);
      A.push(per('off', 'official', OF(0.35, 0, -1.95), 11, { expr: f >= STAMP_F ? 'grin' : 'stern', stamp: q1(k), headTilt: q1(2 * idle(f, 3)) }));
      if (f >= STAMP_F && f < STAMP_F + 14) push(FX('pf', 'puff', OF(0.7, 1.0, -1.2), q1((f - STAMP_F) / 14), 0.5));
      if (f >= POSTER_F) push(FX('post', 'poster', OF(-0.75, 1.85, -1.4), q1(pop(f, POSTER_F, 10)), 0.78, { k: 'AVIS|1¢|PER RAT|TAIL|HANOI 1902' }));
      if (f >= CENT_F) push(FX('cn', 'coin', OF(-0.15, 2.2, -1.2), 0, 0.2 * pop(f, CENT_F), { k: q1((f * 0.08) % 1) }));
      break; }
    case 'count': {
      A.push(per('off', 'official', OF(0.35, 0, -1.95), 11, { expr: f >= NUM_F ? 'shock' : 'smile', headTilt: f >= NUM_F ? -5 : q1(2 * idle(f, 3)) }));
      const fill = clamp((f - DROP_F) / 60);
      push(FX('tails', 'tails', OF(0.25, 1.22, -0.92), q1(0.1 + 0.9 * fill), 1.15));
      A.push(per('h1', 'hunter', OF(-0.6, 0, 0.35), 21, { expr: 'grin', basket: f < DROP_F ? 1 : undefined, cheer: f >= DROP_F + 6 ? q1(0.6 + 0.4 * Math.sin(f * 0.3)) : undefined }));
      A.push(per('h3', 'hunter3', OF(1.0, 0, 0.35), 23, { expr: 'grin', basket: f < DROP_F + 14 ? 1 : undefined }, { flip: true }));
      if (f >= NUM_F) push(FX('num', 'count', OF(0.25, 2.75, -1.1), q1(pop(f, NUM_F)), 1.35, { txt: '20,112|TAILS IN ONE DAY' }));
      break; }
    case 'notail': {
      for (let i = 0; i < 5; i++) { const x = 1.0 + ((f - 480) * 0.035 + i * 0.75) % 3.8; A.push(rat('nt' + i, SR(x, 0, 0.6 + 0.35 * R(i)), 0.48, { run: ph4(f / 6 + R(i)), tail: false, stub: true, expr: 'grin' })); }
      A.push(per('ins', 'inspector', SR(2.9, 0, -0.9), 31, { expr: f >= Q_F ? 'nervous' : 'neutral', headTilt: f >= Q_F ? q1(8 * Math.sin(f * 0.2)) : 0 }, { flip: true }));
      if (f >= Q_F) push(FX('q', 'mark', SR(3.15, 2.3, -0.8), q1(pop(f, Q_F)), 0.45, { k: '?' }));
      break; }
    case 'snip': {
      A.push(per('h2', 'hunter2', AL(-0.3, 0, -0.5), 22, { expr: f >= SNIP_F ? 'grin' : 'sly', scissors: q1(f < SNIP_F - 6 ? 0.3 : 0.5), snip: f >= SNIP_F && f < SNIP_F + 6 ? 1 : undefined }));
      const run = clamp((f - SNIP_F - 10) / 30), x = lerp(0.35, 1.25, sstep(run)), yj = run <= 0 ? 0.85 : run < 0.5 ? 0.85 * (1 - (run / 0.5) ** 2) + 0.25 * Math.sin(run / 0.5 * Math.PI) : 0;
      A.push(rat('r1', AL(x, 0, 0.05), 0.5, { run: run > 0 && run < 1 ? ph4(f / 5) : 0, tail: f < SNIP_F, stub: f >= SNIP_F, expr: f >= SNIP_F && f < SNIP_F + 10 ? 'scared' : 'grin' }, 1, yj));
      A.push(rat('r2', AL(1.75, 0, -0.1), 0.48, { expr: f >= LOVE_F ? 'happy' : 'sly', col: '#9a8a9a', blink: blinkAt(f, 4) }, -1));
      if (f >= SNIP_F && f < SNIP_F + 14) push(FX('pf', 'puff', AL(0.15, 1.05, 0.15), q1((f - SNIP_F) / 14), 0.4));
      if (f >= LOVE_F) for (let i = 0; i < 2; i++) { const t = ((f - LOVE_F) / 26 + i / 2) % 1; push(FX('hl' + i, 'heart', AL(1.45 + 0.15 * i, 0.5 + 0.6 * t, 0.1), 0, 0.2)); }
      if (f >= BABY_F) for (let i = 0; i < 4; i++) { const k = pop(f, BABY_F + i * 3); if (k > 0) A.push(rat('b' + i, AL(1.0 + 0.3 * i, 0, 0.45), 0.24 * k, { expr: 'happy', blink: blinkAt(f, 10 + i), run: ph4(f / 8 + i * 0.25) }, i % 2 ? -1 : 1)); }
      break; }
    case 'farm': {
      const w = sstep((f - 668) / 40);
      A.push(per('ins', 'inspector', FM(lerp(-1.2, -0.4, w), 0, -0.2), 31, { mode: w < 1 ? 'stroll' : 'stand', phase: ph4(f / 18), expr: f >= REVEAL_F ? 'shock' : 'neutral', headTilt: q1(2 * idle(f, 4)) }));
      A.push(per('off', 'official', FM(lerp(-0.2, 0.6, w), 0, 0.0), 11, { mode: w < 1 ? 'stroll' : 'stand', phase: ph4(f / 18 + 0.5), expr: f >= BUTTON_F ? 'shock' : f >= REVEAL_F ? 'nervous' : 'smile', headTilt: q1(2 * idle(f, 1)) }, { flip: true }));
      const PENS = [[0, -2.6, 3.4, 2.0], [-4.2, -3.4, 3.0, 2.0], [4.2, -3.4, 3.0, 2.0], [-2.2, -7.0, 3.0, 2.0], [2.6, -7.0, 3.0, 2.0]];
      let n = 0;
      PENS.forEach(([px, pz, pw, pd], j) => { for (let i = 0; i < (j === 0 ? 7 : 5); i++, n++) { const x = px - pw / 2 + 0.35 + (pw - 0.7) * R(n * 3 + 1), z = pz - pd / 2 + 0.3 + (pd - 0.6) * R(n * 7 + 2); A.push(rat('fr' + n, FM(x + 0.08 * Math.sin(f * 0.1 + n), 0, z), 0.62, { run: ph4(f / 9 + R(n)), expr: R(n) < 0.5 ? 'grin' : 'sly', blink: blinkAt(f, n) }, R(n * 5) < 0.5 ? 1 : -1)); } });
      if (f >= BUTTON_F) push(FX('mk', 'mark', FM(0.65, 2.35, 0.1), q1(pop(f, BUTTON_F)), 0.5, { k: '?!' }));
      if (f >= BUTTON_F) push(FX('stamp', 'stamp', FM(0.0, 2.75, -0.6), q1(clamp((f - BUTTON_F) / 6)), 2.2, { k: 'RAT FARMS', glow: true }));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 42, sun: [1.0, 0.95, 0.86], sunI: 2.2, sky: '#6aa4d8', hor: '#e4ecf0', hemiSky: '#c6dcf2', hemiGnd: '#a89a80', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 60, el: 22, sun: [1.0, 0.82, 0.6], sunI: 2.2, sky: '#d8a070', hor: '#f4d6a8', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [150, 900], card: [1, 0.95, 0.86], sat: 1.06, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
  sewer: { az: 10, el: 80, sun: [0.9, 1.0, 0.8], sunI: 0.9, sky: '#1a2a22', hor: '#2a3a30', hemiSky: '#a8c8a0', hemiGnd: '#3a4a3a', hemiI: 1.5, fog: [4, 26], card: [0.88, 0.95, 0.86], sat: 1.0, gain: 1.05, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
