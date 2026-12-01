// Cast for "Mary Toft and the rabbits" (Godalming / London 1726). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  gleb: { jacket: '#6a4a34', pants: '#3a3030', boots: INK, hat: 'hair', hair: '#3a2a20', buttons: '#e8c45a', skin: SKINS[0], moustache: '#3a2a20' },
  actor: { jacket: '#8a2a3a', pants: '#2a2430', boots: INK, hat: 'hair', hair: '#3a2a20', buttons: '#e8c45a', sash: '#e8c45a', skin: SKINS[0], moustache: '#3a2a20' },
  driver: { jacket: '#3a3a3a', pants: '#2a2630', boots: INK, hat: 'cap', cap: '#5a4a3a', buttons: '#c8a040', skin: SKINS[1] },
  pilot: { jacket: '#7a5a3a', pants: '#4a3a2a', boots: INK, hat: 'cap', cap: '#5a3a22', buttons: '#c8a040', skin: SKINS[1] },
  man1: { jacket: '#4a6a8a', pants: '#3a3a44', boots: '#2a1e16', hat: 'bowler', cap: '#2a2224', buttons: '#2a3040', skin: SKINS[1] },
  lady1: { jacket: '#b85a6a', pants: '#3a3040', boots: '#3a2a1e', hat: 'bonnet', dress: '#b85a6a', skin: SKINS[2] },
  man2: { jacket: '#5a6a4a', pants: '#4a3a2a', boots: '#2a1e16', hat: 'slouch', cap: '#4a3a2a', buttons: '#c8a040', skin: SKINS[2], moustache: '#6a4428' },
  lady2: { jacket: '#5a8fc2', pants: '#3a3040', boots: '#3a2a1e', hat: 'bonnet', dress: '#5a8fc2', skin: SKINS[1] },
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
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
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
  // gavel in the right hand: k 1 = raised, 0 = struck down (stays inside the card)
  let gv = null;
  if (opts.gavel !== undefined) { const k = opts.gavel; const hx = 300 + 1.35 * tw + 14 * u, hy = sy + 0.45 * G.HH - 0.75 * G.HH * k;
    extra.armsR = [sR, [300 + 1.45 * tw + 6 * u, sy + 0.2 * G.HH - 0.25 * G.HH * k], [hx, hy]]; gv = [hx, hy]; }
  // hand scratching the side of the head
  if (opts.scratch !== undefined) { const k = opts.scratch; extra.armsR = [sR, [300 + 1.5 * tw + 8 * u, sy - 0.05 * G.HH], [300 + 0.95 * tw + 4 * u * k, G.hc - 0.35 * G.b]]; }
  // notebook held in front (left hand) + pencil (right hand)
  if (opts.note) { extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.42 * G.HH], [300 - 0.35 * tw, sy + 0.5 * G.HH]]; extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.42 * G.HH], [300 + 0.3 * tw, sy + 0.44 * G.HH - 6 * u * (opts.note % 1)]]; }
  // pulling the rip cord: right hand from chest (0) up to above the shoulder (1); cord runs to the chest
  let cord = null;
  if (opts.pull !== undefined) { const k = opts.pull; const hx = 300 + 1.2 * tw + 10 * u, hy = sy + 0.3 * G.HH - 0.65 * G.HH * k;
    extra.armsR = [sR, [300 + 1.45 * tw + 4 * u, sy + 0.15 * G.HH - 0.2 * G.HH * k], [hx, hy]]; cord = [hx, hy]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.straps) { for (const s of [-1, 1]) p.stroke([[300 + s * 0.75 * tw, sy - 0.02 * G.HH], [300 + s * 0.55 * tw, sy + 0.55 * G.HH]], 7 * u, '#5a4a2a');
    p.stroke([[300 - 0.62 * tw, sy + 0.3 * G.HH], [300 + 0.62 * tw, sy + 0.3 * G.HH]], 6 * u, '#5a4a2a'); p.ell(300, sy + 0.3 * G.HH, 9 * u, 9 * u, '#d8b050', 2.5 * u); }
  if (cord) { const [hx, hy] = cord; p.stroke([[300 + 0.1 * tw, sy + 0.3 * G.HH], [hx - 2 * u, hy + 6 * u]], 2.5 * u, '#d8b050'); p.ell(hx, hy - 2 * u, 9 * u, 9 * u, '#c8282e', 3 * u); }
  if (opts.note) { const nx = 300 - 0.05 * tw, ny = sy + 0.5 * G.HH; p.poly([[nx - 24 * u, ny - 30 * u], [nx + 24 * u, ny - 28 * u], [nx + 22 * u, ny + 24 * u], [nx - 25 * u, ny + 22 * u]], '#f4efe0', 2.5 * u);
    for (let i = 0; i < 4; i++) p.stroke([[nx - 16 * u, ny - 18 * u + i * 10 * u], [nx + 15 * u, ny - 17 * u + i * 10 * u]], 1.5 * u, '#8a8a96');
    const px = 300 + 0.3 * tw, py = sy + 0.44 * G.HH - 6 * u * (opts.note % 1); p.stroke([[px, py], [px - 10 * u, py - 26 * u]], 4 * u, '#e8b030'); }
  if (gv) { const [hx, hy] = gv; p.stroke([[hx, hy + 10 * u], [hx, hy - 30 * u]], 5 * u, '#6a3a1e'); p.poly([[hx - 24 * u, hy - 30 * u], [hx + 24 * u, hy - 30 * u], [hx + 24 * u, hy - 50 * u], [hx - 24 * u, hy - 50 * u]], '#8a4a26', 3 * u); }
  if (o.crown) drawCrown(p, o, opts);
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
  g.font = '900 30px Georgia, serif'; g.fillText('NEW YORK NEWS', 200, 56);
  p.stroke([[40, 78], [360, 82]], 3);
  g.font = '900 70px "Arial Black", Arial, sans-serif'; g.fillText((a.o && a.o.text) || 'RABBITS!', 200, 132);
  for (let i = 0; i < 5; i++) p.stroke([[44, 180 + i * 18], [i % 2 ? 300 : 350, 182 + i * 18]], 4, '#8a8a96');
};
/** sealed letter, 300 x 220 */
export const drawLetter = (p) => { p.poly([[20, 30], [280, 30], [280, 190], [20, 190]], '#f4ecd4', 7); p.stroke([[20, 30], [150, 120], [280, 30]], 6); p.ell(150, 118, 26, 26, '#b82a2a', 5); };
/** gold coin, 160 x 160 (a.rot = spin 0..1) */
export const drawCoin = (p, t, a = {}) => { const g = p.g, w = 60 * Math.max(0.15, Math.abs(Math.cos((a.rot || 0) * Math.PI * 2))); g.beginPath(); g.ellipse(80, 80, w, 60, 0, 0, 6.3); g.fillStyle = '#e8c040'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(80, 80, w * 0.6, 36, 0, 0, 6.3); g.lineWidth = 5; g.strokeStyle = '#b8902a'; g.stroke(); };
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#8ad0f0', 6); };

