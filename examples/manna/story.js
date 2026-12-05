// "Operation Manna" (food drops over Holland, 29 April - 8 May 1945) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 885;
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
// Dutch polder at the origin (windmill, canal, tulip rows), drop field DZ, heap HEAP, flower message MSG; snowy town street TOWN; airfield AIR
export const DZ = [40, 0, 30], HEAP = [40, 0, 30], MSG = [-60, 0, 120], TOWN = [400, 0, 0], AIR = [600, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 148, light: 'day' },
  { id: 'winter', a: 148, b: 262, light: 'snow' },
  { id: 'load', a: 262, b: 381, light: 'day' },
  { id: 'low', a: 381, b: 499, light: 'day' },
  { id: 'drop', a: 499, b: 548, light: 'day' },
  { id: 'wave', a: 548, b: 604, light: 'day' },
  { id: 'tons', a: 604, b: 713, light: 'gold' },
  { id: 'msg', a: 713, b: 788, light: 'day' },
  { id: 'twist', a: 788, b: 885, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const DROP0 = 92, FLOUR = 326, SUGAR = 343, CHOC = 360, LOWER = 462, BAY = 506, WAVE = 585, SEE = 752, BUTTON_F = 862;
export const FLASH = [[148, 6], [262, 6], [381, 5], [604, 5], [713, 5], [788, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[FLOUR, 0.3], [SUGAR, 0.3], [CHOC, 0.3], [430, 0.5], [BAY, 0.5], [WAVE, 0.4], [SEE, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- bombers: up to three, each {on, x, y, z, roll, pitch, bay 0..1, prop} ----------
const OFF = { on: 0, x: 0, y: -80, z: 0, roll: 0, pitch: 0, bay: 0, prop: 0 };
const fly = (f, x0, x1, f0, f1, y, z, extra = {}) => ({ on: 1, x: lerp(x0, x1, (f - f0) / (f1 - f0)), y: y + 0.3 * Math.sin(f * 0.06 + z), z, roll: 0.03 * Math.sin(f * 0.05 + z), pitch: 0, bay: 0, prop: f * 1.7, ...extra });
const bombersAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return [fly(f, -95, 70, 0, 148, 24, -6, { bay: 1 }), fly(f, -140, 25, 0, 148, 30, -40, { bay: 1 }), fly(f, -175, -10, 0, 148, 27, 14, { bay: 1 })];
  if (s === 'load') return [{ ...OFF, on: 1, x: AIR[0] - 1, y: 3.25, z: AIR[2], bay: 1, prop: 0 }, OFF, OFF];
  if (s === 'low') return [fly(f, -150, 90, 381, 499, 12, 6), OFF, OFF];
  if (s === 'drop' || s === 'wave') return [fly(f, DZ[0] - 70, DZ[0] + 20, 499, 604, 22, DZ[2] - 6, { bay: easeOut((f - BAY) / 10) }), OFF, OFF];
  if (s === 'tons') return [fly(f, -40, 120, 604, 713, 30, DZ[2] - 30, { bay: 1 }), fly(f, -90, 70, 604, 713, 34, DZ[2] - 55, { bay: 1 }), OFF];
  if (s === 'msg') return [fly(f, MSG[0] - 60, MSG[0] - 20, 713, 788, 26, MSG[2] - 4), OFF, OFF];
  if (s === 'twist') { const w = f >= BUTTON_F ? 0.35 * Math.sin((f - BUTTON_F) * 0.45) * (1 - clamp((f - BUTTON_F) / 25)) : 0;
    return [{ ...fly(f, 0, 0, 788, 885, 22, 0, { roll: w, yaw: Math.PI / 2 }), x: MSG[0] + 5, z: lerp(MSG[2] + 70, MSG[2] + 30, (f - 788) / 97) }, OFF, OFF]; }
  return [OFF, OFF, OFF];
};
// heap of sacks on the drop field grows 0..1 during 'tons'
export const worldAt = (f) => { const s = shotAt(f).id; return { shot: s, b: bombersAt(f), heap: s === 'tons' ? sstep((f - 606) / 95) : s === 'wave' ? 0.12 : 0, sails: f * 0.035 }; };
// point in a bomber's local frame (x forward, y up, z right) -> world (ignores roll)
export const onB = (b, lx, ly, lz = 0) => [b.x + lx, b.y + ly, b.z + lz];

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, y, B[2] + z];
const TW = A0(TOWN), AF = A0(AIR), D0 = A0(DZ), M0 = A0(MSG);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), B = bombersAt(f)[0];
  let c;
  switch (s.id) {
    case 'hook': { // farmer's-eye view by the windmill, tilting up as the lead bomber roars over
      const k = sstep(f / 140);
      c = C([lerp(-2, 4, k), lerp(1.6, 2.0, k), lerp(26, 22, k)], [lerp(-28, 30, k), lerp(9, 22, k), lerp(-4, -6, k)], 46, lerp(-2, 3, k)); break; }
    case 'winter': c = glide(C(TW(0.4, 1.6, 6.0), TW(0.3, 1.3, 0), 42, -1), C(TW(0.2, 1.45, 4.4), TW(0.2, 1.25, 0), 40, 1), sstep(t)); break;
    case 'load': c = glide(C(AF(14.0, 1.8, 12), AF(8.2, 2.3, 1.5), 44, -1), C(AF(12.8, 1.6, 9.4), AF(8.8, 1.9, 2.0), 42, 1), sstep(t)); break;
    case 'low': { // beside the guard; the bomber skims in low over the polder
      const u1 = sstep((f - 432) / 34), u2 = sstep((f - 468) / 24), L1 = L3([0, 5.5, 12.5], [26, 10, 9], u1);
      c = C([lerp(41, 40, t), 1.5, lerp(15, 14, t)], L3(L1, [34.5, 1.8, 13.4], u2), 46, lerp(-1, 2, t));
      if (f > 430 && f < 446) c.roll += 2 * Math.sin((f - 430) * 1.2); break; }
    case 'drop': c = C(onB(B, lerp(-3, 1, t), lerp(-3.5, -4.5, t), 19), onB(B, 0.5, -4, 0), 46, lerp(-3, 2, t)); break;
    case 'wave': c = glide(C(D0(4.5, 1.7, 9.5), D0(1.5, 2.6, 0), 44, -1), C(D0(3.5, 1.6, 8.0), D0(1.0, 2.2, 0), 42, 1), sstep(t)); break;
    case 'tons': c = glide(C(D0(1.5, 1.4, 12.0), D0(0, 2.2, 0), 46, -1), C(D0(0.8, 2.0, 9.0), D0(0, 3.2, 0), 44, 1), sstep(t)); break;
    case 'msg': c = C(onB(B, lerp(8.6, 9.2, t), lerp(3.4, 3.0, t), lerp(5.2, 4.2, t)), onB(B, 7.4, 1.95, 0), 40, lerp(-2, 2, t)); if (f > SEE) c = creep(c, 0.12 * easeOut((f - SEE) / 12)); break;
    case 'twist': {
      c = C([B.x - 5 + 0.6 * Math.sin(f * 0.03), B.y + 30, B.z + 14], M0(0, 0, 2), 44, lerp(-2, 0, t));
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
    case 'winter': return [5, dist(TW(0.2, 1.3, 0.6))];
    case 'load': return [3, dist(AF(9.2, 1.4, 3.2))];
    case 'msg': { const B = bombersAt(f)[0]; return [4, dist(onB(B, 7.4, 1.5, 0))]; }
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, B = bombersAt(f)[0];
  return { hook: [20, 0, 0], winter: TOWN, load: AIR, low: [35, 0, 12], drop: DZ, wave: DZ, tons: DZ, msg: [B.x, 0, B.z], twist: MSG }[s]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const per = (id, who, f, pos, seed, o = {}, x = {}) => P(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
// sacks dropping out of a bomber's bay: born every `every` frames from f0, fall with gravity, drift forward
const sacksFrom = (A, f, b, f0, f1, tag, every = 4, ground = 0) => {
  if (!b.on) return;
  for (let k = 0; ; k++) { const fb = f0 + k * every; if (fb > Math.min(f, f1)) break;
    const dt = (f - fb) / 30, y = b.y - 1.6 - 4.9 * dt * dt - 2 * dt; if (y < ground + 0.3) continue;
    const bx = b.x - (f - fb) * 0.35; // bomber has moved on; sacks keep some forward speed
    A.push(FX(tag + (k % 14), 'sack', [bx - 1.2 + (k % 3) * 0.8, y, b.z + ((k * 7) % 5 - 2) * 0.5], 0, 1.1, { rot: q1(((f - fb) * 9 + k * 40) % 360) })); }
};

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], Bs = bombersAt(f);
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      sacksFrom(A, f, Bs[0], DROP0, 148, 'sk', 4);
      A.push(per('far', 't4', f, [3.5, 0, 17.5], 31, { expr: f > 70 ? 'shock' : 'neutral', point: f > 70 ? q1(0.8 + 0.2 * Math.sin(f * 0.2)) : undefined, headTilt: f > 70 ? 6 * Math.sin(f * 0.3) : 2 }));
      break; }
    case 'winter': {
      A.push(per('mom', 'mom', f, TW(-0.35, 0, 0.5), 11, { expr: 'nervous', bowl: 1, headTilt: 4 * Math.sin(f * 0.06) }));
      A.push(per('kid', 'kid', f, TW(0.55, 0, 0.9), 19, { expr: 'nervous', headTilt: f > 225 ? -8 : 3 * idle(f, 2) }));
      for (let i = 0; i < 3; i++) push(FX('sn' + i, 'snow', TW(-1.2 + i * 1.2, 1.4 + ((f * 0.02 + i * 0.7) % 1.4) * -1 + 1.0, 1.4 + i * 0.3), 0, 1.6, { seed: i }));
      break; }
    case 'load': {
      const lab = [['FLOUR', FLOUR], ['SUGAR', SUGAR], ['CHOCOLATE', CHOC]];
      A.push(per('crew1', 'crew1', f, AF(8.2 + 0.25 * Math.sin(f * 0.08), 0, 3.0), 41, { sack: 1, mode: 'stroll', phase: q2((f / 18) % 1), expr: 'grin' }));
      A.push(per('crew2', 'crew2', f, AF(9.9, 0, 3.4), 43, { cheer: f >= CHOC ? q1(0.6 + 0.3 * Math.sin(f * 0.3)) : undefined, carry: f < CHOC ? 1 : undefined, expr: f >= CHOC ? 'grin' : 'smile' }));
      lab.forEach(([txt, f0], i) => { if (f >= f0) { const k = back(clamp((f - f0) / 8)); push(FX('lb' + i, 'sack', AF(9.7 + i * 0.7, 0.45 + 0.05 * Math.sin(f * 0.2 + i), 4.9), 0, 0.6 * Math.max(0.05, k), { o: { text: txt, col: ['#f0e6d0', '#e8dcc8', '#c89a6a'][i] } })); } });
      break; }
    case 'low': {
      const calm = f >= LOWER;
      A.push(per('sold', 'sold', f, [35.2, 0, 13.6], 51, { expr: calm ? 'relief' : f > 425 ? 'shock' : 'nervous', headTilt: calm ? 4 * Math.sin(f * 0.1) : -6 + 3 * Math.sin(f * 0.4) }));
      if (f > 428 && f < 446) push(FX('pf0', 'puff', [35.4, 2.4, 13.8], q1((f - 428) / 18), 0.8));
      break; }
    case 'drop': sacksFrom(A, f, Bs[0], BAY + 3, 548, 'sk', 3); break;
    case 'wave': {
      for (let i = 0; i < 6; i++) { const t0 = 550 + i * 4, x = lerp(9 + i * 1.2, -1.6 + i * 0.95, sstep((f - t0) / 32)), z = 0.6 + (i % 3) * 0.7;
        const run = f < t0 + 32, wv = f >= WAVE - 8;
        A.push(per('pp' + i, 't' + (i % 5), f, D0(x, 0, z), 60 + i, { mode: run ? 'march' : 'stand', phase: q2(((f - t0) / 12) % 1), expr: wv ? 'grin' : 'relief', cheer: !run && wv ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25 + i))) : undefined }, { flip: i % 2 === 1 && i % 5 !== 0 })); }
      for (let k = 0; k < 6; k++) { const fb = 548 + k * 8, dt = (f - fb) / 30, y = 9 - 4.9 * dt * dt * 2; if (f >= fb && y > 0.4) push(FX('sk' + k, 'sack', D0(-2.5 + k * 1.1, y, -2.5 - (k % 2)), 0, 1.0, { rot: q1(((f - fb) * 11 + k * 50) % 360) })); }
      break; }
    case 'tons': {
      A.push(per('kid', 'kid', f, D0(-1.6, 0, 3.2), 19, { expr: 'grin', cheer: q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.22))) }));
      A.push(per('mom', 'mom', f, D0(1.9, 0, 3.4), 11, { expr: 'relief', cheer: q1(0.4 + 0.4 * Math.abs(Math.sin(f * 0.2 + 1))) }));
      A.push(per('pp0', 't4', f, D0(3.3, 0, 1.6), 60, { expr: 'grin', carry: 1 }, { flip: true }));
      sacksFrom(A, f, Bs[0], 610, 713, 'sk', 5, 0); sacksFrom(A, f, Bs[1], 616, 713, 'sj', 5, 0);
      break; }
    case 'msg': {
      const B = Bs[0], see = f >= SEE;
      A.push(per('pilot', 'pilot', f, onB(B, 7.5, 0.62, 0), 71, { expr: see ? (f >= SEE + 12 ? 'grin' : 'shock') : 'neutral', headTilt: see ? 6 * Math.sin(f * 0.3) : 3 * idle(f, 3), tilt: see ? 10 : 0 }, { scale: 0.6, noBlob: true }));
      break; }
    case 'twist': {
      for (let i = 0; i < 8; i++) A.push(per('pq' + i, 't' + (i % 5), f, M0(-7 + (i % 4) * 4.6 + (i > 3 ? 2 : 0), 0, i > 3 ? 6.4 : -6.4), 80 + i, { expr: 'grin', cheer: q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25 + i))) }, { scale: 1.4 }));
      if (f >= BUTTON_F) push(FX('spk', 'spark', onB(Bs[0], 2, 2.5, 0), q1((f - BUTTON_F) / 20), 9));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 48, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#5aa2dc', hor: '#d8e8f0', hemiSky: '#c6dcf2', hemiGnd: '#b8a070', hemiI: 1.15, fog: [150, 1100], card: [1, 1, 1], sat: 1.08, gain: 1.0, sunDisc: 0 },
  snow: { az: -50, el: 25, sun: [0.85, 0.9, 1.0], sunI: 1.4, sky: '#8aa0b8', hor: '#d8e0e8', hemiSky: '#c8d4e4', hemiGnd: '#9aa4b0', hemiI: 1.4, fog: [40, 260], card: [0.92, 0.95, 1.0], sat: 0.85, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 30, sun: [1.0, 0.86, 0.64], sunI: 2.3, sky: '#6aa0d4', hor: '#f4dcb0', hemiSky: '#e8d8c0', hemiGnd: '#b89868', hemiI: 1.2, fog: [150, 1100], card: [1, 0.97, 0.92], sat: 1.12, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
