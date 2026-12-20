// Cast for "The Great Molasses Flood" (Boston, 1919). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  m1: { jacket: '#3f6fb5', pants: '#3b3f52', boots: '#4a3426', hat: 'tophat', cap: '#2a2a30', buttons: '#d8c890', skin: SKINS[1], moustache: '#4a3426' },
  m2: { jacket: '#7a5a3a', pants: '#4a4038', boots: '#2a1e16', hat: 'cap', cap: '#3a3a44', buttons: '#c8c0b0', skin: SKINS[2], build: 'stout' },
  m3: { jacket: '#5d7a3a', pants: '#3b3f52', boots: '#4a3426', hat: 'slouch', cap: '#4a3a2a', buttons: '#d8c890', skin: SKINS[0] },
  lady: { jacket: '#8c3b4a', dress: '#d9a441', pants: '#3a2a2a', boots: '#2a1e16', hat: 'bonnet', skin: SKINS[0] },
  lady2: { jacket: '#2f5f6a', dress: '#c25a7a', pants: '#3a2a2a', boots: '#2a1e16', hat: 'bonnet', skin: SKINS[3] },
  kid: { jacket: '#c8502e', pants: '#3a4a6a', boots: '#3a2a1e', hat: 'cap', cap: '#2a3a5a', buttons: '#2a2a2a', skin: SKINS[0], build: 'kid' },
  clerk: { jacket: '#4a3a5a', pants: '#e8e0cc', boots: INK, hat: 'hair', hair: '#6a4428', buttons: '#d8c890', skin: SKINS[0] },
  brewer: { jacket: '#ece6d6', pants: '#5a4a3a', boots: '#4a3a2a', hat: 'cap', cap: '#7a3a2a', buttons: '#8a8070', skin: SKINS[1], moustache: '#5a3a22', build: 'stout' },
  brewer2: { jacket: '#e0d4b8', pants: '#3a3a40', boots: '#4a3a2a', hat: 'cap', cap: '#3a5a4a', buttons: '#8a8070', skin: SKINS[2] },
  foreman: { jacket: '#2a2a34', pants: '#3a3a44', boots: INK, hat: 'tophat', cap: '#1e1e24', buttons: '#c8c8d0', skin: SKINS[0], moustache: '#c8c4bc', build: 'stout' },
  owner: { jacket: '#5a1e2e', pants: '#f0ece0', boots: INK, hat: 'tophat', cap: '#1e1e24', buttons: '#e8c45a', sash: '#e8c45a', skin: SKINS[0], moustache: '#6a4428', build: 'stout' },
};

