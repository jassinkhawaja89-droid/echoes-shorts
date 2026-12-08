// "Project Coldfeet" (Arctic ice station NP-8, 28 May - 2 June 1962) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 868;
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
// ice station huts around the origin, pickup spot PK on open ice south of the huts, broken runway RW to the east
export const PK = [0, 0, 26], RW = [60, 0, 10], HUT1 = [-5, 0, -3], HUT2 = [5, 0, -6];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 195, light: 'day' },
  { id: 'station', a: 195, b: 300, light: 'cold' },
  { id: 'drop', a: 300, b: 428, light: 'day' },
  { id: 'search', a: 428, b: 510, light: 'cold' },
  { id: 'noland', a: 510, b: 574, light: 'cold' },
  { id: 'balloon', a: 574, b: 706, light: 'day' },
  { id: 'catch', a: 706, b: 788, light: 'day' },
  { id: 'yank', a: 788, b: 868, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const JUMP = 342, LAND = 412, PHOTO = 476, CLIP = 598, RISE = 632, CATCH = 726, YANK = 799, BUTTON_F = 838;
export const FLASH = [[195, 6], [300, 6], [428, 5], [574, 5], [706, 5], [788, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); }
  if (f >= PHOTO && f < PHOTO + 4) v = Math.max(v, 0.5 * (1 - (f - PHOTO) / 4)); return v; };
