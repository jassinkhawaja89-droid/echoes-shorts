// Cast for "Anna Anderson / Anastasia" (1920-1994). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  anna: { jacket: '#8a9ab0', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#5a3b2a', dress: '#a8b4c8', skin: SKINS[0] },
  annaQ: { jacket: '#8a9ab0', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#5a3b2a', dress: '#a8b4c8', skin: SKINS[0], crown: true },
  annaOld: { jacket: '#8a6aa0', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#d8d4d0', dress: '#9a7ab0', skin: SKINS[1] },
  worker: { jacket: '#7a5a3a', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'bonnet', dress: '#8a6a4a', skin: SKINS[0] },
  clara: { jacket: '#c8b490', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#a8502a', dress: '#d8c8a0', skin: SKINS[1] },
  aunt: { jacket: '#5a3a6a', pants: '#3a3040', boots: '#2a1e16', hat: 'bonnet', dress: '#6a4a7a', skin: SKINS[0] },
  uncle: { jacket: '#2a3040', pants: '#2a2e3a', boots: INK, hat: 'tophat', buttons: '#e8c45a', skin: SKINS[1], moustache: '#8a8a8a', build: 'stout' },
  judge: { jacket: '#1e1e26', pants: '#1e1e26', boots: INK, hat: 'hair', hair: '#e8e4e0', buttons: '#f0ece4', skin: SKINS[1], moustache: '#d8d4d0', build: 'stout' },
  sci: { jacket: '#f0f2f4', pants: '#3a4a5a', boots: INK, hat: 'hair', hair: '#3a2a1e', buttons: '#c8ccd4', skin: SKINS[2] },
  nurse: { jacket: '#f0f2f4', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'bonnet', dress: '#e8ecf0', skin: SKINS[0] },
};

const BLD = { adult: { a: 118, torso: 1.1, legs: 1.4 }, stout: { a: 118, torso: 1.15, legs: 1.32 }, kid: { a: 112, torso: 0.85, legs: 1.0 } };
/** small gold crown sitting low on the head (the king's head is never tilted) */
const drawCrown = (p, o, opts) => {
  const { seed = 1, facing = 0 } = opts;
  const Bd = BLD[o.build ?? 'adult'], H = headBlob(seed, Bd.a, facing), HH = 2 * H.b, u = 2 * H.a / 100;
  const torsoBot = 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b;
  const cx = 300, yb = crown + 0.16 * HH, w = 34 * u, h = 0.42 * HH;
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - h * 0.7], [cx + w * 0.55, yb - h * 0.35], [cx + w * 0.3, yb - h], [cx, yb - h * 0.45], [cx - w * 0.3, yb - h], [cx - w * 0.55, yb - h * 0.35], [cx - w, yb - h * 0.7]], '#e8c040', 4 * u);
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - 9 * u], [cx - w, yb - 9 * u]], '#c8282e', 2.5 * u);
  for (const dx of [-0.3, 0.3]) p.ell(cx + w * dx, yb - h - 3 * u, 5 * u, 5 * u, '#f4f0e8', 2 * u);
};

