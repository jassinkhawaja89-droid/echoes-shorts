// "Leonardo dried his mural with fire" (Battle of Anghiari, Florence 1504-05) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 848;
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
export const HALL = [0, 0, 0], CITY = [150, 0, 0];
export const BRAZ = [-2.6, 0.2, 2.9], BRZ = -2.05;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 152, light: 'fire' },
  { id: 'city', a: 152, b: 212, light: 'day' },
  { id: 'wall', a: 212, b: 268, light: 'hall' },
  { id: 'rival', a: 268, b: 376, light: 'hall' },
  { id: 'oil', a: 376, b: 503, light: 'hall' },
  { id: 'fires', a: 503, b: 608, light: 'fire' },
  { id: 'dried', a: 608, b: 657, light: 'fire' },
  { id: 'melt', a: 657, b: 716, light: 'fire' },
  { id: 'vasari', a: 716, b: 848, light: 'hall' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const YEAR = 176, GLARE = 300, NOFRESCO = 404, OILF = 452, LIT = 552, DRIED = 622, MELT0 = 664, SIXTY = 722, BUTTON_F = 812;
export const FLASH = [[152, 6], [212, 5], [503, 5], [716, 8]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[GLARE, 0.35], [NOFRESCO, 0.3], [LIT, 0.4], [MELT0 + 6, 0.45], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
// lit braziers: 0..1 flame size
export const fireAt = (f, i) => {
  const s = shotAt(f).id;
  if (s === 'hook') return 1;
  if (s === 'fires') return back(clamp((f - LIT - i * 9) / 14));
  if (s === 'dried' || s === 'melt') return 1;
  return 0;
};
export const worldAt = (f) => {
  const s = shotAt(f).id;
  let paint = 0, melt = 0, vas = 0;
  if (s === 'hook') { paint = 1; melt = 0.35 + 0.25 * sstep(f / 140); }
  else if (s === 'wall' || s === 'rival') paint = 0;
  else if (s === 'oil') paint = lerp(0.05, 1, sstep((f - 440) / 60));
  else if (s === 'fires' || s === 'dried') paint = 1;
  else if (s === 'melt') { paint = 1; melt = sstep((f - MELT0) / 46); }
  else if (s === 'vasari') { paint = 1; melt = 1; vas = sstep((f - 735) / 80); }
  return { shot: s, paint, melt, vas };
};

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const H0 = (x, y, z) => [HALL[0] + x, y, HALL[2] + z];
const C0 = (x, y, z) => [CITY[0] + x, y, CITY[2] + z];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(H0(1.4, 1.5, 3.2), H0(-0.5, 1.9, -1.8), 44, -2), C(H0(0.9, 1.6, 2.2), H0(-0.6, 1.9, -1.8), 42, 1), sstep(t)); break;
    case 'city': c = glide(C(C0(-0.5, 1.6, 20), C0(-1.0, 5.5, -9), 60, -1), C(C0(0.8, 1.9, 19), C0(-0.5, 7.5, -9), 62, 1), sstep(t)); break;
    case 'wall': c = glide(C(H0(0, 1.4, 4.6), H0(0, 2.4, -2.9), 58, 1), C(H0(0, 1.7, 4.9), H0(0, 3.4, -2.9), 62, -1), sstep(t)); break;
    case 'rival': c = glide(C(H0(-1.8, 1.6, -1.6), H0(0.4, 1.7, 3.7), 44, -1), C(H0(-1.6, 1.62, -1.1), H0(0.4, 1.75, 3.7), 42, 1), sstep(t)); break;
    case 'oil': c = glide(C(H0(2.2, 1.6, 2.6), H0(-0.6, 2.0, -2.2), 48, -1), C(H0(1.6, 1.7, 2.0), H0(-0.5, 2.2, -2.2), 50, 1), sstep(t)); break;
    case 'fires': c = glide(C(H0(-0.1, 1.2, 3.4), H0(-0.2, 1.2, -2.0), 54, -1), C(H0(-0.2, 1.5, 4.0), H0(-0.2, 1.9, -2.2), 58, 1), sstep(t)); break;
    case 'dried': c = glide(C(H0(1.6, 0.9, 1.6), H0(1.2, 1.2, -2.9), 48, 1), C(H0(1.3, 1.0, 1.4), H0(1.0, 1.3, -2.9), 46, -1), sstep(t)); break;
    case 'melt': c = glide(C(H0(0.8, 1.1, 2.4), H0(0.6, 2.6, -2.9), 54, -1), C(H0(0.6, 1.2, 3.4), H0(0.4, 3.6, -2.9), 60, 2), sstep(t)); break;
    case 'vasari': {
      c = glide(C(H0(-1.2, 1.5, 4.2), H0(0, 3.2, -2.9), 58, -1), C(H0(0.9, 1.6, 2.6), H0(0.6, 2.2, -2.5), 48, 1), sstep((f - 720) / 110));
      if (f >= BUTTON_F) c = creep(c, 0.06 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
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
    case 'hook': return [5, dist(H0(-0.6, 1.6, -1.2))];
    case 'rival': return [5, dist(H0(0.3, 1.6, 3.6))];
    case 'oil': return [4, dist(H0(-0.6, 1.6, -1.3))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => (shotAt(f).id === 'city' ? C0(0, 0, 0) : H0(0, 0, -1));

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const man = (id, who, f, pos, sd, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'neutral', seed: sd, blink: blinkAt(f, sd), headTilt: 3 * idle(f, sd), ...o }, x);
const pop = (f, t0, d = 9) => q1(back(clamp((f - t0) / d)));
const spark = (id, f, t0, pos, s = 0.35) => (f >= t0 && f < t0 + 14 ? FX(id, 'glint', pos, q1((f - t0) / 14), s) : null);
const flames = (f, A) => BRAZ.forEach((x, i) => { const k = fireAt(f, i); if (k > 0.02) A.push(FX('fl' + i, 'flame', H0(x, 0.92 + 0.62 * k, BRZ), q1(((f + i * 7) / 11) % 1), q2(1.0 * k))); });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const late = f > 96;
      A.push(man('leo', 'leo', f, H0(-0.75, 0, -1.15), 11, { expr: late ? 'nervous' : 'grin', torch: q1(0.7 + 0.2 * Math.sin(f * 0.12)), fl: q1((f / 9) % 1), headTilt: late ? 5 * Math.sin(f * 0.3) : 3 * idle(f, 11) }, { flip: true }));
      flames(f, A);
      push(FX('ht', 'heat', H0(0.2, 2.3, BRZ + 0.1), q1((f / 20) % 1), 0.9));
      break;
    }
    case 'city': {
      const w = sstep((f - 152) / 60);
      A.push(man('leo', 'leo', f, C0(-1.6 + 1.6 * w, 0, 14), 11, { mode: 'stroll', phase: q2(((f - 152) / 16) % 1), expr: 'smile' }));
      A.push(man('c1', 'cit1', f, C0(1.6, 0, 11.5), 21, { expr: 'smile' }, { flip: true }));
      A.push(man('c2', 'cit2', f, C0(2.4, 0, 10.8), 22, { expr: 'smile' }, { flip: true }));
      if (f >= YEAR) push(FX('yr', 'year', C0(-0.4, 3.6, 12.5), pop(f, YEAR), 0.9, { o: { year: 1504 } }));
      break;
    }
    case 'wall': {
      A.push(man('leo', 'leo', f, H0(-0.6, 0, -1.2), 11, { expr: 'smile', point: q1(0.6 + 0.3 * sstep((f - 222) / 20)) }, { flip: false }));
      break;
    }
    case 'rival': {
      const g = f >= GLARE;
      A.push(man('mich', 'mich', f, H0(0.4, 0, 3.7), 31, { expr: g ? 'stern' : 'sly', cross: g ? true : undefined, headTilt: g ? 4 * Math.sin(f * 0.25) : 3 * idle(f, 31) }, { flip: true }));
      A.push(man('leo', 'leo', f, H0(-1.38, 0, 0.6), 11, { expr: g ? 'stern' : 'neutral' }));
      if (g) push(FX('sp', 'spark', H0(-0.2, 2.3, 2.0), q1(((f - GLARE) / 18) % 1), 0.7));
      break;
    }
    case 'oil': {
      const painting = f >= 436;
      A.push(man('leo', 'leo', f, H0(-0.7, 0, -1.3), 11, { expr: f >= OILF ? 'grin' : 'sly', brush: painting ? q1(0.5 + 0.45 * Math.sin((f - 436) * 0.35)) : 0.2, pcol: '#c8322e' }, { flip: true }));
      if (f >= NOFRESCO && f < 450) push(FX('gl', 'glass', H0(0.5, 2.6, -1.0), pop(f, NOFRESCO), 0.8, { o: { no: f >= NOFRESCO + 10 ? 1 : 0 } }));
      if (f >= OILF) push(FX('oil', 'oil', H0(0.45, 2.5, -1.0), pop(f, OILF), 0.75));
      break;
    }
    case 'fires': {
      A.push(man('a1', 'asst1', f, H0(-1.45, 0, -1.55), 41, { expr: 'smile', torch: q1(f < LIT + 10 ? 0.3 + 0.3 * sstep((f - 515) / 30) : 0.2), fl: q1((f / 9) % 1) }, { flip: true }));
      A.push(man('a2', 'asst2', f, H0(1.05, 0, -1.55), 42, { expr: 'smile', torch: q1(f < LIT + 20 ? 0.3 + 0.3 * sstep((f - 525) / 30) : 0.2), fl: q1(((f + 4) / 9) % 1) }));
      A.push(man('leo', 'leo', f, H0(-0.62, 0, -0.35), 11, { expr: f >= LIT ? 'grin' : 'sly', rub: q1(((f - 503) / 14) % 1) }));
      flames(f, A);
      if (f >= LIT + 20) push(FX('ht', 'heat', H0(0.2, 2.4, BRZ + 0.1), q1((f / 20) % 1), 1.0));
      break;
    }
    case 'dried': {
      flames(f, A);
      push(spark('g0', f, DRIED, H0(0.6, 1.1, -2.6), 0.4)); push(spark('g1', f, DRIED + 8, H0(1.5, 0.9, -2.6), 0.35)); push(spark('g2', f, DRIED + 16, H0(0.9, 1.4, -2.6), 0.3));
      A.push(man('leo', 'leo', f, H0(2.1, 0, -1.0), 11, { expr: 'grin', cheer: f >= DRIED ? q1(0.6 + 0.3 * Math.sin(f * 0.4)) : undefined }, { flip: true }));
      break;
    }
    case 'melt': {
      flames(f, A);
      const sh = f >= MELT0 + 6;
      A.push(man('leo', 'leo', f, H0(0.9, 0, -0.6), 11, { expr: sh ? 'shock' : 'grin', grab: sh ? true : undefined, headTilt: sh ? 5 * Math.sin(f * 0.5) : 0 }, { flip: true }));
      push(FX('ht', 'heat', H0(0.2, 2.4, BRZ + 0.1), q1((f / 20) % 1), 1.0));
      break;
    }
    case 'vasari': {
      const b = f >= BUTTON_F;
      if (f >= SIXTY && f < 768) push(FX('yr', 'year', H0(-0.5, 2.9, 0.6), pop(f, SIXTY), 1.0, { o: { year: 1563 } }));
      A.push(man('vas', 'vas', f, H0(0.9, 0, -1.1), 51, { expr: b ? 'grin' : 'smile', brush: q1(b ? 0.95 : 0.55 + 0.4 * Math.sin((f - 716) * 0.3)), pcol: '#7ab0d8', headTilt: b ? 5 * Math.sin(f * 0.4) : 3 * idle(f, 51) }, { flip: true }));
      push(spark('sp0', f, BUTTON_F, H0(0.2, 2.7, -2.5), 0.5));
      push(spark('sp1', f, BUTTON_F + 5, H0(0.7, 3.2, -2.5), 0.35));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [90, 700], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  hall: { az: 60, el: 55, sun: [1.0, 0.95, 0.85], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ecdc', hemiGnd: '#b8906a', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.94], sat: 1.08, gain: 1.02, sunDisc: 0 },
  fire: { az: 10, el: 35, sun: [1.0, 0.72, 0.45], sunI: 1.6, sky: '#8a6a5a', hor: '#c89878', hemiSky: '#f0c49a', hemiGnd: '#8a5a3a', hemiI: 1.35, fog: [60, 400], card: [1, 0.9, 0.78], sat: 1.12, gain: 1.03, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
