// Cast for "The Man Who Bought Stonehenge" (Cecil Chubb, Salisbury 1915 / 1918). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  chas: { jacket: '#5a6a7a', pants: '#3a4250', boots: INK, hat: 'cap', cap: '#3a4a5a', skin: SKINS[1], buttons: '#c8ccd4', moustache: '#6a4a30' },
  patti: { jacket: '#e87a9a', pants: '#3a3040', boots: '#2a1e16', hat: 'hair', hair: '#8a5a2a', dress: '#e87a9a', skin: SKINS[0] },
  sec: { jacket: '#7a6a9a', pants: '#3a3040', boots: '#2a1e16', hat: 'hair', hair: '#5a3a2a', dress: '#8a7aaa', skin: SKINS[1], glasses: true },
  k1: { jacket: '#4a6a8a', pants: '#2e3240', boots: INK, hat: 'hair', hair: '#8a7a6a', skin: SKINS[0] },
  k2: { jacket: '#b85a5a', pants: '#3a3040', boots: '#2a1e16', hat: 'hair', hair: '#7a4a2a', dress: '#c86a6a', skin: SKINS[0] },
  k3: { jacket: '#5a8a5a', pants: '#2e3240', boots: INK, hat: 'hair', hair: '#4a3a2e', skin: SKINS[1], moustache: '#4a3a2e' },
  k4: { jacket: '#c8963a', pants: '#3a3040', boots: '#2a1e16', hat: 'hair', hair: '#b8a898', dress: '#d8a64a', skin: SKINS[1], glasses: true },
  k5: { jacket: '#6a5a8a', pants: '#2e3240', boots: INK, hat: 'hair', hair: '#2a2024', skin: SKINS[2] },
};

