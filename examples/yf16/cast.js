// Cast for "The pilot who kept coming back" (Philippines, 1944). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  pilot: { jacket: '#e8823a', pants: '#e8823a', boots: '#2a2a30', hat: 'hair', hair: '#5a3a22', belt: '#3a3a40', skin: SKINS[1], helmet: true },
  eng1: { jacket: '#f4f2ec', pants: '#3a3a48', boots: INK, hat: 'hair', hair: '#2a2220', skin: SKINS[1], tie: '#2a4ea8', glasses: true },
  eng2: { jacket: '#bcd8ec', pants: '#5a5040', boots: '#3a2a1e', hat: 'hair', hair: '#a86a3a', skin: SKINS[0], tie: '#c8382e', build: 'stout' },
  eng3: { jacket: '#f4f2ec', pants: '#2a3a4a', boots: INK, hat: 'hair', hair: '#d8d4cc', skin: SKINS[2], tie: '#3a6a3a', moustache: '#c8c4bc' },
  crw1: { jacket: '#5a6a3a', pants: '#4a5430', boots: INK, hat: 'cap', cap: '#4a5430', skin: SKINS[3] },
  crw2: { jacket: '#3a5a8a', pants: '#2a3a5a', boots: INK, hat: 'cap', cap: '#2a3a5a', skin: SKINS[1] },
  crw3: { jacket: '#f4f2ec', pants: '#6a5a40', boots: '#3a2a1e', hat: 'hair', hair: '#2a1e18', skin: SKINS[0], dress: '#d84a5a' },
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
  if (opts.row !== undefined) { const k = opts.row; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.35 * G.HH], [300 + 0.9 * tw + 18 * u * k, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 0.6 * tw, sy + 0.4 * G.HH], [300 + 0.5 * tw + 18 * u * k, sy + 0.52 * G.HH]]; }
  if (opts.shovel !== undefined) { const k = opts.shovel; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.35 * G.HH], [300 + 1.1 * tw, sy + 0.55 * G.HH + 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 0.9 * tw, sy + 0.3 * G.HH], [300 + 0.2 * tw, sy + 0.2 * G.HH + 0.1 * G.HH * k]]; }
  if (opts.box) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.35 * G.HH], [300 + 0.5 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.35 * G.HH], [300 - 0.5 * tw, sy + 0.62 * G.HH]]; }
  if (opts.bino) { extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.2 * G.HH], [300 + 0.35 * tw, G.chin - 0.3 * G.HH]]; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.2 * G.HH], [300 - 0.35 * tw, G.chin - 0.3 * G.HH]]; }
  if (opts.capInHand) { extra.armsL = [sL, [300 - 0.9 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  if (opts.clip) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 64 * u, sy + 0.5 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 64 * u, sy + 0.5 * G.HH]]; }
  bodyFront(p, oo, { ...opts, ...extra });
  p.rot = opts.headTilt ? [opts.headTilt * Math.PI / 180, 300, G.chin, 0, 0] : null;
  if (o.helmet) { const hc = G.hc, b = G.b, a = G.a, yb = hc - 0.12 * b;
    p.poly([...Array.from({ length: 25 }, (_, i) => { const t = Math.PI * 0.92 + (i / 24) * Math.PI * 1.16; return [300 + Math.cos(t) * 1.1 * a, yb + Math.sin(t) * 1.08 * b]; })], '#f4f2ec', 4.5 * u);
    p.poly([[300 - 0.18 * a, yb - 1.06 * b], [300 + 0.18 * a, yb - 1.06 * b], [300 + 0.18 * a, yb - 0.3 * b], [300 - 0.18 * a, yb - 0.3 * b]], '#2a4ea8', 0);
    p.poly([[300 - 0.95 * a, yb - 0.32 * b], [300 + 0.95 * a, yb - 0.32 * b], [300 + 0.85 * a, yb - 0.12 * b], [300 - 0.85 * a, yb - 0.12 * b]], '#3a4048', 3 * u); }
  if (o.glasses) { for (const s of [-1, 1]) p.ell(300 + s * 20 * u + 7 * u * (opts.facing || 0), G.hc - 3 * u, 13 * u, 11 * u, null, 2.6 * u); p.stroke([[300 - 7 * u, G.hc - 4 * u], [300 + 7 * u, G.hc - 4 * u]], 2.4 * u); }
  p.rot = null;
  if (o.tie && !opts.clip) p.poly([[300 - 6 * u, sy - 4 * u], [300 + 6 * u, sy - 4 * u], [300 + 9 * u, sy + 0.42 * G.HH], [300, sy + 0.5 * G.HH], [300 - 9 * u, sy + 0.42 * G.HH]], o.tie, 2.5 * u);
  if (opts.clip) { // clipboard with readable text held in front of the chest (never flip this card)
    const cy = sy + 0.42 * G.HH, w = 66 * u, h = 52 * u, g = p.g;
    p.poly([[300 - w, cy - h], [300 + w, cy - h], [300 + w, cy + h], [300 - w, cy + h]], '#a8784a', 3 * u);
    p.poly([[300 - w + 7 * u, cy - h + 7 * u], [300 + w - 7 * u, cy - h + 7 * u], [300 + w - 7 * u, cy + h - 6 * u], [300 - w + 7 * u, cy + h - 6 * u]], '#fbf8ee', 2 * u);
    p.poly([[300 - 18 * u, cy - h - 6 * u], [300 + 18 * u, cy - h - 6 * u], [300 + 18 * u, cy - h + 8 * u], [300 - 18 * u, cy - h + 8 * u]], '#8d949c', 2 * u);
    g.fillStyle = '#c8282e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(19 * u)}px "Arial Black", Arial, sans-serif`;
    g.fillText('TAXI TEST', 300, cy - 16 * u); g.fillText('ONLY!', 300, cy + 10 * u);
    p.stroke([[300 - 48 * u, cy + 30 * u], [300 + 48 * u, cy + 30 * u]], 2 * u, '#8a8a96');
    for (const s2 of [-1, 1]) p.ell(300 + s2 * w, cy + 8 * u, 9 * u, 9 * u, o.skin, 3 * u); }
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
  if (opts.row !== undefined) { const k = opts.row, hx = 300 + 0.7 * tw + 18 * u * k, hy = sy + 0.51 * G.HH;
    p.band([[hx - 1.1 * tw, hy - 8 * u], [hx + 1.6 * tw + 40 * u * k, hy + 0.75 * G.HH]], '#a8784a', 5 * u, 1.5 * u, 'round');
    p.dot(hx - 0.2 * tw, hy, 5.5 * u); p.dot(hx + 0.2 * tw, hy + 2 * u, 5.5 * u); }
  if (opts.shovel !== undefined) { const k = opts.shovel, x0 = 300 + 0.2 * tw, y0 = sy + 0.2 * G.HH + 0.1 * G.HH * k, x1 = 300 + 1.6 * tw, y1 = sy + 1.15 * G.HH + 0.1 * G.HH * k;
    p.band([[x0, y0], [x1, y1]], '#8a6a4a', 4.5 * u, 1.5 * u, 'round');
    p.poly([[x1 - 14 * u, y1 - 4 * u], [x1 + 16 * u, y1 + 6 * u], [x1 + 10 * u, y1 + 36 * u], [x1 - 18 * u, y1 + 26 * u]], '#8d949c', 2.5 * u); p.dot(x0, y0, 5.5 * u); }
  if (opts.box) { const hx = 300, hy = sy + 0.62 * G.HH; p.poly([[hx - 0.75 * tw, hy - 28 * u], [hx + 0.75 * tw, hy - 28 * u], [hx + 0.75 * tw, hy + 22 * u], [hx - 0.75 * tw, hy + 22 * u]], '#6a6a3a', 3 * u); p.stroke([[hx - 0.75 * tw, hy - 6 * u], [hx + 0.75 * tw, hy - 6 * u]], 2 * u); }
  if (opts.bino) { const y = G.chin - 0.32 * G.HH; for (const sx of [-1, 1]) p.ell(300 + sx * 0.22 * tw, y, 13 * u, 15 * u, '#2a2a30', 2.5 * u); p.poly([[300 - 0.22 * tw, y - 8 * u], [300 + 0.22 * tw, y - 8 * u], [300 + 0.22 * tw, y + 8 * u], [300 - 0.22 * tw, y + 8 * u]], '#3a3a44', 2 * u); }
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
  g.font = `900 ${l1.length > 8 ? 80 : 96}px "Arial Black", Arial, sans-serif`; { const w = g.measureText(l1).width; if (w > 510) g.font = `900 ${Math.floor((l1.length > 8 ? 80 : 96) * 510 / w)}px "Arial Black", Arial, sans-serif`; } g.fillText(l1, 300, 150);
  g.font = '900 40px "Arial Black", Arial, sans-serif'; { const w = g.measureText(l2 || '').width; if (w > 510) g.font = `900 ${Math.floor(40 * 510 / w)}px "Arial Black", Arial, sans-serif`; } g.fillStyle = '#8a3a1a'; g.fillText(l2 || '', 300, 236);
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