/** opts: bodyFront opts + {point, shrug, cheer, carry, paper, glass, sack, bun} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.carry) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.2 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  // magnifying glass raised in the right hand (k 0..1), lens stays inside the card
  const gx = 300 + 1.25 * tw + 22 * u, gy = sy + 0.25 * G.HH - 0.55 * G.HH * (opts.glass ?? 0);
  if (opts.glass !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.glass], [gx, gy]];
  // sack held low at the right side
  const kx = 300 + 1.25 * tw, ky = sy + 0.75 * G.HH;
  if (opts.sack) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.4 * G.HH], [kx, ky - 8 * u]];
  if (opts.sack) {
    p.poly([[kx - 34 * u, ky], [kx + 34 * u, ky], [kx + 42 * u, ky + 70 * u], [kx + 24 * u, ky + 96 * u], [kx - 24 * u, ky + 96 * u], [kx - 42 * u, ky + 70 * u]], '#c8a46a', 4 * u);
    for (const d of [-14, 6]) p.stroke([[kx + d * u, ky + 30 * u], [kx + (d + 8) * u, ky + 50 * u]], 2 * u, '#9a7a44');
    const b = opts.bun || 0;
    if (b > 0.02) { // rabbit head popping out of the sack opening
      const hy = ky - 30 * u * b;
      p.ell(kx - 10 * u, hy - 34 * u, 7 * u, 22 * u, '#e8e2d8', 3 * u); p.ell(kx + 10 * u, hy - 34 * u, 7 * u, 22 * u, '#e8e2d8', 3 * u);
      p.ell(kx, hy - 6 * u, 22 * u, 18 * u, '#f0ece4', 3.5 * u); p.dot(kx - 8 * u, hy - 9 * u, 3.5 * u); p.dot(kx + 8 * u, hy - 9 * u, 3.5 * u); p.ell(kx, hy - 1 * u, 4 * u, 3 * u, '#e88a9a', 0);
    }
    p.poly([[kx - 36 * u, ky - 4 * u], [kx + 36 * u, ky - 4 * u], [kx + 30 * u, ky + 8 * u], [kx - 30 * u, ky + 8 * u]], '#b8945a', 3 * u);
  }
  const cx = 300 + 1.25 * tw + 18 * u, cy = sy + 0.3 * G.HH - 0.45 * G.HH * (opts.carrot ?? 0);
  if (opts.carrot !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.15 * G.HH * opts.carrot], [cx, cy]];
  if (opts.gavel !== undefined) { const k = opts.gavel; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.3 * tw + 10 * u, sy - 0.15 * G.HH - 0.45 * G.HH * k]]; }
  if (opts.photo) { extra.armsL = [sL, [300 - 1.35 * tw, sy + 0.3 * G.HH], [300 - 1.55 * tw - 22 * u, sy + 0.2 * G.HH]]; }
  if (opts.tube) { extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.2 * G.HH], [300 + 1.25 * tw + 10 * u, sy - 0.1 * G.HH]]; }
  if (opts.bowl) extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.35 * tw, sy + 0.6 * G.HH]], extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.35 * tw, sy + 0.6 * G.HH]];
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.bowl) { const by = sy + 0.6 * G.HH; p.poly([[300 - 46 * u, by - 6 * u], [300 + 46 * u, by - 6 * u], [300 + 30 * u, by + 24 * u], [300 - 30 * u, by + 24 * u]], '#c8d4dc', 4 * u); p.ell(300, by - 6 * u, 46 * u, 9 * u, '#8a98a4', 3 * u); }
  if (opts.carrot !== undefined) { p.poly([[cx - 9 * u, cy - 4 * u], [cx + 9 * u, cy - 4 * u], [cx + 2 * u, cy + 46 * u], [cx - 2 * u, cy + 46 * u]], '#f08a2a', 3 * u);
    for (const d of [-8, 0, 8]) p.stroke([[cx, cy - 4 * u], [cx + d * u, cy - 26 * u]], 4 * u, '#3a8a3a'); }
  if (o.crown) drawCrown(p, o, opts);
  if (opts.gavel !== undefined) { const k = opts.gavel, hx = 300 + 1.3 * tw + 10 * u, hy = sy - 0.15 * G.HH - 0.45 * G.HH * k;
    p.stroke([[hx, hy + 6 * u], [hx + 8 * u, hy - 34 * u]], 4 * u, '#7a4b2a');
    p.poly([[hx - 10 * u, hy - 50 * u], [hx + 30 * u, hy - 42 * u], [hx + 27 * u, hy - 24 * u], [hx - 13 * u, hy - 32 * u]], '#8a5a30', 2 * u); }
  if (opts.photo) { // framed photograph of a young princess (generic face + tiara), held up in the left hand
    const hx = 300 - 1.55 * tw - 22 * u, hy = sy + 0.12 * G.HH;
    p.poly([[hx - 38 * u, hy - 48 * u], [hx + 38 * u, hy - 48 * u], [hx + 38 * u, hy + 48 * u], [hx - 38 * u, hy + 48 * u]], '#b8902a', 4 * u);
    p.poly([[hx - 30 * u, hy - 40 * u], [hx + 30 * u, hy - 40 * u], [hx + 30 * u, hy + 40 * u], [hx - 30 * u, hy + 40 * u]], '#e8e0cc', 2 * u);
    p.ell(hx, hy + 4 * u, 15 * u, 18 * u, '#f0d0b0', 2.5 * u); p.poly([[hx - 20 * u, hy - 4 * u], [hx + 20 * u, hy - 4 * u], [hx + 16 * u, hy - 22 * u], [hx - 16 * u, hy - 22 * u]], '#6a4a2a', 0);
    p.poly([[hx - 12 * u, hy - 20 * u], [hx - 6 * u, hy - 30 * u], [hx, hy - 22 * u], [hx + 6 * u, hy - 30 * u], [hx + 12 * u, hy - 20 * u]], '#e8c040', 2 * u);
    p.dot(hx - 5 * u, hy + 2 * u, 2 * u); p.dot(hx + 5 * u, hy + 2 * u, 2 * u); p.poly([[hx - 22 * u, hy + 40 * u], [hx + 22 * u, hy + 40 * u], [hx + 14 * u, hy + 22 * u], [hx - 14 * u, hy + 22 * u]], '#f4f0f4', 2 * u); }
  if (opts.tube) { const hx = 300 + 1.25 * tw + 10 * u, hy = sy - 0.1 * G.HH; p.poly([[hx - 7 * u, hy - 50 * u], [hx + 7 * u, hy - 50 * u], [hx + 7 * u, hy + 4 * u], [hx - 7 * u, hy + 4 * u]], '#dceef6', 2.5 * u); p.poly([[hx - 6 * u, hy - 18 * u], [hx + 6 * u, hy - 18 * u], [hx + 6 * u, hy + 3 * u], [hx - 6 * u, hy + 3 * u]], '#d84a6a', 0); }
  if (opts.paper) { const hx = 300 - 1.0 * tw, hy = sy + 0.75 * G.HH; p.poly([[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 20 * u], [hx + 14 * u, hy + 20 * u], [hx - 17 * u, hy + 18 * u]], '#f4efe0', 2 * u); for (let i = 0; i < 4; i++) p.stroke([[hx - 10 * u, hy - 12 * u + i * 8 * u], [hx + 9 * u, hy - 11 * u + i * 8 * u]], 1.5 * u); }
  if (opts.glass !== undefined) { p.stroke([[gx, gy], [gx + 6 * u, gy - 22 * u]], 4 * u, '#5a3a22'); p.ell(gx + 9 * u, gy - 38 * u, 17 * u, 17 * u, '#cfeaff', 4 * u); p.ell(gx + 4 * u, gy - 44 * u, 5 * u, 4 * u, '#ffffff', 0); }
};

/** rabbit, side view facing right, 300 x 240. a.o: { hop 0..1 (stretched), ears 0..1 (perk) } */
export const drawRabbit = (p, t, a = {}) => {
  const o = a.o || {}, hop = o.hop || 0, col = o.col || '#e8e2d8', dk = '#c8c0b4';
  const e = 8 + 10 * (o.ears ?? 1), ey = -8 * hop - e * 0.3;
  p.ell(196, 66 + ey, 14, 46, col, 5, 0, 360, -14); p.ell(222, 62 + ey, 14, 46, col, 5, 0, 360, 10);
  p.ell(222, 66 + ey, 6, 30, '#f0b0c0', 0, 0, 360, 10);
  p.ell(70, 160, 22, 20, '#ffffff', 5);
  p.ell(140, 150 - 10 * hop, 78 - 6 * hop, 52 + 4 * hop, col, 6);
  p.ell(110 - 14 * hop, 196 - 4 * hop, 38 + 16 * hop, 16, dk, 5);
  p.ell(196, 196 - 8 * hop, 18, 12, dk, 4);
  p.ell(214, 120 - 8 * hop, 50, 44, col, 6);
  p.dot(234, 110 - 8 * hop, 7); p.ell(260, 128 - 8 * hop, 7, 5, '#e88a9a', 3);
  p.stroke([[258, 138 - 8 * hop], [284, 132 - 8 * hop]], 2.5); p.stroke([[258, 142 - 8 * hop], [286, 146 - 8 * hop]], 2.5);
};

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.o.lines, a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = o.lines || ['HELLO!'];
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 270, 130, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fs = lines.length > 1 ? 62 : 92;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.1));
  g.restore();
};