/** opts: bodyFront opts + {point, aim (rifle levelled to screen-right), shrug} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let oo = o;
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.aim !== undefined) {
    oo = { ...o, rifle: false };
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0);
    extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.3 * G.HH], [300 + 1.25 * tw + 20 * u, y]];
    extra.armsL = [sL, [300 - 0.2 * tw, sy + 0.4 * G.HH], [300 + 1.6 * tw + 50 * u, y - 4 * u]];
  }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.present !== undefined) extra.wave = opts.present;
  if (opts.salute !== undefined) { const k = opts.salute; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.25 * G.HH * k], [300 + 1.25 * tw - 0.65 * tw * k, sy + 0.5 * G.HH - 1.15 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.aim !== undefined) { // rifle behind the arms, pointing screen-right
    const y = sy + 0.22 * G.HH - 0.06 * G.HH * (opts.kick || 0), x0 = 300 - 0.3 * tw, x1 = 300 + 1.6 * tw + 150 * u;
    p.band([[x0, y + 10 * u], [300 + 1.3 * tw, y]], '#7a4b2a', 6 * u, 1.5 * u, 'round');
    p.band([[300 + 1.3 * tw, y], [x1, y - 6 * u]], '#8d949c', 2.6 * u, 1.2 * u, 'round');
  }
  if (opts.bucket !== undefined) { extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.45 * G.HH], [300 + 1.25 * tw + 30 * u, sy + 0.62 * G.HH]]; }
  if (opts.brush !== undefined) { const k = opts.brush; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.05 * G.HH], [300 + 1.3 * tw + 26 * u, sy - 0.35 * G.HH + 0.3 * G.HH * k]]; }
  if (opts.paperUp !== undefined) { const k = opts.paperUp; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.25 * G.HH * k], [300 + 1.15 * tw + 10 * u, sy + 0.55 * G.HH - 0.85 * G.HH * k]]; }
  if (opts.capInHand) { extra.armsL = [sL, [300 - 0.9 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  bodyFront(p, oo, { ...opts, ...extra });
  if (opts.bucket !== undefined) { // tin bucket hanging from the right hand, opts.bucket = fill 0..1
    const hx = 300 + 1.25 * tw + 30 * u, hy = sy + 0.62 * G.HH, bw = 26 * u, bh = 34 * u;
    p.stroke([[hx - bw, hy + 14 * u], [hx, hy - 4 * u], [hx + bw, hy + 14 * u]], 2.2 * u, '#5a5a60');
    p.poly([[hx - bw, hy + 14 * u], [hx + bw, hy + 14 * u], [hx + bw * 0.8, hy + 14 * u + bh], [hx - bw * 0.8, hy + 14 * u + bh]], '#a8b0b8', 3 * u);
    p.ell(hx, hy + 14 * u, bw, 7 * u, opts.bucket > 0.3 ? '#5a2e12' : '#6a7078', 3 * u);
    p.dot(hx, hy - 2 * u, 5.5 * u);
  }
  if (opts.brush !== undefined) { const k = opts.brush, hx = 300 + 1.3 * tw + 26 * u, hy = sy - 0.35 * G.HH + 0.3 * G.HH * k;
    p.band([[hx, hy + 6 * u], [hx + 4 * u, hy - 40 * u]], '#a8784a', 4.5 * u, 1.5 * u, 'round');
    p.poly([[hx - 10 * u, hy - 40 * u], [hx + 18 * u, hy - 42 * u], [hx + 20 * u, hy - 64 * u], [hx - 8 * u, hy - 62 * u]], '#6a3a1e', 2.5 * u);
    p.dot(hx, hy, 5.5 * u); }
  if (opts.paperUp !== undefined) { const k = opts.paperUp, hx = 300 + 1.15 * tw + 10 * u, hy = sy + 0.55 * G.HH - 0.85 * G.HH * k;
    p.poly([[hx - 26 * u, hy - 44 * u], [hx + 26 * u, hy - 46 * u], [hx + 28 * u, hy + 10 * u], [hx - 24 * u, hy + 12 * u]], '#f4efe0', 2.5 * u);
    for (let i = 0; i < 4; i++) p.stroke([[hx - 16 * u, hy - 34 * u + i * 10 * u], [hx + 16 * u, hy - 35 * u + i * 10 * u]], 1.8 * u);
    p.ell(hx + 14 * u, hy + 2 * u, 6 * u, 6 * u, '#c8282e', 1.5 * u); p.dot(hx, hy, 5.5 * u); }
  if (opts.capInHand) { const hx = 300 - 0.2 * tw, hy = sy + 0.62 * G.HH; p.ell(hx, hy, 22 * u, 9 * u, '#4a4a52', 2.5 * u); p.ell(hx + 4 * u, hy - 6 * u, 18 * u, 10 * u, '#4a4a52', 2.5 * u, 180, 360); p.dot(hx, hy, 5.5 * u); }
  if (opts.cheer !== undefined && opts.mug) { const k = opts.cheer, hx = 300 + 1.4 * tw + 10 * u, hy = sy - 0.35 * G.HH - 0.35 * G.HH * k; p.poly([[hx - 9 * u, hy - 22 * u], [hx + 9 * u, hy - 22 * u], [hx + 8 * u, hy + 4 * u], [hx - 8 * u, hy + 4 * u]], '#e8b030', 2 * u); p.ell(hx, hy - 22 * u, 10 * u, 5 * u, '#fbf6e8', 2 * u); }
  if (opts.instr === 'drum') { const hx = 300, hy = sy + 0.95 * G.HH; p.ell(hx, hy + 22 * u, 30 * u, 10 * u, '#c8282e', 2 * u); p.poly([[hx - 30 * u, hy], [hx + 30 * u, hy], [hx + 30 * u, hy + 22 * u], [hx - 30 * u, hy + 22 * u]], '#c8282e', 2 * u); p.ell(hx, hy, 30 * u, 10 * u, '#f4ead0', 2 * u); const k = opts.beat || 0; p.stroke([[hx + 30 * u, hy - 30 * u + 20 * u * k], [hx + 8 * u, hy - 4 * u]], 2.5 * u, '#7a5232'); }
  if (opts.instr === 'fiddle') { const hx = 300 + 0.6 * tw, hy = sy + 0.1 * G.HH; p.ell(hx, hy, 12 * u, 18 * u, '#a8642a', 2 * u, 0, 360, -40); p.stroke([[hx + 8 * u, hy - 12 * u], [hx + 26 * u, hy - 32 * u]], 3 * u, '#5a3a1e'); const k = opts.beat || 0; p.stroke([[hx - 26 * u + 10 * u * k, hy + 22 * u], [hx + 22 * u + 10 * u * k, hy - 8 * u]], 1.6 * u, '#e8d8b0'); }
  if (opts.instr === 'horn') { const hx = 300 + 0.3 * tw, hy = G.chin - 0.28 * G.HH; p.poly([[hx, hy - 3 * u], [hx + 40 * u, hy - 8 * u], [hx + 52 * u, hy - 18 * u], [hx + 52 * u, hy + 14 * u], [hx + 40 * u, hy + 6 * u], [hx, hy + 3 * u]], '#e8b830', 2 * u); }
  if (opts.paper) { const hx = 300 - 1.0 * tw, hy = sy + 0.75 * G.HH; p.poly([[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 20 * u], [hx + 14 * u, hy + 20 * u], [hx - 17 * u, hy + 18 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 10 * u, hy - 12 * u + i * 8 * u], [hx + 9 * u, hy - 11 * u + i * 8 * u]], 1.5 * u); }
};

/** wall calendar page, 400 x 520: a.day (number), a.month, a.mark (red circle 0..1), a.peel (0..1 page lifting) */
export const drawCalendar = (p, t, a = {}) => {
  const g = p.g;
  p.poly([[30, 40], [370, 40], [370, 500], [30, 500]], '#fbf6ea', 8);
  p.poly([[30, 40], [370, 40], [370, 150], [30, 150]], '#c8282e', 8);
  for (const x of [110, 290]) { p.ell(x, 40, 14, 14, '#d8d0c0', 5); }
  g.fillStyle = '#ffffff'; g.font = 'bold 72px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(a.month || 'SEPT', 200, 100);
  g.fillStyle = '#241726'; g.font = 'bold 230px Georgia, serif'; g.fillText(String(a.day ?? 15), 200, 330);
  g.font = 'bold 40px Georgia, serif'; g.fillText(a.year || '1919', 200, 465);
  const m = Math.min(1, Math.max(0, a.mark || 0));
  if (m > 0) { g.strokeStyle = '#d8202a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.ellipse(200, 325, 150, 125, -0.2, -1.4, -1.4 + 6.4 * m); g.stroke(); }
  const fl = Math.min(1, Math.max(0, a.peel || 0));
  if (fl > 0) { const y = 500 - 460 * fl; p.poly([[30, 150], [370, 150], [370, y], [30, y + 30 * Math.sin(Math.PI * fl)]], '#efe8d8', 6); }
};
/** cartoon smoke cloud (t 0..1), 400 x 400 */
export const drawSmoke = (p, t, a = {}) => {
  const g = p.g, tt = Math.min(1, Math.max(0, t)), s = Math.sin(Math.PI * tt) ** 0.6, seed = a.seed || 1, col = a.col || '#d8d2c8';
  const R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  const bl = [];
  for (let i = 0; i < 7; i++) bl.push([200 + (R(i) - 0.5) * 180 * (0.6 + 0.6 * tt), 250 - (R(i + 9) * 110) * (0.4 + 0.6 * tt), (48 + 36 * R(i + 4)) * s]);
  g.fillStyle = '#241726';
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.3); g.fill(); }
  g.fillStyle = col;
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#f4f0ea';
  for (const [x, y, r] of bl) if (r > 10) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.38, 0, 6.3); g.fill(); }
};
/** orange flash (t 0..1), 500 x 500 */
export const drawBang = (p, t) => {
  const g = p.g, c = 250, e = 1 - (1 - Math.min(1, t)) ** 2, n = 12;
  if (t > 0.75) return;
  const star = (r0, r1, col, w) => { g.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * Math.sin(i * 2.7)); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.closePath(); g.fillStyle = col; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = '#241726'; g.stroke(); } };
  star(80 * e + 30, 220 * e + 40, '#ff8a2a', 12); star(50 * e + 20, 140 * e + 25, '#ffd84a'); star(20 * e + 10, 60 * e + 12, '#fff8d8');
};
/** molasses drop, 120 x 200; t = stretch */
export const drawDrip = (p, t = 0) => { const s = 1 + 0.6 * t; p.poly([[60, 100 - 70 * s], [92, 140], [60, 180], [28, 140]], '#5a2e12', 5); p.ell(50, 140, 8, 12, '#9a6a3a', 0); };
/** molasses streak running down a wall, 120 x 500; t = length 0..1 */
export const drawStreak = (p, t = 0) => { const L = 40 + 420 * t; p.poly([[38, 20], [82, 20], [74, L], [60, L + 34], [46, L]], '#5a2e12', 5); p.stroke([[52, 30], [52, L - 10]], 5, '#8a5a2e'); };
/** year card, 360 x 300 */
export const drawYear = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String(a.txt || ''), 180, 198);
  g.restore();
};
/** two-line sign, 600 x 320; a.txt = 'BIG|small' */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.txt || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#5a2e12', 6);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${l1.length > 8 ? 80 : 96}px "Arial Black", Arial, sans-serif`; g.fillText(l1, 300, 150);
  g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillStyle = '#8a3a1a'; g.fillText(l2 || '', 300, 236);
  g.restore();
};
/** molasses splash blobs, 400 x 300; t = phase, a.seed */
export const drawSplat = (p, t, a = {}) => {
  const seed = a.seed || 1, R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < 6; i++) { const x = 60 + R(i) * 280, y = 220 - Math.sin(Math.PI * Math.min(1, t)) * (60 + R(i + 5) * 140) + 40 * t, r = 14 + R(i + 9) * 22; p.ell(x, y, r, r * 1.15, i % 3 === 0 ? '#f4e8c8' : i % 2 ? '#4a2810' : '#7a4a20', 5); }
};
/** wavy sweet-smell lines, 300 x 420; t = phase 0..1 */
export const drawSmell = (p, t, a = {}) => {
  const g = p.g; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const x0 = 70 + k * 80, ph = t * 6.28 + k * 2; const pts = []; for (let i = 0; i <= 14; i++) { const y = 400 - i * 26; pts.push([x0 + 18 * Math.sin(ph + i * 0.7), y]); }
    p.stroke(pts, 16, '#241726'); p.stroke(pts, 9, k === 1 ? '#f0a8c0' : '#e8b860'); }
};

/** CLANG! word burst, 400 x 260 */
export const drawClang = (p, t) => {
  const g = p.g, k = t < 0.2 ? t / 0.2 : 1, a = t > 0.75 ? 1 - (t - 0.75) / 0.25 : 1; if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(200, 130); g.rotate(-0.12); g.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  g.font = '900 110px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 18; g.strokeStyle = '#241726'; g.lineJoin = 'round'; g.strokeText('CLANG!', 0, 0); g.fillStyle = '#ffd84a'; g.fillText('CLANG!', 0, 0);
  g.restore();
};
/** spinning gold coin, 200 x 200; t = spin phase */
export const drawCoin = (p, t) => {
  const w = 80 * Math.max(0.15, Math.abs(Math.cos(t * Math.PI * 2)));
  p.ell(100, 100, w, 80, '#e8b830', 6); if (w > 30) { p.ell(100, 100, w * 0.7, 58, '#f4d060', 3); p.ell(100 - w * 0.25, 78, w * 0.18, 12, '#fff6c8', 0); }
};

export const newPen = (g) => new Pen(g);
