// Cast for "The Hoxne Hoard" (Suffolk 1992). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  peter: { jacket: '#4a6a3a', pants: '#4a4a5a', boots: '#3a2a1e', hat: 'cap', cap: '#6a5a4a', buttons: '#c8b890', skin: SKINS[1] },
  eric: { jacket: '#b8a070', pants: '#5a4a3a', boots: '#4a3020', hat: 'hair', hair: '#d8d4cc', buttons: '#7a6a4a', skin: SKINS[0], moustache: '#c8c4bc' },
  arch1: { jacket: '#e8a030', pants: '#3a4a6a', boots: '#4a3020', hat: 'cap', cap: '#2a4a7a', skin: SKINS[2] },
  arch2: { jacket: '#e8a030', pants: '#4a4a4a', boots: '#4a3020', hat: 'hair', hair: '#6a3a22', skin: SKINS[3] },
  roman: { jacket: '#e8dcc0', pants: '#a87a4a', boots: '#7a4a2a', hat: 'hair', hair: '#2a1e18', buttons: '#e8dcc0', skin: SKINS[2], belt: '#8a5a2a' },
  t1: { jacket: '#5a7a9a', pants: '#3a3e4a', boots: '#2a2a2e', hat: 'hair', hair: '#3a2a1e', skin: SKINS[2] },
  t2: { jacket: '#c84a6a', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#c8a050', dress: '#d8506a', skin: SKINS[0] },
  t3: { jacket: '#3a3a42', pants: '#3a3a42', boots: '#1e1a1a', hat: 'hair', hair: '#8a8a8a', skin: SKINS[1], moustache: '#8a8a8a' },
  t4: { jacket: '#6aa0c8', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#2a1e18', dress: '#4a8ab8', skin: SKINS[3] },
  kid: { jacket: '#f08a2c', pants: '#3b5b9a', boots: '#4a2e1e', hat: 'cap', cap: '#e2453c', build: 'kid', skin: SKINS[0] },
};

/** opts: bodyFront opts + {shovel (0 down .. 1 lifted), book, bag, coin, cheer, point, shrug, cross, lean} ; prop [_, k] = hammer */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let shov = null;
  if (opts.shovel !== undefined) { // shovel held across the body: top hand right, low hand left, blade at the left foot
    const k = opts.shovel, lift = 0.35 * G.HH * k;
    const top = [300 + 0.95 * tw, sy + 0.55 * G.HH - lift], low = [300 - 0.35 * tw, sy + 0.95 * G.HH - lift];
    const dx = low[0] - top[0], dy = low[1] - top[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    const tt = (930 - top[1]) / uy, bl = [Math.max(80, top[0] + ux * tt), 930];
    shov = { top, low, bl, ux, uy };
    extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH - lift * 0.5], top];
    extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.6 * G.HH - lift * 0.6], low];
  }
  let det = null;
  if (opts.detector !== undefined) { // metal detector: right hand at the hip, shaft down to a search coil in front of the right foot
    const k = opts.detector, hand = [300 + 1.2 * tw, sy + 0.62 * G.HH], coil = [440 + 60 * k, 925];
    det = { hand, coil }; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.35 * G.HH], hand];
  }
  let ham = null;
  if (opts.hamUp !== undefined) { const k = opts.hamUp; ham = [300 + 1.3 * tw + 8 * u, sy - 0.55 * G.HH - 0.15 * G.HH * k]; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH], ham]; }
  if (opts.book) extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.35 * G.HH], [300 - 0.55 * tw, sy + 0.25 * G.HH]];
  if (opts.bag !== undefined) { const k = opts.bag; extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.25 * G.HH - 0.15 * G.HH * k], [300 + 1.45 * tw, sy + 0.2 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 20 * u * k, sy + 0.2 * G.HH - 0.3 * G.HH * k], [300 + 1.3 * tw + 40 * u * k, sy + 0.35 * G.HH - 0.8 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cross) { extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.4 * G.HH], [300 - 0.45 * tw, sy + 0.32 * G.HH]]; extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.42 * G.HH], [300 + 0.45 * tw, sy + 0.36 * G.HH]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.coin !== undefined) { const k = opts.coin; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.4 * tw + 8 * u, sy - 0.1 * G.HH - 0.4 * G.HH * k]]; }
  const drawShovel = () => {
    const { top, bl, ux, uy } = shov, a = Math.atan2(uy, ux);
    p.band([[top[0] - ux * 18 * u, top[1] - uy * 18 * u], bl], '#9a6a3a', 4.5 * u, 1.5 * u, 'round');
    p.stroke([[top[0] - ux * 22 * u - 9 * u, top[1] - uy * 22 * u], [top[0] - ux * 22 * u + 9 * u, top[1] - uy * 22 * u]], 4 * u, '#6a4a2a');
    const nx = -uy, ny = ux, b0 = bl;
    p.poly([[b0[0] - nx * 13 * u, b0[1] - ny * 13 * u], [b0[0] + nx * 13 * u, b0[1] + ny * 13 * u], [b0[0] + ux * 30 * u + nx * 9 * u, b0[1] + uy * 30 * u + ny * 9 * u], [b0[0] + ux * 38 * u, b0[1] + uy * 38 * u], [b0[0] + ux * 30 * u - nx * 9 * u, b0[1] + uy * 30 * u - ny * 9 * u]], '#9aa2aa', 2.4 * u);
  };
  if (shov) drawShovel();
  bodyFront(p, o, { ...opts, ...extra });
  if (ham) { const [hx, hy] = ham;
    p.band([[hx, hy + 14 * u], [hx + 4 * u, hy - 48 * u]], '#8a5a34', 5 * u, 1.5 * u, 'round');
    p.poly([[hx - 20 * u, hy - 62 * u], [hx + 26 * u, hy - 60 * u], [hx + 26 * u, hy - 44 * u], [hx - 20 * u, hy - 46 * u]], '#7d848c', 2.2 * u);
    p.dot(hx, hy, 5.5 * u); }
  if (det) { const { hand, coil } = det;
    p.band([[hand[0] - 6 * u, hand[1] - 30 * u], coil], '#8a929a', 3.5 * u, 1.4 * u, 'round');
    p.poly([[hand[0] - 10 * u, hand[1] - 8 * u], [hand[0] + 12 * u, hand[1] - 10 * u], [hand[0] + 12 * u, hand[1] + 10 * u], [hand[0] - 10 * u, hand[1] + 10 * u]], '#2a2a32', 2 * u);
    p.ell(coil[0], coil[1], 34 * u, 10 * u, '#3a3a44', 3 * u); p.ell(coil[0], coil[1], 22 * u, 5 * u, '#6a6a74', 0);
    p.dot(hand[0], hand[1], 5.5 * u); }
  if (shov) { p.dot(shov.top[0], shov.top[1], 5.5 * u); }
  if (opts.book) { const hx = 300 - 0.55 * tw, hy = sy + 0.25 * G.HH;
    p.poly([[hx - 26 * u, hy - 34 * u], [hx + 22 * u, hy - 30 * u], [hx + 20 * u, hy + 26 * u], [hx - 28 * u, hy + 22 * u]], '#3a2018', 2.4 * u);
    p.stroke([[hx - 4 * u, hy - 32 * u], [hx - 6 * u, hy + 24 * u]], 2 * u, '#d8b24a'); p.dot(hx, hy, 5.5 * u); }
  if (opts.bag !== undefined) { const k = opts.bag, hx = 300 + 1.45 * tw, hy = sy + 0.2 * G.HH - 0.35 * G.HH * k;
    p.ell(hx, hy + 30 * u, 24 * u, 26 * u, '#c8a868', 2.6 * u); p.poly([[hx - 9 * u, hy + 4 * u], [hx + 9 * u, hy + 4 * u], [hx + 5 * u, hy + 12 * u], [hx - 5 * u, hy + 12 * u]], '#a8884a', 2 * u);
    const g = p.g; g.fillStyle = '#3a6a2a'; g.font = `900 ${30 * u}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', hx, hy + 33 * u); p.dot(hx, hy + 2 * u, 5.5 * u); }
  if (opts.coin !== undefined) { const k = opts.coin, hx = 300 + 1.4 * tw + 8 * u, hy = sy - 0.1 * G.HH - 0.4 * G.HH * k - 12 * u; p.ell(hx, hy, 9 * u, 9 * u, '#f0c840', 2 * u); p.ell(hx - 2 * u, hy - 2 * u, 3 * u, 3 * u, '#fff4b0', 0); }
};

/** speech bubble, 600 x 360; a.k text (| = new line); a.flip tail on the right */
export const drawBubble = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const lines = String(a.k || '').split('|');
  g.save(); g.translate(300, 170); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -170);
  const tx = a.tail === 'r' ? 420 : 180;
  p.poly([[tx - 30, 270], [tx + 30, 270], [tx + (a.tail === 'r' ? 50 : -50), 345]], '#ffffff', 7);
  p.ell(300, 165, 270, 125, '#ffffff', 8);
  p.poly([[tx - 26, 262], [tx + 26, 262], [tx + (a.tail === 'r' ? 40 : -40), 330]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = lines.length > 1 ? 62 : (lines[0].length > 9 ? 64 : 84);
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((l, i) => g.fillText(l, 300, 165 + (i - (lines.length - 1) / 2) * fs * 1.1));
  g.restore();
};
/** red rubber stamp text, 600 x 300; t 0..1 slams down; a.k text */
export const drawStamp = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const s = 1.8 - 0.8 * Math.min(1, k * 1.6);
  g.save(); g.translate(300, 150); g.rotate(-0.18); g.scale(s, s); g.globalAlpha = Math.min(1, k * 2);
  g.strokeStyle = '#241726'; g.lineWidth = 34; g.strokeRect(-250, -100, 500, 200);
  g.strokeStyle = '#d42a2a'; g.lineWidth = 20; g.strokeRect(-250, -100, 500, 200);
  g.font = `900 ${String(a.k).length > 5 ? 104 : 140}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = '#241726'; g.strokeText(String(a.k || ''), 0, 8); g.fillStyle = '#d42a2a'; g.fillText(String(a.k || ''), 0, 8);
  g.restore();
};
/** gold coin (a.col silver) 200 x 200; a.k = spin 0..1 */
export const drawCoin = (p, t, a = {}) => { const w = 60 * Math.max(0.15, Math.abs(Math.cos((a.k || 0) * Math.PI))), c = a.col || '#f0c840';
  p.ell(100, 100, w, 60, c, 6); if (w > 25) { p.ell(100, 100, w * 0.68, 41, null, 3); p.ell(100 - w * 0.25, 85, w * 0.2, 12, '#fff6c8', 0); } };
