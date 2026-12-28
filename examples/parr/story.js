// "The Queen who found her own arrest warrant" (Catherine Parr, 1546, after John Foxe) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 758;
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
export const SQ = [0, 0, 0], HALL = [100, 0, 0], DESK = [200, 0, 0], GATE = [300, 0, 0], GARDEN = [400, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 172, light: 'hall' },
  { id: 'debate', a: 172, b: 274, light: 'hall' },
  { id: 'council', a: 274, b: 352, light: 'indoor' },
  { id: 'drop', a: 352, b: 428, light: 'hall' },
  { id: 'plead', a: 428, b: 550, light: 'hall' },
  { id: 'guards', a: 550, b: 642, light: 'day' },
  { id: 'chase', a: 642, b: 758, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const YR = 20, WAR = 134, BLAH = 186, HMPH = 248, INK = 290, FALL = 362, GRAB = 400, PLEA = 476, LEG = 524, LOVE = 538, SIGN40 = 586, KNAVE = 688, BEAST = 705, FOOL = 724, BUTTON_F = 726;
export const FLASH = [[172, 6], [274, 6], [352, 6], [428, 6], [550, 6], [642, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[WAR, 0.5], [HMPH, 0.4], [GRAB, 0.4], [LEG, 0.3], [SIGN40, 0.3], [KNAVE, 0.5], [BEAST, 0.5], [FOOL, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, B[1] + y, B[2] + z];
const HL = A0(HALL), DK = A0(DESK), GD = A0(GARDEN);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(HL(0.6, 1.8, 7.4), HL(0.1, 1.6, 0.0), 44, -1), C(HL(0.15, 1.7, 5.0), HL(0.0, 1.65, 0.3), 42, 1), sstep(t)); break;
    case 'debate': c = glide(C(HL(-0.5, 1.75, 6.0), HL(0.05, 1.65, 0.0), 44, 1), C(HL(0.1, 1.7, 4.9), HL(0.1, 1.7, 0.0), 42, -1), sstep(t)); break;
    case 'council': c = glide(C(DK(0.5, 1.8, 5.8), DK(0.1, 1.6, -0.6), 44, 1), C(DK(0.2, 1.7, 4.9), DK(0.1, 1.7, -0.6), 42, -1), sstep(t)); break;
    case 'drop': c = glide(C(HL(-0.6, 1.5, 5.8), HL(-0.2, 1.2, 0.4), 44, -1), C(HL(0.4, 1.5, 5.2), HL(0.35, 1.3, 0.4), 44, 1), sstep(t)); break;
    case 'plead': c = glide(C(HL(0.5, 1.8, 6.0), HL(0.05, 1.65, 0.0), 44, -1), C(HL(0.1, 1.7, 4.8), HL(0.05, 1.6, 0.0), 42, 1), sstep(t)); break;
    case 'guards': c = glide(C(GD(-0.1, 1.85, 7.2), GD(-0.4, 1.45, 0.0), 46, 1), C(GD(-0.2, 1.8, 6.4), GD(-0.3, 1.45, 0.0), 46, -1), sstep(t)); break;
    case 'chase': { c = glide(C(GD(0.1, 1.8, 7.0), GD(-0.2, 1.6, 0.2), 46, -1), C(GD(0.0, 1.75, 6.0), GD(-0.15, 1.65, 0.2), 44, 1), sstep(t));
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
    case 'hook': return [4, dist(HL(0.2, 1.6, 0.6))];
    case 'debate': case 'plead': return [4, dist(HL(0.1, 1.6, 0.4))];
    case 'council': return [4, dist(DK(0, 1.6, 0))];
    case 'drop': return [4, dist(HL(0.2, 1.2, 0.6))];
    case 'chase': return [4, dist(GD(0.2, 1.6, 0.4))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: HALL, debate: HALL, council: DESK, drop: HALL, plead: HALL, guards: GARDEN, chase: GARDEN }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
let FF = 0;
const per = (id, who, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'smile', seed, blink: blinkAt(FF, seed), headTilt: 3 * idle(FF, seed), ...o }, x);
const pop = (f, f0, d = 8) => back(clamp((f - f0) / d));
const bubble = (id, f, f0, pos, lines, size = 1.2, tail = 'left', fs) => (f >= f0 ? FX(id, 'speech', pos, q1(pop(f, f0)), size, { o: { lines, tail, fs } }) : null);
const KING = { scale: 1.08 };
const walk = (f, f0, f1) => ({ mode: f > f0 && f < f1 ? 'stroll' : 'stand', phase: q1(((f - f0) / 20) % 1) });

export const actorsAt = (f) => {
  FF = f; const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      const shock = f >= WAR + 4;
      A.push(per('qn', 'queen', HL(0.35, 0, 0.6), 1, { expr: shock ? 'shock' : 'neutral', paper: true, look: -0.6, headTilt: shock ? -5 + 2 * Math.sin(f * 0.6) : -4 + 2 * idle(f, 1) }));
      if (f >= YR) push(FX('yr', 'year', HL(-0.35, 2.6, 0.9), q1(pop(f, YR)), 0.5, { o: { year: 1546 } }));
      if (f >= WAR) push(FX('wt', 'warrant', HL(-0.38, 1.75, 1.35), 0, 0.5, { rotZ: 0.06 * Math.sin((f - WAR) * 0.15) }));
      if (f >= WAR && f < WAR + 16) push(FX('st', 'stars', HL(0.35, 2.3, 0.65), q1((f - WAR) / 16), 0.6));
      break; }
    case 'debate': {
      const mad = f >= HMPH - 14;
      A.push(per('qn', 'queen', HL(-0.55, 0, 0.5), 1, { expr: 'grin', point: q1(0.6 + 0.3 * Math.sin(f * 0.35)), look: 1, headTilt: 4 * Math.sin(f * 0.3) }));
      A.push(per('hy', 'henry', HL(0.6, 0, 0.2), 2, { expr: mad ? 'stern' : 'neutral', cane: true, look: -1, headTilt: mad ? 6 * Math.sin(f * 0.5) : 2 * idle(f, 2) }, { ...KING, flip: true }));
      push(f < HMPH - 6 ? bubble('b1', f, BLAH, HL(-0.5, 2.6, 0.7), ['WELL,', 'ACTUALLY...'], 0.8, 'left') : null);
      push(bubble('b2', f, HMPH, HL(0.55, 2.65, 0.5), ['HMPH!'], 0.75, 'right'));
      if (mad) push(FX('ag', 'anger', HL(0.75, 2.25, 0.35), q1((f / 10) % 1), 0.4));
      break; }
    case 'council': {
      const k = clamp((f - INK) / 16) + clamp((f - INK - 14) / 16) + clamp((f - INK - 28) / 16);
      A.push(per('gd', 'gard', DK(0.95, 0, -2.15), 11, { expr: 'sly', quill: q1((f * 0.06) % 1) }, { flip: true }));
      A.push(per('wr', 'wrio', DK(-0.45, 0, 0.45), 12, { expr: f > INK + 20 ? 'grin' : 'sly', point: q1(0.4 + 0.2 * Math.sin(f * 0.2)), look: 0.6 }));
      if (f >= INK - 8) push(FX('sc', 'scroll', DK(0.2, 2.65, -0.3), 1, 1.2, { k: q1(k), txt: 'ARTICLES|AGAINST|THE QUEEN' }));
      break; }
    case 'drop': {
      const w = clamp((f - 352) / 60);
      A.push(per('gd', 'gard', HL(lerp(-1.2, 0.4, w), 0, 0.3), 11, { ...walk(f, 352, 412), expr: 'sly', look: 1 }));
      if (f >= FALL && f < FALL + 22) { const t = (f - FALL) / 22, x0 = lerp(-1.2, 0.4, clamp((FALL - 352) / 60)) - 0.15; push(FX('wf', 'warrant', HL(x0 + 0.25 * Math.sin(t * 6), 1.1 * (1 - t) + 0.12, 0.45), 0, 0.22, { rotZ: q1(0.8 * Math.sin(t * 9)) })); }
      if (f >= FALL + 22 && f < GRAB) push(FX('wf', 'warrant', HL(lerp(-1.2, 0.4, clamp((FALL - 352) / 60)) - 0.15, 0.12, 0.45), 0, 0.22, { rotZ: 1.3 }));
      if (f >= GRAB - 18) { const e = clamp((f - GRAB + 18) / 18);
        A.push(per('qn', 'queen', HL(lerp(1.6, 0.9, e), 0, 0.9), 1, { ...walk(f, GRAB - 18, GRAB), expr: f >= GRAB + 4 ? 'shock' : 'neutral', paper: f >= GRAB ? true : undefined, look: -1 }, { flip: true })); }
      if (f >= GRAB && f < GRAB + 16) push(FX('st', 'stars', HL(0.9, 2.3, 0.95), q1((f - GRAB) / 16), 0.55));
      break; }
    case 'plead': {
      const soft = f >= LEG;
      A.push(per('qn', 'queen', HL(-0.5, 0, 0.55), 1, { expr: f < LEG ? 'nervous' : 'relief', plead: q1((f / 30) % 1), look: 1 }));
      A.push(per('hy', 'henry', HL(0.6, 0, 0.2), 2, { expr: f < PLEA + 20 ? 'stern' : soft ? 'grin' : 'neutral', cane: true, look: -1, headTilt: 2 * idle(f, 2) }, { ...KING, flip: true }));
      push(bubble('b1', f, PLEA - 30, HL(-0.35, 2.6, 0.8), ['I ONLY ARGUED', 'TO EASE YOUR LEG!'], 0.85, 'left'));
      if (f >= LEG && f < LEG + 16) push(FX('ls', 'stars', HL(0.62, 0.55, 0.45), q1((f - LEG) / 16), 0.45));
      if (f >= LOVE) push(FX('ht', 'heart', HL(0.25, 2.2, 0.6), q1(pop(f, LOVE)), 0.35));
      break; }
    case 'guards': {
      const w = clamp((f - 552) / 88);
      A.push(per('wr', 'wrio', GD(lerp(-1.3, -0.4, w), 0, 0.6), 12, { ...walk(f, 552, 640), expr: 'sly', scroll: true, look: 1 }));
      for (let i = 0; i < 3; i++) A.push(per('y' + i, 'yeo' + (i + 1), GD(lerp(-1.9, -0.95, w) - i * 0.4, 0, 0.0 - i * 0.6), 21 + i, { ...walk(f, 552, 640), phase: q1(((f - 552) / 20 + i * 0.3) % 1), expr: 'stern', spear: true }));
      A.push(per('qn', 'queen', GD(0.3, 0, 0.7), 1, { expr: f >= SIGN40 + 10 ? 'shock' : 'smile', look: -1 }, { flip: true }));
      A.push(per('hy', 'henry', GD(0.8, 0, 0.1), 2, { expr: f >= SIGN40 + 14 ? 'stern' : 'smile', cane: true, look: -1 }, { ...KING, flip: true }));
      if (f >= SIGN40) push(FX('sg', 'sign', GD(-0.3, 2.6, 0.9), q1(pop(f, SIGN40)), 0.9, { txt: '40 GUARDS|NEXT DAY' }));
      break; }
    case 'chase': {
      const run = clamp((f - KNAVE + 6) / 60);
      A.push(per('hy', 'henry', GD(0.45, 0, 0.5), 2, { expr: 'stern', point: q1(0.8 + 0.15 * Math.sin(f * 0.6)), look: -1, headTilt: f >= KNAVE - 4 ? 5 * Math.sin(f * 0.7) : 0 }, { ...KING, flip: true }));
      A.push(per('qn', 'queen', GD(0.95, 0, -0.3), 1, { expr: f >= BUTTON_F ? 'laugh' : 'smile', look: -1 }, { flip: true }));
      A.push(per('wr', 'wrio', GD(lerp(-0.35, -1.25, run), 0, 0.4), 12, { mode: run > 0.02 && run < 0.98 ? 'stroll' : 'stand', phase: q1((f / 12) % 1), expr: f >= KNAVE ? 'shock' : 'sly', scroll: f < KNAVE ? true : undefined, cheer: f >= KNAVE ? 0.8 : undefined, look: 1 }, { flip: f >= KNAVE + 10 }));
      for (let i = 0; i < 3; i++) A.push(per('y' + i, 'yeo' + (i + 1), GD(lerp(-0.8, -1.3, run) - i * 0.3, 0, lerp(-0.3, -1.6, run) - i * 0.5), 21 + i, { mode: run > 0.02 && run < 0.98 ? 'stroll' : 'stand', phase: q1((f / 12 + i * 0.3) % 1), expr: f >= KNAVE + 6 ? 'shock' : 'stern', spear: true }, { flip: f >= KNAVE + 8 }));
      push(f < BEAST ? bubble('k1', f, KNAVE, GD(0.1, 2.6, 0.7), ['KNAVE!'], 0.75, 'right') : null);
      push(f < FOOL ? bubble('k2', f, BEAST, GD(-0.15, 2.45, 0.8), ['BEAST!'], 0.75, 'right') : null);
      push(bubble('k3', f, FOOL, GD(0.0, 2.55, 0.75), ['FOOL!'], 0.85, 'right'));
      if (f >= KNAVE - 10) push(FX('ag', 'anger', GD(0.6, 2.3, 0.6), q1((f / 8) % 1), 0.4));
      if (f >= BUTTON_F && f < BUTTON_F + 18) push(FX('st', 'stars', GD(-0.9, 2.1, 0.5), q1((f - BUTTON_F) / 18), 0.6));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 42, sun: [1.0, 0.96, 0.9], sunI: 2.2, sky: '#5a9ad4', hor: '#dce8f2', hemiSky: '#c6dcf2', hemiGnd: '#a8a080', hemiI: 1.2, fog: [150, 1100], card: [1, 1, 1], sat: 1.06, gain: 1.0, sunDisc: 0 },
  hall: { az: 10, el: 55, sun: [1.0, 0.88, 0.7], sunI: 1.8, sky: '#3a3040', hor: '#6a5040', hemiSky: '#f0d8b8', hemiGnd: '#8a5040', hemiI: 1.35, fog: [60, 400], card: [1, 0.97, 0.92], sat: 1.08, gain: 1.0, sunDisc: 0 },
  indoor: { az: 20, el: 65, sun: [1.0, 0.92, 0.8], sunI: 1.4, sky: '#bcd8ec', hor: '#e8e0d0', hemiSky: '#f4ead8', hemiGnd: '#b89868', hemiI: 1.6, fog: [60, 400], card: [1, 0.98, 0.95], sat: 1.05, gain: 1.02, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