/** opts: bodyFront opts + {point, cheer, raise (right hand up, bid), shrug, gavel, scroll, catalogue} */
const drawPersonBase = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 60 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // raised right hand (k 0 hanging .. 1 straight up), the hand stays well inside the card
  const rx = 300 + 1.2 * tw, ry = (k) => sy + 0.55 * G.HH - 1.25 * G.HH * k;
  if (opts.raise !== undefined) { const k = opts.raise; extra.armsR = [sR, [300 + 1.45 * tw, sy + 0.2 * G.HH - 0.5 * G.HH * k], [300 + 1.6 * tw, sy + 0.55 * G.HH - 1.85 * G.HH * k]]; }
  if (opts.catalogue !== undefined) { const k = opts.catalogue; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.55 * G.HH * k], [rx, ry(k)]]; }
  if (opts.gavel !== undefined) { const k = opts.gavel; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 10 * u, sy - 0.15 * G.HH - 0.45 * G.HH * k]]; }
  // rolled deed held in front of the chest with both hands
  if (opts.scroll) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.35 * tw, sy + 0.55 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.35 * tw, sy + 0.55 * G.HH]]; }
  if (opts.skis !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH], [300 + 1.3 * tw, sy + 0.55 * G.HH]];
  if (opts.write !== undefined) { const k = opts.write; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.4 * G.HH], [300 + 0.7 * tw + 14 * u * k, sy + 0.72 * G.HH + 4 * u * k]]; }
  if (opts.book) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.45 * tw, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.45 * tw, sy + 0.5 * G.HH]]; }
  if (opts.shh) extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.35 * G.HH], [300 + 0.22 * G.a, G.hc + 0.5 * G.b]];
  if (opts.mic !== undefined) { const k = opts.mic; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH], [300 + 0.75 * tw + 10 * u * k, sy + 0.05 * G.HH]]; }
  if (opts.case) extra.armsL = [sL, [300 - 1.12 * tw, sy + 0.45 * G.HH], [300 - 1.05 * tw, sy + 0.9 * G.HH]];
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.4 * G.HH], [300 - 0.55 * tw, sy + 0.25 * G.HH - 0.1 * G.HH * k]]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.glasses) { const gy = G.hc - 0.02 * G.b;
    for (const s of [-1, 1]) p.ell(300 + s * 0.36 * G.a, gy, 0.26 * G.a, 0.24 * G.a, null, 3.2 * u);
    p.stroke([[300 - 0.1 * G.a, gy], [300 + 0.1 * G.a, gy]], 3 * u); }
  if (opts.skis !== undefined) { const hx = 300 + 1.3 * tw, hy = sy + 0.55 * G.HH, top = Math.max(60, hy - 1.15 * G.HH), bot = Math.min(965, hy + 0.85 * G.HH);
    for (const dx of [-9, 9]) { const x = hx + dx * u; p.poly([[x - 6 * u, top + 14 * u], [x, top], [x + 6 * u, top + 14 * u], [x + 6 * u, bot], [x - 6 * u, bot]], '#c8323a', 2.5 * u); }
    for (const dx of [-26, 26]) p.stroke([[hx + dx * u * 0.5, top + 30 * u], [hx + dx * u * 0.9, bot - 4 * u]], 2.6 * u, '#5a5a62');
    p.ell(hx, hy, 9 * u, 9 * u, o.skin ?? SKINS[0], 2.5 * u); }
  if (opts.write !== undefined) { const k = opts.write, hx = 300 + 0.7 * tw + 14 * u * k, hy = sy + 0.72 * G.HH + 4 * u * k;
    p.stroke([[hx, hy], [hx + 10 * u, hy - 30 * u]], 3 * u, '#2a2a3a'); }
  if (opts.book) { const hx = 300, hy = sy + 0.5 * G.HH, w = 0.62 * tw, h = 0.4 * G.HH;
    p.poly([[hx - w, hy - h], [hx + w, hy - h], [hx + w, hy + h * 0.6], [hx - w, hy + h * 0.6]], '#7a4a2a', 3 * u);
    p.poly([[hx - w * 0.6, hy - h * 0.6], [hx + w * 0.6, hy - h * 0.6], [hx + w * 0.6, hy - h * 0.1], [hx - w * 0.6, hy - h * 0.1]], '#f4ecd4', 2 * u);
    for (const s of [-1, 1]) p.ell(hx + s * w, hy, 8 * u, 8 * u, o.skin ?? SKINS[0], 2.5 * u); }
  if (opts.shh) { const fx = 300 + 0.22 * G.a, fy = G.hc + 0.5 * G.b; p.stroke([[fx, fy + 6 * u], [fx, fy - 16 * u]], 4.5 * u, o.skin ?? SKINS[0]); p.stroke([[fx, fy + 6 * u], [fx, fy - 16 * u]], 1.4 * u); }
  if (opts.mic !== undefined) { const k = opts.mic, hx = 300 + 0.75 * tw + 10 * u * k, hy = sy + 0.05 * G.HH;
    p.stroke([[hx, hy + 6 * u], [hx - 4 * u, hy - 30 * u]], 5 * u, '#2a2a30'); p.ell(hx - 5 * u, hy - 38 * u, 10 * u, 11 * u, '#5a5a62', 2.5 * u);
    p.stroke([[hx, hy + 8 * u], [hx + 30 * u, hy + 60 * u], [hx + 20 * u, hy + 120 * u]], 1.6 * u, '#2a2a30'); }
  if (opts.case) { const hx = 300 - 1.05 * tw, hy = sy + 0.9 * G.HH;
    p.poly([[hx - 34 * u, hy + 6 * u], [hx + 34 * u, hy + 6 * u], [hx + 34 * u, hy + 56 * u], [hx - 34 * u, hy + 56 * u]], '#8a5a2a', 3 * u);
    p.stroke([[hx - 10 * u, hy + 6 * u], [hx - 8 * u, hy - 4 * u], [hx + 8 * u, hy - 4 * u], [hx + 10 * u, hy + 6 * u]], 2.5 * u);
    p.stroke([[hx - 34 * u, hy + 30 * u], [hx + 34 * u, hy + 30 * u]], 2 * u, '#5a3a1a'); }
  if (opts.tag) { const x = 300 + 0.1 * tw, y = sy + 0.22 * G.HH; p.stroke([[x - 16 * u, y - 16 * u], [x, y + 4 * u], [x + 16 * u, y - 16 * u]], 1.6 * u);
    p.poly([[x - 30 * u, y + 2 * u], [x + 30 * u, y + 2 * u], [x + 30 * u, y + 34 * u], [x - 30 * u, y + 34 * u]], '#f4ecd4', 2.5 * u);
    p.g.fillStyle = INK; p.g.font = `900 ${17 * u}px Arial`; p.g.textAlign = 'center'; p.g.textBaseline = 'middle'; p.g.fillText(String(opts.tag), x, y + 19 * u); }
  if (o.monocle) { const ex = 300 + 13 * G.u, ey = G.hc; p.ell(ex, ey, 9 * u, 9 * u, null, 2.5 * u); p.stroke([[ex + 6 * u, ey + 7 * u], [ex + 14 * u, ey + 40 * u], [ex + 8 * u, ey + 70 * u]], 1.4 * u, '#c8a040'); }
  if (opts.gavel !== undefined) { const k = opts.gavel, hx = 300 + 1.3 * tw + 10 * u, hy = sy - 0.15 * G.HH - 0.45 * G.HH * k;
    p.stroke([[hx, hy + 6 * u], [hx + 8 * u, hy - 34 * u]], 4 * u, '#7a4b2a');
    p.poly([[hx - 10 * u, hy - 50 * u], [hx + 30 * u, hy - 42 * u], [hx + 27 * u, hy - 24 * u], [hx - 13 * u, hy - 32 * u]], '#8a5a30', 2 * u); }
  if (opts.catalogue !== undefined) { const hx = rx, hy = ry(opts.catalogue);
    p.poly([[hx - 22 * u, hy - 34 * u], [hx + 22 * u, hy - 32 * u], [hx + 20 * u, hy + 6 * u], [hx - 23 * u, hy + 4 * u]], '#f4efe0', 2.5 * u);
    for (let i = 0; i < 3; i++) p.stroke([[hx - 14 * u, hy - 24 * u + i * 9 * u], [hx + 13 * u, hy - 23 * u + i * 9 * u]], 1.5 * u, '#8a8a96'); }
  if (opts.scroll) { const hx = 300, hy = sy + 0.55 * G.HH;
    p.poly([[hx - 0.55 * tw, hy - 14 * u], [hx + 0.55 * tw, hy - 14 * u], [hx + 0.55 * tw, hy + 14 * u], [hx - 0.55 * tw, hy + 14 * u]], '#f4ecd4', 3 * u);
    for (const s of [-1, 1]) p.ell(hx + s * 0.55 * tw, hy, 7 * u, 15 * u, '#e8dcb8', 3 * u);
    p.ell(hx, hy + 14 * u, 9 * u, 9 * u, '#b82a2a', 2 * u); p.stroke([[hx - 4 * u, hy + 22 * u], [hx - 8 * u, hy + 34 * u]], 3 * u, '#b82a2a'); p.stroke([[hx + 4 * u, hy + 22 * u], [hx + 8 * u, hy + 34 * u]], 3 * u, '#b82a2a'); }
};

