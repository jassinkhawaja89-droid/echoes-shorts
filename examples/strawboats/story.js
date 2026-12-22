// "Thanks for the arrows" (legend: Zhuge Liang borrows arrows with straw boats, Romance of the Three Kingdoms ch. 46) — pure functions of the frame number (30 fps).
export const FPS = 30, N = 880;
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
export const PAV = [-40, 0, 26];          // pavilion on the home bank (platform top y 0.3)
export const QUAY = [0, 0, 0];            // wharf deck top y 0.65, z -2.3..0.3; boats moored at z -4.2
export const CAMP = [0, 0, -124];         // enemy camp: shore line z -124, palisade at z -127.2
export const NBOAT = 7, DECK = 0.6;
export const HOMEZ = -60, SAILZ = -98;

// ---------- shots ----------
export const SHOTS = [
  { id: 'hook', a: 0, b: 160, light: 'dawn' },
  { id: 'pav', a: 160, b: 280, light: 'day' },
  { id: 'three', a: 280, b: 340, light: 'day' },
  { id: 'quay', a: 340, b: 466, light: 'dusk' },
  { id: 'sail', a: 466, b: 562, light: 'fog' },
  { id: 'caocao', a: 562, b: 628, light: 'fog' },
  { id: 'archers', a: 628, b: 686, light: 'fog' },
  { id: 'catch', a: 686, b: 758, light: 'fog' },
  { id: 'thanks', a: 758, b: 880, light: 'gold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f < s.b) || SHOTS[SHOTS.length - 1];
export const FLASH = [[157, 6], [463, 6], [755, 7]];
export const flashAt = (f) => { let v = 0; for (const [a, d] of FLASH) { const t = (f - a) / d; if (t >= 0 && t <= 1) v = Math.max(v, Math.sin(t * Math.PI) * 0.8); } return v; };
export const TEN_F = 228, THREE_F = 314, FOG_F = 420, DRUM_F = [478, 494, 510, 526, 542], HEAR_F = 574, FIRE_F = 608, VOLLEY = [642, 658, 674], THANKS_F = 812, BUTTON_F = 852;
export const KICKS = [[TEN_F, 0.3], [THREE_F, 0.35], [FIRE_F, 0.5], [VOLLEY[0], 0.4], [THANKS_F, 0.3], [BUTTON_F, 0.5]];
const kickAt = (f) => { let k = 0; for (const [a, s] of KICKS) { const d = f - a; if (d >= 0 && d < 7) k += s * (d % 2 ? -1 : 1) * (1 - d / 7); } return k; };

// ---------- fleet ----------
// boat 0 carries Zhuge Liang (+ drum and drummer at night); the others follow in a column (bow towards +x)
const fleetAt = (f) => {
  const s = shotAt(f).id, B = [];
  if (s === 'quay') { for (let i = 0; i < NBOAT; i++) B.push({ x: -21 + i * 7.8, z: -4.2, yaw: 0 }); return B; }
  if (s === 'hook' || s === 'thanks') { const x0 = (s === 'hook' ? f : f - 758) * 0.03; for (let i = 0; i < NBOAT; i++) B.push({ x: x0 - i * 8.6, z: HOMEZ - (i % 2) * 0.4, yaw: 0 }); return B; }
  if (s === 'sail' || s === 'catch' || s === 'archers' || s === 'caocao') { const x0 = -20 + (f - 466) * 0.04; for (let i = 0; i < NBOAT; i++) B.push({ x: x0 - i * 8.6, z: SAILZ, yaw: 0, drum: i === 0 }); return B; }
  return Array(NBOAT).fill(null);
};
// straw men on a boat: offsets along the boat (x) and across (z); first row on the camera side
const STRAW = [[-1.2, 0.55], [0.0, 0.55], [1.2, 0.55], [-0.6, -0.5], [0.6, -0.5]];
const STRAW0 = [[-1.2, 0.55], [0.0, 0.55], [-0.6, -0.5]]; // boat 0 keeps room for Zhuge + drummer
const strawCol = ['#3a5a8a', '#7a3a2a', '#2e6a5a', '#5a4a3a', '#6a2a5a'];
export const worldAt = (f) => ({ f, shot: shotAt(f).id, boats: fleetAt(f) });

// ---------- cameras ----------
const C = (pos, look, fov = 40, roll = 0) => ({ pos, look, fov, roll });
const glide = (a, b, t) => C(L3(a.pos, b.pos, t), L3(a.look, b.look, t), lerp(a.fov, b.fov, t), lerp(a.roll, b.roll, t));
const creep = (c, k) => { const d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; return { ...c, pos: [c.pos[0] + d[0] * k, c.pos[1] + d[1] * k, c.pos[2] + d[2] * k] }; };
const drift = (c, f, k = 1) => ({ ...c, pos: [c.pos[0] + 0.012 * k * Math.sin(f * 0.07), c.pos[1] + 0.008 * k * Math.sin(f * 0.11 + 1), c.pos[2]], roll: c.roll + 0.35 * k * Math.sin(f * 0.05 + 2) });
const at = (o) => (x, y, z) => [o[0] + x, y, o[2] + z];
const P_ = at(PAV), Q_ = at(QUAY), K_ = at(CAMP);

export const camAt = (f) => {
  const s = shotAt(f), t = (f - s.a) / (s.b - s.a), B = fleetAt(f);
  let c;
  switch (s.id) {
    case 'hook': { const b = B[0];
      c = glide(C([b.x + 0.5, 1.6, b.z + 3.3], [b.x - 0.3, 1.5, b.z + 0.4], 42, -2), C([b.x + 4.2, 2.4, b.z + 8.6], [b.x + 0.9, 1.7, b.z], 44, 1), sstep(t / 0.85)); break; }
    case 'pav': c = glide(C(P_(0.5, 1.8, 7.6), P_(0.05, 1.7, 0), 42, 0), C(P_(-0.1, 1.7, 6.6), P_(0.0, 1.75, 0), 42, 1), sstep(t)); break;
    case 'three': c = glide(C(P_(0.3, 1.7, 5.8), P_(0.15, 1.75, 0.2), 42, -1), C(P_(0.45, 1.65, 5.0), P_(0.3, 1.8, 0.2), 42, 1.5), sstep(t)); break;
    case 'quay': c = glide(C(Q_(-6, 3.4, 9), Q_(-2.5, 1.2, -2.5), 46, 0), C(Q_(0.4, 2.6, 7.5), Q_(-0.3, 1.4, -3.0), 46, 1), sstep(t)); break;
    case 'sail': { const b = B[0]; c = glide(C([b.x + 4.4, 2.0, b.z + 6.4], [b.x + 2.2, 1.6, b.z], 44, 1), C([b.x + 1.6, 2.0, b.z + 5.6], [b.x + 2.0, 1.7, b.z], 44, -1), sstep(t)); break; }
    case 'caocao': c = glide(C(K_(0.8, 1.6, 6.0), K_(0.0, 1.4, 0), 42, 0), C(K_(0.3, 1.5, 4.2), K_(0.0, 1.55, 0), 42, -1.5), sstep(t)); break;
    case 'archers': c = glide(C(K_(5.6, 1.3, 5.2), K_(0.6, 1.9, 0.3), 46, 2), C(K_(4.4, 1.2, 4.4), K_(0.4, 2.1, 0.3), 46, -1), sstep(t)); break;
    case 'catch': { const b = B[1]; c = glide(C([b.x + 4.6, 1.8, b.z + 6.0], [b.x + 0.2, 1.5, b.z], 42, 0), C([b.x + 2.6, 1.7, b.z + 4.2], [b.x + 0.0, 1.55, b.z], 42, 2), sstep(t)); break; }
    case 'thanks': { const b = B[0];
      c = glide(C([b.x + 7.4, 2.3, b.z + 7.2], [b.x + 1.0, 1.9, b.z], 44, 0), C([b.x + 5.6, 2.1, b.z + 6.4], [b.x + 1.4, 2.05, b.z], 44, -1), sstep(t));
      if (f >= BUTTON_F) c = creep(c, 0.06 * easeOut((f - BUTTON_F) / 8));
      break; }
  }
  c = drift(c, f);
  const k = kickAt(f);
  if (k) c = { ...c, roll: c.roll + 1.3 * k, look: [c.look[0], c.look[1] + 0.02 * k, c.look[2]] };
  return c;
};
export const dofAt = (f) => {
  const s = shotAt(f).id, cam = camAt(f), B = fleetAt(f);
  const dist = (p) => Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]);
  switch (s) {
    case 'pav': return [7, dist(P_(0, 1.7, 0))];
    case 'three': return [9, dist(P_(1.0, 1.8, 0.2))];
    case 'caocao': return [8, dist(K_(0, 1.8, 0))];
    case 'catch': return [6, dist([B[1].x, 1.6, B[1].z + 0.55])];
    default: return [0, 10];
  }
};
export const focusAt = (f) => {
  const s = shotAt(f).id, B = fleetAt(f);
  if (s === 'pav' || s === 'three') return PAV;
  if (s === 'quay') return QUAY;
  if (s === 'caocao' || s === 'archers') return CAMP;
  const b = B[s === 'catch' ? 1 : 0]; return [b.x, 0, b.z];
};

