// "Violet Jessop: she survived the Titanic and both of its sisters" (1911-1916) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 886;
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
// open sea at the origin (ships), pier for the hook at PIER, liner deck set at DECK (deck top y = DY), lifeboat zone at BOAT
export const PIER = [0, 1.2, 30], DECK = [400, 0, 0], DY = 6.15, BOAT = [-400, 0, 0];

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 116, light: 'dawn' },
  { id: 'olympic', a: 116, b: 237, light: 'day' },
  { id: 'ram', a: 237, b: 292, light: 'day' },
  { id: 'fine', a: 292, b: 338, light: 'day' },
  { id: 'titanic', a: 338, b: 395, light: 'night' },
  { id: 'berg', a: 395, b: 458, light: 'night' },
  { id: 'boat', a: 458, b: 546, light: 'night' },
  { id: 'bri', a: 546, b: 606, light: 'day' },
  { id: 'nurse', a: 606, b: 680, light: 'day' },
  { id: 'mine', a: 680, b: 708, light: 'day' },
  { id: 'again', a: 708, b: 732, light: 'day' },
  { id: 'grab', a: 732, b: 832, light: 'day' },
  { id: 'twist', a: 832, b: 886, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const RAM_F = 262, BERG_F = 406, MINE_F = 686, GRAB_F = 772, JUMP_F = 800, BRUSH_F = 838, BUTTON_F = 862;
export const FLASH = [[116, 6], [237, 4], [292, 4], [338, 6], [395, 4], [458, 5], [546, 6], [606, 4], [680, 4], [708, 4], [732, 4], [832, 5]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a + d / 2) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const KICKS = [[RAM_F, 0.8], [BERG_F, 0.8], [MINE_F, 1.0], [MINE_F + 4, 0.5], [GRAB_F, 0.3], [BRUSH_F + 6, 0.5], [BUTTON_F, 0.7]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- world state ----------
const HIDE = { vis: 0, pos: [0, -50, 0], ry: 0, roll: 0, pitch: 0 };
const sailing = (x, z, ry, f, k = 1) => ({ vis: 1, pos: [x, 0.05 * Math.sin(f * 0.07) * k, z], ry, roll: 0.015 * Math.sin(f * 0.05) * k, pitch: 0.006 * Math.sin(f * 0.06 + 1) * k });
// warship approach for the ram: bow tip meets the Olympic's starboard quarter at RC
export const RC = [-9, 0, 3.0];
const WRY = 2.214, WDIR = [Math.cos(WRY), 0, -Math.sin(WRY)], WHALF = 13;
const warAt = (f) => { const t = f < RAM_F ? sstep((f - 240) / (RAM_F - 240)) : 1, bounce = f >= RAM_F ? 1.6 * easeOut((f - RAM_F) / 14) : 0;
  const d = WHALF + 16 * (1 - t) + bounce;
  return { vis: 1, pos: [RC[0] - WDIR[0] * d, 0.05 * Math.sin(f * 0.08), RC[2] - WDIR[2] * d], ry: WRY, roll: f >= RAM_F ? 0.05 * Math.sin((f - RAM_F) * 0.5) * Math.exp(-(f - RAM_F) / 15) : 0.01, pitch: 0 }; };
const shake = (f, a, amp, dur = 18) => (f >= a && f < a + dur ? amp * Math.sin((f - a) * 0.9) * (1 - (f - a) / dur) : 0);
export const worldAt = (f) => {
  const s = shotAt(f).id;
  const W = { shot: s, oly: HIDE, tit: HIDE, bri: HIDE, war: HIDE, berg: 0, bergPos: [0, 0, 0], boat: null, night: shotAt(f).light === 'night', deck: null };
  switch (s) {
    case 'hook': W.oly = sailing(-10 + 0.04 * f, -26, -0.45, f); W.tit = sailing(8 + 0.04 * f, -72, -0.45, f + 30); W.bri = sailing(26 + 0.04 * f, -130, -0.45, f + 60); break;
    case 'ram': { const o = sailing(-2 + 0.03 * (f - 237), 0, 0, f); o.roll += shake(f, RAM_F, 0.05, 24); W.oly = o; W.war = warAt(f); break; }
    case 'titanic': W.tit = sailing(-6 + 0.12 * (f - 338), 0, 0, f); break;
    case 'berg': { const t = sailing(0 + 0.12 * (f - 395), 0, 0, f); t.roll += shake(f, BERG_F, 0.05, 30) + (f >= BERG_F ? 0.02 : 0); W.tit = t; W.berg = 1; W.bergPos = [22, 0, 6.2]; break; }
    case 'boat': W.tit = { vis: 1, pos: [BOAT[0] + 8, -1.2 - 0.004 * (f - 458), -90], ry: 0.15, roll: 0.03, pitch: 0.07 + 0.0004 * (f - 458) }; break;
    case 'bri': W.bri = sailing(-4 + 0.08 * (f - 546), 0, 0, f); break;
    case 'mine': { const b = sailing(1 + 0.08 * (f - 680), 0, 0, f); b.roll += shake(f, MINE_F, 0.07, 22) + 0.03 * easeOut((f - MINE_F) / 20); b.pitch += 0.03 * easeOut((f - MINE_F) / 20); b.pos[1] -= 0.3 * easeOut((f - MINE_F) / 20); W.bri = b; break; }
    case 'twist': W.bri = { vis: 1, pos: [BOAT[0] - 30, -2.2, -110], ry: -0.4, roll: 0.22, pitch: 0.06 }; break;
  }
  if (s === 'boat' || s === 'twist') W.boat = { pos: [BOAT[0], boatY(f), BOAT[2]], roll: 0.03 * Math.sin(f * 0.07), oar: f };
  if (['olympic', 'fine', 'nurse', 'again', 'grab'].includes(s)) W.deck = { bri: s === 'nurse' || s === 'again' || s === 'grab' ? 1 : 0 };
  return W;
};
export function boatY(f) { return 0.06 * Math.sin(f * 0.09); }

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (B, y0 = 0) => (x, y, z) => [B[0] + x, B[1] + y0 + y, B[2] + z];
const D0 = at(DECK, DY), B0 = at(BOAT), P0 = at(PIER);

// Violet's path on the deck in the grab shot: run to the deckhouse door, grab, back to the rail, jump over it
export const vioGrab = (f) => {
  if (f < 760) { const k = sstep((f - 734) / 24); return { x: lerp(0.9, -2.25, k), y: 0, z: lerp(-0.6, -1.25, k), mode: k > 0.02 && k < 0.98 ? 'march' : 'stand' }; }
  if (f < 784) return { x: -2.25, y: 0, z: -1.25, mode: 'stand' };
  if (f < JUMP_F) { const k = sstep((f - 784) / 16); return { x: lerp(-2.25, 0.7, k), y: 0, z: lerp(-1.25, -2.2, k), mode: k < 0.98 ? 'march' : 'stand' }; }
  const t = clamp((f - JUMP_F) / 26); return { x: 0.7 + 0.3 * t, y: t < 0.5 ? 1.8 * Math.sin(Math.PI * t) : 1.8 - 30 * (t - 0.5) ** 2, z: lerp(-2.2, -5.2, t), mode: 'fall' };
};

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), W = worldAt(f);
  let c;
  switch (s.id) {
    case 'hook': c = glide(C(P0(-0.2, 0.9, 4.2), P0(1.2, 1.9, -30), 52, -2), C(P0(0.3, 1.25, 3.4), P0(1.6, 1.8, -30), 50, 1), sstep(f / 110)); break;
    case 'olympic': { const vx = lerp(-1.6, 0.9, sstep((f - 120) / 100)); c = glide(C(D0(vx - 0.6, 1.5, 4.0), D0(vx + 0.1, 1.15, -1), 46, -1), C(D0(vx - 0.2, 1.45, 3.4), D0(vx + 0.2, 1.15, -1), 44, 1), t); break; }
    case 'ram': c = glide(C([4, 9, 46], [-6, 3.5, 0], 50, -1), C([0, 8, 40], [-8, 3.2, 1], 50, 1), sstep(t)); break;
    case 'fine': c = glide(C(D0(0.2, 1.4, 3.0), D0(0, 1.3, -0.8), 44, 2), C(D0(0.5, 1.45, 3.6), D0(0.4, 1.2, -0.8), 46, -1), sstep(t)); break;
    case 'titanic': { const sx = W.tit.pos[0]; c = glide(C([sx - 14, 4.5, 24], [sx - 6, 4, 0], 50, -1), C([sx + 4, 4, 22], [sx + 13, 3.5, 0], 48, 1), sstep(t)); break; }
    case 'berg': c = glide(C([44, 7, 34], [20, 4.5, 2], 52, -1), C([40, 6, 30], [20, 4, 3], 50, 1), sstep(t)); break;
    case 'boat': c = glide(C(B0(0.9, 1.25, 6.4), B0(0.4, 1.35, 0), 46, -1), C(B0(0.7, 1.2, 5.2), B0(0.45, 1.35, 0), 44, 1), sstep(t)); break;
    case 'bri': { const sx = W.bri.pos[0]; c = glide(C([sx - 34, 7, 44], [sx - 2, 4, 0], 50, -1), C([sx - 22, 6, 40], [sx + 2, 4, 0], 50, 1), sstep(t)); break; }
    case 'nurse': { const vx = lerp(-1.3, 0.6, sstep((f - 612) / 60)); c = glide(C(D0(vx - 0.5, 1.5, 3.8), D0(vx + 0.1, 1.15, -1), 46, -1), C(D0(vx - 0.2, 1.4, 3.2), D0(vx + 0.2, 1.15, -1), 44, 1), t); break; }
    case 'mine': { const sx = W.bri.pos[0]; c = glide(C([sx + 18, 7, 36], [sx + 6, 3.5, 0], 50, 0), C([sx + 16, 6.5, 32], [sx + 6, 3.5, 0], 48, 2), sstep(t)); break; }
    case 'again': c = glide(C(D0(0.3, 1.5, 2.6), D0(0.1, 1.45, -0.8), 42, 4), C(D0(0.2, 1.5, 2.2), D0(0.1, 1.45, -0.8), 40, 5), sstep(t)); break;
    case 'grab': { const v = vioGrab(Math.min(f, JUMP_F + 4)); c = glide(C(D0(v.x + 0.3, 1.6, 4.2), D0(v.x, 1.25, v.z), 48, 6), C(D0(v.x + 0.5, 1.7, 4.0), D0(v.x + 0.1, 1.2, v.z), 48, 7), t); break; }
    case 'twist': {
      c = glide(C(B0(0.9, 1.3, 5.2), B0(0.55, 1.45, 0), 42, -1), C(B0(0.75, 1.3, 4.4), B0(0.6, 1.5, 0), 40, 1), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.12 * easeOut((f - BUTTON_F) / 10));
      c.roll += f >= BUTTON_F ? 3 * easeOut((f - BUTTON_F) / 10) : 0; break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.03 * k, c.look[2]] };
  if (W.boat) c = { ...c, pos: [c.pos[0], c.pos[1] + 0.02 * Math.sin(f * 0.09 + 0.5), c.pos[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'hook': return [6, dist(P0(-0.4, 1.6, 0.6))];
    case 'boat': return [6, dist(B0(0.5, 1.2, 0))];
    case 'twist': return [6, dist(B0(0.5, 1.3, 0))];
    case 'again': return [6, dist(D0(0, 1.6, -0.8))];
    default: return [0, 10];
  }
};
export const focusAt = (f) => { const s = shotAt(f).id, W = worldAt(f);
  if (s === 'hook') return P0(0, 0, -6);
  if (W.deck) return D0(0, 0, -1);
  if (W.boat) return B0(0, 0, 0);
  if (s === 'ram') return [-4, 0, 4];
  if (s === 'titanic') return [W.tit.pos[0], 0, 0];
  if (s === 'berg') return [16, 0, 2];
  return [W.bri.pos[0], 0, 0]; };

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, kind: 'fx', fx, pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const vio = (f, pos, o = {}, x = {}, who = 'vio') => P('vio', who, pos, { mode: 'stand', expr: 'smile', seed: 5, blink: blinkAt(f, 5), headTilt: 4 * idle(f, 1), ...o }, x);
const ph = (f, k = 0.05) => q1((f * k) % 1);

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [];
  const push = (x) => { if (x) A.push(x); };
  const by = boatY(f);
  switch (s) {
    case 'hook': A.push(vio(f, P0(-0.42, 0, -0.4), { expr: f < 30 ? 'smile' : 'grin', wave: q1(0.5 + 0.5 * Math.sin(f * 0.25)) })); break;
    case 'olympic': {
      const k = sstep((f - 120) / 100), walking = k > 0.01 && k < 0.99;
      A.push(vio(f, D0(lerp(-1.6, 0.9, k), 0, -0.8), { mode: walking ? 'stroll' : 'stand', phase: ph(f), tray: 1, expr: 'smile' }));
      if (f >= 128) push(FX('yr', 'year', D0(lerp(-1.6, 0.9, k) + 0.75, 2.35, -1.2), q1(back(clamp((f - 128) / 10), 1.4)), 0.8, { o: { year: 1911 } }));
      break;
    }
    case 'ram':
      if (f >= RAM_F && f < RAM_F + 18) { push(FX('st', 'stars', [RC[0] + 1, 5.5, RC[2] + 1], q1((f - RAM_F) / 18), 5)); push(FX('pf', 'puff', [RC[0] + 1, 2.5, RC[2] + 1.5], q1((f - RAM_F) / 18), 5)); }
      break;
    case 'fine': {
      const k = sstep((f - 316) / 22);
      A.push(vio(f, D0(lerp(0, 1.2, k), 0, -0.8), { mode: k > 0.01 && k < 0.99 ? 'stroll' : 'stand', phase: ph(f), expr: f < 304 ? 'dazed' : 'grin', shrug: f >= 304 && f < 316 ? q1(easeOut((f - 304) / 6)) : undefined, tray: f >= 316 ? 1 : undefined }));
      if (f < 306) push(FX('st', 'stars', D0(0, 2.45, -0.75), q1((f - 292) / 14), 0.5));
      break;
    }
    case 'berg':
      if (f >= BERG_F && f < BERG_F + 18) { push(FX('st', 'stars', [20.5, 6, 4.5], q1((f - BERG_F) / 18), 5)); push(FX('pf', 'puff', [20.5, 2.5, 4.8], q1((f - BERG_F) / 18), 5)); }
      break;
    case 'boat': {
      A.push(P('sail', 'sail1', B0(-2.3, 0.55 + by, 0), { mode: 'sit', expr: 'stern', seed: 11, blink: blinkAt(f, 11), headTilt: 3 * idle(f, 2) }));
      A.push(P('p1', 'pass1', B0(-0.9, 0.55 + by, 0), { mode: 'sit', expr: 'nervous', seed: 12, blink: blinkAt(f, 12), headTilt: 3 * idle(f, 3) }));
      A.push(vio(f, B0(0.5, 0.55 + by, 0.05), { mode: 'sit', baby: 1, expr: f < 500 ? 'nervous' : 'smile', look: q1(Math.sin(f * 0.05)) }));
      A.push(P('p2', 'pass2', B0(1.9, 0.55 + by, 0), { mode: 'sit', expr: 'nervous', seed: 13, blink: blinkAt(f, 13), headTilt: 3 * idle(f, 4) }));
      break;
    }
    case 'bri':
      if (f >= 556) push(FX('yr', 'year', [worldAt(f).bri.pos[0] - 18, 11, 18], q1(back(clamp((f - 556) / 10), 1.4)), 4.5, { o: { year: 1916 } }));
      break;
    case 'nurse': {
      const k = sstep((f - 612) / 60);
      A.push(vio(f, D0(lerp(-1.3, 0.6, k), 0, -0.8), { mode: k > 0.01 && k < 0.99 ? 'stroll' : 'stand', phase: ph(f), tray: 1, expr: 'grin' }, {}, 'vioN'));
      A.push(P('s2', 'sail2', D0(2.3, 0, -2.0), { mode: 'stand', expr: 'smile', seed: 14, blink: blinkAt(f, 14), headTilt: 3 * idle(f, 5), wave: f > 640 ? q1(0.5 + 0.5 * Math.sin(f * 0.3)) : undefined }));
      break;
    }
    case 'mine': {
      const bx = worldAt(f).bri.pos[0];
      if (f >= MINE_F) { const k = (f - MINE_F) / 20;
        push(FX('bu', 'burst', [bx + 9, 2.0, 3.6], q1(clamp(k)), 12, { col: '#ffd060' }));
        push(FX('sp', 'splash', [bx + 9, 1.0, 4.0], q1(clamp(k * 0.8)), 10));
        for (let i = 0; i < 3; i++) push(FX('pf' + i, 'puff', [bx + 8 + i * 1.5, 3 + i * 1.5 + 3 * clamp(k), 4], q1(clamp(k - i * 0.1)), 5 + i)); }
      break;
    }
    case 'again': A.push(vio(f, D0(0.1, 0, -0.8), { expr: 'stern', cross: 1, headTilt: -6 }, {}, 'vioN')); break;
    case 'grab': {
      const v = vioGrab(f);
      const o = { mode: v.mode, phase: ph(f, 0.09), expr: f < 762 ? 'nervous' : f < JUMP_F ? 'sly' : 'shock' };
      if (f >= 762 && f < GRAB_F) o.reach = q1(easeOut((f - 762) / 8));
      if (f >= GRAB_F && f < JUMP_F) o.fist = q1(easeOut((f - GRAB_F) / 6));
      A.push(vio(f, D0(v.x, v.y, v.z), o, { noBlob: v.mode === 'fall' }, 'vioN'));
      if (f >= GRAB_F && f < GRAB_F + 16) push(FX('sk', 'spark', D0(-1.45, 1.45, -1.5), q1((f - GRAB_F) / 16), 0.7));
      break;
    }
    case 'twist': {
      A.push(P('sail', 'sail1', B0(-1.2, 0.55 + by, 0), { mode: 'sit', expr: f < BRUSH_F + 8 ? 'neutral' : 'shock', seed: 11, blink: blinkAt(f, 11), headTilt: 3 * idle(f, 2) }));
      A.push(vio(f, B0(0.5, 0.55 + by, 0.05), { mode: 'sit', expr: f < BRUSH_F ? 'smile' : 'grin', brush: f >= BRUSH_F - 2 ? q1(back(clamp((f - BRUSH_F + 2) / 10), 1.6)) : 0 }, {}, 'vioNS'));
      A.push(P('p1', 'pass2', B0(1.8, 0.55 + by, 0), { mode: 'sit', expr: f < BRUSH_F + 10 ? 'nervous' : 'laugh', seed: 13, blink: blinkAt(f, 13), headTilt: 3 * idle(f, 4) }));
      if (f >= BRUSH_F + 6 && f < BRUSH_F + 24) push(FX('sk', 'spark', B0(0.98, 2.15, 0.15), q1((f - BRUSH_F - 6) / 18), 0.8));
      if (f >= BUTTON_F && f < BUTTON_F + 18) push(FX('sk2', 'spark', B0(0.98, 2.2, 0.15), q1((f - BUTTON_F) / 18), 0.9));
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 35, el: 50, sun: [1.0, 0.96, 0.88], sunI: 2.3, sky: '#4a9ade', hor: '#cfe6f4', hemiSky: '#c6dcf2', hemiGnd: '#7aa0b0', hemiI: 1.15, fog: [120, 900], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0 },
  dawn: { az: -60, el: 14, sun: [1.0, 0.78, 0.55], sunI: 2.1, sky: '#5a7ab8', hor: '#f4c49a', hemiSky: '#f0c8b0', hemiGnd: '#6a7a9a', hemiI: 1.2, fog: [120, 800], card: [1, 0.96, 0.9], sat: 1.12, gain: 1.02, sunDisc: 1 },
  night: { az: 20, el: 40, sun: [0.6, 0.72, 1.0], sunI: 1.2, sky: '#0e1a34', hor: '#2a3a5e', hemiSky: '#5a70a8', hemiGnd: '#1a2440', hemiI: 1.25, fog: [80, 600], card: [0.82, 0.86, 1.0], sat: 0.95, gain: 1.05, sunDisc: 0 },
};
export const lightFor = (f) => LIGHTS[shotAt(f).light];
