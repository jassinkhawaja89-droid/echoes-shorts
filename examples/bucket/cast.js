// Cast for "The War of the Bucket" (Modena vs Bologna, 1325). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars, fxBurst };

export const OUTFITS = {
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
  bodyFront(p, o, { ...opts, ...extra });
  if (o.cross) { const cy = G.chin + 0.42 * G.HH; p.poly([[300 - 8 * u, cy - 30 * u], [300 + 8 * u, cy - 30 * u], [300 + 8 * u, cy + 30 * u], [300 - 8 * u, cy + 30 * u]], '#c8282e', 1.5 * u); p.poly([[300 - 26 * u, cy - 8 * u], [300 + 26 * u, cy - 8 * u], [300 + 26 * u, cy + 8 * u], [300 - 26 * u, cy + 8 * u]], '#c8282e', 1.5 * u); }
  if (o.ruff) { for (let i = -3; i <= 3; i++) p.ell(300 + i * 16 * u, G.chin + 4 * u, 11 * u, 9 * u, '#f8f4ea', 2 * u); }
  p.rot = opts.headTilt ? [rad(opts.headTilt), 300, G.chin, 0, 0] : null;
  if (o.helm) drawHelm(p, G, o.helm);
  p.rot = null;
  if (bk !== undefined) bucketAt(p, bx, by - 8 * u, 26 * u, u);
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