// ---------- actors ----------
const P = (id, who, pos, opts = {}, extra = {}) => ({ id, kind: 'person', who, pos, opts, ...extra });
const FX = (id, fx, pos, t, size, extra = {}) => ({ id, fx, kind: 'fx', pos, t, size, ...extra });
const q1 = (v) => Math.round(v * 10) / 10;
const ph = (f, sp = 0.06) => Math.round(((f * sp) % 1) * 20) / 20;

// straw men for boat i (k = arrows each); pop = 0..1 appearance (quay loading)
const strawOn = (A, b, i, k, pop = 1) => {
  const list = i === 0 ? STRAW0 : STRAW;
  list.forEach(([dx, dz], j) => {
    const p = typeof pop === 'function' ? pop(j) : pop; if (p <= 0.01) return;
    const kk = typeof k === 'function' ? k(j) : k;
    A.push(FX(`st${i}_${j}`, 'straw', [b.x + dx, DECK + 0.83 * back(p) + 0.03 * Math.sin(b.x * 0 + j + i), b.z + dz], 0, 1.0 * back(p), { k: Math.round(kk), seed: i * 7 + j + 1, o: { col: strawCol[(i + j) % 5] }, rotZ: 0.03 * Math.sin(i + j * 2) }));
  });
};
// fog bands drifting low over the water
const fogBands = (A, f, cx, cz, n, amt, col) => { for (let i = 0; i < n; i++) { const x = cx - 18 + ((i * 9 + f * 0.04 * (1 + (i % 3) * 0.3)) % 36), z = cz - 6 - (i % 3) * 7; A.push(FX('fog' + i, 'fog', [x, 0.9 + (i % 2) * 0.5, z], 0, (9 + (i % 3) * 3) * amt, { seed: i + 1, o: { col } })); } };

