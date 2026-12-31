// "American Hippo Bill" (H.R. 23261, 1910: Broussard wanted hippos to eat water hyacinth and feed America) — pure functions of the frame (30 fps).
export const FPS = 30;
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

// ---------- layout: committee room (COURT, open toward +z), kitchen (KITCH), bayou (BAYOU) ----------
export const COURT = [0, 0, 0], KITCH = [100, 0, 0], BAYOU = [200, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 150, light: 'warm' },
  { id: 'beef', a: 150, b: 210, light: 'warm' },
  { id: 'weed', a: 210, b: 375, light: 'day' },
  { id: 'plan', a: 375, b: 452, light: 'warm' },
  { id: 'ship', a: 452, b: 527, light: 'day' },
  { id: 'chomp', a: 527, b: 580, light: 'day' },
  { id: 'dinner', a: 580, b: 642, light: 'warm' },
  { id: 'bacon', a: 642, b: 730, light: 'warm' },
  { id: 'shelved', a: 730, b: 787, light: 'warm' },
  { id: 'twist', a: 787, b: 864, light: 'day' },
];
export const N = 864;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[210, 6], [452, 6], [580, 6], [787, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const SIGN_F = 66, NOBEEF_F = 164, BULB_F = 392, POP_F = [462, 478, 494], ROAST_F = 596, PAPER_F = 668, SHELF_F = 748, BUTTON_F = 826;
export const KICKS = [[SIGN_F, 0.3], [NOBEEF_F, 0.5], [BULB_F, 0.3], [POP_F[0], 0.4], [POP_F[1], 0.4], [POP_F[2], 0.4], [PAPER_F, 0.4], [SHELF_F, 0.6], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const weedAt = (f) => f < 210 ? 0 : f < 375 ? lerp(0.04, 0.85, sstep((f - 222) / 140)) : f < 527 ? 0.85 : f < 580 ? lerp(0.85, 0.62, (f - 527) / 53) : f < 787 ? 0.62 : lerp(0.62, 1.0, easeOut((f - 790) / 26));
export const worldAt = (f) => { const s = shotAt(f).id; return { shot: s, weed: weedAt(f), meat: s === 'dinner' }; };

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const CT = at(COURT), KT = at(KITCH), BY = at(BAYOU);
const HIP = [0.45, 0, 0.4];               // hippo in the committee room
const BAY_H = [[-1.3, -4.4], [0.9, -5.6], [-0.3, -7.4]];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(CT(0.5, 2.0, 10.0), CT(0.15, 1.45, -0.8), 44, -1), C(CT(0.2, 1.8, 8.4), CT(0.15, 1.5, -0.8), 44, 1), sstep(t)); break;
    case 'beef': c = glide(C(KT(0.4, 1.6, 3.6), KT(0, 1.35, -1.6), 44, 1), C(KT(0.1, 1.55, 3.0), KT(0, 1.4, -1.6), 44, -1), sstep(t)); break;
    case 'weed': c = glide(C(BY(-0.3, 1.9, 7.2), BY(0.9, 0.7, -3.5), 44, -1), C(BY(-0.2, 3.2, 7.6), BY(0.5, 0.3, -6), 44, 1), sstep(t)); break;
    case 'plan': c = glide(C(CT(-1.0, 1.75, 3.6), CT(-1.05, 1.75, 0.2), 42, 1), C(CT(-1.0, 1.85, 3.0), CT(-1.05, 1.9, 0.2), 42, -1), easeOut(t)); break;
    case 'ship': c = glide(C(BY(0.2, 2.6, 3.6), BY(0.1, 0.6, -5.2), 44, -1), C(BY(0.1, 2.4, 2.6), BY(0.1, 0.7, -5.2), 44, 1), sstep(t)); break;
    case 'chomp': c = glide(C(BY(1.2, 2.7, 1.2), BY(0.4, 0.5, -6.4), 30, 1), C(BY(0.9, 2.6, 0.4), BY(0.4, 0.5, -6.4), 30, -1), sstep(t)); break;
    case 'dinner': c = glide(C(KT(-0.3, 1.7, 3.4), KT(0, 1.55, -1.6), 44, -1), C(KT(0.1, 1.75, 2.8), KT(0, 1.65, -1.6), 44, 1), sstep(t)); break;
    case 'bacon': c = glide(C(KT(0.5, 1.6, 3.2), KT(0.1, 1.6, -1.6), 44, 1), C(KT(0.2, 1.65, 2.7), KT(0.05, 1.7, -1.6), 44, -1), sstep(t)); break;
    case 'shelved': c = glide(C(CT(-0.1, 1.95, 9.4), CT(0.15, 1.6, -1.0), 44, -1), C(CT(0.15, 1.9, 8.2), CT(0.15, 1.65, -1.0), 44, 1), sstep(t)); break;
    case 'twist': {
      c = glide(C(BY(1.2, 1.6, 4.2), BY(1.6, 1.3, 0.0), 44, 1), C(BY(0.4, 3.6, 7.0), BY(1.0, 0.6, -2.0), 44, -1), sstep((f - 787) / 60));
      if (f >= BUTTON_F) { c = creep(c, 0.08 * easeOut((f - BUTTON_F) / 8)); c = { ...c, roll: c.roll + 3 * easeOut((f - BUTTON_F) / 8) }; }
      break; }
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
    case 'plan': return [6, dist(CT(-1.05, 1.8, 0.4))];
    case 'chomp': return [5, dist(BY(0.2, 0.7, -6.6))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: COURT, beef: KITCH, weed: BAYOU, plan: COURT, ship: BAYOU, chomp: BAYOU, dinner: KITCH, bacon: KITCH, shelved: COURT, twist: BAYOU }[shotAt(f).id]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph4 = (v) => Math.round((((v % 1) + 1) % 1) * 8) / 8 % 1;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: q1(3 * idle(FF, seed)), ...o }, x);
