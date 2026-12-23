// "The statue on trial" (Theagenes of Thasos, Pausanias 6.11) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 863;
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

// ---------- layout: agora (Sparta set reused as Thasos), dais DAIS, statue plinth PL, harbour HARB, dry field CROP, oracle tripod TRI ----------
export const DAIS = [-6, 0, -6], BARB = [8, 0, -4], PL = [4, 0, -3], HARB = [0, 0, -700], CROP = [0, 0, 26], TRI = [2.4, 0, -8.0];
const TOP = 0.96, PLY = 1.07;
export const SHOTS = [
  { id: 'hook', a: 0, b: 128, light: 'day' },
  { id: 'boxer', a: 128, b: 272, light: 'day' },
  { id: 'whip', a: 272, b: 354, light: 'night' },
  { id: 'fall', a: 354, b: 436, light: 'night' },
  { id: 'court', a: 436, b: 505, light: 'day' },
  { id: 'sea', a: 505, b: 548, light: 'day' },
  { id: 'crops', a: 548, b: 600, light: 'golden' },
  { id: 'oracle', a: 600, b: 672, light: 'dusk' },
  { id: 'net', a: 672, b: 768, light: 'day' },
  { id: 'god', a: 768, b: 863, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[128, 5], [272, 6], [436, 5], [548, 6], [600, 5], [768, 6]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.75); } return v; };
export const GUILTY1 = 96, CROWNS = 172, UNVEIL = 236, WOB = 368, TIP = 385, LAND = 399, GUILTY2 = 476, PUSH = 512, DROPF = 524, SPLASH = 532, FORGOT = 622, RISE = 690, CHEER = 724, GLOW = 800, WINK = 830, BUTTON_F = 836;
export const KICKS = [[GUILTY1, 0.5], [UNVEIL, 0.3], [LAND, 1.2], [LAND + 7, 0.6], [GUILTY2, 0.6], [SPLASH, 0.6], [FORGOT, 0.4], [RISE + 4, 0.4], [WINK, 0.4], [BUTTON_F, 0.6]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
const boatPos = [HARB[0] - 0.6, 0.22, HARB[2] - 8.5];
export const worldAt = (f) => ({ f, shot: shotAt(f).id, boat: shotAt(f).id === 'net' ? [boatPos[0], boatPos[1] + 0.05 * Math.sin(f * 0.09), boatPos[2]] : null });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const A0 = (B) => (x, y, z) => [B[0] + x, y, B[2] + z];
const HB = A0(HARB), CR = A0(CROP), TR = A0(TRI);
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': { const c = glide(C([-6.0, 2.0, 6.0], [-6.3, 1.7, -4.4], 44, -1), C([-6.2, 1.9, 4.4], [-6.3, 1.75, -4.4], 42, 1), sstep(t)); return c; }
    case 'boxer': return glide(C([2.3, 1.7, 4.4], [2.3, 1.75, -2.4], 42, -1), C([3.2, 2.1, 6.6], [3.2, 1.9, -2.6], 44, 1), sstep((f - 214) / 30));
    case 'whip': return glide(C([3.0, 1.9, 4.6], [3.35, 1.7, -2.8], 42, -1), C([3.3, 1.8, 4.0], [3.35, 1.7, -2.8], 40, 1), sstep(t));
    case 'fall': return glide(C([3.2, 1.9, 4.8], [3.2, 1.6, -2.8], 42, 1), C([2.9, 1.5, 5.6], [2.9, 1.1, -2.6], 44, -1), sstep((f - TIP) / 16));
    case 'court': return glide(C([-6.2, 1.5, 6.2], [-6.2, 1.9, -4.5], 44, 1), C([-6.1, 1.5, 5.4], [-6.2, 2.0, -4.5], 44, -1), sstep(t));
    case 'sea': return C(HB(7.5, 2.0, lerp(0.2, -0.4, t)), HB(0, lerp(0.9, 0.5, sstep((f - DROPF) / 10)), -0.4), 42, lerp(-1, 1, t));
    case 'crops': return glide(C(CR(-0.4, 1.9, 11.5), CR(0, 1.4, 2), 44, -1), C(CR(0.3, 1.7, 10.2), CR(0, 1.3, 2), 42, 1), sstep(t));
    case 'oracle': return glide(C(TR(-1.3, 1.8, 7.4), TR(-0.9, 1.9, 0), 42, -1), C(TR(-1.0, 1.75, 6.4), TR(-0.9, 1.95, 0), 40, 1), sstep(t));
    case 'net': return glide(C(HB(0.8, 3.2, 3.8), HB(0.8, 0.9, -8.5), 46, -1), C(HB(0.9, 2.8, 3.0), HB(0.9, 1.0, -8.5), 46, 1), sstep(t));
    case 'god': { const c = glide(C([4, 1.4, 7.6], [4, 2.3, -3], 46, -1), C([4, 1.5, 5.8], [4, 2.4, -3], 42, 1), sstep(t)); if (f >= BUTTON_F) c.roll += 2 * easeOut((f - BUTTON_F) / 10); return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  return c;
};
const hud = (f, d, dx = 0, dy = 0) => { const c = camRaw(f), v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...v), n = v.map((x) => x / L);
  const r = [-n[2], 0, n[0]], rl = Math.hypot(r[0], r[2]) || 1; return [c.pos[0] + n[0] * d + (r[0] / rl) * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + (r[2] / rl) * dx]; };
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'boxer': return [4, dist([2.6, 1.6, -2.5])];
    case 'whip': return [4, dist([3.4, 1.7, -2.7])];
    case 'oracle': return [5, dist(TR(-0.9, 1.7, 0.1))];
    case 'crops': return [3, dist(CR(0, 1.4, 4.5))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ hook: DAIS, court: DAIS, boxer: PL, whip: PL, fall: PL, god: PL, sea: HARB, net: [HARB[0], 0, -8], crops: CROP, oracle: TRI }[shotAt(f).id]);