export const actorsAt = (f) => {
  const s = shotAt(f).id, A = [], B = fleetAt(f);
  switch (s) {
    case 'hook': {
      B.forEach((b, i) => strawOn(A, b, i, 26 + (i % 3) * 3));
      const b = B[0];
      A.push(P('zhuge', 'zhuge', [b.x + 2.5, DECK, b.z - 0.1], { mode: 'stand', expr: 'smile', seed: 3, blink: blinkAt(f, 3), fan: q1(0.5 + 0.4 * Math.sin(f * 0.12)) }));
      if (f >= 64) A.push(FX('signhook', 'sign', [b.x + 0.5, 3.2, b.z - 0.4], back((f - 64) / 12), 2.0, { txt: '100,000|ARROWS' }));
      fogBands(A, f, b.x, b.z - 4, 6, 1, '#e8e4dc');
      break;
    }
    case 'pav': {
      const hand = clamp((f - 196) / 14);
      A.push(P('zhouyu', 'zhouyu', P_(-0.75, 0.3, 0.2), { mode: 'stand', expr: f >= TEN_F ? 'sly' : 'stern', seed: 8, blink: blinkAt(f, 8), scroll: q1(back(hand)) }));
      A.push(P('zhuge', 'zhuge', P_(0.8, 0.3, -0.1), { mode: 'stand', expr: f >= TEN_F + 6 ? 'neutral' : 'smile', seed: 3, blink: blinkAt(f, 3), fan: q1(0.15 + 0.1 * Math.sin(f * 0.1)) }));
      if (f >= TEN_F) A.push(FX('sign10', 'sign', P_(0.0, 2.85, -0.6), back((f - TEN_F) / 12), 1.7, { txt: '10 DAYS|FOR 100,000 ARROWS' }));
      break;
    }
    case 'three': {
      const up = back((f - (THREE_F - 10)) / 10);
      A.push(P('zhouyu2', 'zhouyu', P_(-0.75, 0.3, 0.2), { mode: 'stand', expr: f >= THREE_F + 4 ? 'shock' : 'sly', seed: 8, blink: f >= THREE_F + 4 ? 0 : blinkAt(f, 8), scroll: 1 }));
      A.push(P('zhuge2', 'zhuge', P_(0.8, 0.3, -0.1), { mode: 'stand', expr: f >= THREE_F - 6 ? 'grin' : 'smile', seed: 3, blink: blinkAt(f, 3), fan: q1(0.2 + 0.75 * up) }, { roll: -0.03 * Math.sin(f * 0.2) }));
      if (f >= THREE_F) A.push(FX('sign3', 'sign', P_(0.15, 2.7, -0.5), back((f - THREE_F) / 10), 1.2, { txt: '3 DAYS', o: { bg: '#e8f4d8' } }));
      break;
    }
    case 'quay': {
      B.forEach((b, i) => strawOn(A, b, i, 0, (j) => clamp((f - 350 - i * 8 - j * 5) / 10)));
      // soldiers carrying straw men along the wharf
      for (let i = 0; i < 2; i++) { const x0 = -8 + i * 3.2 + (f - 340) * 0.035, xm = i ? -2.1 : -3.5, x = Math.min(x0, xm); A.push(P('carry' + i, i ? 'sold2' : 'sold1', Q_(x, 0.65, -0.7 - i * 0.4), { mode: x0 < xm ? 'stroll' : 'stand', phase: ph(f + i * 7), expr: 'neutral', seed: 20 + i, blink: blinkAt(f, 20 + i), carry: 1 }, { flip: false })); }
      A.push(P('zhuge3', 'zhuge', Q_(-0.9, 0.65, -0.3), { mode: 'stand', expr: f >= FOG_F ? 'smile_closed' : 'smile', seed: 3, blink: blinkAt(f, 3), point: f < FOG_F - 20 ? q1(back((f - 352) / 10)) : undefined, fan: f >= FOG_F - 20 ? q1(0.3 + 0.1 * Math.sin(f * 0.1)) : undefined }));
      if (f >= 372) A.push(FX('sign20', 'sign', Q_(-0.4, 2.9, -1.2), back((f - 372) / 12), 1.8, { txt: '20 BOATS|OF STRAW SOLDIERS' }));
      if (f >= FOG_F - 10) fogBands(A, f, 0, -8, 7, clamp((f - FOG_F + 10) / 30), '#d8dce4');
      break;
    }
    case 'sail': {
      B.forEach((b, i) => strawOn(A, b, i, 0));
      const b = B[0], dp = DRUM_F.reduce((m, d) => (f >= d && f < d + 16 ? (f - d) / 16 : m), (f % 16) / 16);
      A.push(P('drummer', 'drummer', [b.x + 1.6, DECK, b.z - 0.15], { mode: 'stand', expr: 'grin', seed: 31, blink: blinkAt(f, 31), drum: q1(dp) }));
      A.push(P('zhuge4', 'zhuge', [b.x + 2.9, DECK, b.z - 0.05], { mode: 'stand', expr: 'smile_closed', seed: 3, blink: blinkAt(f, 3), fan: q1(0.35 + 0.1 * Math.sin(f * 0.09)) }));
      for (const d of DRUM_F) if (f >= d && f < d + 10) A.push(FX('boom' + d, 'word', [b.x + 2.0, 2.95, b.z + 0.8], (f - d) / 10, 1.1, { txt: 'BOOM!' }));
      fogBands(A, f, b.x, b.z, 7, 1, '#7a8898');
      break;
    }
    case 'caocao': {
      const pt = clamp((f - (FIRE_F - 8)) / 8);
      A.push(P('caocao', 'caocao', K_(0.0, 0.06, 0.3), { mode: 'stand', expr: f >= FIRE_F - 8 ? 'stern' : f >= HEAR_F ? 'shock' : 'neutral', seed: 12, blink: f >= HEAR_F && f < FIRE_F - 8 ? 0 : blinkAt(f, 12), point: f >= FIRE_F - 8 ? q1(back(pt)) : undefined, shrug: f >= HEAR_F && f < FIRE_F - 8 ? 1 : undefined }));
      A.push(P('guard1', 'archer1', K_(-1.3, 0.06, -0.8), { mode: 'stand', expr: f >= HEAR_F ? 'nervous' : 'neutral', seed: 41, blink: blinkAt(f, 41), bow: 0 }));
      A.push(P('guard2', 'archer2', K_(1.35, 0.06, -0.9), { mode: 'stand', expr: f >= HEAR_F ? 'shock' : 'neutral', seed: 42, blink: blinkAt(f, 42), bow: 0 }, { flip: true }));
      if (f >= HEAR_F - 4 && f < FIRE_F - 4) A.push(FX('qmark', 'word', K_(0.45, 2.55, 0.5), (f - HEAR_F + 4) / 12, 1.4, { txt: '?!', o: { col: '#f4f0e6' } }));
      if (f >= FIRE_F) A.push(FX('fire', 'speech', K_(-0.3, 2.45, 0.6), back((f - FIRE_F) / 6), 1.15, { txt: 'FIRE!', o: { tail: 'right' } }));
      fogBands(A, f, 0, -112, 6, 1, '#7a8898');
      break;
    }
    case 'archers': {
      const xs = [-1.8, -0.6, 0.6, 1.8, 3.0], who = ['archer1', 'archer2', 'archer3', 'archer1', 'archer2'];
      xs.forEach((x, i) => {
        const v = VOLLEY.reduce((m, d) => (f >= d - 10 ? d : m), -1), d = f - v;
        const draw = v < 0 ? clamp((f - 630) / 10) : d < 0 ? 0 : d < 3 ? 0 : clamp((d - 3) / 8);
        A.push(P('arch' + i, who[i], K_(x, 0.06, 0.2 - i * 0.35), { mode: 'stand', expr: 'stern', seed: 50 + i, blink: blinkAt(f, 50 + i), bow: 1, draw: q1(draw) }, { roll: d >= 0 && d < 4 ? -0.04 : 0 }));
      });
      for (const v of VOLLEY) for (let i = 0; i < 5; i++) { const d = f - v - (i % 2); if (d < 0 || d > 16) continue; const t = d / 16;
        A.push(FX(`ar${v}_${i}`, 'arrow', K_(xs[i] - 0.4 + 6 * t, 1.9 + 4.5 * t - 2 * t * t, 0.2 - i * 0.35 + 9 * t), 0, 0.7, { rotZ: 0.5 - 0.9 * t })); }
      fogBands(A, f, 0, -110, 5, 1, '#7a8898');
      break;
    }
    case 'catch': {
      const arrows = (i) => (j) => clamp((f - 690 - j * 4 - i * 3) / 52) * (24 + j * 2);
      B.forEach((b, i) => strawOn(A, b, i, arrows(i)));
      const b = B[0];
      A.push(P('drummer2', 'drummer', [b.x + 1.6, DECK, b.z - 0.15], { mode: 'stand', expr: 'grin', seed: 31, blink: blinkAt(f, 31), drum: q1((f % 16) / 16) }));
      // incoming arrows from the left (enemy shore)
      const tb = B[1];
      for (let i = 0; i < 6; i++) { const ph2 = ((f - 686) / 12 + i / 6) % 1, j = i % 3, tgt = STRAW[j];
        A.push(FX('in' + i, 'arrow', [tb.x + tgt[0] - 7 * (1 - ph2), DECK + 1.0 + 1.6 * (1 - ph2) * (1 - ph2) + (i % 2) * 0.3, tb.z + tgt[1] + 0.1], 0, 0.6, { rotZ: -0.35 }));
        if (ph2 > 0.9) A.push(FX('hit' + i, 'burst', [tb.x + tgt[0] - 0.2, DECK + 1.1 + (i % 2) * 0.3, tb.z + tgt[1] + 0.15], (ph2 - 0.9) / 0.1, 0.5)); }
      fogBands(A, f, tb.x, tb.z, 6, 1, '#7a8898');
      break;
    }
    case 'thanks': {
      B.forEach((b, i) => strawOn(A, b, i, 26 + (i % 3) * 3));
      const b = B[0], wave = f >= 776 ? Math.sin((f - 776) * 0.35) : 0;
      A.push(P('zhuge5', 'zhuge', [b.x + 2.5, DECK, b.z - 0.1], { mode: 'stand', expr: f >= THANKS_F ? 'laugh' : 'grin', seed: 3, blink: f >= THANKS_F ? 0 : blinkAt(f, 3), fan: q1(f >= 776 ? 0.75 + 0.25 * wave : 0.4) }, { roll: f >= THANKS_F ? 0.04 * Math.sin(f * 0.5) : 0 }));
      if (f >= THANKS_F) A.push(FX('thx', 'speech', [b.x + 1.3, 3.5, b.z - 0.3], back((f - THANKS_F) / 7), 2.0, { txt: 'THANKS FOR|THE ARROWS!', o: { tail: 'right' } }));
      fogBands(A, f, b.x, b.z - 6, 5, 1 - 0.5 * clamp((f - 758) / 120), '#f0e4cc');
      break;
    }
  }
  return A;
};

