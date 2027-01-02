// Cast for "The War of the Bucket" (Modena vs Bologna, 1325). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars, fxBurst };

export const OUTFITS = {
  marshal: { jacket: '#2f7a3a', pants: '#9aa0a8', boots: '#4a3020', hat: 'hair', hair: '#6a4a2a', skin: SKINS[1], greathelm: '#b8bec8', arms: 'marshal' },
  knightR: { jacket: '#c8282e', pants: '#9aa0a8', boots: '#3a2418', hat: 'hair', hair: '#2a2024', skin: SKINS[0], greathelm: '#a8b0ba', arms: 'red' },
  knightB: { jacket: '#2a4a9a', pants: '#9aa0a8', boots: '#3a2418', hat: 'hair', hair: '#5a3a20', skin: SKINS[2], greathelm: '#9aa2ae', arms: 'blue' },
  knightY: { jacket: '#e8b030', pants: '#9aa0a8', boots: '#3a2418', hat: 'hair', hair: '#8a5a2a', skin: SKINS[1], greathelm: '#b0b6c0', arms: 'yellow' },
  duke: { jacket: '#7a2a8a', pants: '#3a2a40', boots: INK, hat: 'cap', cap: '#c8323a', skin: SKINS[0], moustache: '#5a3a20', ermine: true, build: 'stout' },
  count: { jacket: '#c8822e', pants: '#3a3040', boots: INK, hat: 'cap', cap: '#2a4a9a', skin: SKINS[2], moustache: '#2a2024', ermine: true },
  lord: { jacket: '#2a7a7a', pants: '#3a3040', boots: INK, hat: 'cap', cap: '#e8b030', skin: SKINS[1], ermine: true },
  smith: { jacket: '#8a5a3a', pants: '#4a3a30', boots: '#2a1e16', hat: 'hair', hair: '#3a2418', skin: SKINS[3], moustache: '#3a2418', apron: true, build: 'stout' },
  mod1: { jacket: '#f0c030', pants: '#2a4a9a', boots: '#4a3020', hat: 'hair', hair: '#5a3a20', sash: '#2a4a9a', skin: SKINS[1], helm: '#9aa2ae', moustache: '#5a3a20' },
  mod2: { jacket: '#2a4a9a', pants: '#f0c030', boots: '#4a3020', hat: 'hair', hair: '#2a2024', sash: '#f0c030', skin: SKINS[0], helm: '#a8b0ba' },
  mod3: { jacket: '#f0c030', pants: '#2a4a9a', boots: '#4a3020', hat: 'hair', hair: '#8a5a2a', sash: '#2a4a9a', skin: SKINS[2], helm: '#8a929e', build: 'stout' },
  bol1: { jacket: '#f4f0e6', pants: '#c8282e', boots: '#3a2418', hat: 'hair', hair: '#2a2024', sash: '#c8282e', skin: SKINS[0], helm: '#9aa2ae', moustache: '#2a2024', cross: true },
  bol2: { jacket: '#c8282e', pants: '#f4f0e6', boots: '#3a2418', hat: 'hair', hair: '#5a3a20', sash: '#f4f0e6', skin: SKINS[1], helm: '#a8b0ba' },
  bol3: { jacket: '#f4f0e6', pants: '#c8282e', boots: '#3a2418', hat: 'hair', hair: '#8a5a2a', sash: '#c8282e', skin: SKINS[3], helm: '#8a929e', build: 'stout', cross: true },
  poet: { jacket: '#3a2a4a', pants: '#2a2030', boots: INK, hat: 'hair', hair: '#2a2024', buttons: '#e8c45a', skin: SKINS[0], moustache: '#2a2024', ruff: true },
  guard: { jacket: '#2a4a9a', pants: '#f0c030', boots: INK, hat: 'hair', hair: '#2a2024', sash: '#f0c030', skin: SKINS[1], helm: '#c8ccd4', moustache: '#2a2024' },
};