/** newspaper sheet with headline, 400 x 300 */
export const drawPaper = (p, t, a = {}) => {
  const g = p.g;
  p.poly([[20, 20], [380, 30], [372, 280], [26, 270]], '#f4efe0', 7);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 30px Georgia, serif'; g.fillText('LONDON NEWS', 200, 56);
  p.stroke([[40, 78], [360, 82]], 3);
  g.font = '900 70px "Arial Black", Arial, sans-serif'; g.fillText((a.o && a.o.text) || 'RABBITS!', 200, 132);
  for (let i = 0; i < 5; i++) p.stroke([[44, 180 + i * 18], [i % 2 ? 300 : 350, 182 + i * 18]], 4, '#8a8a96');
};
/** sealed letter, 300 x 220 */
export const drawLetter = (p) => { p.poly([[20, 30], [280, 30], [280, 190], [20, 190]], '#f4ecd4', 7); p.stroke([[20, 30], [150, 120], [280, 30]], 6); p.ell(150, 118, 26, 26, '#b82a2a', 5); };
/** gold coin, 160 x 160 (a.rot = spin 0..1) */
export const drawCoin = (p, t, a = {}) => { const g = p.g, w = 60 * Math.max(0.15, Math.abs(Math.cos((a.rot || 0) * Math.PI * 2))); g.beginPath(); g.ellipse(80, 80, w, 60, 0, 0, 6.3); g.fillStyle = '#e8c040'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(80, 80, w * 0.6, 36, 0, 0, 6.3); g.lineWidth = 5; g.strokeStyle = '#b8902a'; g.stroke(); };
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#8ad0f0', 6); };