// ---------- lights ----------
export const LIGHTS = {
  dawn: { az: 70, el: 14, sun: [1.0, 0.86, 0.7], sunI: 2.0, sky: '#8aa8c8', hor: '#e8e4dc', hemiSky: '#d8dce4', hemiGnd: '#7a8a70', hemiI: 1.25, fog: [18, 150], card: [1, 0.97, 0.93], sat: 1.02, gain: 1.0, sunDisc: 0, clouds: false },
  day: { az: 30, el: 48, sun: [1.0, 0.96, 0.86], sunI: 2.4, sky: '#4a9ae0', hor: '#d4e8f2', hemiSky: '#c6dcf2', hemiGnd: '#8aa060', hemiI: 1.15, fog: [80, 700], card: [1, 1, 1], sat: 1.1, gain: 1.0, sunDisc: 0, clouds: true },
  dusk: { az: 250, el: 16, sun: [1.0, 0.78, 0.58], sunI: 2.1, sky: '#5a78a8', hor: '#e8c8a8', hemiSky: '#c8c4d8', hemiGnd: '#7a7a60', hemiI: 1.15, fog: [60, 500], card: [1, 0.95, 0.9], sat: 1.05, gain: 1.0, sunDisc: 0, clouds: true },
  fog: { az: 40, el: 40, sun: [0.7, 0.78, 0.95], sunI: 1.2, sky: '#3a4658', hor: '#7a8898', hemiSky: '#9aa8c0', hemiGnd: '#4a5060', hemiI: 1.3, fog: [6, 48], card: [0.82, 0.86, 0.96], sat: 0.92, gain: 0.98, sunDisc: 0, clouds: false, mtn: false },
  gold: { az: 80, el: 12, sun: [1.0, 0.82, 0.58], sunI: 2.3, sky: '#7aa0d0', hor: '#f0e4cc', hemiSky: '#e8dcc8', hemiGnd: '#7a8060', hemiI: 1.2, fog: [20, 220], card: [1, 0.96, 0.9], sat: 1.08, gain: 1.02, sunDisc: 0, clouds: false },
};
const mixL = (A, Bb, t) => ({ ...A, fog: [lerp(A.fog[0], Bb.fog[0], t), lerp(A.fog[1], Bb.fog[1], t)], hor: t > 0.5 ? Bb.hor : A.hor, sky: t > 0.5 ? Bb.sky : A.sky, clouds: t < 0.3 });
export const lightFor = (f) => {
  const s = shotAt(f);
  if (s.id === 'quay') return mixL(LIGHTS.dusk, { ...LIGHTS.dusk, hor: '#c8ccd4', sky: '#8a96ac', fog: [8, 70] }, sstep((f - FOG_F + 20) / 40));
  if (s.id === 'thanks') { const L = LIGHTS.gold, t = clamp((f - 758) / 120); return { ...L, fog: [lerp(14, 30, t), lerp(120, 320, t)] }; }
  return LIGHTS[s.light];
};