const geo = (o, seed) => headGeom(seed, o.build ?? 'adult', 'stand');
/** kettle helmet: dome + wide brim, low on the head */
const drawHelm = (p, G, col) => {
  const u = G.u, cx = 300, crown = G.hc - G.b, yb = crown + 0.3 * G.HH;
  const dome = [[cx - 0.95 * G.a, yb], ...ellPts(cx, yb, 0.95 * G.a, 0.46 * G.HH, 180, 360, 0, 24).slice(1), [cx + 0.95 * G.a, yb]];
  p.poly(dome, col, 3 * u);
  p.arc(cx - 0.3 * G.a, yb - 0.25 * G.HH, 0.35 * G.a, 0.12 * G.HH, 200, 290, 3 * u, '#e8ecf0');
  p.ell(cx, yb + 1 * u, 1.3 * G.a, 0.07 * G.HH, shade(col, 0.85), 3 * u);
  p.dot(cx, yb - 0.46 * G.HH, 5 * u, shade(col, 0.7));
};
/** wooden bucket centred at (x, y) (bottom centre), w = half width */
export const bucketAt = (p, x, y, w, u) => {
  const h = w * 1.25;
  p.poly([[x - w, y - h], [x + w, y - h], [x + w * 0.8, y], [x - w * 0.8, y]], '#b07a40', 3 * u);
  for (let i = -2; i <= 2; i++) p.stroke([[x + i * w * 0.38, y - h + 3 * u], [x + i * w * 0.31, y - 3 * u]], 1.6 * u, '#7a5228');
  for (const k of [0.25, 0.75]) { const yy = y - h * k, ww = w * (0.8 + 0.2 * k); p.poly([[x - ww - 1 * u, yy - 3 * u], [x + ww + 1 * u, yy - 3 * u], [x + ww + 1 * u, yy + 3 * u], [x - ww - 1 * u, yy + 3 * u]], '#5a5e68', 1.5 * u); }
  p.ell(x, y - h, w, w * 0.22, '#7a5228', 2.5 * u);
  p.arc(x, y - h, w * 0.95, w * 0.9, 180, 360, 2.5 * u, '#5a5e68');
};