// ---------- actors ----------
const P_ = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const q2 = (v) => Math.round(v * 20) / 20;
const per = (id, who, f, pos, seed, o = {}, x = {}) => P_(id, who, pos, { mode: 'stand', expr: 'neutral', seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...o }, x);
const statue = (f, pos, o = {}, x = {}) => P_('statue', 'statue', pos, { mode: 'stand', expr: 'stern', seed: 5, fist: 1, headTilt: 0, ...o }, { rigid: true, ...x });
const pop = (f, f0, d = 8) => q2(back(clamp((f - f0) / d)));
const court = (f, g0) => {
  const A = [], g = f >= g0;
  A.push(per('judge', 'judge', f, [-6.3, TOP, -6.1], 21, { expr: 'stern', scroll: 1, headTilt: g ? 4 * Math.sin(f * 0.3) : 2 * idle(f, 21) }));
  A.push(per('son1', 'son1', f, [-7.3, 0, -3.1], 23, { expr: g ? 'grin' : 'stern', point: q1(0.8 + 0.15 * Math.sin(f * 0.2)) }));
  A.push(per('son2', 'son2', f, [-8.0, 0, -3.6], 25, { expr: g ? 'grin' : 'stern', cheer: g ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25))) : undefined }));
  A.push(statue(f, [-5.0, 0, -2.9], { expr: g ? 'nervous' : 'stern' }));
  if (g) A.push(FX('guilty', 'sign', [-6.2, 3.35, -4.2], pop(f, g0), 2.1, { txt: 'GUILTY!|OF MURDER' }));
  return A;
};
export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  switch (s) {
    case 'hook': A.push(...court(f, GUILTY1)); break;
    case 'boxer': {
      A.push(per('theo', 'theo', f, [2.3, 0, -2.3], 9, { expr: 'grin', fist: q1(0.7 + 0.3 * Math.abs(Math.sin(f * 0.18))), headTilt: 4 * Math.sin(f * 0.15) }));
      if (f >= CROWNS) A.push(FX('crowns', 'sign', [2.3, 3.05, -2.1], pop(f, CROWNS), 1.6, { txt: '1,400|CROWNS WON' }));
      if (f >= UNVEIL) A.push(statue(f, [PL[0], PLY, PL[2]]));
      if (f >= UNVEIL - 4 && f < UNVEIL + 16) A.push(FX('pf', 'puff', [PL[0], PLY + 1.0, PL[2] + 0.3], q2((f - UNVEIL + 4) / 20), 2.2));
      break; }
    case 'whip': case 'fall': {
      const ph = ((f - 280) / 16) % 1, wk = 0.5 + 0.5 * Math.cos(ph * 6.283), stop = f >= WOB;
      let roll = 0, pos = [PL[0], PLY, PL[2]];
      if (f >= WOB && f < TIP) roll = 0.06 * Math.sin((f - WOB) * 0.8);
      if (f >= TIP) { const k = easeIn((f - TIP) / (LAND - TIP)); roll = (Math.PI / 2) * k; pos = [PL[0] - 0.45 * k, lerp(PLY, 0.5, k), PL[2]]; }
      A.push(statue(f, pos, { expr: f >= WOB ? 'sly' : 'stern' }, { roll }));
      if (f < LAND) A.push(per('rival', 'rival', f, [2.8, 0, -2.5], 13, { expr: stop ? 'shock' : 'stern', whip: stop ? 1 : q1(wk), headTilt: stop ? 6 * Math.sin(f * 0.5) : 3 * Math.sin(f * 0.3) }));
      if (!stop) { const hit = Math.floor((f - 280) / 16), hf = 280 + hit * 16 + 8; if (f >= hf && f < hf + 8) A.push(FX('whap', 'whap', [3.55, 2.1 + 0.2 * (hit % 2), -2.6], q2((f - hf) / 8), 1.1, { txt: hit % 2 ? 'WHAP!' : 'CRACK!' })); }
      if (f >= LAND) { A.push(FX('pf', 'puff', [2.7, 0.9, -2.3], q2((f - LAND) / 18), 3.2)); if (f >= LAND + 6) A.push(FX('stars', 'stars', [2.7, 1.2 + 0.05 * Math.sin(f * 0.3), -2.2], q2(((f - LAND) / 30) % 1), 1.4)); }
      A.push(FX('moon', 'moon', hud(f, 14, -1.6, 4.2), 0, 1.4));
      break; }
    case 'court': A.push(...court(f, GUILTY2)); break;
    case 'sea': {
      const k = clamp((f - PUSH) / (DROPF - PUSH)), d = clamp((f - DROPF) / 10);
      const z = lerp(0.1, -1.0, sstep(k)), y = 0.75 - 4.5 * d * d, roll = -1.0 * easeIn(d);
      if (y > -2.8) A.push(statue(f, HB(0, y, z), { expr: d > 0 ? 'shock' : 'nervous' }, { roll }));
      A.push(per('push1', 'push1', f, HB(0, 0.75, lerp(1.0, 0.1, sstep(k))), 31, { mode: k > 0 && k < 1 ? 'march' : 'stand', phase: q2(((f - PUSH) / 12) % 1), expr: 'stern', carry: f < DROPF + 2 ? 1 : undefined, cheer: f >= DROPF + 2 ? q1(0.6 + 0.3 * Math.sin(f * 0.3)) : undefined }));
      A.push(per('push2', 'push2', f, HB(0, 0.75, lerp(1.9, 1.0, sstep(k))), 33, { mode: k > 0 && k < 1 ? 'march' : 'stand', phase: q2(((f - PUSH) / 12 + 0.5) % 1), expr: 'grin', carry: 1 }));
      if (f >= SPLASH) A.push(FX('spl', 'splash', HB(0, 0.9, -1.4), q2((f - SPLASH) / 16), 3.2, { seed: 4 }));
      break; }
    case 'crops': {
      A.push(per('farmer', 'farmer', f, CR(0, 0, 4.5), 41, { expr: 'pained', shrug: q1(0.6 + 0.3 * Math.sin(f * 0.12)), headTilt: -8 + 3 * Math.sin(f * 0.1) }));
      A.push(FX('sun', 'sun', hud(f, 14, 1.4, 4.0), 0, 1.6));
      [[-1.6, 5.6], [1.5, 6.2], [-2.4, 3.0], [2.2, 3.4], [-0.9, 1.6], [0.9, 1.2]].forEach(([x, z], i) => A.push(FX('stk' + i, 'stalks', CR(x, 0.9, z), 0, 1.3)));
      break; }
    case 'oracle': {
      A.push(per('pyth', 'pyth', f, TR(-0.9, 0, 0.1), 51, { expr: f >= FORGOT ? 'stern' : 'sly', point: f >= FORGOT - 4 ? q1(0.6 + 0.2 * Math.sin(f * 0.25)) : undefined, headTilt: 4 * Math.sin(f * 0.13) }));
      A.push(per('envoy', 'envoy', f, TR(-2.1, 0, 1.1), 53, { expr: f >= FORGOT + 6 ? 'shock' : 'nervous', headTilt: 3 * idle(f, 53) }));
      for (let i = 0; i < 3; i++) { const ph = ((f - 600) / 40 + i / 3) % 1; A.push(FX('sm' + i, 'puff', TR(0.1 * Math.sin(i * 2 + f * 0.05), 1.7 + 1.4 * ph, 0), q2(0.3 + 0.5 * ph), 0.9)); }
      if (f >= FORGOT) A.push(FX('bub', 'speech', TR(-0.3, 3.05, 0.2), pop(f, FORGOT), 1.7, { txt: 'YOU FORGOT|THEAGENES!', tail: 'left' }));
      break; }
    case 'net': {
      const bp = worldAt(f).boat, up = f >= CHEER;
      A.push(per('fish1', 'fish1', f, [bp[0] - 0.9, bp[1] + 0.06, bp[2] + 0.05], 61, { expr: up ? 'grin' : 'stern', carry: up ? undefined : 1, cheer: up ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.25))) : undefined }, { noBlob: true }));
      A.push(per('fish2', 'fish2', f, [bp[0] + 0.5, bp[1] + 0.06, bp[2] - 0.05], 63, { expr: up ? 'grin' : 'nervous', carry: up ? undefined : 1, cheer: up ? q1(0.5 + 0.5 * Math.abs(Math.sin(f * 0.27 + 1))) : undefined }, { noBlob: true }));
      const r = easeOut((f - RISE) / 30), sy = lerp(-2.6, 0.15, r), sx = bp[0] + 3.3;
      if (f >= RISE - 2) { A.push(statue(f, [sx, sy, bp[2] - 0.2], { expr: up ? 'grin' : 'nervous' }, { noBlob: true }));
        A.push(FX('net', 'net', [sx, sy + 1.15, bp[2] + 0.05], 0, 2.3)); }
      if (f >= RISE && f < RISE + 22) A.push(FX('spl', 'splash', [sx, 0.7, bp[2] + 0.2], q2((f - RISE) / 22), 2.8, { seed: 7 }));
      break; }
    case 'god': {
      const g = clamp((f - 772) / 40) * 0.6 + clamp((f - GLOW) / 20) * 0.4;
      A.push(FX('rays', 'rays', [PL[0], 2.3, PL[2] - 0.6], q2(g + 0.02 * Math.sin(f * 0.1)), 4.4));
      A.push(statue(f, [PL[0], PLY, PL[2]], { expr: f >= WINK && f < WINK + 14 ? 'wink' : f >= WINK + 14 ? 'grin' : 'stern' }));
      [[2.0, -0.8, 't1'], [2.9, 0.1, 't2'], [5.1, 0.1, 't3'], [6.0, -0.8, 't4']].forEach(([x, z, w], i) => A.push(per('p' + i, w, f, [x, 0, z], 71 + i, { expr: f >= WINK + 2 ? 'shock' : 'smile', cheer: q1(0.6 + 0.35 * Math.sin(f * 0.12 + i)), headTilt: 5 * Math.sin(f * 0.1 + i) })));
      break; }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [90, 800], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
  dusk: { az: -60, el: 16, sun: [1.0, 0.74, 0.58], sunI: 2.0, sky: '#5a4a8a', hor: '#e8a07a', hemiSky: '#9aa0c8', hemiGnd: '#5a4a40', hemiI: 1.2, fog: [80, 700], card: [0.97, 0.92, 0.92], sat: 1.05, gain: 1.0, sunDisc: 0 },
  night: { az: -30, el: 40, sun: [0.62, 0.7, 1.0], sunI: 1.3, sky: '#0e1534', hor: '#2a3866', hemiSky: '#5868a8', hemiGnd: '#2a2a3a', hemiI: 1.2, fog: [90, 600], card: [0.86, 0.9, 1.0], sat: 0.98, gain: 1.1, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