/** silver spoon 300 x 300, a.rot degrees */
export const drawSpoon = (p, t, a = {}) => { const g = p.g; g.save(); g.translate(150, 150); g.rotate(rad(a.rot || 0)); g.translate(-150, -150);
  p.band([[150, 60], [150, 250]], '#d8dde4', 12, 4, 'round'); p.ell(150, 70, 34, 48, '#e8ecf0', 5); p.ell(140, 58, 10, 16, '#ffffff', 0); g.restore(); };
/** idea light bulb, 300 x 300 */
export const drawBulb = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(150, 150); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-150, -150);
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; p.stroke([[150 + Math.cos(an) * 95, 130 + Math.sin(an) * 95], [150 + Math.cos(an) * 130, 130 + Math.sin(an) * 130]], 9, '#f6d84a'); }
  p.ell(150, 125, 62, 64, '#fff2a0', 8); p.poly([[122, 185], [178, 185], [172, 228], [128, 228]], '#a8b0b8', 6); g.restore(); };

/** cartoon smoke cloud (t 0..1), 400 x 400 */
export const drawSmoke = (p, t, a = {}) => {
  const g = p.g, tt = Math.min(1, Math.max(0, t)), s = Math.sin(Math.PI * tt) ** 0.6, seed = a.seed || 1, col = a.col || '#e8e4dc';
  const R = (i) => { const x = Math.sin((seed + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  const bl = [];
  for (let i = 0; i < 7; i++) bl.push([200 + (R(i) - 0.5) * 180 * (0.6 + 0.6 * tt), 250 - (R(i + 9) * 110) * (0.4 + 0.6 * tt), (48 + 36 * R(i + 4)) * s]);
  g.fillStyle = '#241726';
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.3); g.fill(); }
  g.fillStyle = col;
  for (const [x, y, r] of bl) if (r > 2) { g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill(); }
  g.fillStyle = '#fbf8f4';
  for (const [x, y, r] of bl) if (r > 10) { g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.38, 0, 6.3); g.fill(); }
};
/** sign with two lines of text (a.k = "line1|line2"), 600 x 320 */
export const drawCount = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  const [l1, l2] = String(a.k || '').split('|');
  g.save(); g.translate(300, 160); g.scale(0.4 + 0.6 * k, 0.4 + 0.6 * k); g.translate(-300, -160);
  p.poly([[30, 30], [570, 30], [570, 290], [30, 290]], '#fff6dc', 8); p.poly([[30, 30], [570, 30], [570, 70], [30, 70]], '#d43a2a', 6);
  g.fillStyle = '#241726'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${l1.length > 9 ? 64 : l1.length > 7 ? 80 : 96}px "Arial Black", Arial, sans-serif`; g.fillText(l1, 300, 150);
  g.font = `900 ${(l2 || '').length > 16 ? 38 : 46}px "Arial Black", Arial, sans-serif`; g.fillStyle = '#d43a2a'; g.fillText(l2 || '', 300, 236);
  g.restore();
};
/** confetti piece, 200 x 200; a.col, a.rot */
export const drawConfetti = (p, t, a = {}) => { p.ell(100, 100, 40, 18, a.col || '#e84a5a', 4, 0, 360, a.rot || 0); };
/** sparkle star, 200 x 200 */
export const drawSpark = (p, t) => { const k = Math.sin(Math.min(1, Math.max(0, t)) * Math.PI); if (k <= 0.01) return; const r = 90 * k; p.poly([[100, 100 - r], [112, 88], [100 + r, 100], [112, 112], [100, 100 + r], [88, 112], [100 - r, 100], [88, 88]], '#fff6c0', 5); };
/** falling autumn leaf, 200 x 200 */
export const drawLeaf = (p, t, a = {}) => { p.ell(100, 100, 60, 30, a.col || '#d8742a', 6, 0, 360, (a.rot || 0)); p.stroke([[50, 100], [150, 100]], 4); };
/** calendar page, 360 x 300; a.k text */
export const drawCal = (p, t, a = {}) => {
  const g = p.g, k = Math.max(0, t); if (k <= 0) return;
  g.save(); g.translate(180, 165); g.scale(0.5 + 0.5 * k, 0.5 + 0.5 * k); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${String(a.k).length > 4 ? 62 : 84}px "Arial Black", Arial, sans-serif`; g.fillText(String(a.k || ''), 180, 198);
  g.restore();
};
export const newPen = (g) => new Pen(g);