/** opts: bodyFront opts + {point, shrug, cheer, reach, lift, quill} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = geo(o, seed);
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsR = [sR, [300 + 1.35 * tw + 20 * u * k, sy + 0.15 * G.HH], [300 + 1.4 * tw + 60 * u * k, sy + 0.3 * G.HH]]; }
  // bucket lifted in the right hand: k 0 (at hip) .. 1 (above the head); stays inside the card
  const bk = opts.lift, bx = 300 + 1.3 * tw, by = sy + 0.55 * G.HH - (bk ?? 0) * 1.05 * G.HH;
  if (bk !== undefined) extra.armsR = [sR, [300 + 1.45 * tw, sy + 0.25 * G.HH - 0.5 * G.HH * bk], [bx, by]];
  const qx = 300 + 1.2 * tw, qy = sy + 0.35 * G.HH;
  if (opts.quill !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.35 * G.HH], [qx, qy + 6 * u * Math.sin(opts.quill * 6.28)]];
  // great helm extras
  const hmx = 300 + 1.3 * tw + 8 * u;
  let ham = null;
  if (opts.ham !== undefined) { const k = opts.ham; ham = [hmx, sy + 0.2 * G.HH - 0.75 * G.HH * k]; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH - 0.3 * G.HH * k], ham]; }
  let sw = null;
  if (opts.swing !== undefined) { const k = opts.swing; sw = [300 + 1.3 * tw + 6 * u, sy + 0.25 * G.HH - 0.7 * G.HH * k]; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.15 * G.HH - 0.3 * G.HH * k], sw]; }
  if (opts.shieldL) extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 0.7 * tw, sy + 0.55 * G.HH]];
  const fy = sy + 0.55 * G.HH;
  if (opts.fish) { extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.42 * G.HH], [300 + 52 * u, fy]]; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.42 * G.HH], [300 - 52 * u, fy]]; }
  if (opts.brow) { extra.armsR = [sR, [300 + 1.4 * tw, sy - 0.05 * G.HH], [300 + 0.75 * G.a, G.hc - 0.45 * G.b]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.cross) { const cy = G.chin + 0.42 * G.HH; p.poly([[300 - 8 * u, cy - 30 * u], [300 + 8 * u, cy - 30 * u], [300 + 8 * u, cy + 30 * u], [300 - 8 * u, cy + 30 * u]], '#c8282e', 1.5 * u); p.poly([[300 - 26 * u, cy - 8 * u], [300 + 26 * u, cy - 8 * u], [300 + 26 * u, cy + 8 * u], [300 - 26 * u, cy + 8 * u]], '#c8282e', 1.5 * u); }
  if (o.ruff) { for (let i = -3; i <= 3; i++) p.ell(300 + i * 16 * u, G.chin + 4 * u, 11 * u, 9 * u, '#f8f4ea', 2 * u); }
  if (o.apron) { const ay = sy + 0.15 * G.HH; p.poly([[300 - 0.75 * tw, ay], [300 + 0.75 * tw, ay], [300 + 0.95 * tw, sy + 1.25 * G.HH], [300 - 0.95 * tw, sy + 1.25 * G.HH]], '#5a3a24', 3.5 * u); }
  if (o.ermine) { const ey = G.chin + 6 * u; p.poly([[300 - 0.95 * tw, ey - 6 * u], [300 + 0.95 * tw, ey - 6 * u], [300 + 0.9 * tw, ey + 22 * u], [300 - 0.9 * tw, ey + 22 * u]], '#f4f0e8', 3 * u); for (let i = -3; i <= 3; i++) p.dot(300 + i * 0.26 * tw, ey + 8 * u, 3 * u); }
  if (o.arms && !opts.shieldL) { const cy = G.chin + 0.5 * G.HH; drawArms(p, 300, cy, 30 * u, o.arms, u); }
  p.rot = opts.headTilt ? [rad(opts.headTilt), 300, G.chin, 0, 0] : null;
  if (o.greathelm && !opts.nohelm) drawGreatHelm(p, G, o.greathelm, opts.dent || 0);
  if (opts.bump) { p.ell(300 + 0.2 * G.a, G.hc - 0.95 * G.b, 0.22 * G.a, 0.2 * G.b, '#e8867a', 3 * u); }
  if (o.helm) drawHelm(p, G, o.helm);
  p.rot = null;
  if (bk !== undefined) bucketAt(p, bx, by - 8 * u, 26 * u, u);
  if (ham) { const [hx, hy] = ham; const tx = hx - 6 * u, ty = hy - 70 * u;
    p.stroke([[hx + 4 * u, hy + 18 * u], [tx, ty]], 7 * u, '#7a5232');
    p.poly([[tx - 26 * u, ty - 14 * u], [tx + 22 * u, ty - 14 * u], [tx + 22 * u, ty + 12 * u], [tx - 26 * u, ty + 12 * u]], '#5a5e68', 3.5 * u); }
  if (sw) { const [hx, hy] = sw; p.stroke([[hx - 14 * u, hy + 2 * u], [hx + 14 * u, hy - 2 * u]], 6 * u, '#c8a040'); p.stroke([[hx, hy], [hx + 6 * u, hy - 120 * u]], 9 * u, '#d8dce4'); p.stroke([[hx, hy + 4 * u], [hx - 2 * u, hy + 20 * u]], 6 * u, '#6a4228'); }
  if (opts.shieldL) { const cx = 300 - 0.7 * tw, cy = sy + 0.62 * G.HH; drawArms(p, cx, cy, 1.0 * tw, o.arms || 'red', u, true); }
  if (opts.fish) drawPike(p, 300, fy - 6 * u, u, opts.wig || 0);
  if (opts.quill !== undefined) { p.stroke([[qx, qy], [qx + 30 * u, qy - 60 * u]], 3 * u, '#f4f0e6'); p.poly([[qx + 14 * u, qy - 30 * u], [qx + 40 * u, qy - 72 * u], [qx + 22 * u, qy - 26 * u]], '#f8f8f4', 1.5 * u); }
};

/** bucket on its own (300 x 300) */
export const drawBucket = (p) => bucketAt(p, 150, 280, 95, 2.2);
/** banner on a pole (300 x 600): a.o.kind 'mod' (yellow/blue) or 'bol' (red cross on white); t = wave phase */
export const drawBanner = (p, t, a = {}) => {
  const kind = (a.o && a.o.kind) || 'mod', ph = (a.o && a.o.ph) || 0;
  p.stroke([[60, 590], [60, 20]], 14, '#5a3a20'); p.stroke([[60, 590], [60, 20]], 8, '#8a5a30');
  const pts = []; for (let i = 0; i <= 10; i++) pts.push([66 + i * 22, 40 + 10 * Math.sin(ph * 6.28 + i * 0.6) * (i / 10)]);
  const bot = pts.map(([x, y]) => [x, y + 200]).reverse();
  const shape = [...pts, ...bot];
  p.poly(shape, kind === 'mod' ? '#f0c030' : '#f4f0e6', 6);
  p.clip(shape, () => {
    if (kind === 'mod') p.poly([[60, 140], [300, 140], [300, 300], [60, 300]], '#2a4a9a', 0);
    else { p.poly([[60, 115], [300, 115], [300, 165], [60, 165]], '#c8282e', 0); p.poly([[140, 0], [180, 0], [180, 300], [140, 300]], '#c8282e', 0); }
  });
  p.poly(shape, null, 6);
  p.ell(60, 20, 14, 14, '#e8c040', 4);
};
/** icon with a red X when a.o.no: 'gold' (chest), 'flag', 'bucket'; 300 x 300, t = pop 0..1 */
export const drawIcon = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {};
  g.save(); g.translate(150, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-150, -150);
  p.ell(150, 150, 140, 140, '#ffffff', 8);
  if (o.icon === 'gold') { p.poly([[70, 140], [230, 140], [220, 230], [80, 230]], '#9a6a30', 6); p.ell(150, 140, 80, 40, '#f0c63a', 6, 180, 360); p.poly([[70, 140], [230, 140], [230, 160], [70, 160]], '#e8c040', 5); for (const [x, y] of [[110, 110], [150, 100], [190, 112]]) p.ell(x, y, 18, 14, '#f8d850', 4); }
  if (o.icon === 'flag') { p.stroke([[90, 250], [90, 60]], 10); const fl = [[96, 64], [230, 80], [210, 120], [230, 160], [96, 150]]; p.poly(fl, '#f0c030', 6); p.clip(fl, () => p.poly([[96, 110], [240, 110], [240, 170], [96, 170]], '#2a4a9a', 0)); p.poly(fl, null, 6); }
  if (o.icon === 'bucket') bucketAt(p, 150, 240, 70, 2);
  if (o.no) { p.stroke([[70, 70], [230, 230]], 30, '#c8282e'); p.stroke([[230, 70], [70, 230]], 30, '#c8282e'); }
  g.restore();
};
/** thought bubble with two tiny armies tugging a bucket (500 x 400), t = pop */
export const drawThought = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(60, 370, 16, 14, '#ffffff', 5); p.ell(100, 330, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 220, 150, '#ffffff', 8);
  const tug = Math.sin(((a.o && a.o.ph) || 0) * 6.28) * 10;
  for (const [x, col] of [[130, '#f0c030'], [175, '#2a4a9a']]) { p.ell(x + tug, 150, 22, 22, '#ffe2c2', 4); p.poly([[x - 22 + tug, 175], [x + 22 + tug, 175], [x + 18 + tug, 250], [x - 18 + tug, 250]], col, 4); }
  for (const [x, col] of [[370, '#c8282e'], [415, '#f4f0e6']]) { p.ell(x + tug, 150, 22, 22, '#ffe2c2', 4); p.poly([[x - 22 + tug, 175], [x + 22 + tug, 175], [x + 18 + tug, 250], [x - 18 + tug, 250]], col, 4); }
  bucketAt(p, 272 + tug, 240, 34, 1.6);
  p.stroke([[198 + tug, 200], [240 + tug, 205]], 4); p.stroke([[304 + tug, 205], [348 + tug, 200]], 4);
  g.restore();
};
/** big red stamp X (300 x 300) */
export const drawStampX = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.translate(-150, -150); p.stroke([[50, 50], [250, 250]], 44, '#c8282e'); p.stroke([[250, 50], [50, 250]], 44, '#c8282e'); g.restore(); };
/** sparkle (200 x 200) */
export const drawSpark = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.01) return; const r = 90 * k; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], '#fff6c0', 5); };
export const newPen = (g) => new Pen(g);

