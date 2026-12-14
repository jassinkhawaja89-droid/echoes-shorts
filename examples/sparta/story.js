// "Shave your moustache" (Sparta, the ephors' yearly proclamation) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 836;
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
export const DAIS = [-6, 0, -6], BARB = [8, 0, -4];
const TOP = 0.96; // top step of the platform

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 130, light: 'day' },
  { id: 'ephors', a: 130, b: 243, light: 'day' },
  { id: 'announce', a: 243, b: 320, light: 'day' },
  { id: 'order', a: 320, b: 410, light: 'day' },
  { id: 'purpose', a: 410, b: 488, light: 'day' },
  { id: 'point', a: 488, b: 554, light: 'day' },
  { id: 'trained', a: 554, b: 646, light: 'day' },
  { id: 'matters', a: 646, b: 716, light: 'golden' },
  { id: 'face', a: 716, b: 836, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[128, 5], [552, 5], [714, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.85); } return v; };
export const Q1 = 96, SHAVE1 = 432, Q2 = 462, TAP = 518, CMD = 572, SHAVE2 = 604, STOMP = 694, TAG = 770, BUTTON_F = 806;
export const KICKS = [[SHAVE1 + 6, 0.3], [SHAVE2 + 6, 0.4], [STOMP, 0.9], [TAG + 10, 0.4], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };
export const worldAt = (f) => ({ shot: shotAt(f).id });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const D = DAIS;
const camRaw = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a);
  switch (s.id) {
    case 'hook': return glide(C([-2.2, 1.4, 6.2], [-0.4, 1.6, -4], 44, -1), C([1.8, 1.6, 5.4], [0.3, 1.7, -4], 44, 1), sstep(t));
    case 'ephors': return glide(C([7, 6.5, 12], [-4, 1.4, -5], 44, 0), C([1.5, 2.6, 6], [-5.6, 1.8, -4.6], 44, 0), sstep((f - 130) / 100));
    case 'announce': return creep(C([3.5, 2.3, 5], [D[0], 2.5, D[2]], 42, 0), 0.12 * sstep(t));
    case 'order': return creep(C([D[0] + 1.3, 2.5, D[2] + 3.6], [D[0], 2.45, D[2]], 42, 0), 0.1 * sstep(t));
    case 'purpose': return creep(C([BARB[0] - 1.4, 1.6, BARB[2] + 4.2], [BARB[0] + 0.4, 1.35, BARB[2]], 42, 0), 0.14 * sstep(t));
    case 'point': { let c = creep(C([D[0] + 0.9, 2.45, D[2] + 3.2], [D[0], 2.35, D[2]], 42, 0), 0.08 + 0.15 * sstep(t)); if (f > TAP) c = { ...c, roll: 2 * easeOut((f - TAP) / 10) }; return c; }
    case 'trained': { const p = L3([-0.6, 1.7, 32.6], [0.4, 1.6, 31.2], sstep(t)); const look = f < 582 ? [-3.0, 1.4, 25.6] : L3([-3.0, 1.4, 25.6], [0, 1.3, 24], sstep((f - 582) / 16)); return C(p, look, 44, 0); }
    case 'matters': return creep(C([0.4, 0.55, 33.5], [0, 1.7, 26], 46, -2), 0.12 * sstep(t));
    case 'face': { let c = creep(C([0.15, 1.45, 2.1], [0.05, 1.32, -1], 42, 0), 0.08 + 0.08 * sstep((f - 716) / 110)); if (f >= BUTTON_F) c = { ...c, roll: 2.2 * easeOut((f - BUTTON_F) / 10) }; return c; }
  }
};
export const camAt = (f) => {
  let c = drift(camRaw(f), f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'order': case 'point': return [8, dist([D[0], 2.3, D[2]])];
    case 'purpose': return [7, dist([BARB[0], 1.4, BARB[2]])];
    case 'face': return [9, dist([0, 1.35, -1])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => ({ trained: [0, 0, 24], matters: [0, 0, 26] }[shotAt(f).id] || [0, 0, -3]);

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const stand = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stand', expr, seed, blink: blinkAt(f, seed), headTilt: 3 * idle(f, seed), ...opts }, extra);
const walker = (f, id, who, pos, seed, expr = 'neutral', opts = {}, extra = {}) => P(id, who, pos, { mode: 'stroll', phase: q1((f / 26 + seed * 0.31) % 1), expr, seed, blink: blinkAt(f, seed), ...opts }, extra);
const marcher = (f, id, who, pos, seed, expr = 'stern', opts = {}) => P(id, who, [pos[0], pos[1] + 0.04 * Math.abs(Math.sin(f * 0.24)), pos[2]], { mode: 'march', phase: q1((f / 26) % 1), expr, seed, blink: blinkAt(f, seed), ...opts });
const front = (f, d, dx, dy) => { const c = camRaw(f), fw = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], L = Math.hypot(...fw); const n = fw.map((v) => v / L); const r = [-n[2], 0, n[0]]; const rl = Math.hypot(r[0], r[2]); return [c.pos[0] + n[0] * d + r[0] / rl * dx, c.pos[1] + n[1] * d + dy, c.pos[2] + n[2] * d + r[2] / rl * dx]; };
const pop = (f, a, b) => (f < a || f > b ? 0 : f < a + 8 ? back((f - a) / 8) : f > b - 6 ? 1 - easeIn((f - b + 6) / 6) : 1);
const puff = (f, id, pos, t0, size = 0.5) => (f >= t0 && f < t0 + 14 ? FX(id, 'puff', pos, q1((f - t0) / 14), size) : null);
const stars = (f, id, pos, t0, size = 0.6, dur = 16) => (f >= t0 && f < t0 + dur ? FX(id, 'stars', pos, q1((f - t0) / dur), size) : null);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (...xs) => { for (const x of xs) if (x) A.push(x); };
  switch (s) {
    case 'hook': {
      [['sp1', -2.4], ['sp2', -0.8], ['sp3', 0.8], ['sp4', 2.4]].forEach(([w, x], i) => push(stand(f, 'h' + i, w, [x, 0, -4 - (i % 2) * 0.3], 3 + i, f < Q1 + 4 ? 'stern' : ['nervous', 'stern', 'shock', 'nervous'][i], i % 2 ? { shield: 1 } : { spear: 1 })));
      const k = pop(f, Q1, 140); if (k > 0) push(FX('q', 'q', [0, 3.0, -3.8], q1(k), 0.9));
      break;
    }
    case 'ephors': {
      const fin = [[-8.6, -3.0], [-7.3, -2.8], [-4.7, -2.8], [-3.4, -3.0]], E = ['eph2', 'eph3', 'eph2', 'eph3'];
      fin.forEach(([x, z], i) => { const k = sstep((f - 132 - i * 6) / 70); const p = [x + 9 * (1 - k), 0, z + 1.2 * (1 - k)]; push(k < 0.98 ? walker(f, 'e' + i, E[i], p, 11 + i, 'neutral') : stand(f, 'e' + i, E[i], p, 11 + i, 'neutral')); });
      const kh = sstep((f - 132) / 80), hp = kh < 0.75 ? [D[0] + 8 * (1 - kh / 0.75), 0, D[2] + 3.2] : [D[0], TOP * sstep((kh - 0.75) / 0.25), D[2] + 3.2 - 3.2 * sstep((kh - 0.75) / 0.25)];
      push(kh < 0.98 ? walker(f, 'eh', 'eph1', hp, 10, 'neutral') : stand(f, 'eh', 'eph1', hp, 10, 'stern'));
      const sk = pop(f, 160, 236); if (sk > 0) push(FX('sg', 'sign', front(f, 6, 0.1, 1.1), q1(sk), 2.0, { txt: '5 EPHORS|ELECTED EVERY YEAR' }));
      break;
    }
    case 'announce': {
      push(stand(f, 'eh', 'eph1', [D[0], TOP, D[2]], 10, f < 262 ? 'stern' : 'grin', { point: f > 256 ? q1(back((f - 256) / 10)) : undefined }));
      [[-8.6, -3.0], [-3.4, -3.0]].forEach(([x, z], i) => push(stand(f, 'e' + i, ['eph2', 'eph3'][i], [x, 0, z], 11 + i, 'neutral')));
      push(stand(f, 'c1', 'cit1', [0.2, 0, -0.6], 21, f < 270 ? 'neutral' : 'shock'));
      push(stand(f, 'c2', 'cit3', [-1.9, 0, 0.6], 22, f < 276 ? 'neutral' : 'nervous'));
      push(stand(f, 'c3', 'sp3', [-3.0, 0, -1.4], 23, 'stern'));
      break;
    }
    case 'order': {
      push(stand(f, 'eh', 'eph1', [D[0], TOP, D[2]], 10, f < 330 ? 'stern' : 'neutral', { scroll: 1, headTilt: 2 * idle(f, 1) }));
      const lines = f < 328 ? 0 : f < 362 ? 2 * clamp((f - 328) / 30) : 2 + clamp((f - 368) / 30);
      push(FX('sc', 'scroll', front(f, 2.2, 0, -0.42), 0, 1.05, { k: q1(lines), txt: 'SHAVE YOUR|MOUSTACHE|& OBEY THE LAWS' }));
      break;
    }
    case 'purpose': {
      const shaved = f >= SHAVE1 + 6, rz = f < SHAVE1 - 10 ? 0.6 : f < SHAVE1 + 8 ? q1(0.6 + 0.4 * Math.sin(Math.PI * (f - SHAVE1 + 10) / 18)) : 0.2;
      push(stand(f, 'br', 'barber', [BARB[0] + 0.7, 0, BARB[2] + 0.55], 31, f < SHAVE1 + 10 ? 'neutral' : 'smile', { razor: rz }, { flip: true }));
      const lip = f < 446 ? undefined : q1(back((f - 446) / 10));
      push(stand(f, 'cs', shaved ? 'cit2_shaved' : 'cit2', [BARB[0] - 0.25, 0, BARB[2] + 0.2], 33, !shaved ? 'neutral' : f < 450 ? 'shock' : f < 470 ? 'nervous' : 'neutral', lip !== undefined && f < 474 ? { lip } : f >= 474 ? { shrug: q1(back((f - 474) / 8)) } : {}));
      push(puff(f, 'pf', [BARB[0] - 0.25, 1.4, BARB[2] + 0.3], SHAVE1 + 4, 0.55));
      const k = pop(f, Q2, 492); if (k > 0) push(FX('q', 'q', [BARB[0] - 0.2, 2.45, BARB[2] + 0.3], q1(k), 0.55));
      break;
    }
    case 'point': {
      const tap = f >= TAP - 6 ? q1(Math.abs(Math.sin((f - TAP + 6) * 0.35))) : undefined;
      push(stand(f, 'eh', 'eph1', [D[0], TOP, D[2]], 10, f < TAP - 6 ? 'sly' : f < TAP + 14 ? 'wink' : 'grin', tap !== undefined ? { tap } : {}));
      push(stars(f, 'st', [D[0] + 0.35, TOP + 2.0, D[2] + 0.1], TAP, 0.55, 18));
      break;
    }
    case 'trained': {
      const shaved = f >= SHAVE2 + 6;
      ['y1', 'y2', 'y3'].forEach((w, i) => { const x = -1.35 + i * 1.35, z = 24 + (i % 2) * 0.25;
        const rz = f < CMD + 6 ? 0.3 : f < SHAVE2 - 6 ? q1(back((f - CMD - 6) / 10) * 0.85) : f < SHAVE2 + 8 ? q1(0.85 + 0.15 * Math.sin(Math.PI * (f - SHAVE2 + 6) / 14)) : 0.3;
        push(stand(f, 'y' + i, shaved ? w + '_shaved' : w, [x, 0, z], 41 + i, f < CMD ? 'neutral' : shaved ? 'grin' : 'stern', { razor: rz }));
        push(puff(f, 'yp' + i, [x, 1.4, z + 0.2], SHAVE2 + 2 + i, 0.5)); });
      push(stand(f, 'in', 'sp2', [-3.2, 0, 25.6], 49, f < CMD ? 'stern' : 'grin', { point: f > CMD ? q1(back((f - CMD) / 8)) : undefined }));
      break;
    }
    case 'matters': {
      const k = (f - 646) / 70, z = 24.5 + 1.8 * k;
      ['sp1', 'sp2', 'sp3', 'sp4', 'sp1'].forEach((w, i) => { const zz = z + (i === 2 ? 0.4 : 0) - Math.abs(i - 2) * 0.15;
        const stop = f >= STOMP; push(stop ? stand(f, 'm' + i, w + '_shaved', [-2.6 + i * 1.3, 0, zz], 51 + i, 'stern', { shield: 1, headTilt: 0 }) : marcher(f, 'm' + i, w + '_shaved', [-2.6 + i * 1.3, 0, zz], 51 + i, 'stern', { shield: 1 }));
        push(puff(f, 'mp' + i, [-2.6 + i * 1.3, 0.2, zz + 0.3], STOMP, 0.7)); });
      break;
    }
    case 'face': {
      const expr = f < TAG + 6 ? 'grin' : f < TAG + 22 ? 'shock' : f < BUTTON_F ? 'neutral' : 'grin';
      push(stand(f, 'hero', 'sp1_shaved', [-0.16, 0, -1], 1, expr, { look: f > TAG + 6 && f < BUTTON_F ? 1 : 0, headTilt: f > TAG + 6 && f < BUTTON_F ? 4 : 2 * idle(f, 1) }));
      push(stand(f, 'bg1', 'cit1', [-2.6, 0, -6.5], 61, 'neutral'));
      push(walker(f, 'bg2', 'eph3', [3.8 - 0.02 * (f - 716), 0, -7.5], 62, 'neutral'));
      if (f >= TAG) { const k = (f - TAG) / 14, y = 1.62 + 1.4 * (1 - back(k, 1.4)); const rot = 14 * Math.exp(-(f - TAG) / 22) * Math.sin((f - TAG) * 0.32); push(FX('tag', 'tag', [0.3, y, -0.75], 0, 0.4, { rot: Math.round(rot) })); }
      push(stars(f, 'bs', [0.3, 2.0, -0.75], BUTTON_F, 0.5, 18));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 52, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d8ecf4', hemiSky: '#c6dcf2', hemiGnd: '#9aa070', hemiI: 1.15, fog: [90, 800], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  golden: { az: 70, el: 22, sun: [1.0, 0.8, 0.56], sunI: 2.3, sky: '#d8986a', hor: '#f4d0a0', hemiSky: '#f0d0a8', hemiGnd: '#8a6a40', hemiI: 1.15, fog: [70, 600], card: [1, 0.94, 0.85], sat: 1.06, gain: 1.0, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