/** parachute behind a moving object, 600 x 500; lines meet at the bottom centre (300, 480).
 * t 0 = packed bundle, 1 = full canopy; a.o.flat (0..1) collapses it onto the ground */
export const drawChute = (p, t, a = {}) => {
  const g = p.g, o = a.o || {}, flat = o.flat || 0, k = Math.max(0, Math.min(1, t));
  const ax = 300, ay = 480;
  if (flat > 0) { // collapsed silk lying on the road
    const w = 230, h = 60 + 30 * (1 - flat);
    p.poly([[ax - w, ay], [ax - w * 0.7, ay - h], [ax - w * 0.2, ay - h * 0.6], [ax + w * 0.2, ay - h * 1.1], [ax + w * 0.7, ay - h * 0.5], [ax + w, ay]], '#f4f0e8', 7);
    for (const x of [-120, -20, 90]) p.stroke([[ax + x, ay - 10], [ax + x + 30, ay - h * 0.7]], 4, '#c8c0b4');
    return; }
  if (k < 0.08) { p.ell(ax, ay - 40, 46, 34, '#c8b08a', 6); return; }
  const w = 40 + 240 * k, top = ay - 80 - 340 * k, cy = top + 120 * k;
  for (const s of [-1, -0.5, 0, 0.5, 1]) p.stroke([[ax, ay], [ax + s * w * 0.95, cy + 40 * k]], 3, '#6a6460');
  g.save(); g.beginPath(); g.moveTo(ax - w, cy + 40 * k);
  g.bezierCurveTo(ax - w, top - 20 * k, ax + w, top - 20 * k, ax + w, cy + 40 * k);
  for (let i = 4; i >= 0; i--) { const x0 = ax - w + (i + 1) * (2 * w / 5), x1 = ax - w + i * (2 * w / 5); g.quadraticCurveTo((x0 + x1) / 2, cy + 10 * k, x1, cy + 40 * k); }
  g.closePath(); g.fillStyle = '#f4f0e8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.clip(); g.fillStyle = '#d8402e'; for (const i of [1, 3]) { g.beginPath(); g.moveTo(ax, top - 40); g.lineTo(ax - w + i * (2 * w / 5), cy + 60); g.lineTo(ax - w + (i + 1) * (2 * w / 5), cy + 60); g.closePath(); g.fill(); }
  g.restore(); p.ell(ax, ay - 6, 14, 10, '#5a4a2a', 4);
};
/** silk heap turning into a backpack, 400 x 300; t 0 = big heap, 1 = packed backpack */
export const drawSilk = (p, t) => {
  const k = Math.max(0, Math.min(1, t)), h = 1 - k;
  if (h > 0.05) { const w = 40 + 150 * h, ht = 20 + 110 * h;
    p.poly([[200 - w, 280], [200 - w * 0.8, 280 - ht * 0.7], [200 - w * 0.3, 280 - ht], [200 + w * 0.2, 280 - ht * 0.8], [200 + w * 0.7, 280 - ht * 0.95], [200 + w, 280]], '#f4f0e8', 6);
    for (const x of [-0.5, 0, 0.45]) p.stroke([[200 + x * w, 276], [200 + x * w + 14, 280 - ht * 0.6]], 3, '#c8c0b4'); }
  if (k > 0.25) { const s = Math.min(1, (k - 0.25) / 0.5), bw = 90 * s, bh = 110 * s, bx = 200 + 120 * (1 - s) * 0;
    p.poly([[bx - bw, 280], [bx + bw, 280], [bx + bw * 0.9, 280 - bh], [bx - bw * 0.9, 280 - bh]], '#8a7a4a', 6);
    p.poly([[bx - bw * 0.95, 280 - bh * 0.95], [bx + bw * 0.95, 280 - bh * 0.95], [bx + bw * 0.8, 280 - bh * 1.25], [bx - bw * 0.8, 280 - bh * 1.25]], '#6a5a32', 5);
    for (const s2 of [-0.5, 0.5]) p.stroke([[bx + s2 * bw, 280 - bh * 1.2], [bx + s2 * bw, 280 - bh * 0.2]], 5, '#3a2a1a'); }
};
/** speed lines, 600 x 200 */
export const drawSpeed = (p, t) => { for (let i = 0; i < 5; i++) { const y = 30 + i * 35, x0 = 40 + ((i * 97 + t * 400) % 200); p.stroke([[x0, y], [x0 + 220 + (i % 2) * 80, y]], 7, '#ffffff'); } };
export const newPen = (g) => new Pen(g);