/** hippo card: feet at y 0.3 * size above pos.y (sink pushes it under the water) */
const hippo = (id, pos, size, o, sink = 0) => FX(id, 'hippo', [pos[0], 0.3 * size - sink + (o.hop || 0), pos[2]], 0, size, { o: { ...o, hop: undefined }, cast: sink === 0 });
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bench = (f, A, expr = 'neutral') => {
  A.push(per('rep2', 'rep2', CT(-1.45, 0.5, -2.2), 21, { expr, headTilt: q1(4 * idle(f, 2)) }));
  A.push(per('chair', 'chair', CT(0.0, 0.5, -2.25), 31, { expr: expr === 'neutral' ? 'stern' : expr, headTilt: q1(3 * idle(f, 3)) }));
  A.push(per('rep3', 'rep3', CT(1.45, 0.5, -2.2), 41, { expr, headTilt: q1(4 * idle(f, 4)) }));
};

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': {
      bench(f, A, f > SIGN_F ? 'shock' : 'neutral');
      A.push(hippo('hip', CT(HIP[0], 0, HIP[2]), 2.0, { eye: 'happy', gait: ph4(f / 30), chomp: q1(0.15 + 0.15 * Math.sin(f * 0.2)) }, 0));
      A.push(per('brou', 'broussard', CT(-1.15, 0, 0.85), 11, { expr: 'grin', present: f > 30 ? q1(0.7 + 0.2 * Math.sin(f * 0.15)) : undefined }));
      if (f >= SIGN_F) A.push(FX('sign', 'count', CT(0.3, 2.95, 0.4), q1(pop(f, SIGN_F)), 1.5, { k: 'H.R. 23261|HIPPO MEAT?', glow: true }));
      break; }
    case 'beef': {
      A.push(per('dad', 'dad', KT(-0.55, 0, -2.15), 51, { expr: f > NOBEEF_F ? 'pained' : 'neutral', shrug: f > NOBEEF_F ? q1(easeOut((f - NOBEEF_F) / 10)) : undefined }));
      A.push(per('mom', 'mom', KT(0.6, 0, -2.2), 61, { expr: f > NOBEEF_F ? 'shock' : 'neutral' }));
      if (f >= NOBEEF_F) A.push(FX('stamp', 'stamp', KT(0, 1.0, -0.4), q1(clamp((f - NOBEEF_F) / 6)), 1.4, { k: 'NO BEEF', glow: true }));
      break; }
    case 'weed': {
      A.push(per('boat', 'boatman', BY(1.6, 0.43, 0.2), 71, { expr: f > 300 ? 'shock' : 'neutral', stick: 1, headTilt: f > 300 ? q1(6 * Math.sin((f - 300) * 0.3)) : q1(3 * idle(f, 7)) }, { flip: true }));
      if (f > 330) A.push(FX('m', 'mark', BY(1.5, 2.4, 0.3), q1(pop(f, 330)), 0.5, { glow: true }));
      break; }
    case 'plan': {
      A.push(per('brou', 'broussard', CT(-1.05, 0, 0.4), 11, { expr: f > BULB_F ? 'grin' : 'sly', point: f > BULB_F ? q1(0.8 + 0.15 * Math.sin(f * 0.2)) : undefined }));
      A.push(hippo('hip', CT(0.9, 0, 0.1), 2.3, { eye: 'open', chomp: 0.1 }, 0));
      if (f >= BULB_F) A.push(FX('bulb', 'bulb', CT(-1.0, 2.55, 0.5), q1(pop(f, BULB_F)), 0.7, { glow: true }));
      break; }
    case 'ship': {
      BAY_H.forEach(([x, z], i) => { const k = clamp((f - POP_F[i]) / 10); if (k <= 0) return;
        A.push(hippo('bh' + i, BY(x, 0, z), 2.1, { eye: k >= 1 ? 'happy' : 'open', chomp: k >= 1 ? q1(0.2 + 0.2 * Math.sin(f * 0.25 + i)) : 0 }, lerp(1.4, 0.3, back(k)) + 0.05 * Math.sin(f * 0.12 + i)));
        if (f - POP_F[i] < 16) A.push(FX('sp' + i, 'splash', BY(x + 0.5, 0.5, z + 0.3), q1((f - POP_F[i]) / 16), 1.8));
      });
      A.push(FX('ship', 'count', BY(0.1, 2.55, -5.6), q1(pop(f, 456)), 2.2, { k: 'FROM AFRICA|TO LOUISIANA', glow: true }));
      break; }
    case 'chomp': {
      A.push(hippo('bh1', BY(0.2, 0, -6.6), 2.1, { eye: 'happy', chomp: q1(Math.abs(Math.sin((f - 527) * 0.32))), weed: 1 }, 0.42 + 0.04 * Math.sin(f * 0.12)));
      A.push(hippo('bh0', BY(-2.4, 0, -7.8), 2.1, { eye: 'happy', chomp: q1(Math.abs(Math.sin((f - 527) * 0.28 + 1))) }, 0.44));
      break; }
    case 'dinner': {
      A.push(per('dad', 'dad', KT(-0.55, 0, -2.15), 51, { expr: 'grin', cheer: q1(0.4 + 0.3 * Math.sin(f * 0.2)) }));
      A.push(per('mom', 'mom', KT(0.6, 0, -2.2), 61, { expr: 'laugh' }));
      if (f >= ROAST_F) A.push(FX('roast', 'roast', KT(0.0, 2.55, -1.9), q1(pop(f, ROAST_F)), 1.25, { glow: true }));
            break; }
    case 'bacon': {
      A.push(per('dad', 'dad', KT(-0.55, 0, -2.15), 51, { expr: 'shock', wavePaper: q1(0.5 + 0.5 * Math.sin(f * 0.2)) }));
      A.push(per('mom', 'mom', KT(0.6, 0, -2.2), 61, { expr: f > PAPER_F + 10 ? 'laugh' : 'smile' }));
      if (f >= PAPER_F) A.push(FX('paper', 'paper', KT(0.05, 2.5, -1.0), q1(pop(f, PAPER_F, 10)), 1.0, { k: 'LAKE COW|BACON!', glow: true }));
      break; }
    case 'shelved': {
      bench(f, A, 'stern');
      A.push(hippo('hip', CT(HIP[0], 0, HIP[2]), 2.0, { eye: f > SHELF_F ? 'sad' : 'open', chomp: 0 }, 0));
      A.push(per('brou', 'broussard', CT(-1.15, 0, 0.85), 11, { expr: f > SHELF_F ? 'pained' : 'nervous', shrug: f > SHELF_F ? q1(easeOut((f - SHELF_F) / 10)) : undefined }));
      if (f >= SHELF_F) A.push(FX('stamp2', 'stamp', CT(0.0, 2.3, 0.8), q1(clamp((f - SHELF_F) / 6)), 1.5, { k: 'SHELVED', glow: true }));
      break; }
    case 'twist': {
      A.push(per('boat', 'boatman', BY(1.6, 0.43, 0.2), 71, { expr: f > 800 ? 'pained' : 'shock', facepalm: f > 800 ? 1 : undefined, stick: f <= 800 ? 1 : undefined, headTilt: q1(2 * idle(f, 7)) }, { flip: true }));
      for (let i = 0; i < 3; i++) A.push(FX('tw' + i, 'spark', BY(-1.5 + 1.6 * i, 0.5 + 0.3 * R(i), -3.5 - i), q1(((f - 787) / 20 + i / 3) % 1), 0.5, { glow: true }));
      if (f >= BUTTON_F) A.push(FX('btn', 'hic', BY(0.7, 2.7, 0.2), q1(pop(f, BUTTON_F)), 1.0, { k: 'STILL HERE!' }));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  warm: { az: -35, el: 40, sun: [1.0, 0.9, 0.76], sunI: 2.0, sky: '#7aa0c8', hor: '#f0e0c4', hemiSky: '#f0e4d0', hemiGnd: '#a08060', hemiI: 1.25, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  day: { az: 30, el: 46, sun: [1.0, 0.95, 0.84], sunI: 2.3, sky: '#5aa0d8', hor: '#dce8ec', hemiSky: '#c6dcf2', hemiGnd: '#8a9a5a', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 12, sun: [1.0, 0.72, 0.48], sunI: 2.2, sky: '#c88060', hor: '#f4c898', hemiSky: '#f0c0a0', hemiGnd: '#7a5a40', hemiI: 1.1, fog: [60, 500], card: [1, 0.9, 0.8], sat: 1.06, gain: 0.98, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