/** burlap food sack, 220 x 240; a.o.text label, a.rot spin in degrees */
export const drawSack = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}; g.save(); g.translate(110, 130); g.rotate(((a.rot || 0) * Math.PI) / 180); g.translate(-110, -130);
  p.poly([[60, 60], [160, 60], [190, 150], [176, 215], [44, 215], [30, 150]], o.col || '#d8b878', 7);
  p.poly([[78, 34], [142, 34], [152, 62], [68, 62]], '#c8a464', 6); p.stroke([[70, 62], [150, 62]], 8, '#8a6a3a');
  if (o.text) { g.fillStyle = '#5a2a1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${o.text.length > 6 ? 26 : 34}px "Arial Black", Arial, sans-serif`; g.fillText(o.text, 110, 145); }
  else for (const d of [-20, 18]) p.stroke([[110 + d, 110], [118 + d, 150]], 4, '#a8844a');
  g.restore();
};
/** snow flakes, 600 x 600 */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) { const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 4;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke(); }
};
/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 16 * (1 - k) + 4;
  p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], '#ffe27a', 4); } };

export const newPen = (g) => new Pen(g);

/** tear-off calendar sheet with a year, 360 x 300 */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1920), 180, 198); };
/** small gold crown (fx), 300 x 220 */
export const drawCrownFx = (p) => { const w = 120, yb = 190, h = 140, cx = 150;
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - h * 0.7], [cx + w * 0.55, yb - h * 0.35], [cx + w * 0.3, yb - h], [cx, yb - h * 0.45], [cx - w * 0.3, yb - h], [cx - w * 0.55, yb - h * 0.35], [cx - w, yb - h * 0.7]], '#e8c040', 8);
  p.poly([[cx - w, yb], [cx + w, yb], [cx + w, yb - 26], [cx - w, yb - 26]], '#c8282e', 6); for (const dx of [-0.3, 0.3]) p.ell(cx + w * dx, yb - h - 10, 14, 14, '#f4f0e8', 5); };