/** crescent moon, 400 x 400 */
export const drawMoon = (p) => { const g = p.g; g.fillStyle = 'rgba(255,248,210,.18)'; g.beginPath(); g.arc(200, 200, 190, 0, 6.3); g.fill(); p.ell(200, 200, 120, 120, '#fff4c8', 8); g.fillStyle = 'rgba(0,0,0,0)'; p.ell(150, 170, 22, 18, '#eadfa8', 0); p.ell(240, 250, 30, 24, '#eadfa8', 0); };
/** midnight clock, 360 x 360 */
export const drawClock = (p, t) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(180, 180); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -180);
  p.ell(180, 180, 150, 150, '#fbf6ea', 9); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; p.stroke([[180 + Math.sin(a) * 118, 180 - Math.cos(a) * 118], [180 + Math.sin(a) * 134, 180 - Math.cos(a) * 134]], 7); }
  p.stroke([[180, 180], [180, 80]], 14); p.stroke([[180, 180], [186, 60]], 8); p.ell(180, 180, 12, 12, '#c8282e', 4);
  g.fillStyle = INK; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.fillText('MIDNIGHT', 180, 260); g.restore(); };
/** water splash, 300 x 240 */
export const drawSplash = (p, t, a = {}) => { const seed = a.seed || 1, R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < 5; i++) { const x = 60 + R(i) * 180, y = 200 - Math.sin(Math.PI * Math.min(1, t)) * (40 + R(i + 5) * 110), r = 10 + R(i + 9) * 14; p.ell(x, y, r, r * 1.2, i % 2 ? '#d8ecf8' : '#9ccbe8', 4); } };
/** dirt clods, 300 x 240 */
export const drawDirt = (p, t, a = {}) => { const seed = a.seed || 1, R = (i) => { const x = Math.sin((seed + i) * 71.3) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < 4; i++) { const x = 80 + R(i) * 160, y = 210 - Math.sin(Math.PI * Math.min(1, t)) * (50 + R(i + 5) * 120), r = 9 + R(i + 9) * 10; p.ell(x, y, r, r, i % 2 ? '#6a5a42' : '#8a7454', 4); } };
/** yellow headlight glow, 300 x 300 */
export const drawGlow = (p, t) => { const g = p.g, r = 130 + 10 * Math.sin(t * 6.28), gr = g.createRadialGradient(150, 150, 10, 150, 150, r); gr.addColorStop(0, 'rgba(255,250,210,1)'); gr.addColorStop(0.25, 'rgba(255,230,140,.9)'); gr.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = gr; g.fillRect(0, 0, 300, 300); };
/** BOOM! word, 600 x 300 */
export const drawBoomWord = (p, t) => { const g = p.g, k = t < 0.25 ? 0.4 + 0.6 * (t / 0.25) * 1.15 : 1; if (t >= 1) return;
  g.save(); g.translate(300, 150); g.rotate(-0.1); g.scale(k, k); g.font = '900 170px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 24; g.lineJoin = 'round'; g.strokeStyle = '#241726'; g.strokeText('BOOM!', 0, 0); g.fillStyle = '#ff8a2a'; g.fillText('BOOM!', 0, 0); g.fillStyle = '#ffd84a'; g.fillText('BOOM!', -4, -6); g.restore(); };
/** trigger diagram, 600 x 600: t = 0..1 (wheel rolls in, rail presses the switch) */
export const drawTrigger = (p, t) => { const g = p.g;
  p.poly([[20, 20], [580, 20], [580, 580], [20, 580]], '#fff6dc', 8);
  g.fillStyle = INK; g.font = '900 44px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.fillText('THE TRIGGER', 300, 80);
  const press = Math.max(0, Math.min(1, (t - 0.45) / 0.25)), wx = 100 + 200 * Math.min(1, t / 0.5);
  p.poly([[40, 300 + 14 * press], [560, 300 + 14 * press], [560, 330 + 14 * press], [40, 330 + 14 * press]], '#8d949c', 6); // rail
  p.poly([[260, 360], [340, 360], [340, 420], [260, 420]], '#c8282e', 6); p.poly([[285, 340 + 14 * press], [315, 340 + 14 * press], [315, 362], [285, 362]], '#e8c45a', 5); // switch
  p.poly([[230, 420], [370, 420], [370, 520], [230, 520]], '#6a6a3a', 6); g.fillStyle = '#f4efe0'; g.font = '900 34px "Arial Black", Arial, sans-serif'; g.fillText('55 LB', 300, 482);
  p.ell(wx, 250 + 14 * press, 50, 50, '#3a3a44', 7); p.ell(wx, 250 + 14 * press, 14, 14, '#c8c8d0', 4); // wheel
  if (press > 0.5) { g.fillStyle = '#c8282e'; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillText('CLICK!', 450, 420); }
  p.stroke([[wx, 150], [wx, 190]], 8, '#c8282e'); p.poly([[wx - 18, 186], [wx + 18, 186], [wx, 206]], '#c8282e', 3); };
/** battle flag with a little train on it, 400 x 300; t = wave phase */
export const drawFlag = (p, t) => { const g = p.g, ph = t * 6.28, Y = (x) => 8 * Math.sin(ph + x * 0.02);
  p.stroke([[40, 20], [40, 300]], 9, '#5a4a3a');
  const pts = []; for (let x = 44; x <= 380; x += 16) pts.push([x, 30 + Y(x)]); for (let x = 380; x >= 44; x -= 16) pts.push([x, 190 + Y(x)]);
  p.poly(pts, '#2a3a6a', 6);
  const ox = 120, oy = 112 + Y(200); p.poly([[ox, oy - 20], [ox + 90, oy - 20], [ox + 90, oy + 20], [ox, oy + 20]], '#f4efe0', 4); p.poly([[ox + 90, oy - 36], [ox + 130, oy - 36], [ox + 130, oy + 20], [ox + 90, oy + 20]], '#f4efe0', 4);
  p.poly([[ox + 20, oy - 34], [ox + 34, oy - 34], [ox + 34, oy - 20], [ox + 20, oy - 20]], '#f4efe0', 3);
  for (const wx of [ox + 18, ox + 60, ox + 110]) p.ell(wx, oy + 26, 12, 12, '#c8282e', 3); };

export const newPen = (g) => new Pen(g);

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.txt lines split by '|', a.tail 'left'|'right' */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const lines = String(a.txt || 'HELLO!').split('|');
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = a.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 270, 130, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = a.col || INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = lines.length > 1 ? 64 : 84;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  const mw = Math.max(...lines.map((L) => g.measureText(L).width)); if (mw > 440) { fs = Math.floor(fs * 440 / mw); g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.15));
  g.restore();
};
/** newspaper, 500 x 400; t pop 0..1, a.rot spin (deg) */
export const drawNews = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 200); g.rotate(((a.rot || 0) * Math.PI) / 180); g.scale(0.2 + 0.8 * k, 0.2 + 0.8 * k); g.translate(-250, -200);
  p.poly([[30, 30], [470, 40], [462, 370], [36, 360]], '#f4efe0', 8);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 34px Georgia, serif'; g.fillText('TOKYO NEWS', 250, 72);
  p.stroke([[50, 96], [450, 100]], 4);
  g.font = '900 62px "Arial Black", Arial, sans-serif'; g.fillText('HERO DIES!', 250, 156);
  p.poly([[60, 210], [190, 212], [188, 340], [62, 338]], '#c8c0ac', 5);
  p.ell(125, 262, 34, 38, '#8a826e', 0); p.poly([[85, 338], [95, 300], [155, 300], [166, 338]], '#8a826e', 0);
  for (let i = 0; i < 6; i++) p.stroke([[214, 220 + i * 21], [i % 2 ? 400 : 440, 222 + i * 21]], 5, '#8a8a96');
  g.restore();
};
/** order diagram, 600 x 600: a plane diving into a ship, arrow drawn in by t */
export const drawPlan = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(300, 300); g.scale(0.4 + 0.6 * Math.min(1, k * 2), 0.4 + 0.6 * Math.min(1, k * 2)); g.translate(-300, -300);
  p.poly([[20, 20], [580, 20], [580, 580], [20, 580]], '#fff6dc', 8);
  g.fillStyle = '#c8282e'; g.font = '900 56px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.fillText('ORDERS', 300, 92);
  // ship
  p.poly([[250, 470], [560, 470], [530, 520], [280, 520]], '#7a848e', 6); p.poly([[360, 430], [440, 430], [440, 470], [360, 470]], '#8e98a2', 5); p.poly([[400, 400], [420, 400], [420, 430], [400, 430]], '#5a626a', 4);
  p.poly([[40, 540], [560, 540], [560, 570], [40, 570]], '#6aa8d8', 0);
  // plane
  g.save(); g.translate(120, 170); g.rotate(0.6);
  p.poly([[-60, -10], [60, -10], [80, 0], [60, 10], [-60, 10]], '#6a7040', 5); p.poly([[-10, -60], [10, -60], [14, 60], [-14, 60]], '#6a7040', 5); p.ell(-10, -35, 9, 9, '#d42a2a', 2); p.ell(-10, 35, 9, 9, '#d42a2a', 2);
  g.restore();
  // dashed arrow
  const e = Math.max(0, (k - 0.3) / 0.7), x0 = 170, y0 = 220, x1 = 390, y1 = 420, xe = x0 + (x1 - x0) * e, ye = y0 + (y1 - y0) * e;
  g.setLineDash([22, 16]); p.stroke([[x0, y0], [xe, ye]], 12, '#c8282e'); g.setLineDash([]);
  if (e > 0.95) { p.poly([[x1 + 26, y1 + 22], [x1 - 34, y1 + 6], [x1 + 8, y1 - 36]], '#c8282e', 4); g.fillStyle = '#c8282e'; g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('CRASH!', 170, 420); }
  g.restore();
};
/** funeral portrait in a frame with a black ribbon, 300 x 380 */
export const drawPortrait = (p) => {
  const g = p.g;
  p.poly([[20, 20], [280, 20], [280, 360], [20, 360]], '#3a2a1e', 7); p.poly([[44, 44], [256, 44], [256, 336], [44, 336]], '#d8d0bc', 5);
  p.ell(150, 170, 62, 70, '#ecd0b6', 5); p.poly([[88, 140], [212, 140], [206, 104], [94, 104]], '#5a4028', 4);
  p.dot(126, 178, 6); p.dot(174, 178, 6); p.stroke([[132, 216], [168, 216]], 4);
  p.poly([[72, 336], [94, 260], [206, 260], [228, 336]], '#7a6a3e', 5);
  p.poly([[20, 20], [90, 20], [20, 90]], '#111114', 0); p.poly([[280, 20], [210, 20], [280, 90]], '#111114', 0);
};
/** incense smoke wisp, 120 x 300, t = phase */
export const drawWisp = (p, t) => { const g = p.g; g.strokeStyle = 'rgba(230,230,235,.8)'; g.lineWidth = 6; g.beginPath(); for (let y = 290; y > 20; y -= 10) g.lineTo(60 + 22 * Math.sin(y * 0.03 + t * 6.28), y); g.stroke(); };
/** steam puff over an angry head, 300 x 300, t 0..1 */
export const drawSteam = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0 || k >= 1) return; const r = 30 + 60 * k, y = 230 - 150 * k;
  for (const dx of [-1, 1]) { p.ell(150 + dx * (40 + 50 * k), y, r * 0.7, r * 0.55, '#f4f4f8', 6); } };


