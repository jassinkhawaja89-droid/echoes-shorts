// "The jet that couldn't wait" (YF-16 unscheduled first flight, Edwards AFB, 20 Jan 1974) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 881;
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

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 125, light: 'day' },
  { id: 'place', a: 125, b: 232, light: 'day' },
  { id: 'taxi', a: 232, b: 365, light: 'day' },
  { id: 'rock', a: 365, b: 458, light: 'day' },
  { id: 'scrape', a: 458, b: 524, light: 'day' },
  { id: 'takeoff', a: 524, b: 576, light: 'day' },
  { id: 'shock', a: 576, b: 614, light: 'day' },
  { id: 'land', a: 614, b: 710, light: 'day' },
  { id: 'official', a: 710, b: 804, light: 'day' },
  { id: 'twist', a: 804, b: 881, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[125, 6], [614, 6], [710, 6], [804, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.75); } return v; };
export const LIFT0 = 52, ACC = 70, YR = 140, WAVE = 240, CLIP = 300, ROLLOUT = 325, ROCK = 372, SCRAPE = 466, LIFT = 556, UP = 586, SIX = 622, TOUCH = 684, CAL = 718, LIFT3 = 768, SHRUG = 812, BUTTON_F = 850;
export const KICKS = [[LIFT0, 0.3], [ROCK + 30, 0.25], [SCRAPE, 1.0], [SCRAPE + 9, 0.6], [LIFT, 0.4], [TOUCH, 0.5], [CAL, 0.3], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- the jet ----------
export const GY = 1.94; // fuselage axis height with wheels on the runway
const OFF = { on: 0, x: 0, y: -50, z: 0 };
const PARK = { on: 1, x: 0, y: GY, z: 0, pitch: 0, roll: 0, burn: 0.25 };
// distance travelled after the brake release at f0 with acceleration a (m/frame^2) and start speed v0
const runX = (f, f0, x0, v0, acc) => { const d = Math.max(0, f - f0); return x0 + v0 * d + 0.5 * acc * d * d; };
export const planeAt = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') { const x = runX(f, 0, -40, 0.75, 0.004), up = easeIn((f - LIFT0) / 75);
    return { on: 1, x, y: GY + 9 * up, z: 0, pitch: 0.16 * clamp((f - LIFT0 + 10) / 15), roll: (0.2 - 0.1 * up) * Math.sin(f * 0.33), burn: 1 }; }
  if (s === 'place') return PARK;
  if (s === 'taxi') return { ...PARK, x: runX(f, ROLLOUT, 0, 0, 0.006), burn: f > ROLLOUT - 10 ? 0.8 : 0.35 };
  if (s === 'rock' || s === 'scrape') { const x = runX(f, 365, 40, 0.55, 0.0016);
    const A = s === 'rock' ? lerp(0.04, 0.26, sstep((f - ROCK) / 70)) : 0;
    let roll = A * Math.sin((f - ROCK) * 0.38), pitch = 0.02;
    if (s === 'scrape') { const k = sstep((f - 458) / 8) * (1 - sstep((f - SCRAPE - 18) / 14)); roll = 0.38 * k - 0.1 * Math.sin((f - 458) * 0.5) * (1 - k) * clamp((f - 480) / 10); pitch = 0.02 + 0.11 * k; }
    return { on: 1, x, y: GY, z: 0, pitch, roll, burn: 1 }; }
  if (s === 'takeoff' || s === 'shock') { const x = runX(f, 524, 175, 0.75, 0.01), up = easeIn((f - LIFT) / 50);
    return { on: 1, x, y: GY + 14 * up, z: 0, pitch: 0.2 * clamp((f - LIFT + 8) / 12), roll: 0.05 * Math.sin(f * 0.2), burn: 1.2, gear: f > LIFT + 30 ? 0 : 1 }; }
  if (s === 'land') { // approach from the left, touchdown at TOUCH, roll out
    if (f < TOUCH) { const t = (f - 614) / (TOUCH - 614); return { on: 1, x: lerp(-70, 4, t), y: lerp(14, GY, sstep(Math.min(1, t * 1.04))), z: 0, pitch: lerp(0.04, 0.14, sstep((t - 0.5) / 0.5)), roll: 0.05 * Math.sin(f * 0.15) * (1 - t), burn: 0.6 }; }
    const t = (f - TOUCH) / (710 - TOUCH), b = f - TOUCH < 10 ? 0.22 * Math.sin(((f - TOUCH) / 10) * Math.PI) : 0;
    return { on: 1, x: lerp(4, 22, easeOut(t)), y: GY + b, z: 0, pitch: lerp(0.14, 0, easeOut(t)), roll: 0, burn: 0.4 }; }
  if (s === 'official') { const x = runX(f, 724, -40, 0.3, 0.03), up = easeIn((f - LIFT3) / 30);
    return { on: 1, x, y: GY + 24 * up, z: 0, pitch: 0.18 * clamp((f - LIFT3 + 8) / 12), roll: 0, burn: 1.1, gear: f > LIFT3 + 24 ? 0 : 1 }; }
  if (s === 'twist') { // parked, hopping impatiently, big hop on the last word
    const hop = (f0, h, d) => (f >= f0 && f < f0 + d ? h * Math.sin(((f - f0) / d) * Math.PI) : 0);
    const y = GY + hop(816, 0.18, 9) + hop(830, 0.22, 9) + hop(BUTTON_F - 4, 1.1, 16);
    return { ...PARK, x: 1.5, y, pitch: -0.04 * Math.sin(f * 0.4) * (f > 812 ? 1 : 0), burn: 0.5 + 0.5 * Math.abs(Math.sin(f * 0.3)) };
  }
  return OFF;
};
// point in the jet's frame (x fwd, y up, z right) -> world (rotation order YZX: roll about x first, then pitch about z)
export const onP = (P, lx, ly, lz = 0) => {
  const cr = Math.cos(P.roll || 0), sr = Math.sin(P.roll || 0); const y1 = ly * cr - lz * sr, z1 = ly * sr + lz * cr;
  const cp = Math.cos(P.pitch || 0), sp = Math.sin(P.pitch || 0); return [P.x + lx * cp - y1 * sp, P.y + lx * sp + y1 * cp, P.z + z1];
};
export const worldAt = (f) => ({ f, shot: shotAt(f).id, plane: planeAt(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), P = planeAt(f);
  switch (s.id) {
    case 'hook': return C([P.x + lerp(6, 1, t), P.y + lerp(0.6, 1.0, t), lerp(15, 18, t)], [P.x + 2.6, P.y + 0.35, 0], 42, lerp(-2, 2, t));
    case 'place': return glide(C([-38, 20, 56], [4, 2, -6], 46, -2), C([-26, 11, 40], [4, 2.5, -4], 44, 1), sstep(t));
    case 'taxi': return glide(C([5.6, 3.1, 8.2], [3.9, 2.6, 0], 40, -1), C([8.0, 2.2, 18.0], [7.4, 2.0, 6], 42, 1), sstep((f - 262) / 70));
    case 'rock': return C([P.x + lerp(22, 17, t), lerp(1.2, 1.0, t), lerp(9, 7.5, t)], [P.x + 0.5, 2.2, 0], 42, lerp(-2, 2, t));
    case 'scrape': return C([P.x - 13, lerp(0.9, 0.7, t), lerp(8.5, 7.5, t)], [P.x - 6.5, 0.8, 2.4], 40, lerp(2, -2, t));
    case 'takeoff': return C([P.x - lerp(3, 7, t), lerp(1.5, 2.4, t), 32], [P.x - 1.0, P.y + 1.2, 0], 44, lerp(-1, 2, t));
    case 'shock': return glide(C([252, 1.5, 24], [252, 4.5, 8], 46, -2), C([252, 1.7, 22.5], [252, 5.5, 8], 46, 2), sstep(t));
    case 'land': return glide(C([20, 2.6, 34], [-30, 6, 0], 44, -1), C([24, 2.3, 30], [16, 2.6, 2], 42, 1), sstep(t * 1.05));
    case 'official': return glide(C([18.5, 2.3, 34], [16, 3.4, 8], 46, -1), C([19.5, 2.4, 32], [21, 4.6, 6], 46, 1), sstep(t));
    case 'twist': { const c = glide(C([5.6, 2.7, 19.5], [3.6, 2.4, 3], 44, -1), C([5.0, 2.4, 16], [3.6, 2.3, 3], 42, 1), sstep(t));
      if (f >= BUTTON_F) c.roll += 2.5 * easeOut((f - BUTTON_F) / 10); return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  if (shotAt(f).id === 'shock') { const P = planeAt(f), k = sstep((f - 578) / 20); c = { ...c, look: [252, lerp(4.5, 6.0, k), 8] }; }
  if (shotAt(f).id === 'land') { const P = planeAt(f), k = sstep((f - TOUCH) / 24), lk = lerp(P.x + 2, 16, k); c = { ...c, look: [lk, lerp(P.y + 0.3, 2.6, k), 0] }; }
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
// a point `d` metres in front of the camera, offset dx right / dy up (for floating signs)
const hud = (f, d, dx = 0, dy = 0) => { const c = camAt(f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...v), n = v.map((x) => x / L);
  const r = [-n[2], 0, n[0]], rl = Math.hypot(r[0], r[2]) || 1; return [c.pos[0] + n[0] * d + (r[0] / rl) * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + (r[2] / rl) * dx]; };
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'taxi': return [4, f < 290 ? dist([3.9, 2.5, 0]) : dist([8.4, 1.7, 11.4])];
    case 'shock': return [3, dist([252, 1.7, 15.5])];
    case 'twist': return [3, dist([4.1, 1.7, 8.1])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, P = planeAt(f);
  return { hook: [P.x, 0, 0], place: [4, 0, 0], taxi: [5, 0, 4], rock: [P.x, 0, 0], scrape: [P.x - 5, 0, 0], takeoff: [P.x, 0, 0], shock: [252, 0, 12], land: [12, 0, 6], official: [16, 0, 10], twist: [3, 0, 5] }[s]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const per = (id, who, f, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
const pop = (f, f0, d = 8) => q2(back(clamp((f - f0) / d)));
// pilot card in the cockpit: soles inside the fuselage, head under the bubble canopy
const cockpit = (f, P, o = {}) => per('pilot', 'pilot', f, onP(P, 3.75, -0.25, 0), 7, { expr: 'grin', ...o }, { scale: 0.72, noBlob: true, roll: -(P.roll || 0) * 0.4 });
const cheerK = (f, i = 0) => q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25 + i)));

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], P = planeAt(f);
  switch (s) {
    case 'hook': {
      A.push(cockpit(f, P, { expr: f > LIFT0 ? 'shock' : 'nervous', headTilt: 6 * Math.sin(f * 0.4) }));
      if (f >= ACC) A.push(FX('sign', 'count', hud(f, 9, 0, 2.2), pop(f, ACC), 3.0, { txt: 'FIRST FLIGHT|BY ACCIDENT!' }));
      break; }
    case 'place': {
      A.push(cockpit(f, P, { expr: 'smile' }));
      A.push(per('e1', 'eng1', f, [6.5, 0, 9.5], 21, { expr: 'smile', point: q1(0.5 + 0.3 * Math.sin(f * 0.1)) }));
      A.push(per('e2', 'eng2', f, [9.0, 0, 10.5], 23, { expr: 'smile' }));
      if (f >= YR) A.push(FX('yr', 'count', hud(f, 16, 0, 3.0), pop(f, YR), 5.6, { txt: '1974|CALIFORNIA DESERT' }));
      break; }
    case 'taxi': {
      A.push(cockpit(f, P, { expr: f > ROLLOUT + 10 ? 'nervous' : 'grin', wave: f >= WAVE && f < 300 ? q1(0.5 + 0.5 * Math.sin((f - WAVE) * 0.45)) : undefined }));
      const wk = clamp((f - 258) / 34); A.push(per('e1', 'eng1', f, [lerp(11.0, 8.4, sstep(wk)), 0, 11.4], 21, { mode: wk > 0 && wk < 1 ? 'stroll' : 'stand', phase: q2(((f - 258) / 16) % 1), expr: f > ROLLOUT + 12 ? 'nervous' : 'stern', clip: true, headTilt: f > CLIP && f < CLIP + 20 ? 6 * Math.sin((f - CLIP) * 0.6) : 3 * idle(f, 21) }));
      break; }
    case 'rock': {
      A.push(cockpit(f, P, { expr: f > ROCK + 6 ? 'shock' : 'nervous', headTilt: 10 * Math.sin(f * 0.38) }));
      break; }
    case 'scrape': {
      if (f >= SCRAPE && f < SCRAPE + 22) { const tip = onP(P, -7.3, -0.15, 3.2); A.push(FX('spk', 'sparks', [tip[0] - 0.6, Math.max(0.05, tip[1]) + 0.68, tip[2] - 0.64 + 0.4], q2((f - SCRAPE) / 22), 2.6, { seed: f % 3 })); }
      if (f >= SCRAPE + 2 && f < SCRAPE + 24) { const tip = onP(P, -7.3, -0.15, 3.2); A.push(FX('pf', 'puff', [tip[0] - 1.6, 0.5, tip[2] + 0.4], q2((f - SCRAPE - 2) / 22), 1.4)); }
      break; }
    case 'takeoff': {
      A.push(cockpit(f, P, { expr: 'stern', headTilt: 4 * Math.sin(f * 0.3) }));
      for (let i = 0; i < 3; i++) { const f0 = 528 + i * 14; if (f >= f0 && f < f0 + 26) { const p0 = runX(f0, 524, 175, 0.75, 0.01) - 9; A.push(FX('dust' + i, 'smoke', [p0, 1.0, 0.5], q2((f - f0) / 26), 3.4, { seed: i + 4, col: '#e8d4b0' })); } }
      break; }
    case 'shock': {
      const sh = f >= 580;
      A.push(per('e2', 'eng2', f, [250.45, 0, 14.8], 23, { expr: sh ? 'shock' : 'nervous', point: sh ? q1(0.9 + 0.08 * Math.sin(f * 0.5)) : undefined, headTilt: sh ? 5 * Math.sin(f * 0.5) : 2 }));
      A.push(per('e3', 'eng3', f, [253.1, 0, 14.6], 25, { expr: sh ? 'shock' : 'neutral', cheer: sh ? q1(0.3 + 0.2 * Math.sin(f * 0.6)) : undefined, headTilt: -4 }));
      if (f >= UP) A.push(FX('bub', 'speech', [252.0, 3.3, 14.6], pop(f, UP), 1.9, { txt: "HE'S|FLYING!", tail: 'left' }));
      break; }
    case 'land': {
      const down = f >= TOUCH + 2;
      A.push(cockpit(f, P, { expr: down ? 'relief' : 'stern', cheer: down ? cheerK(f) : undefined }));
      A.push(per('e1', 'eng1', f, [21.5, 0, 17.0], 21, { expr: down ? 'relief_open' : 'nervous', cheer: down ? cheerK(f, 1) : undefined }));
      A.push(per('e2', 'eng2', f, [18.4, 0, 16.2], 23, { expr: down ? 'laugh' : 'nervous', cheer: down ? cheerK(f, 2) : undefined, headTilt: down ? 4 * Math.sin(f * 0.3) : 3 }));
      if (f >= SIX) A.push(FX('clk', 'clock6', hud(f, 10, 0, 2.6), pop(f, SIX), 2.2, { k: q2(clamp((f - SIX) / 40)), txt: '6 MIN' }));
      break; }
    case 'official': {
      A.push(cockpit(f, P, { expr: 'grin' }));
      const who = [['c1', 'crw1', 15.6, 18.2, 31], ['c2', 'eng1', 17.2, 18.8, 21], ['c3', 'crw3', 18.8, 18.3, 35], ['c4', 'eng2', 20.4, 18.9, 23], ['c5', 'crw2', 22.0, 18.4, 37]];
      for (const [id, w, x, z, sd] of who) A.push(per(id, w, f, [x, 0, z], sd, { expr: f > LIFT3 ? 'laugh' : 'grin', cheer: cheerK(f, sd), headTilt: 4 * Math.sin(f * 0.25 + sd) }));
      A.push(FX('ban', 'banner', [18.8, 3.0, 18.0], 1, 3.4, { txt: 'FIRST FLIGHT', rot: q2((f % 40) / 40) }));
      if (f >= CAL) A.push(FX('cal', 'cal', hud(f, 9, 0.0, 2.9), pop(f, CAL), 1.3, { day: 2, month: 'FEB', year: '1974', mark: q2(clamp((f - CAL - 12) / 20)) }));
      break; }
    case 'twist': {
      const sh = f >= SHRUG;
      A.push(cockpit(f, P, { expr: f >= BUTTON_F ? 'grin' : 'whistle' }));
      A.push(per('e1', 'eng1', f, [3.1, 0, 8.2], 21, { expr: sh ? 'sly' : 'neutral', shrug: sh ? q1(0.6 + 0.4 * Math.sin(f * 0.2)) : undefined, headTilt: sh ? 6 : 2 }));
      A.push(per('e3', 'eng3', f, [5.2, 0, 8.0], 25, { expr: f >= BUTTON_F ? 'laugh' : 'smile', shrug: sh ? q1(0.6 + 0.4 * Math.sin(f * 0.2 + 1)) : undefined, headTilt: -5 }));
      if (f >= BUTTON_F && f < BUTTON_F + 18) A.push(FX('pf', 'puff', onP(P, -8.6, -0.4, 0), q2((f - BUTTON_F) / 18), 2.4));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.95, 0.86], sunI: 2.3, sky: '#3f8ede', hor: '#e8e0d0', hemiSky: '#c6dcf2', hemiGnd: '#c8a878', hemiI: 1.15, fog: [250, 1600], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  gold: { az: -60, el: 26, sun: [1.0, 0.84, 0.62], sunI: 2.2, sky: '#6a98d0', hor: '#f4d4a8', hemiSky: '#e8d8c0', hemiGnd: '#9a8060', hemiI: 1.2, fog: [200, 1200], card: [1, 0.96, 0.9], sat: 1.08, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
