// Cast for "Napoleon and the rabbits" (1807). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  nap: { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#f0ece0', skin: SKINS[0] },
  ber: { jacket: '#3a4c80', pants: '#f0ece0', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#c0353a', skin: SKINS[1], build: 'stout', moustache: '#6a4428' },
  doc: { jacket: '#2a2a34', pants: '#3a3a44', boots: INK, hat: 'hair', hair: '#c8c4bc', buttons: '#c8c8d0', skin: SKINS[0], moustache: '#c8c4bc', build: 'stout' },
  gren1: { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'shako_tall', buttons: '#e8c45a', belt: '#f0ece0', skin: SKINS[1], moustache: '#3a2a1e' },
  gren2: { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'shako_tall', buttons: '#e8c45a', belt: '#f0ece0', skin: SKINS[2] },
  gren3: { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'shako_tall', buttons: '#e8c45a', belt: '#f0ece0', skin: SKINS[0], moustache: '#6a4428' },
  gill: { jacket: '#6a4a2e', pants: '#3a3240', boots: INK, hat: 'hair', hair: '#9a9088', buttons: '#c8a050', skin: SKINS[0] },
  lon1: { jacket: '#3f6fb5', pants: '#3b3f52', boots: '#4a3426', hat: 'tophat', skin: SKINS[1], moustache: '#4a3426' },
  lon2: { jacket: '#8c3b4a', pants: '#3b3f52', boots: '#4a3426', hat: 'bonnet', dress: '#d9a441', skin: SKINS[0] },
  lon3: { jacket: '#5d7a3a', pants: '#3b3f52', boots: '#4a3426', hat: 'bowler', skin: SKINS[2] },
  lon4: { jacket: '#2f5f6a', pants: '#3b3f52', boots: '#4a3426', hat: 'bonnet', dress: '#c25a7a', skin: SKINS[1] },
};
const KIDNAP = { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#f0ece0', skin: SKINS[0], build: 'kid' };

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
  if (opts.news) { const ny = sy + 0.42 * G.HH; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.4 * G.HH], [300 + 60 * u, ny + 6 * u]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.4 * G.HH], [300 - 60 * u, ny + 6 * u]]; }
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
  const qx = 300 + 1.2 * tw, qy = sy + 0.35 * G.HH;
  if (opts.quill !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.35 * G.HH], [qx, qy + 6 * u * Math.sin(opts.quill * 6.28)]];
  const cx = 300 + 1.25 * tw + 18 * u, cy = sy + 0.3 * G.HH - 0.45 * G.HH * (opts.carrot ?? 0);
  if (opts.carrot !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.15 * G.HH * opts.carrot], [cx, cy]];
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.carrot !== undefined) { p.poly([[cx - 9 * u, cy - 4 * u], [cx + 9 * u, cy - 4 * u], [cx + 2 * u, cy + 46 * u], [cx - 2 * u, cy + 46 * u]], '#f08a2a', 3 * u);
    for (const d of [-8, 0, 8]) p.stroke([[cx, cy - 4 * u], [cx + d * u, cy - 26 * u]], 4 * u, '#3a8a3a'); }
  if (o.crown) drawCrown(p, o, opts);
  if (opts.quill !== undefined) { p.stroke([[qx, qy], [qx + 30 * u, qy - 60 * u]], 3 * u, '#f4f0e6'); p.poly([[qx + 14 * u, qy - 30 * u], [qx + 40 * u, qy - 72 * u], [qx + 22 * u, qy - 26 * u]], '#f8f8f4', 1.5 * u); }
  if (opts.news) { // newspaper held in front of the chest with both hands, text reads correctly (never flip)
    const ny = sy + 0.42 * G.HH, w = 60 * u, h = 44 * u, g = p.g;
    p.poly([[300 - w, ny - h], [300 + w, ny - h], [300 + w - 2 * u, ny + h], [300 - w + 2 * u, ny + h]], '#f4efe0', 3 * u);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(17 * u)}px "Arial Black", Arial, sans-serif`;
    g.fillText('LITTLE', 300, ny - 22 * u); g.fillText('BONEY!', 300, ny - 2 * u);
    for (let i = 0; i < 3; i++) p.stroke([[300 - w + 10 * u, ny + 16 * u + i * 8 * u], [300 + w - 10 * u, ny + 16 * u + i * 8 * u]], 2 * u, '#8a8a96');
    for (const s2 of [-1, 1]) p.ell(300 + s2 * w, ny + 6 * u, 9 * u, 9 * u, o.skin, 3 * u);
  }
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

export const newPen = (g) => new Pen(g);

/** text board, 500 x 260: a.o.text big, a.o.sub small; t = pop */
export const drawSignT = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const o = a.o || {};
  g.save(); g.translate(250, 130); const s = 0.4 + 0.6 * k; g.scale(s, s); g.translate(-250, -130);
  p.poly([[20, 20], [480, 14], [486, 246], [14, 240]], o.bg || '#f4ecd4', 8);
  g.fillStyle = o.fg || INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${o.fs || 120}px "Arial Black", Arial, sans-serif`; g.fillText(o.text || '', 250, o.sub ? 112 : 132);
  if (o.sub) { g.font = '900 44px "Arial Black", Arial, sans-serif'; g.fillStyle = o.subc || '#b8282e'; g.fillText(o.sub, 250, 206); }
  g.restore();
};
/** two inch rulers compared, 600 x 420: French 2.71 cm vs English 2.54 cm (true ratio); t reveals */
export const drawRulers = (p, t, a = {}) => {
  const g = p.g, o = a.o || {};
  p.poly([[14, 14], [586, 14], [586, 406], [14, 406]], '#f4ecd4', 8);
  const px = 140; // px per cm
  const bar = (y, cm, col, lab, sub, k) => {
    if (k <= 0) return; const w = cm * px * Math.min(1, k);
    g.fillStyle = INK; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '900 38px "Arial Black", Arial, sans-serif'; g.fillText(lab, 50, y - 50);
    p.poly([[60, y - 22], [60 + w, y - 22], [60 + w, y + 22], [60, y + 22]], col, 6);
    for (let i = 0; i <= 8; i++) { const x = 60 + w * i / 8; p.stroke([[x, y - 22], [x, y - (i % 4 ? 8 : 0)]], 3); }
    if (k >= 1) { g.font = '900 30px Arial, sans-serif'; g.fillStyle = '#5a4a3a'; g.fillText(sub, 70 + w, y + 2); }
  };
  bar(140, 2.71, '#3a5ab8', 'FRENCH INCH', '2.71 cm', o.a ?? 1);
  bar(320, 2.54, '#c8282e', 'ENGLISH INCH', '2.54 cm', o.b ?? 1);
};
/** caricature sheet, 600 x 800: tiny screaming kid-Napoleon; t = drawn part (top-down reveal); a.o.cap shows LITTLE BONEY */
export const drawCartoon = (p, t, a = {}) => {
  const g = p.g, o = a.o || {};
  p.poly([[10, 10], [590, 10], [590, 790], [10, 790]], '#fbf6e8', 8);
  p.poly([[30, 30], [570, 30], [570, 770], [30, 770]], null, 3);
  const k = Math.min(1, Math.max(0, t));
  if (k > 0) {
    g.save(); g.beginPath(); g.rect(30, 30, 540, 740 * k); g.clip();
    g.save(); g.translate(300, 130); g.scale(0.62, 0.62); g.translate(-300, 0);
    drawPerson(p, KIDNAP, { mode: 'stand', expr: o.expr || 'shock', seed: 5, cheer: o.arms ?? 1, headTilt: o.tilt || 0 });
    g.restore();
    // tantrum scribbles
    for (let i = 0; i < 3; i++) p.stroke([[110 + i * 12, 200 + i * 20], [70 + i * 8, 180 + i * 24]], 5);
    for (let i = 0; i < 3; i++) p.stroke([[490 - i * 12, 200 + i * 20], [530 - i * 8, 180 + i * 24]], 5);
    g.restore();
  }
  if (o.cap) { const c = Math.min(1, o.cap);
    g.save(); g.translate(300, 700); g.scale(0.5 + 0.5 * c, 0.5 + 0.5 * c);
    p.poly([[-250, -50], [250, -50], [250, 50], [-250, 50]], '#c8282e', 6);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 64px "Arial Black", Arial, sans-serif'; g.fillText('LITTLE BONEY', 0, 4);
    g.restore(); }
};
/** giant pencil, 160 x 760, tip at the bottom */
export const drawPencil = (p) => {
  p.poly([[40, 40], [120, 40], [120, 110], [40, 110]], '#f08aa0', 6);
  p.poly([[36, 110], [124, 110], [124, 150], [36, 150]], '#b8bcc4', 6);
  p.poly([[40, 150], [120, 150], [120, 600], [40, 600]], '#f2c230', 6);
  p.stroke([[80, 150], [80, 600]], 3, '#c8981e');
  p.poly([[40, 600], [120, 600], [80, 730]], '#f0d0a0', 6);
  p.poly([[66, 686], [94, 686], [80, 730]], '#3a3440', 3);
};