/** sparks spraying to the left (t 0..1), 500 x 400 */
export const drawSparks = (p, t, a = {}) => { const g = p.g, seed = a.seed || 1, R = (i) => { const x = Math.sin((seed + i) * 77.7) * 43758.5; return x - Math.floor(x); };
  if (t <= 0 || t >= 1) return; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const an = Math.PI + (R(i) - 0.5) * 1.6 - 0.25, L = 60 + 260 * R(i + 5) * (0.4 + t), x0 = 420, y0 = 330, x1 = x0 + Math.cos(an) * L, y1 = y0 + Math.sin(an) * L * 0.8 - 40 * R(i + 9);
    const x2 = x0 + Math.cos(an) * L * 0.6, y2 = y0 + Math.sin(an) * L * 0.48;
    g.strokeStyle = '#241726'; g.lineWidth = 11; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x1, y1); g.stroke();
    g.strokeStyle = i % 3 ? '#ffd84a' : '#fff6c8'; g.lineWidth = 6; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x1, y1); g.stroke(); }
  const k = 1 - t; p.poly([[420, 290 - 60 * k], [440, 320], [480, 330], [440, 340], [420, 380], [400, 340], [360, 330], [400, 320]], '#fff6c8', 5); };
/** banner between two poles with text, 800 x 320; a.txt, a.rot = wave phase */
export const drawBanner = (p, t, a = {}) => { const g = p.g, ph = (a.rot || 0) * 6.28;
  for (const x of [40, 760]) p.stroke([[x, 315], [x, 20]], 12, '#7a5232');
  const top = [], bot = []; for (let i = 0; i <= 14; i++) { const x = 46 + i * 708 / 14, y = 40 + 8 * Math.sin(ph + i * 0.7); top.push([x, y]); bot.push([x, y + 170]); }
  p.poly([...top, ...bot.reverse()], '#fbf6ea', 7);
  g.fillStyle = '#2a4ea8'; g.fillRect(60, 52, 680, 18); g.fillStyle = '#d8342e'; g.fillRect(60, 188, 680, 14);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 88px "Arial Black", Arial, sans-serif'; g.fillText(String(a.txt || 'FIRST FLIGHT'), 400, 130 + 6 * Math.sin(ph + 7 * 0.7)); };
/** stopwatch showing minutes, 360 x 400; a.k = hand sweep 0..1, a.txt = label */
export const drawClock6 = (p, t, a = {}) => { const g = p.g, k = Math.max(0, t); if (k <= 0) return; g.save(); g.translate(180, 210); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -210);
  p.poly([[160, 20], [200, 20], [200, 60], [160, 60]], '#8d949c', 6); p.ell(180, 230, 150, 150, '#fbf6ea', 9);
  for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; p.stroke([[180 + Math.sin(an) * 118, 230 - Math.cos(an) * 118], [180 + Math.sin(an) * 134, 230 - Math.cos(an) * 134]], 7); }
  const sw = (a.k || 0) * Math.PI; g.save(); g.globalAlpha = 0.85; g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(180, 230); g.arc(180, 230, 110, -Math.PI / 2, -Math.PI / 2 + sw); g.closePath(); g.fill(); g.restore();
  p.stroke([[180, 230], [180 + Math.sin(sw) * 112, 230 - Math.cos(sw) * 112]], 9, '#c8282e'); p.ell(180, 230, 12, 12, '#c8282e', 4);
  g.fillStyle = INK; g.font = '900 56px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(a.txt || '6 MIN'), 180, 300); g.restore(); };
