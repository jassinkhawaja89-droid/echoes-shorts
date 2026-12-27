// "Operation Greif checkpoint quiz" (Ardennes, December 1944) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 884;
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
// road along x at z = 0; checkpoint barrier at x = 0 (pole across the road); jeeps drive towards +x and stop at JX
export const HK = [-40, 0, 0], JX = -2.6, GUARD = [-0.6, 0, 2.35], PAIR = [4.2, 0, -3.6];
export const SHOTS = [
  { id: 'hook', a: 0, b: 152, light: 'snow' },
  { id: 'drive', a: 152, b: 244, light: 'snow' },
  { id: 'trust', a: 244, b: 322, light: 'snow' },
  { id: 'quiz', a: 322, b: 392, light: 'snow' },
  { id: 'icons', a: 392, b: 471, light: 'snow' },
  { id: 'brad', a: 471, b: 559, light: 'snow' },
  { id: 'ask', a: 559, b: 634, light: 'snow' },
  { id: 'spring', a: 634, b: 672, light: 'snow' },
  { id: 'wrong', a: 672, b: 756, light: 'snow' },
  { id: 'end', a: 756, b: 884, light: 'snow' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const CAL = 22, SWAP = 98, Q1 = 330, STOPA = 346, ICON = [397, 424, 449], STOPB = 546, ASK = 566, SPRING = 639, WRONG = 677, CHI = 726, MAP = 762, CHECK = 784, CROSS = 812, NICE = 832, BUTTON_F = 858;
export const FLASH = [[152, 5], [471, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.7); } return v; };
export const KICKS = [[SWAP, 0.35], [STOPA, 0.25], [STOPB, 0.3], [WRONG, 0.7], [CHI, 0.4], [NICE, 0.35], [BUTTON_F, 0.6], ...ICON.map((i) => [i, 0.2])];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- jeeps: {on, x, z, bounce, pitch, wheel} (face +x) ----------
const OFF = { on: 0, x: 0, z: 0, bounce: 0, pitch: 0, wheel: 0 };
const arrive = (f, a, stop, x0) => { const t = clamp((f - a) / (stop - a)), x = lerp(x0, JX, easeOut(t));
  const after = f - stop, bob = after >= 0 ? 0.05 * Math.exp(-after * 0.2) * Math.sin(after * 0.9) : 0.015 * Math.sin(f * 1.3);
  return { on: 1, x, z: 0, bounce: bob, pitch: after >= 0 ? -0.5 * bob : 0, wheel: x / 0.38 }; };
export const jeepA = (f) => {
  const s = shotAt(f).id;
  if (s === 'hook') return { on: 1, x: HK[0] + 1.2, z: -4.2, bounce: 0, pitch: 0, wheel: 0 };
  if (s === 'drive') { const x = lerp(-78, -46, (f - 152) / 92); return { on: 1, x, z: 0, bounce: 0.02 * Math.sin(f * 1.1), pitch: 0.01 * Math.sin(f * 0.7), wheel: x / 0.38 }; }
  if (s === 'quiz' || s === 'icons') return arrive(f, 322, STOPA, -14);
  return OFF;
};
export const jeepB = (f) => { const s = shotAt(f).id;
  if (s === 'brad') return arrive(f, 478, STOPB, -22);
  if (['ask', 'spring', 'wrong', 'end'].includes(s)) return { on: 1, x: JX, z: 0, bounce: 0, pitch: 0, wheel: 0 };
  return OFF; };
export const worldAt = (f) => ({ shot: shotAt(f).id, jA: jeepA(f), jB: jeepB(f) });
// seats (jeep-local x forward, z: + = passenger side towards the camera)
export const SEAT = { pass: [-0.15, 0.82, 0.42], drv: [-0.15, 0.82, -0.42], back: [-1.05, 0.86, 0.0] };
const seatPos = (J, s) => [J.x + SEAT[s][0], SEAT[s][1] + J.bounce, J.z + SEAT[s][2]];

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const BRADH = [JX + SEAT.pass[0], 1.72, SEAT.pass[2]], GUARDH = [GUARD[0], 1.55, GUARD[2]];

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': { const k = sstep((f - 104) / 46);
      c = glide(C([-41.0, 1.62, 4.6], [-41.0, 1.55, 1.4], 40, -2), C([-40.3, 1.9, 8.6], [-40.4, 1.3, 1.0], 44, 1.5), k);
      c.pos[2] -= 0.4 * (1 - k) * t; break; }
    case 'drive': { const J = jeepA(f); c = C([J.x + lerp(6.2, 4.0, t), 1.35, lerp(5.6, 4.6, t)], [J.x + 0.3, 1.3, 0], 44, lerp(-2, 2, t)); break; }
    case 'trust': c = glide(C([PAIR[0] - 0.2, 1.62, 1.9], [PAIR[0], 1.5, PAIR[2]], 44, -1), C([PAIR[0] + 0.2, 1.58, 1.1], [PAIR[0], 1.55, PAIR[2]], 42, 1.5), sstep(t)); break;
    case 'quiz': c = glide(C([1.4, 1.95, 9.6], [-1.7, 1.35, 0.8], 44, -1), C([0.2, 1.8, 7.6], [-1.6, 1.5, 1.0], 42, 1), sstep(t)); break;
    case 'icons': c = glide(C([0.2, 1.8, 7.6], [-1.6, 1.5, 1.0], 42, 1), C([-0.4, 1.75, 6.4], [-1.6, 1.65, 1.1], 42, -1), sstep(t)); break;
    case 'brad': c = glide(C([3.8, 2.2, 10.5], [-4, 1.2, 0], 44, -1), C([1.6, 1.8, 7.6], [-2.0, 1.45, 0.8], 42, 1), sstep((f - 480) / 75)); break;
    case 'ask': case 'wrong': { const ex = s.id === 'wrong' ? 0.25 : 0;
      c = glide(C([GUARD[0] - 0.1, 1.72, GUARD[2] + 3.5], [GUARD[0] + 0.05, 1.82 + ex * 0.1, GUARD[2]], 40, -1), C([GUARD[0] - 0.25, 1.68, GUARD[2] + 2.9], [GUARD[0] + 0.05, 1.84 + ex * 0.1, GUARD[2]], 40, 1.5), sstep(t)); break; }
    case 'spring': c = glide(C([BRADH[0] + 1.0, 1.75, BRADH[2] + 3.4], [BRADH[0] + 0.05, 1.85, BRADH[2]], 40, 1), C([BRADH[0] + 0.85, 1.75, BRADH[2] + 2.9], [BRADH[0] + 0.05, 1.86, BRADH[2]], 40, -1), sstep(t)); break;
    case 'end': { const k = sstep((f - 756) / 60);
      c = glide(C([-1.2, 1.75, 8.8], [-1.4, 1.6, 1.0], 46, -1), C([-1.3, 1.72, 7.6], [-1.45, 1.68, 1.1], 46, 1), k);
      if (f >= BUTTON_F) c.roll += 3 * easeOut((f - BUTTON_F) / 12); break; }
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
    case 'hook': return [f < 110 ? 8 : 4, dist([-41.0, 1.5, 1.4])];
    case 'trust': return [7, dist([PAIR[0], 1.5, PAIR[2]])];
    case 'ask': case 'wrong': return [9, dist(GUARDH)];
    case 'spring': return [9, dist(BRADH)];
    case 'icons': return [4, dist([-1.2, 1.5, 1.2])];
    case 'end': return [4, dist([-1.5, 1.6, 1.1])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id;
  if (s === 'hook') return [HK[0], 0, 0];
  if (s === 'drive') { const J = jeepA(f); return [J.x, 0, 0]; }
  if (s === 'trust') return PAIR;
  return [-1.5, 0, 0.5]; };

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, type: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, a, d = 10) => q1(back(clamp((f - a) / d)));
const snow = (f, A) => { const cam = camAt(f), L = cam.look, d = [L[0] - cam.pos[0], L[1] - cam.pos[1], L[2] - cam.pos[2]], n = Math.hypot(...d);
  for (let i = 0; i < 3; i++) { const r = 2.2 + i * 1.3, ox = (i - 1) * 0.9, y = 3.2 - ((f * 0.012 + i * 0.37) % 1) * 3.0;
    A.push(FX('snow' + i, 'snow', [cam.pos[0] + d[0] / n * r + ox, cam.pos[1] - 1.5 + y, cam.pos[2] + d[2] / n * r], 0, 1.3 + 0.4 * i, { seed: i + 3 })); } };

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const inJeep = (J, id, who, seat, seed, o, ex = {}) => A.push(per(id, who, seatPos(J, seat), seed, { mode: 'sit', ...o }, { noBlob: true, ...ex }));
  const guard = (o = {}, ex = {}) => A.push(per('guard', 'guard', GUARD, 11, { expr: 'stern', ...o }, { flip: true, ...ex }));
  switch (s) {
    case 'hook': {
      const swapped = f >= SWAP;
      A.push(per('c1', swapped ? 'cmdoU' : 'cmdoG', [-41.0, 0, 1.4], 21, swapped ? { expr: f < SWAP + 20 ? 'grin' : 'sly', headTilt: 4 * Math.sin(f * 0.12) } : { expr: 'sly', helmetUp: q1(sstep((f - 34) / 60)) }));
      A.push(per('c2', 'cmdo2U', [-39.7, 0, 0.6], 33, { expr: f > 115 ? 'wink' : 'sly', point: f > 112 ? q1(clamp((f - 112) / 10) * 0.5) : undefined }));
      if (f >= SWAP && f < SWAP + 18) A.push(FX('puff', 'puff', [-41.0, 1.2, 1.6], q1((f - SWAP) / 18), 2.4));
      if (f >= CAL) A.push(FX('cal', 'year', [-40.68, 2.27, 1.7], pop(f, CAL, 12), 0.52, { o: { top: 'DECEMBER', big: 1944 } }));
      break; }
    case 'drive': { const J = jeepA(f);
      inJeep(J, 'c2', 'cmdo2U', 'drv', 33, { expr: 'sly', wheel: true, headTilt: 3 * Math.sin(f * 0.2) });
      inJeep(J, 'c1', 'cmdoU', 'pass', 21, { expr: 'grin', headTilt: 4 * Math.sin(f * 0.17) });
      inJeep(J, 'c3', 'cmdo3U', 'back', 45, { expr: 'sly', headTilt: -3 * Math.sin(f * 0.15) });
      for (let i = 0; i < 4; i++) { const tt = ((f - 152) / 16 + i / 4) % 1; A.push(FX('dust' + i, 'snowpuff', [J.x - 2.1 - 1.4 * tt, 0.3, -0.6 + 1.2 * (i % 2)], q1(tt), 0.9)); }
      break; }
    case 'trust': {
      const lk = Math.sin((f - 244) * 0.08);
      A.push(per('gi2', 'gi2', [PAIR[0] - 0.65, 0, PAIR[2]], 23, { expr: 'sly', look: q1(clamp(lk * 2, -1, 1)), headTilt: 6 * lk }));
      A.push(per('guard', 'guard', [PAIR[0] + 0.65, 0, PAIR[2] + 0.1], 11, { expr: 'sly', look: q1(clamp(-lk * 2, -1, 1)), headTilt: -6 * lk }));
      if (f >= 262) A.push(FX('q1', 'mark', [PAIR[0] - 0.75, 2.25, PAIR[2] + 0.1], pop(f, 262, 9), 0.55, { k: '?' }));
      if (f >= 280) A.push(FX('q2', 'mark', [PAIR[0] + 0.8, 2.25, PAIR[2] + 0.2], pop(f, 280, 9), 0.55, { k: '?' }));
      break; }
    case 'quiz': case 'icons': { const J = jeepA(f);
      inJeep(J, 'drv', 'driver', 'pass', 41, { expr: s === 'icons' ? 'nervous' : 'smile', sweat: s === 'icons' ? q1(((f * 0.05) % 1)) : undefined, headTilt: 3 * Math.sin(f * 0.2) });
      guard({ expr: 'stern', stop: q1(sstep((f - 326) / 10)), headTilt: 3 * idle(f, 4) });
      if (s === 'quiz' && f >= Q1 + 22) A.push(FX('bub', 'bubble', [GUARD[0] - 0.35, 2.6, GUARD[2] + 0.1], pop(f, Q1 + 22, 8), 1.35, { k: 'WHO WON THE|WORLD SERIES?', tail: 'r' }));
      if (s === 'icons') ICON.forEach((a, i) => { if (f >= a) A.push(FX('ic' + i, 'icon', [lerp(-2.4, -0.9, i / 2), 2.55 + 0.25 * (i % 2) + 0.04 * Math.sin(f * 0.15 + i), 1.3], pop(f, a, 8), 0.62, { k: ['baseball', 'football', 'star'][i], rot: 8 * Math.sin(f * 0.1 + i) })); });
      break; }
    case 'brad': { const J = jeepB(f);
      inJeep(J, 'drv2', 'driver', 'drv', 47, { expr: 'smile', wheel: true });
      inJeep(J, 'brad', 'brad', 'pass', 19, { expr: f > STOPB ? 'smile' : 'neutral', headTilt: 3 * idle(f, 2) });
      guard({ expr: f > STOPB ? 'sly' : 'stern', clip: true, headTilt: f > STOPB ? -5 : 2 * idle(f, 4) });
      for (let i = 0; i < 4; i++) { const tt = ((f - 478) / 16 + i / 4) % 1; if (f < STOPB + 6) A.push(FX('dust' + i, 'snowpuff', [J.x - 2.1 - 1.4 * tt, 0.3, -0.6 + 1.2 * (i % 2)], q1(tt), 0.9)); }
      break; }
    case 'ask': case 'spring': case 'wrong': case 'end': { const J = jeepB(f);
      inJeep(J, 'drv2', 'driver', 'drv', 47, { expr: s === 'end' && f > CROSS ? 'nervous' : 'smile', wheel: true });
      const bExpr = s === 'spring' ? 'grin' : s === 'wrong' ? (f > CHI ? 'shock' : 'neutral') : s === 'end' ? (f > CROSS ? 'pained' : 'grin') : 'smile';
      inJeep(J, 'brad', 'brad', 'pass', 19, { expr: bExpr, headTilt: 3 * idle(f, 2), facepalm: s === 'end' && f > CROSS + 4 ? q1(sstep((f - CROSS - 4) / 10)) : undefined, shrug: s === 'end' && f >= MAP && f < CROSS ? q1(sstep((f - MAP) / 10)) : undefined });
      const gExpr = s === 'ask' ? 'sly' : s === 'spring' ? 'stern' : s === 'wrong' ? (f > CHI ? 'grin' : 'stern') : (f > CROSS ? 'sly' : 'stern');
      guard({ expr: gExpr, clip: s === 'ask' || s === 'spring', point: s === 'wrong' ? q1(sstep((f - WRONG) / 8)) : undefined, cross: s === 'end' && f > CROSS, headTilt: s === 'end' && f > CROSS ? 6 * Math.sin((f - CROSS) * 0.35) : 3 * idle(f, 4) });
      if (s === 'ask' && f >= ASK) A.push(FX('bub', 'bubble', [GUARD[0] + 0.05, 2.42, GUARD[2] + 0.1], pop(f, ASK, 8), 0.95, { k: 'CAPITAL OF|ILLINOIS?', tail: 'r' }));
      if (s === 'spring' && f >= SPRING) A.push(FX('bub2', 'bubble', [BRADH[0] + 0.1, 2.5, BRADH[2] + 0.1], pop(f, SPRING, 7), 0.95, { k: 'SPRINGFIELD.', tail: 'l' }));
      if (s === 'wrong') {
        A.push(FX('bub', 'bubble', [GUARD[0] + 0.05, 2.42, GUARD[2] + 0.1], f < CHI ? pop(f, WRONG, 7) : pop(f, CHI, 7), 0.95, { k: f < CHI ? 'WRONG!' : 'CHICAGO!', tail: 'r', col: f < CHI ? '#c8282e' : undefined }));
        if (f < WRONG + 30) A.push(FX('x', 'stampX', [GUARD[0] + 0.32, 1.5, GUARD[2] + 0.5], q1(clamp((f - WRONG) / 6)), 0.5));
      }
      if (s === 'end') {
        if (f >= MAP && f < NICE - 4) A.push(FX('map', 'map', [-1.65, 2.3 + 0.03 * Math.sin(f * 0.1), 1.6], pop(f, MAP, 12), 0.95, { check: q1(clamp((f - CHECK) / 10)) }));
        if (f >= NICE) A.push(FX('bub', 'bubble', [GUARD[0] - 0.35, 2.55, GUARD[2] + 0.1], pop(f, NICE, 7), 1.05, { k: 'NICE TRY,|SPY!', tail: 'r' }));
        if (f >= BUTTON_F) A.push(FX('qb', 'mark', [BRADH[0], 2.6, BRADH[2] + 0.1], pop(f, BUTTON_F, 8), 0.5, { k: '?', col: '#ffffff' }));
      }
      break; }
  }
  if (s !== 'drive') snow(f, A);
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  snow: { az: 30, el: 32, sun: [1.0, 0.97, 0.94], sunI: 1.7, sky: '#8eaccc', hor: '#e4ecf2', hemiSky: '#dce8f4', hemiGnd: '#c8ccd4', hemiI: 1.45, fog: [40, 380], card: [1, 1, 1], sat: 1.05, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