/** DNA double helix, 300 x 600; t = spin phase 0..1 */
export const drawDNA = (p, t) => { const g = p.g, ph = t * Math.PI * 2;
  for (let i = 0; i < 14; i++) { const y = 40 + i * 38, a = ph + i * 0.55, x1 = 150 + 100 * Math.sin(a), x2 = 150 - 100 * Math.sin(a);
    p.stroke([[x1, y], [x2, y]], 8, ['#e8502a', '#3a8ad8', '#e8c040', '#4aa84a'][i % 4]); }
  for (const s of [1, -1]) { const pts = []; for (let y = 40; y <= 534; y += 6) pts.push([150 + s * 100 * Math.sin(ph + (y - 40) / 38 * 0.55), y]); p.stroke(pts, 14, s > 0 ? '#5a4ab0' : '#c83a7a'); } };
/** result sheet with a big tick, 360 x 300 */
export const drawResult = (p, t, a = {}) => { const g = p.g; p.poly([[20, 20], [340, 26], [336, 286], [24, 280]], '#f4efe0', 7);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 52px "Arial Black", Arial, sans-serif'; g.fillText((a.o && a.o.text) || 'MATCH', 180, 80);
  if (t > 0.2) p.stroke([[110, 180], [160, 230], [260, 120]], 22, '#2a9a4a'); };
export const drawCat = (p, t, a = {}) => {
  const g = p.g, fur = a.col || '#e08a3a', dk = a.dk || '#a85a22', ph = (a.ph || 0) * Math.PI * 2, bx = 200, hx = 200, hy = 150;
  g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(bx + 60, 370);
  g.bezierCurveTo(bx + 170, 380, bx + 160 + 30 * Math.sin(ph), 260, bx + 130 + 40 * Math.sin(ph + 0.8), 200); g.stroke();
  g.strokeStyle = fur; g.lineWidth = 20; g.stroke();
  p.ell(bx, 300, 95, 95, fur, 7);
  p.ell(bx, 310, 50, 70, '#fbeedc', 0);
  for (const s of [-1, 1]) p.ell(bx + s * 40, 378, 32, 16, fur, 6);
  for (const s of [-1, 1]) { p.poly([[hx + s * 30, hy - 60], [hx + s * 88, hy - 120], [hx + s * 90, hy - 30]], fur, 7); p.poly([[hx + s * 42, hy - 62], [hx + s * 78, hy - 98], [hx + s * 80, hy - 46]], '#f0a0a8', 0); }
  p.ell(hx, hy, 100, 82, fur, 7);
  for (const k of [-1, 0, 1]) p.stroke([[hx + k * 22, hy - 80], [hx + k * 18, hy - 56]], 7, dk);
  p.poly([[hx - 12, hy + 14], [hx + 12, hy + 14], [hx, hy + 26]], '#e86a7a', 3);
  for (const s of [-1, 1]) for (const k of [-1, 1]) p.stroke([[hx + s * 30, hy + 22 + k * 5], [hx + s * 96, hy + 14 + k * 14]], 3);
  const e = a.expr || 'sly';
  if (e === 'lick') { for (const s of [-1, 1]) p.arc(hx + s * 38, hy - 10, 18, 12, 200, 340, 6); const k = a.lick || 0;
    p.ell(hx, hy + 46, 14, 12 + 8 * k, '#e86a7a', 3); p.ell(hx + 34, hy + 70 - 20 * k, 26, 24, fur, 6); }
  else { for (const s of [-1, 1]) { p.ell(hx + s * 38, hy - 12, 22, 18, '#d8e86a', 5); p.ell(hx + s * 38, hy - 12, 5, 15, INK, 0); p.stroke([[hx + s * 14, hy - 26], [hx + s * 62, hy - 34]], 6); }
    p.arc(hx - 12, hy + 30, 12, 9, 20, 160, 4); p.arc(hx + 12, hy + 30, 12, 9, 20, 160, 4);
    if (e === 'grin') { p.poly([[hx - 16, hy + 36], [hx - 10, hy + 50], [hx - 4, hy + 37]], '#ffffff', 2); p.poly([[hx + 16, hy + 36], [hx + 10, hy + 50], [hx + 4, hy + 37]], '#ffffff', 2); } }
};