/** heraldic shield: marshal = green|gold with a red lion, else plain colours with a band */
export const drawArms = (p, cx, cy, r, kind, u, big = false) => {
  const sh = [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + 0.2 * r], [cx, cy + 1.25 * r], [cx - r, cy + 0.2 * r]];
  const col = { marshal: '#e8b030', red: '#c8282e', blue: '#2a4a9a', yellow: '#e8b030' }[kind] || '#888';
  p.poly(sh, col, (big ? 5 : 3) * u);
  p.clip(sh, () => {
    if (kind === 'marshal') { p.poly([[cx - r, cy - r], [cx, cy - r], [cx, cy + 1.3 * r], [cx - r, cy + 1.3 * r]], '#2f7a3a', 0);
      p.ell(cx, cy - 0.05 * r, 0.32 * r, 0.42 * r, '#c8282e', 2 * u); p.ell(cx + 0.05 * r, cy - 0.5 * r, 0.22 * r, 0.2 * r, '#c8282e', 2 * u);
      p.stroke([[cx - 0.2 * r, cy + 0.3 * r], [cx - 0.35 * r, cy + 0.65 * r]], 5 * u, '#c8282e'); p.stroke([[cx + 0.2 * r, cy + 0.3 * r], [cx + 0.32 * r, cy + 0.65 * r]], 5 * u, '#c8282e');
      p.stroke([[cx + 0.25 * r, cy - 0.2 * r], [cx + 0.55 * r, cy - 0.55 * r]], 5 * u, '#c8282e'); }
    else if (kind === 'red') p.poly([[cx - r, cy - 0.15 * r], [cx + r, cy - 0.15 * r], [cx + r, cy + 0.2 * r], [cx - r, cy + 0.2 * r]], '#f4f0e6', 0);
    else if (kind === 'blue') p.poly([[cx - 0.18 * r, cy - r], [cx + 0.18 * r, cy - r], [cx + 0.18 * r, cy + 1.3 * r], [cx - 0.18 * r, cy + 1.3 * r]], '#f0c030', 0);
    else p.poly([[cx - r, cy - r], [cx + r, cy + 0.6 * r], [cx + r, cy + 1.0 * r], [cx - r, cy - 0.6 * r]], '#2a2024', 0);
  });
  p.poly(sh, null, (big ? 5 : 3) * u);
};
/** flat-topped great helm covering the head; dent 0..1 squashes the top and dents it */
export const drawGreatHelm = (p, G, col, dent = 0) => {
  const u = G.u, cx = 300, a = G.a * 1.02, top = G.hc - G.b * (1.08 - 0.55 * dent), bot = G.hc + G.b * 1.02, bul = 1 + 0.12 * dent;
  const tilt = 14 * u * dent;
  const pts = [[cx - a * bul, bot], [cx - a * bul * 1.02, G.hc], [cx - a * 0.98, top + tilt], [cx - a * 0.3, top + tilt * 0.4 + 10 * u * dent], [cx + a * 0.2, top + 16 * u * dent], [cx + a * 0.98, top - tilt * 0.3], [cx + a * bul * 1.02, G.hc], [cx + a * bul, bot]];
  p.poly(pts, col, 4.5 * u);
  p.arc(cx - 0.45 * a, G.hc - 0.2 * G.b, 0.25 * a, 0.5 * G.b, 200, 280, 4 * u, '#eef2f6');
  const sy = G.hc - 0.18 * G.b + 6 * u * dent;
  p.poly([[cx - 0.82 * a, sy - 5 * u], [cx + 0.82 * a, sy - 5 * u + 4 * u * dent], [cx + 0.82 * a, sy + 6 * u + 4 * u * dent], [cx - 0.82 * a, sy + 6 * u]], '#1a1620', 0);
  p.stroke([[cx, sy + 8 * u], [cx, bot - 6 * u]], 7 * u, shade(col, 0.78));
  for (const dx of [-0.5, -0.32, 0.32, 0.5]) for (const dy of [0.35, 0.55]) p.dot(cx + dx * a, G.hc + dy * G.b, 3 * u, '#1a1620');
  if (dent > 0.05) for (const [x0, y0] of [[-0.2, 0.1], [0.35, 0.02]]) p.stroke([[cx + x0 * a, top + 20 * u * dent + y0 * G.b], [cx + (x0 + 0.12) * a, top + 34 * u * dent + y0 * G.b]], 3 * u, shade(col, 0.6));
};
/** giant pike held across the body */
export const drawPike = (p, cx, cy, u, wig = 0) => {
  const L = 130 * u, w = Math.sin(wig * 6.28) * 10 * u;
  p.poly([[cx + L - 4 * u, cy + w], [cx + L + 34 * u, cy - 26 * u + w * 1.4], [cx + L + 26 * u, cy + w], [cx + L + 34 * u, cy + 26 * u + w * 1.4]], '#4a6a2a', 3.5 * u);
  p.ell(cx, cy, L, 26 * u, '#7a9a3a', 4 * u);
  p.clip([[cx - L, cy - 30 * u], [cx + L, cy - 30 * u], [cx + L, cy + 30 * u], [cx - L, cy + 30 * u]], () => { p.ell(cx, cy + 14 * u, L * 0.95, 12 * u, '#e8e0a8', 0); for (let i = 0; i < 9; i++) p.ell(cx - L * 0.7 + i * 0.18 * L, cy - 8 * u + (i % 2) * 6 * u, 7 * u, 5 * u, '#d8e070', 0); });
  p.ell(cx, cy, L, 26 * u, null, 4 * u);
  p.poly([[cx - L + 8 * u, cy - 10 * u], [cx - L - 40 * u, cy - 4 * u], [cx - L - 38 * u, cy + 8 * u], [cx - L + 8 * u, cy + 12 * u]], '#8aaa4a', 3.5 * u);
  p.stroke([[cx - L - 38 * u, cy + 3 * u], [cx - L + 2 * u, cy + 4 * u]], 2.5 * u);
  p.ell(cx - L + 18 * u, cy - 8 * u, 7 * u, 7 * u, '#ffffff', 2.5 * u); p.dot(cx - L + 16 * u, cy - 8 * u, 3.5 * u);
  p.poly([[cx - 10 * u, cy - 24 * u], [cx + 30 * u, cy - 40 * u], [cx + 40 * u, cy - 22 * u]], '#4a6a2a', 3 * u);
};
/** the helm alone, flying off (300 x 300); a.o.dent */
export const drawHelmFx = (p, t, a = {}) => { const G = { u: 1.3, a: 110, b: 110, hc: 150 }; p.g.save(); p.g.translate(-150, 0); drawGreatHelm(p, G, '#b8bec8', (a.o && a.o.dent) || 1); p.g.restore(); };
/** comic word burst (500 x 300): a.o.txt */
export const drawWord = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const o = a.o || {};
  g.save(); g.translate(250, 150); g.rotate(-0.12); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-250, -150);
  const pts = []; for (let i = 0; i < 24; i++) { const an = i / 24 * 6.283, r = i % 2 ? 110 : 145; pts.push([250 + Math.cos(an) * r * 1.6, 150 + Math.sin(an) * r * 0.9]); }
  p.poly(pts, o.bg || '#ffe27a', 7);
  g.font = '900 88px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(o.txt || 'CLANG!', 250, 156); g.fillStyle = o.fg || '#c8282e'; g.fillText(o.txt || 'CLANG!', 250, 156); g.restore(); };
/** big question mark, 240 x 300 */
export const drawQ = (p, t) => { const g = p.g, k = Math.max(0, Math.min(1, t)); if (k <= 0) return; g.save(); g.translate(120, 150); g.scale(k, k); g.translate(-120, -150);
  g.font = '900 250px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText('?', 120, 160); g.fillStyle = '#f8d040'; g.fillText('?', 120, 160); g.restore(); };
/** the pike alone (600 x 260) */
export const drawPikeFx = (p, t, a = {}) => drawPike(p, 300, 130, 1.6, (a.o && a.o.wig) || 0);
