// "The pilot who kept coming back" (Sasaki Yuji, Philippines, Nov-Dec 1944) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 864;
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

// ---------- layout: airfield at the origin (runway along x, z = 0), ops hut HUT, sea z < -45 with the warship at SHIP, village VIL ----------
export const SHIP = [0, 0, -400], VIL = [600, 0, 0], HUT = [30, 0, 16];
export const SHOTS = [
  { id: 'hook', a: 0, b: 148, light: 'day' },
  { id: 'place', a: 148, b: 236, light: 'day' },
  { id: 'order', a: 236, b: 376, light: 'day' },
  { id: 'whisper', a: 376, b: 479, light: 'day' },
  { id: 'bomb', a: 479, b: 563, light: 'day' },
  { id: 'fume', a: 563, b: 650, light: 'day' },
  { id: 'nine', a: 650, b: 740, light: 'day' },
  { id: 'village', a: 740, b: 864, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[148, 6], [479, 5], [563, 5], [740, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.75); } return v; };
export const DEAD = 50, TWICE = 78, TOUCH = 108, ORDER = 288, WHISPER = 392, GRIN = 452, DROP = 492, HIT = 517, NEWS = 528, YELL = 598, TOUCH2 = 700, ENTER = 796, SEE = 814, BUTTON_F = 836;
export const KICKS = [[TOUCH, 0.5], [ORDER, 0.3], [HIT, 1.0], [HIT + 7, 0.5], [YELL, 0.5], [TOUCH2, 0.5], [SEE, 0.5], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- the plane ----------
const GROUND_Y = 2.05, GROUND_P = 0.14;
const OFFP = { on: 0, x: 0, y: -50, z: 0 };
const landing = (f, f0, fT, f1, x0, xT, x1, y0, z) => { // approach from x0 (height y0) to touchdown at xT (frame fT), roll to x1 at f1
  if (f < fT) { const t = (f - f0) / (fT - f0); return { on: 1, x: lerp(x0, xT, t), y: lerp(y0, GROUND_Y, sstep(t * 1.05)), z, pitch: lerp(0.02, GROUND_P, sstep((t - 0.6) / 0.4)), roll: 0.04 * Math.sin(f * 0.13) * (1 - t), prop: f * 1.6, gear: 1 }; }
  const t = (f - fT) / (f1 - fT), b = f - fT < 10 ? 0.25 * Math.sin(((f - fT) / 10) * Math.PI) : 0;
  return { on: 1, x: lerp(xT, x1, easeOut(t)), y: GROUND_Y + b, z, pitch: GROUND_P, roll: 0, prop: f * lerp(1.6, 0.6, t), gear: 1 };
};
const PARK = { on: 1, x: 15, y: GROUND_Y, z: 0, pitch: GROUND_P, roll: 0, prop: 0, gear: 1 };
export const planeAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return { ...landing(f, 0, TOUCH, 148, -62, -6, 12, 9, 0), open: 1 };
  if (s === 'place' || s === 'order' || s === 'whisper') return { ...PARK, prop: s === 'place' ? f * 0.3 : 0 };
  if (s === 'bomb') return { on: 1, x: SHIP[0] - 40 + 1.19 * (f - 479), y: 14 + 0.3 * Math.sin(f * 0.07), z: SHIP[2] + 3.5, pitch: 0, roll: 0.03 * Math.sin(f * 0.05), prop: f * 1.7, bay: easeOut((f - 486) / 8) * (1 - clamp((f - 515) / 10)), gear: 0 };
  if (s === 'nine') return { ...landing(f, 650, TOUCH2, 740, -60, -8, 8, 8, 0), open: 1 };
  return OFFP;
};
// point in the plane's frame (x fwd, y up) -> world, with pitch
export const onP = (P, lx, ly, lz = 0) => { const c = Math.cos(P.pitch || 0), s = Math.sin(P.pitch || 0); return [P.x + lx * c - ly * s, P.y + lx * s + ly * c, P.z + lz]; };
const bombAt = (f) => {
  if (shotAt(f).id !== 'bomb' || f < DROP) return null;
  if (f >= HIT) return null;
  const P0 = planeAt(DROP), dt = (f - DROP) / 30;
  return [P0.x + 0.5 + 30 * dt, P0.y - 1.0 - 9.8 * dt * dt * 1.0 * 2.03, P0.z, -0.9 * clamp(dt / 0.8)];
};
export const worldAt = (f) => ({ f, shot: shotAt(f).id, plane: planeAt(f), bomb: bombAt(f), rock: f >= HIT && shotAt(f).id === 'bomb' ? Math.sin((f - HIT) * 0.5) * Math.exp(-(f - HIT) / 14) : 0 });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, y, B[2] + z];
const VL = A0(VIL), HT = A0(HUT), SH = A0(SHIP);
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), P = planeAt(f);
  switch (s.id) {
    case 'hook': { return C([lerp(-24, P.x + 4, sstep(t)), lerp(2.0, 3.0, t), lerp(30, 24, t)], [P.x + 2, lerp(P.y + 0.4, P.y + 0.8, sstep(t)), 0], 42, lerp(-2, 2, t)); }
    case 'place': return glide(C([-34, 30, 62], [2, 2, -10], 46, -2), C([-22, 15, 44], [6, 2, -6], 44, 1), sstep(t));
    case 'order': { const c = glide(C([13.5, 1.8, 12.2], [13.35, 2.1, 3.6], 42, -1), C([13.35, 1.75, 11.0], [13.35, 2.1, 3.6], 41, 1), sstep(t)); if (f > ORDER && f < ORDER + 14) c.roll += 1.5 * Math.sin((f - ORDER) * 0.9); return c; }
    case 'whisper': return glide(C([12.3, 1.85, 9.0], [12.45, 1.95, 4.3], 42, 1), C([12.55, 1.8, 8.2], [12.45, 1.9, 4.3], 40, -1), sstep(t));
    case 'bomb': { const lx = lerp(P.x + 2, SHIP[0] + 0.5, sstep((f - DROP - 4) / 18)), ly = lerp(10, 5, sstep((f - DROP - 4) / 18)); return C([lx - 3, lerp(4, 6, t), SHIP[2] + 44 - 6 * t], [lx, ly, SHIP[2]], 44, lerp(-2, 2, t)); }
    case 'fume': return glide(C(HT(1.0, 2.0, 10.4), HT(1.0, 1.9, 0.6), 42, -1), C(HT(1.0, 1.9, 9.6), HT(1.0, 1.85, 0.6), 42, 1), sstep(t));
    case 'nine': { const lx = lerp(P.x * 0.6, 4, sstep((f - TOUCH2) / 30)); return C([lerp(-6, 2, t), lerp(5, 3.5, t), 32], [lx, lerp(5, 3, sstep(t)), 0], 46, lerp(-2, 1, t)); }
    case 'village': { const c = glide(C(VL(-0.2, 2.4, 11.4), VL(0, 1.35, -0.8), 46, -1), C(VL(0.5, 2.1, 11.0), VL(0.5, 1.4, 0.2), 46, 1), sstep((f - 760) / 80)); if (f >= BUTTON_F) c.roll += 2 * easeOut((f - BUTTON_F) / 10); return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
// a point `d` metres in front of the camera, offset dx right / dy up (for floating signs)
const hud = (f, d, dx = 0, dy = 0) => { const c = camRaw(f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...v), n = v.map((x) => x / L);
  const r = [-n[2], 0, n[0]], rl = Math.hypot(r[0], r[2]) || 1; return [c.pos[0] + n[0] * d + (r[0] / rl) * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + (r[2] / rl) * dx]; };
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'order': return [4, dist([13.3, 1.6, 4.4])];
    case 'whisper': return [6, dist([12.45, 1.7, 4.3])];
    case 'fume': return [4, dist(HT(1.0, 1.7, 0.2))];
    case 'village': return [3, dist(VL(0.6, 1.4, 0.8))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, P = planeAt(f);
  return { hook: [P.x, 0, 0], place: [5, 0, 0], order: [13, 0, 4], whisper: [12.5, 0, 4], bomb: SHIP, fume: HUT, nine: [P.x, 0, 0], village: VIL }[s]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const per = (id, who, f, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
const pop = (f, f0, d = 8) => q2(back(clamp((f - f0) / d)));
const cockpit = (f, P, o = {}) => per('pilot', 'pilot', f, onP(P, 3.05, -0.05, 0), 7, { expr: 'grin', ...o }, { scale: 0.6, noBlob: true });

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], P = planeAt(f);
  switch (s) {
    case 'hook': {
      A.push(cockpit(f, P, { cheer: f > TOUCH ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25))) : undefined, expr: 'grin' }));
      if (f >= DEAD) A.push(FX('sign', 'count', hud(f, 9, 0, 2.4), pop(f, DEAD), 3.2, { txt: f >= TWICE ? 'DECLARED DEAD|TWICE!' : 'DECLARED DEAD|' }));
      break; }
    case 'place': {
      A.push(per('crew0', 'off2', f, [4, 0, 6], 21, { expr: 'smile', point: q1(0.5 + 0.3 * Math.sin(f * 0.1)) }));
      if (f >= 156) A.push(FX('yr', 'count', hud(f, 16, 0, 3.4), pop(f, 156), 6.0, { txt: '1944|THE PHILIPPINES' }));
      break; }
    case 'order': {
      const nerv = f > ORDER + 20;
      A.push(per('pilot', 'pilot', f, [12.65, 0, 4.2], 7, { expr: nerv ? 'nervous' : 'neutral', headTilt: nerv ? 4 * Math.sin(f * 0.5) : 3 * idle(f, 7) }));
      A.push(per('off1', 'off1', f, [14.05, 0, 4.6], 11, { expr: 'stern', point: f > ORDER - 6 ? q1(clamp((f - ORDER + 6) / 8) * (0.85 + 0.1 * Math.sin(f * 0.2))) : undefined }));
      if (f >= ORDER - 4) A.push(FX('plan', 'plan', [13.35, 3.2, 4.3], q2(clamp((f - ORDER + 4) / 30)), 1.4));
      break; }
    case 'whisper': {
      const g = f >= GRIN;
      A.push(per('pilot', 'pilot', f, [12.0, 0, 4.2], 7, { expr: g ? 'grin' : 'nervous', headTilt: g ? 5 * Math.sin(f * 0.2) : 3 }));
      A.push(per('cmdr', 'cmdr', f, [12.95, 0, 4.4], 13, { expr: 'sly', headTilt: -9 + 2 * Math.sin(f * 0.15), point: g ? q1(0.4 + 0.1 * Math.sin(f * 0.3)) : undefined }));
      if (f >= WHISPER) A.push(FX('bub', 'speech', [12.5, 2.62, 4.5], pop(f, WHISPER), 1.05, { txt: 'DROP THE BOMB,|COME BACK!', tail: 'right' }));
      break; }
    case 'bomb': {
      if (f >= HIT) { A.push(FX('bang', 'bang', SH(0.6, 2.5, 4.2), q2((f - HIT) / 14), 7)); A.push(FX('spl', 'splash', SH(0.8, 3.0, 4.6), q2((f - HIT) / 22), 14, { seed: 3 })); }
      if (f >= NEWS) A.push(FX('news', 'news', hud(f, 12, 0, 1.6), pop(f, NEWS, 10), 5.0, { rot: q1(lerp(-200, -6, easeOut((f - NEWS) / 12))) }));
      break; }
    case 'fume': {
      A.push(per('off1', 'off1', f, HT(-0.2, 0, 1.6), 11, { expr: 'stern', point: f >= YELL - 4 ? q1(0.9 + 0.08 * Math.sin(f * 0.6)) : undefined, headTilt: 4 * Math.sin(f * 0.4) }));
      A.push(per('off2', 'off2', f, HT(0.9, 0, 1.3), 17, { expr: 'stern', shrug: f < YELL ? q1(0.5 + 0.3 * Math.sin(f * 0.2)) : undefined, headTilt: -4 + 3 * Math.sin(f * 0.35) }));
      A.push(per('pilot', 'pilot', f, HT(2.0, 0, 2.2), 7, { expr: f > YELL + 4 ? 'nervous' : 'neutral', headTilt: f > YELL + 4 ? 8 : 3 * idle(f, 7) }));
      for (const [i, x, f0] of [[0, -0.2, 572], [1, 0.9, 584], [2, -0.2, 610], [3, 0.9, 622]]) if (f >= f0 && f < f0 + 22) A.push(FX('st' + i, 'smoke', HT(x, 2.45 + 0.4 * (f - f0) / 22, 1.7), q2((f - f0) / 22), 0.8, { col: '#f4f4f8', seed: i + 2 }));
      if (f >= YELL) A.push(FX('bub', 'speech', HT(0.15, 3.15, 1.5), pop(f, YELL), 1.6, { txt: "DON'T COME|BACK!", tail: 'left' }));
      break; }
    case 'nine': {
      A.push(cockpit(f, P, { cheer: f > TOUCH2 ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25))) : undefined }));
      const n = Math.min(9, 1 + Math.floor((f - 656) / 3.6));
      A.push(FX('cnt', 'count', hud(f, 10, 0, 2.6), pop(f, 654), 3.4, { txt: f >= TOUCH2 - 2 ? '9|SAFE LANDINGS' : `${Math.max(1, n)}|MISSIONS` }));
      break; }
    case 'village': {
      const see = f >= SEE, joy = f >= BUTTON_F - 6;
      const mo = (i, x, z, seed) => per('m' + i, 'm' + i, f, VL(x, 0, z), seed, { expr: joy ? 'grin' : see ? 'shock' : 'pained', headTilt: see && !joy ? 6 * Math.sin(f * 0.4 + i) : joy ? 4 * Math.sin(f * 0.3 + i) : -6 + 2 * idle(f, seed), cheer: joy ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25 + i))) : undefined });
      A.push(mo(0, -1.6, 0.6, 31)); A.push(mo(1, -0.7, 1.5, 33)); A.push(mo(2, 0.8, 1.5, 35)); A.push(mo(3, 1.6, 0.6, 37));
      A.push(FX('portrait', 'portrait', VL(0, 1.52, -1.65), 0, 0.72));
      A.push(FX('wisp', 'wisp', VL(0.6, 1.55, -1.3), q2((f % 60) / 60), 0.35));
      if (f >= ENTER) { const w = clamp((f - ENTER) / 26), x = lerp(4.6, 2.4, sstep(w));
        A.push(per('pilot', 'pilot', f, VL(x, 0, 1.7), 7, { mode: w < 1 ? 'stroll' : 'stand', phase: q2(((f - ENTER) / 16) % 1), expr: 'grin', cheer: w >= 1 ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25))) : undefined })); }
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 50, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#4a9ade', hor: '#d0e6f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [200, 1400], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 26, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a98d0', hor: '#f4d4a8', hemiSky: '#e8d8c0', hemiGnd: '#9a8060', hemiI: 1.2, fog: [120, 900], card: [1, 0.96, 0.9], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