const T = (g, txt, x, y, px, col = INK, font = '"Arial Black", Arial, sans-serif') => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${px}px ${font}`; g.fillText(txt, x, y); };

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.o.lines, a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HELLO!'];
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 280, 135, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  const fs = o.fs || (lines.length > 1 ? 66 : 110);
  lines.forEach((L, i) => T(g, L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1, fs));
  g.restore();
};
/** thought bubble with a dining chair, 500 x 420 */
export const drawThoughtChair = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(70, 385, 16, 14, '#ffffff', 5); p.ell(110, 345, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 210, 150, '#ffffff', 8);
  const wd = '#8a5a30', dk = '#5a3a1e';
  for (const x of [215, 325]) p.poly([[x - 7, 70], [x + 7, 70], [x + 7, 250], [x - 7, 250]], wd, 4);
  p.poly([[215, 70], [325, 70], [325, 92], [215, 92]], wd, 4); p.poly([[215, 120], [325, 120], [325, 136], [215, 136]], wd, 4);
  p.poly([[195, 168], [345, 168], [355, 190], [185, 190]], '#b84a3a', 5);
  for (const x of [195, 345]) p.poly([[x - 7, 190], [x + 7, 190], [x + 9, 268], [x - 5, 268]], dk, 4);
  g.restore();
};
/** tear-off calendar sheet with a year, 360 x 300 */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  T(g, String((a.o && a.o.year) || 1915), 180, 198, 96); };
/** price sign, 500 x 260: a.o.text */
export const drawPrice = (p, t, a = {}) => { const g = p.g; p.poly([[20, 30], [480, 20], [470, 240], [30, 232]], '#f8e8a0', 8); p.poly([[40, 48], [460, 40], [452, 222], [48, 216]], null, 3);
  T(g, (a.o && a.o.text) || '£6,600', 250, 132, 104, '#2a1e18', 'Georgia, serif'); };
/** hanging SOLD tag, 400 x 300 */
export const drawTag = (p, t, a = {}) => { const g = p.g; g.save(); g.translate(200, 40); g.rotate(((a.rot || 0) * Math.PI) / 180); g.translate(-200, -40);
  p.stroke([[200, 20], [200, 70]], 5); p.ell(200, 20, 10, 10, '#d8c070', 4);
  p.poly([[60, 90], [200, 62], [340, 90], [340, 270], [60, 270]], '#f4ecd4', 8); p.ell(200, 100, 12, 12, '#ffffff', 4);
  T(g, (a.o && a.o.text) || 'SOLD', 200, 190, 92, '#c8282e'); g.restore(); };
/** red ribbon banner with text, 800 x 260 */
export const drawBanner = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(400, 130); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-400, -130);
  for (const s of [-1, 1]) p.poly([[400 + s * 300, 100], [400 + s * 390, 100], [400 + s * 350, 150], [400 + s * 390, 200], [400 + s * 300, 200]], '#9a2228', 7);
  p.poly([[100, 70], [700, 70], [700, 190], [100, 190]], '#c8323a', 8);
  const txt = (a.o && a.o.text) || 'SIR CECIL'; T(g, txt, 400, 132, txt.length > 10 ? 60 : 78, '#fff4d0');
  g.restore(); };
/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 16 * (1 - k) + 4;
  if (k > 0.85) continue; p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 2 + 2 * (1 - k)); } };
/** confetti, 400 x 400 */
export const drawConfetti = (p, t, a = {}) => { const g = p.g, s = a.seed || 0; const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 18; i++) { const x = 30 + R(i) * 340, y = 30 + ((R(i + 50) * 340 + t * 300) % 340), r = 8 + R(i + 9) * 6; g.save(); g.translate(x, y); g.rotate(R(i + 3) * 6 + t * 8);
    g.fillStyle = ['#e8c040', '#c8323a', '#3a8ad8', '#f4f0e8'][i % 4]; g.fillRect(-r, -r * 0.45, 2 * r, 0.9 * r); g.restore(); } };

export const newPen = (g) => new Pen(g);

/** thought bubble with snowy peaks and crossed skis, 500 x 420 */
export const drawThoughtSki = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -200);
  p.ell(70, 385, 16, 14, '#ffffff', 5); p.ell(110, 345, 24, 20, '#ffffff', 5);
  p.ell(270, 170, 210, 150, '#ffffff', 8);
  p.poly([[110, 260], [210, 90], [270, 180], [330, 60], [440, 260]], '#8aa8c8', 5);
  p.poly([[180, 140], [210, 90], [240, 140], [222, 132], [210, 146], [196, 132]], '#ffffff', 3);
  p.poly([[300, 110], [330, 60], [362, 112], [340, 104], [330, 118], [316, 104]], '#ffffff', 3);
  p.stroke([[180, 280], [350, 200]], 13, '#c8323a'); p.stroke([[196, 300], [366, 220]], 13, '#c8323a');
  g.restore();
};
/** big red stamp X (300 x 300) */
export const drawStampX = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k); g.translate(-150, -150); p.stroke([[50, 50], [250, 250]], 44, '#c8282e'); p.stroke([[250, 50], [50, 250]], 44, '#c8282e'); g.restore(); };
/** snow flakes, 600 x 600 */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) { const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 4;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke(); }
};
/** child photo (polaroid), 300 x 360; a.seed picks hair/shirt colours */
export const drawPhoto = (p, t, a = {}) => { const g = p.g, s = a.seed || 0;
  const hair = ['#6a4024', '#c88a3a', '#2a1e18', '#8a5a2a', '#3a2418'][s % 5], shirt = ['#4a6a8a', '#c84a4a', '#5a8a5a', '#8a5a3a', '#7a5a9a'][s % 5];
  p.poly([[20, 20], [280, 20], [280, 340], [20, 340]], '#fbf6ea', 6); p.poly([[45, 45], [255, 45], [255, 270], [45, 270]], '#c8d0d8', 3);
  p.poly([[90, 270], [210, 270], [200, 200], [100, 200]], shirt, 4); p.ell(150, 150, 52, 56, '#ffe2c2', 4);
  p.poly([[96, 140], [110, 96], [150, 86], [192, 98], [206, 142], [184, 118], [150, 112], [118, 120]], hair, 4);
  p.ell(132, 150, 5, 7, INK, 0); p.ell(168, 150, 5, 7, INK, 0); p.arc(150, 172, 14, 8, 20, 160, 4);
  p.ell(150, 30, 10, 10, '#c8323a', 3); T(g, String(100 + s * 37), 150, 308, 36); };
/** count sign, 600 x 320; a.txt "669|CHILDREN" */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.txt || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#2a4a6a', 6);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 120px "Arial Black", Arial, sans-serif'; g.fillText(l1, 300, 160);
  g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillStyle = '#8a3a1a'; g.fillText(l2 || '', 300, 252);
  g.restore();
};
/** open scrapbook with photos and a name list, 600 x 420 */
export const drawScrap = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(300, 210); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -210);
  p.poly([[20, 40], [580, 40], [580, 390], [20, 390]], '#7a4a2a', 7);
  p.poly([[40, 56], [296, 60], [296, 376], [40, 372]], '#f6efdc', 4); p.poly([[304, 60], [560, 56], [560, 372], [304, 376]], '#f6efdc', 4);
  for (let i = 0; i < 4; i++) { const x = 70 + (i % 2) * 112, y = 82 + Math.floor(i / 2) * 140, hair = ['#6a4024', '#c88a3a', '#2a1e18', '#8a5a2a'][i];
    p.poly([[x, y], [x + 96, y], [x + 96, y + 118], [x, y + 118]], '#ffffff', 3); p.poly([[x + 8, y + 8], [x + 88, y + 8], [x + 88, y + 90], [x + 8, y + 90]], '#c8d0d8', 0);
    p.ell(x + 48, y + 52, 20, 22, '#ffe2c2', 3); p.poly([[x + 28, y + 46], [x + 34, y + 28], [x + 62, y + 28], [x + 68, y + 46]], hair, 3); p.poly([[x + 26, y + 90], [x + 70, y + 90], [x + 64, y + 76], [x + 32, y + 76]], '#5a7a9a', 2); }
  for (let i = 0; i < 9; i++) { const y = 92 + i * 30; p.stroke([[330, y], [330 + 150 + 60 * Math.sin(i * 2.3), y]], 5, '#7a7a8a'); p.ell(540, y, 6, 6, '#2a4a6a', 0); }
  T(g, 'LIST', 432, 76, 22, '#8a3a1a');
  g.restore(); };
/** heart, 200 x 200 */
export const drawHeart = (p) => { p.poly([[100, 175], [30, 105], [22, 62], [52, 32], [88, 40], [100, 62], [112, 40], [148, 32], [178, 62], [170, 105]], '#e8404a', 6); p.ell(64, 70, 12, 8, '#ff9aa0', 0); };
/** locomotive steam puff, 300 x 300 */
export const drawSteam = (p, t) => { const k = Math.min(1, Math.max(0, t)); const r = 50 + 70 * k; p.g.globalAlpha = 1; p.ell(150, 150, r, r * 0.8, '#f4f4f0', 5); p.ell(150 - r * 0.5, 160, r * 0.6, r * 0.5, '#e8e8e4', 4); };

/** small handbag drawn at (x, y) = handle top; dusty: grey film + cobweb */
export const bag = (p, x, y, s, dusty = false, open = false) => {
  const col = dusty ? '#9a8a7a' : '#c8505a';
  p.arc(x, y + 10 * s, 18 * s, 16 * s, 180, 360, 4 * s, INK);
  p.poly([[x - 32 * s, y + 10 * s], [x + 32 * s, y + 10 * s], [x + 38 * s, y + 56 * s], [x - 38 * s, y + 56 * s]], col, 3 * s);
  p.poly([[x - 32 * s, y + 10 * s], [x + 32 * s, y + 10 * s], [x + 30 * s, y + 24 * s], [x - 30 * s, y + 24 * s]], dusty ? '#8a7a6a' : '#a83a46', 2 * s);
  p.ell(x, y + 24 * s, 5 * s, 5 * s, '#d8b84a', 2 * s);
  if (dusty) { p.g.fillStyle = 'rgba(220,220,210,.55)'; for (let i = 0; i < 9; i++) p.g.fillRect(x - 30 * s + i * 7 * s, y + 30 * s + (i % 3) * 6 * s, 4 * s, 2 * s);
    p.stroke([[x + 20 * s, y + 12 * s], [x + 36 * s, y + 40 * s]], 1 * s, '#e8e8e0'); p.stroke([[x + 26 * s, y + 12 * s], [x + 38 * s, y + 28 * s]], 1 * s, '#e8e8e0'); }
};
const penny = (p, x, y, s) => { p.ell(x, y, 13 * s, 13 * s, '#c8783a', 3 * s); p.ell(x, y, 8 * s, 8 * s, null, 1.5 * s); };
/** extra opts: purseUp 0..1 (purse held up in front, right hand), purseSide (purse hanging from right hand), tool 0..1 (screwdriver, reaching right),
 *  coin 0..1 (penny raised in right hand), purseDust (bool) */
export const drawPerson = (p, o, opts = {}) => {
  const o2 = { ...opts };
  { const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand'), sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
    if (opts.purseUp !== undefined) { const k = opts.purseUp; o2.armsR = [[300 + 0.85 * tw, sy], [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.55 * G.HH * k], [300 + 1.2 * tw, sy + 0.55 * G.HH - 1.25 * G.HH * k]]; } }
  if (opts.coin !== undefined) o2.raise = opts.coin * 0.75;
  if (opts.tool !== undefined) o2.point = opts.tool;
  if (opts.purseSide) o2.armsR = undefined;
  drawPersonBase(p, o, o2);
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  if (opts.purseUp !== undefined) { const k = opts.purseUp, hx = 300 + 1.2 * tw, hy = sy + 0.55 * G.HH - 1.25 * G.HH * k; bag(p, hx, hy + 10 * u, u * 1.6, !!opts.purseDust); p.ell(hx, hy, 9 * u, 9 * u, o.skin, 2.5 * u); }
  if (opts.coin !== undefined) { const k = opts.coin * 0.75, hx = 300 + 1.6 * tw, hy = sy + 0.55 * G.HH - 1.85 * G.HH * k; penny(p, hx, hy - 16 * u, u * 1.1); p.ell(hx, hy, 9 * u, 9 * u, o.skin, 2.5 * u); }
  if (opts.purseSide) { const hx = 300 + 1.05 * tw, hy = sy + 0.9 * G.HH; bag(p, hx, hy, u * 0.95, false); }
  if (opts.tool !== undefined) { const k = opts.tool, hx = 300 + 1.3 * tw + 60 * u * k, hy = sy + 0.35 * G.HH - 0.6 * G.HH * k;
    p.stroke([[hx, hy], [hx + 30 * u, hy - 14 * u]], 3 * u, '#9aa0a8'); p.poly([[hx - 8 * u, hy - 5 * u], [hx + 6 * u, hy - 11 * u], [hx + 10 * u, hy - 2 * u], [hx - 4 * u, hy + 4 * u]], '#d8a03a', 2 * u); }
};

/** purse fx 600x600: a.k.open 0..1, dusty */
export const drawPurse = (p, t, a = {}) => { const k = a.k || {}, g = p.g; g.save(); g.translate(300, 330); const s = 4.2; g.translate(-300, -330);
  bag(p, 300, 120, s, !!k.dusty); g.restore(); };
/** lipstick 300x300 */
export const drawLipstick = (p) => { p.poly([[110, 160], [190, 160], [190, 270], [110, 270]], '#d8b84a', 6); p.poly([[120, 90], [180, 90], [180, 160], [120, 160]], '#c8c8d0', 5);
  p.poly([[128, 90], [128, 40], [172, 20], [172, 90]], '#d8283a', 5); };
/** comb 400x200 */
export const drawComb = (p) => { p.poly([[30, 50], [370, 50], [370, 90], [30, 90]], '#3a3a44', 5); for (let x = 44; x < 360; x += 18) p.poly([[x, 90], [x + 9, 90], [x + 9, 160], [x, 160]], '#3a3a44', 3); };
/** coins card 500x300: 26 cents */
export const drawCents = (p) => { for (const [x, y, r] of [[120, 150, 70], [250, 120, 56], [360, 170, 64]]) { p.ell(x, y, r, r, '#c8783a', 6); p.ell(x, y, r * 0.65, r * 0.65, null, 3); }
  p.ell(250, 120, 56, 56, '#c8ccd4', 6); p.ell(250, 120, 36, 36, null, 3); const g = p.g; T(g, '26¢', 250, 262, 64, '#2a1e18'); };
/** snapshot photo with a dog or friends, 300x360; a.seed 0 dog, 1 friends */
export const drawSnap = (p, t, a = {}) => { const g = p.g; p.poly([[20, 20], [280, 20], [280, 340], [20, 340]], '#fbf6ea', 6); p.poly([[45, 45], [255, 45], [255, 270], [45, 270]], '#b8b8b0', 3);
  if ((a.seed || 0) === 0) { p.ell(150, 210, 70, 44, '#5a5a58', 4); p.ell(110, 150, 40, 36, '#5a5a58', 4); p.ell(78, 150, 12, 26, '#3a3a38', 3, 0, 360, 0.4); p.ell(140, 146, 12, 26, '#3a3a38', 3, 0, 360, -0.4); p.ell(98, 146, 5, 5, INK, 0); p.ell(78, 160, 7, 6, INK, 0); }
  else { for (const [x, h] of [[105, '#3a2a24'], [195, '#8a6a3a']]) { p.poly([[x - 36, 270], [x + 36, 270], [x + 30, 210], [x - 30, 210]], '#7a7a82', 3); p.ell(x, 170, 34, 38, '#d8d0c8', 3); p.poly([[x - 36, 162], [x - 24, 128], [x + 24, 128], [x + 36, 162]], h === '#3a2a24' ? '#4a4a48' : '#8a8a80', 3); p.arc(x, 186, 10, 6, 20, 160, 3); } }
  T(g, '1957', 150, 308, 36); };
/** big wheat penny, 400x400 */
export const drawPenny = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(200, 200); g.scale(0.3 + 0.7 * Math.min(1.2, k), 0.3 + 0.7 * Math.min(1.2, k)); g.translate(-200, -200);
  p.ell(200, 200, 170, 170, '#c8783a', 9); p.ell(200, 200, 140, 140, null, 4); p.ell(150, 140, 40, 26, '#e8a060', 0);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y = 300 - i * 30; p.ell(200 + s * 95, y, 12, 20, '#a85a2a', 3, 0, 360, s * 0.5); }
  T(g, '1¢', 200, 210, 110, '#6a3412'); g.restore(); };
/** dust motes 600x600 */
export const drawDust = (p, t, a = {}) => { const g = p.g, s = a.seed || 0; const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 10; i++) { const x = 30 + R(i) * 540, y = 30 + ((R(i + 50) * 540 + t * 80) % 540), r = 1.5 + R(i + 99) * 2; g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#f8f0d8'; g.fill(); } };
