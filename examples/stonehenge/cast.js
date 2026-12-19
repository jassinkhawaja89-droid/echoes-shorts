// Cast for "The Man Who Bought Stonehenge" (Cecil Chubb, Salisbury 1915 / 1918). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  chubb: { jacket: '#4a4c5e', pants: '#3a3c48', boots: INK, hat: 'bowler', cap: '#2a2624', buttons: '#c8ccd4', skin: SKINS[1], moustache: '#4a3020' },
  chubbSir: { jacket: '#4a4c5e', pants: '#3a3c48', boots: INK, hat: 'bowler', cap: '#2a2624', buttons: '#e8c45a', skin: SKINS[1], moustache: '#4a3020', sash: '#c0353a' },
  kid: { jacket: '#6a8a4a', pants: '#5a4a3a', boots: '#3a2a1e', hat: 'cap', cap: '#7a5a3a', build: 'kid', skin: SKINS[1] },
  fred: { jacket: '#8a5a32', pants: '#4a3a2e', boots: '#3a2a1e', hat: 'hair', hair: '#6a5a4a', buttons: '#d8c090', skin: SKINS[0], moustache: '#6a5a4a', build: 'stout' },
  mary: { jacket: '#7a4a6a', pants: '#3a3040', boots: '#2a1e16', hat: 'hair', hair: '#6a4028', dress: '#8a5a7a', skin: SKINS[0] },
  auct: { jacket: '#1e2230', pants: '#1e2230', boots: INK, hat: 'hair', hair: '#d8d4d0', buttons: '#f0ece4', skin: SKINS[1], moustache: '#d8d4d0', build: 'stout' },
  mono: { jacket: '#5a3a3a', pants: '#2a2a32', boots: INK, hat: 'tophat', buttons: '#e8c45a', skin: SKINS[2], moustache: '#2a201a', monocle: true },
  bid1: { jacket: '#5a6a4a', pants: '#3a3a3a', boots: INK, hat: 'boater', cap: '#e8d08a', skin: SKINS[0] },
  bid2: { jacket: '#6a5040', pants: '#3a3a40', boots: INK, hat: 'bowler', cap: '#4a3a2a', skin: SKINS[3], moustache: '#2a201a' },
  bid3: { jacket: '#3a4a6a', pants: '#2a2e3a', boots: INK, hat: 'hair', hair: '#3a2a1e', dress: '#4a5a7a', skin: SKINS[1] },
  official: { jacket: '#1e1e26', pants: '#1e1e26', boots: INK, hat: 'tophat', buttons: '#e8c45a', skin: SKINS[0], moustache: '#8a8a8a', build: 'stout' },
  farmer: { jacket: '#8a7a4a', pants: '#4a4a3a', boots: '#3a2a1e', hat: 'cap', cap: '#5a5a40', skin: SKINS[1] },
  wife2: { jacket: '#5a7a8a', pants: '#3a3040', boots: '#2a1e16', hat: 'bonnet', dress: '#6a8a9a', skin: SKINS[0] },
  farmer2: { jacket: '#6a4a3a', pants: '#3a3a3a', boots: '#3a2a1e', hat: 'slouch', cap: '#5a4430', skin: SKINS[3], moustache: '#2a201a' },
};

/** opts: bodyFront opts + {point, cheer, raise (right hand up, bid), shrug, gavel, scroll, catalogue} */
export const drawPerson = (p, o, opts = {}) => {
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
  bodyFront(p, o, { ...opts, ...extra });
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
  p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 4); } };
/** confetti, 400 x 400 */
export const drawConfetti = (p, t, a = {}) => { const g = p.g, s = a.seed || 0; const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 18; i++) { const x = 30 + R(i) * 340, y = 30 + ((R(i + 50) * 340 + t * 300) % 340), r = 8 + R(i + 9) * 6; g.save(); g.translate(x, y); g.rotate(R(i + 3) * 6 + t * 8);
    g.fillStyle = ['#e8c040', '#c8323a', '#3a8ad8', '#f4f0e8'][i % 4]; g.fillRect(-r, -r * 0.45, 2 * r, 0.9 * r); g.restore(); } };

export const newPen = (g) => new Pen(g);