export const KICKS = [[LAND, 0.4], [CLIP, 0.25], [CATCH, 0.6], [YANK, 0.7], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- the B-17: {on, x, y, z, yaw, roll, pitch, prop} (x forward) ----------
const OFF = { on: 0, x: 0, y: -80, z: 0, roll: 0, pitch: 0, prop: 0, yaw: 0 };
const fly = (f, x0, x1, f0, f1, y, z, extra = {}) => ({ on: 1, x: lerp(x0, x1, (f - f0) / (f1 - f0)), y: y + 0.3 * Math.sin(f * 0.06 + z), z, roll: 0.03 * Math.sin(f * 0.05 + z), pitch: 0, yaw: 0, prop: f * 1.7, ...extra });
export const planeAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return fly(f, -40, 110, 0, 195, 26, 0);
  if (s === 'drop') return fly(f, -34, 56, 300, 428, 30, PK[2] - 4);
  if (s === 'noland') return fly(f, RW[0] + 5, RW[0] + 70, 510, 574, 28, RW[2] - 85, { roll: 0.2 });
  if (s === 'catch') return fly(f, PK[0] - 35.2, PK[0] + 60.7, 706, 788, 42.5, PK[2]);
  if (s === 'yank') return fly(f, PK[0] + 60, PK[0] + 150, 788, 868, 42.5, PK[2]);
  return OFF;
};
export const NOSE = 13.4; // x of the yoke's throat (where the line is caught), local
// balloon: position of its bottom (where the line ties on); line top before the catch
const balloonAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'balloon') { const k = sstep((f - RISE) / 66); return { on: 1, inflate: clamp((f - 586) / 40), pos: [PK[0] + 0.4 + 1.2 * k, lerp(2.6, 44, easeIn(k) * 0.7 + k * 0.3), PK[2] - 0.6] }; }
  if (s === 'catch') { if (f < CATCH) return { on: 1, inflate: 1, pos: [PK[0] + 1.6 + 0.3 * Math.sin(f * 0.05), 44, PK[2] - 0.6] };
    const d = (f - CATCH) / 30; return { on: 1, inflate: 1, pos: [PK[0] + 3 + 4 * d, 44 + 9 * d * d + 6 * d, PK[2] - 0.6] }; }
  return { on: 0, inflate: 0, pos: [0, -50, 0] };
};
// the hero (Smith) during the pickup: on the ice until YANK, then hauled up behind the bomber
export const heroAt = (f) => {
  if (f < YANK) return [PK[0], 0, PK[2]];
  const d = (f - YANK) / 30; return [PK[0] + 6 * d * d + 30 * d, 34 * (1 - Math.exp(-1.6 * d)), PK[2]];
};
export const hookMan = (f) => { const P = planeAt(f); return [P.x - 15 + 1.2 * Math.sin(f * 0.07), P.y - 15 + 0.6 * Math.sin(f * 0.09), P.z]; };
// ropes: list of [a, b] segments in world space
const ropesAt = (f) => {
  const s = shotAt(f).id, P = planeAt(f), B = balloonAt(f), r = [];
  const chest = (p) => [p[0], p[1] + 1.55, p[2]];
  if (s === 'hook') { const m = hookMan(f); r.push([[P.x - 11.5, P.y - 0.6, P.z], [m[0], m[1] + 2.0, m[2]]]); }
  if (s === 'balloon' && f >= CLIP - 4) r.push([chest(heroAt(f)), B.pos]);
  if (s === 'catch') { const top = f < CATCH ? B.pos : [P.x + NOSE, P.y, P.z]; r.push([chest(heroAt(f)), top]); }
  if (s === 'yank') { const h = chest(heroAt(f)); r.push([h, [P.x + NOSE * 0.2, P.y - 0.8, P.z]]); }
  return r;
};
export const worldAt = (f) => ({ shot: shotAt(f).id, plane: planeAt(f), balloon: balloonAt(f), ropes: ropesAt(f), door: shotAt(f).id === 'search' ? 1 : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const PKo = A0(PK), H1 = A0(HUT1);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const m = hookMan(f), k = sstep(t);
      c = C([m[0] - lerp(4, 2.5, k), m[1] - lerp(2.5, 1.5, k), m[2] + lerp(10, 8.5, k)], [m[0] + 2, m[1] + lerp(4.5, 4, k), m[2]], 60, lerp(-4, 3, k)); break; }
    case 'station': c = glide(C([-24, 15, 34], [0, 1.5, 0], 44, -2), C([-10, 4.2, 20], [1, 1.6, -2], 44, 1), sstep(t)); break;
    case 'drop': { const k = sstep((f - 330) / 85);
      const P = planeAt(f), u = sstep((f - 300) / 40); c = C([PK[0] - 9 + 3 * t, lerp(2.0, 2.4, t), PK[2] + 16], [lerp(P.x - 4, PK[0] - 1, k), lerp(26, 2.2, k), lerp(P.z, PK[2] - 2, k)], 50, lerp(-3, 2, t) + 3 * (1 - u)); break; }
    case 'search': c = glide(C(H1(2.2, 1.6, 10.5), H1(0.2, 1.3, 2.4), 42, -1), C(H1(1.4, 1.5, 8.6), H1(0.2, 1.3, 2.4), 40, 1), sstep(t)); break;
    case 'noland': c = glide(C([RW[0] - 8, 1.6, RW[2] + 9], [RW[0] + 2, 3.2, RW[2] - 10], 46, 2), C([RW[0] - 6.5, 1.5, RW[2] + 7.5], [RW[0] + 2, 4.0, RW[2] - 12], 46, -1), sstep(t)); break;
    case 'balloon': { const B = balloonAt(f).pos, k = sstep((f - RISE) / 60);
      c = C(PKo(lerp(-2.2, -5, k), lerp(1.5, 1.3, k), lerp(6.5, 12, k)), L3(PKo(0.2, 1.4, 0), [B[0], Math.min(B[1], 30), B[2]], k * 0.85), lerp(42, 54, k), lerp(-1, 3, t)); break; }
    case 'catch': { const P = planeAt(f), u = sstep((f - CATCH + 4) / 24); c = C(L3(PKo(lerp(20, 17, t), lerp(47, 46, t), 24), [P.x + 6, P.y + 4, P.z + 26], u), L3(PKo(-3, 42, 0), [P.x + NOSE - 6, P.y - 2, P.z], u), 48, lerp(-2, 2, t)); break; }
    case 'yank': { const h = heroAt(f), k = sstep((f - YANK) / 18);
      const g0 = PKo(-3, 1.4, 8), g1 = [h[0] - 3.5, h[1] - 1.5, h[2] + 6]; c = C(L3(g0, g1, k), [h[0] + 1.5 * k, h[1] + 1.2 + 2 * k, h[2]], lerp(42, 52, k), lerp(-1, 4, k));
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
    case 'search': return [5, dist(H1(1.2, 1.4, 2.2))];
    case 'balloon': return f < RISE ? [4, dist(PKo(0, 1.5, 0))] : [0, 10];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, P = planeAt(f);
  return { hook: [P.x, 0, P.z], station: [0, 0, 0], drop: PK, search: HUT1, noland: RW, balloon: PK, catch: PK, yank: PK }[s]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const m = hookMan(f);
      A.push(per('smith', 'smith', m, 11, { expr: f > 120 ? 'grin' : 'shock', cheer: 1, harness: 1, headTilt: 5 * Math.sin(f * 0.12) }, { roll: 0.12 * Math.sin(f * 0.07), noBlob: true, scale: 1.3 }));
      break; }
    case 'station': {
      for (let i = 0; i < 3; i++) push(FX('sn' + i, 'snow', [-6 + i * 5, 2 + ((f * 0.03 + i * 0.7) % 1.6), 6 + i * 3], 0, 4, { seed: i }));
      break; }
    case 'drop': {
      [['smith', 11, -1.8, 0], ['lesch', 23, 1.8, 8]].forEach(([id, seed, dx, lag]) => {
        const f0 = JUMP + lag; if (f < f0) return;
        const k = clamp((f - f0) / (LAND - f0)), x0 = planeAt(f0).x - 2;
        const pos = [lerp(x0, PK[0] + dx, sstep(k * 1.1)), lerp(28, 0, k), PK[2] + (dx > 0 ? 0.6 : -0.4)];
        const open = clamp((f - f0) / 8), landed = f >= LAND;
        A.push(per(id, id, pos, seed, { expr: landed ? 'relief' : 'shock', cheer: landed ? undefined : 1, headTilt: 4 * Math.sin(f * 0.2 + seed) }, { noBlob: !landed }));
        if (!landed || f < LAND + 6) push(FX('ch' + id, 'chute', [pos[0], pos[1] + 2.15 - (landed ? 1.2 * (f - LAND) / 6 : 0), pos[2] - 0.02], open, 3.2 * Math.max(0.15, open), { rotZ: landed ? -0.6 * (f - LAND) / 6 : 0.08 * Math.sin(f * 0.1 + seed) }));
      });
      if (f >= LAND && f < LAND + 16) push(FX('pf0', 'puff', [PK[0], 0.5, PK[2] + 0.8], q1((f - LAND) / 16), 2));
      break; }
    case 'search': {
      A.push(per('lesch', 'lesch', H1(-0.1, 0, 2.7), 23, { expr: f > 460 ? 'whistle' : 'nervous', torch: 1, headTilt: -5 + 3 * Math.sin(f * 0.1) }, { flip: true }));
      A.push(per('smith', 'smith', H1(1.5, 0, 3.5), 11, { expr: f >= PHOTO ? 'grin' : 'smile', camera: f >= PHOTO - 12 ? 1 : 0.4, headTilt: 3 * idle(f, 2) }));
      if (f >= PHOTO && f < PHOTO + 10) push(FX('flsh', 'spark', H1(1.55, 1.75, 3.65), q1((f - PHOTO) / 10), 0.9));
      break; }
    case 'noland': {
      A.push(per('smith', 'smith', [RW[0] - 2.2, 0, RW[2] + 1.2], 11, { expr: f > 528 ? 'nervous' : 'neutral', shrug: f > 528 ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.15))) : undefined, headTilt: -6 + 4 * Math.sin(f * 0.12) }));
      break; }
    case 'balloon': {
      const clip = f >= CLIP;
      A.push(per('smith', 'smith', heroAt(f), 11, { expr: f > RISE + 20 ? 'shock' : clip ? 'grin' : 'neutral', harness: clip ? 1 : 0, point: f > RISE + 6 ? q1(0.8 + 0.2 * Math.sin(f * 0.2)) : undefined, headTilt: f > RISE ? -10 : 2 }));
      A.push(per('lesch', 'lesch', PKo(2.6, 0, -2.2), 23, { expr: 'smile', harness: 1, cheer: f > RISE ? q1(0.4 + 0.4 * Math.abs(Math.sin(f * 0.2))) : undefined }));
      break; }
    case 'catch': {
      A.push(per('smith', 'smith', heroAt(f), 11, { expr: 'shock', harness: 1, cheer: 1 }, { scale: 2.2 }));
      if (f >= CATCH && f < CATCH + 14) push(FX('spk', 'stars', [PK[0] + 0.5, 41, PK[2]], q1((f - CATCH) / 14), 5));
      break; }
    case 'yank': {
      const h = heroAt(f), up = f >= YANK;
      A.push(per('smith', 'smith', h, 11, { expr: f >= BUTTON_F ? 'grin' : up ? 'shock' : 'nervous', harness: 1, cheer: up ? 1 : undefined, headTilt: up ? 8 * Math.sin(f * 0.3) : -6 }, { noBlob: up, roll: up ? -0.22 : 0 }));
      A.push(per('lesch', 'lesch', PKo(-2.4, 0, -3.2), 23, { expr: up ? 'shock' : 'smile', point: up ? q1(0.8 + 0.2 * Math.sin(f * 0.2)) : undefined, headTilt: up ? -12 : 0 }));
      if (f >= YANK && f < YANK + 16) push(FX('pf1', 'puff', [PK[0], 0.6, PK[2] + 0.3], q1((f - YANK) / 16), 2.2));
      if (f >= BUTTON_F) push(FX('spk', 'spark', [h[0], h[1] + 1.3, h[2] + 0.2], q1((f - BUTTON_F) / 20), 1.6));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 30, sun: [1.0, 0.97, 0.92], sunI: 2.2, sky: '#5a9ad4', hor: '#dce8f2', hemiSky: '#c6dcf2', hemiGnd: '#c8d4e0', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
  cold: { az: -40, el: 22, sun: [0.9, 0.94, 1.0], sunI: 1.8, sky: '#7a9cc0', hor: '#d8e2ec', hemiSky: '#c8d6e8', hemiGnd: '#a8b4c4', hemiI: 1.35, fog: [60, 420], card: [0.95, 0.97, 1.0], sat: 0.92, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 18, sun: [1.0, 0.86, 0.66], sunI: 2.2, sky: '#6a9ad0', hor: '#f4dcbc', hemiSky: '#e8dccc', hemiGnd: '#c8bca8', hemiI: 1.2, fog: [150, 1100], card: [1, 0.97, 0.93], sat: 1.1, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
