// Cast for "Napoleon and the rabbits" (1807). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  jos: { jacket: '#f8f4ec', pants: '#f0ece0', boots: '#c8a080', hat: 'hair', hair: '#3a2418', dress: '#f8f4ec', sash: '#d8607a', skin: SKINS[0], curls: true },
  jose: { jacket: '#f8f4ec', pants: '#f0ece0', boots: '#c8a080', hat: 'hair', hair: '#3a2418', dress: '#f8f4ec', sash: '#b8282e', skin: SKINS[0], crown: true, curls: true },
  josk: { jacket: '#f4d870', pants: '#f0ece0', boots: '#c8a080', hat: 'hair', hair: '#3a2418', dress: '#f4d870', sash: '#e87a3a', skin: SKINS[0], build: 'kid', curls: true },
  nap: { jacket: '#28386a', pants: '#f0ece0', boots: INK, hat: 'bicorne', buttons: '#e8c45a', sash: '#f0ece0', skin: SKINS[0] },
  napc: { jacket: '#6a1e2a', pants: '#f0ece0', boots: INK, hat: 'hair', hair: '#3a2a1e', buttons: '#e8c45a', sash: '#e8c040', skin: SKINS[0], crown: true },
  gen1: { jacket: '#3f6fb5', pants: '#f0ece0', boots: INK, hat: 'hair', hair: '#d8d0c0', buttons: '#e8c45a', skin: SKINS[1] },
  gen2: { jacket: '#8c3b4a', pants: '#f0ece0', boots: INK, hat: 'hair', hair: '#5a3a22', buttons: '#e8c45a', skin: SKINS[0], moustache: '#5a3a22' },
  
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
const R1 = (s) => { const x = Math.sin(s * 91.7 + 2.3) * 43758.5453; return x - Math.floor(x); };
const o2hair = (o) => o.hair || '#2a1e18';
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  // bow in the right hand: k 1 raised and drawn, 0 lowered at the side; stays inside the card
  const bk = opts.bow, bwx = 300 + 1.25 * tw + 14 * u, bwy = sy + 0.55 * G.HH - (bk ?? 0) * 0.75 * G.HH;
  if (bk !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH - 0.4 * G.HH * bk], [bwx, bwy]];
  if (opts.cat) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.3 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.3 * tw, sy + 0.62 * G.HH]]; }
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
  const zx = 300 + 1.25 * tw + 16 * u, zy = sy + 0.2 * G.HH - 0.5 * G.HH * (opts.razor ?? 0);
  if (opts.razor !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * opts.razor], [zx, zy]];
  const kc = opts.cane, cnx = 300 + (1.25 * tw + 14 * u) * (1 - (kc ?? 0)) + 34 * u * (kc ?? 0), cny = sy + 0.45 * G.HH - 0.5 * G.HH * (kc ?? 0);
  if (kc !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.35 * G.HH - 0.1 * G.HH * kc], [cnx, cny]];
  const sc = opts.scalp; // { hair 0..1, tat 0..1 }
  if (sc) o = { ...o, hat: sc.hair >= 0.9 ? 'hair' : undefined };
  bodyFront(p, o, { ...opts, ...extra });
  if (o.curls) { const hc = G.hc, A2 = G.a, B2 = G.b, hcol = o.hair;
    p.ell(300, hc - 1.0 * B2, 0.34 * A2, 0.24 * B2, hcol, 4 * u); p.ell(300, hc - 0.86 * B2, 0.36 * A2, 0.06 * B2, o.sash, 2 * u);
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) p.ell(300 + sd * (0.93 - 0.04 * k) * A2, hc - 0.2 * B2 + k * 0.3 * B2, 0.15 * A2, 0.17 * B2, hcol, 3.5 * u); }
  if (sc && sc.hair < 0.9) {
    const hc = G.hc, cy = hc - 0.5 * G.b, rx = 0.6 * G.a, ry = 0.3 * G.b;
    const tk = Math.max(0, Math.min(1, sc.tat || 0)) * (1 - Math.min(1, sc.hair / 0.6));
    if (tk > 0) { // tattooed marks, written row by row
      const g = p.g; g.save(); g.globalAlpha = 0.85;
      const rows = [[-0.62, 5], [0.62, 4]]; let n = 0, tot = 9, show = Math.round(tot * Math.min(1, (sc.tat || 0)));
      for (const [ry0, cnt] of rows) for (let i = 0; i < cnt; i++) {
        if (n++ >= show) continue;
        const x = 300 + (i - (cnt - 1) / 2) * rx * 0.36, y = cy + ry0 * ry;
        const v = (i * 7 + ry0 * 10 + 13) % 4;
        const c2 = '#2a3a6a', w = 2.8 * u, h = 7 * u;
        if (v < 1) p.stroke([[x - h * 0.5, y + h * 0.6], [x, y - h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
        else if (v < 2) { p.stroke([[x - h * 0.5, y - h * 0.6], [x + h * 0.5, y - h * 0.6]], w, c2); p.stroke([[x, y - h * 0.6], [x, y + h * 0.6]], w, c2); }
        else if (v < 3) p.stroke([[x + h * 0.5, y - h * 0.6], [x - h * 0.4, y - h * 0.6], [x + h * 0.2, y], [x - h * 0.4, y + h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
        else p.stroke([[x - h * 0.5, y + h * 0.6], [x - h * 0.5, y - h * 0.6], [x + h * 0.5, y - h * 0.6], [x + h * 0.5, y + h * 0.6]], w, c2);
      }
      g.restore();
    }
    const nd = Math.round(90 * Math.min(1, sc.hair / 0.9));
    for (let i = 0; i < nd; i++) { const a = R1(i * 3.1) * 6.283, r = Math.sqrt(R1(i * 7.7)); const x = 300 + Math.cos(a) * r * 0.95 * G.a, y = hc - 0.42 * G.b + Math.sin(a) * r * 0.5 * G.b;
      if (y < hc - 0.05 * G.b) p.ell(x, y, (1.6 + 2.6 * sc.hair) * u, (1.6 + 2.6 * sc.hair) * u, o2hair(o), 0); }
  }
  if (opts.carrot !== undefined) { p.poly([[cx - 9 * u, cy - 4 * u], [cx + 9 * u, cy - 4 * u], [cx + 2 * u, cy + 46 * u], [cx - 2 * u, cy + 46 * u]], '#f08a2a', 3 * u);
    for (const d of [-8, 0, 8]) p.stroke([[cx, cy - 4 * u], [cx + d * u, cy - 26 * u]], 4 * u, '#3a8a3a'); }
  if (o.crown) drawCrown(p, o, opts);
  if (bk !== undefined) { const L = 0.62 * G.HH, ang = -0.35 + 0.35 * bk, cxb = bwx, cyb = bwy;
    const dx = Math.sin(ang) * L, dy = Math.cos(ang) * L, top = [cxb + dx * 0.5, cyb - dy], bot = [cxb - dx * 0.5, cyb + dy * 0.6];
    p.stroke([top, [cxb + 26 * u, cyb - dy * 0.2], [cxb + 26 * u, cyb + dy * 0.1], bot], 9 * u, '#8a5a2a');
    p.stroke([top, [cxb - 6 * u * bk, cyb - dy * 0.05], bot], 1.5 * u, '#f4f0e6'); }
  if (kc !== undefined) { const top = [cnx - 26 * u * kc - 6 * u, cny - 70 * u + 30 * u * kc], bot = [cnx + 8 * u, cny + 70 * u - 20 * u * kc];
    p.stroke([top, bot], 13 * u, '#b8c860'); p.stroke([top, bot], 9 * u, '#d8e080');
    for (const tt of [0.25, 0.55, 0.8]) { const x = top[0] + (bot[0] - top[0]) * tt, y = top[1] + (bot[1] - top[1]) * tt; p.stroke([[x - 7 * u, y], [x + 7 * u, y]], 2.5 * u, '#7a8a30'); }
    p.ell(cnx, cny, 9 * u, 9 * u, o.skin, 3 * u); }
  if (opts.razor !== undefined) { p.stroke([[zx, zy + 4 * u], [zx + 4 * u, zy - 20 * u]], 5 * u, '#6a4424');
    p.poly([[zx + 2 * u, zy - 20 * u], [zx + 26 * u, zy - 30 * u], [zx + 30 * u, zy - 20 * u], [zx + 6 * u, zy - 12 * u]], '#d8dce4', 2.5 * u); }
  if (opts.cat) { const k2 = typeof opts.cat === 'object' ? opts.cat : {}; catFace(p, 300, sy + 0.5 * G.HH, 1.05 * u, k2.col || '#e8a050', k2.meow); }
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

/** cat seen from the front, held in arms: head + body, centre (x, y), scale u */
export const catFace = (p, x, y, u, col, meow) => {
  p.ell(x, y + 34 * u, 40 * u, 30 * u, col, 4 * u);
  p.poly([[x - 34 * u, y - 18 * u], [x - 28 * u, y - 54 * u], [x - 8 * u, y - 30 * u]], col, 4 * u);
  p.poly([[x + 34 * u, y - 18 * u], [x + 28 * u, y - 54 * u], [x + 8 * u, y - 30 * u]], col, 4 * u);
  p.ell(x, y - 6 * u, 36 * u, 30 * u, col, 4 * u);
  p.ell(x - 13 * u, y - 10 * u, 6 * u, 8 * u, '#ffffff', 2.5 * u); p.ell(x + 13 * u, y - 10 * u, 6 * u, 8 * u, '#ffffff', 2.5 * u);
  p.dot(x - 12 * u, y - 9 * u, 3.5 * u); p.dot(x + 14 * u, y - 9 * u, 3.5 * u);
  p.poly([[x - 4 * u, y + 2 * u], [x + 4 * u, y + 2 * u], [x, y + 7 * u]], '#e88a9a', 1.5 * u);
  if (meow) p.ell(x, y + 14 * u, 5 * u, 6 * u, '#6a2a3a', 2 * u);
  for (const s2 of [-1, 1]) for (const d of [-3, 3]) p.stroke([[x + s2 * 12 * u, y + 6 * u + d * u], [x + s2 * 36 * u, y + 4 * u + d * 2 * u]], 1.5 * u);
};
/** sitting / walking cat, side view facing right, 320 x 300 (feet at y 285). a.o: { col, sleep, yawn, walk (phase), tail (phase), gold } */
export const drawCat = (p, t, a = {}) => {
  const o = a.o || {}, col = o.col || '#e8a050', dk = o.dk || '#c07a34', g = p.g;
  const tl = Math.sin((o.tail || 0) * 6.28);
  if (o.walk !== undefined) { // walking: long body, alternating legs
    const ph = o.walk * 6.28;
    p.stroke([[70, 170], [40, 120 + 20 * tl], [50, 80 + 25 * tl]], 14, col);
    for (const [x, s2] of [[100, 1], [130, -1], [200, -1], [230, 1]]) p.stroke([[x, 180], [x + 18 * Math.sin(ph) * s2, 282]], 16, s2 > 0 ? col : dk);
    p.ell(160, 175, 95, 45, col, 5);
    p.ell(250, 125, 48, 42, col, 5);
    p.poly([[222, 98], [226, 58], [248, 88]], col, 5); p.poly([[256, 88], [276, 56], [282, 96]], col, 5);
    p.dot(268, 120, 6); p.ell(296, 136, 6, 4, '#e88a9a', 2);
    for (const d of [-4, 4]) p.stroke([[288, 140 + d], [316, 136 + d * 2]], 2);
    return;
  }
  // sitting
  p.stroke([[130, 278], [60, 282], [36, 250 + 10 * tl], [44, 220 + 20 * tl]], 14, dk);
  p.ell(150, 220, 72, 66, col, 5);
  p.ell(185, 270, 30, 14, col, 4); p.ell(130, 272, 30, 14, dk, 4);
  p.stroke([[190, 200], [196, 276]], 16, col);
  const hy = o.sleep ? 140 : 120;
  p.ell(200, hy, 58, 50, col, 5);
  p.poly([[160, hy - 30], [156, hy - 80], [190, hy - 46]], col, 5); p.poly([[214, hy - 46], [244, hy - 84], [246, hy - 30]], col, 5);
  p.poly([[166, hy - 36], [164, hy - 66], [182, hy - 46]], '#f0b0b8', 0);
  if (o.gold) { p.ell(158, hy + 10, 7, 9, null, 4); g.strokeStyle = '#e8c040'; p.ell(158, hy + 10, 7, 9, null, 0); p.poly([[150, 196], [250, 186], [246, 200], [152, 210]], '#e8c040', 4); }
  if (o.sleep) { for (const x of [190, 228]) p.arc(x, hy - 4, 10, 6, 20, 160, 4); }
  else { for (const x of [190, 228]) { p.ell(x, hy - 6, 9, 12, '#d8f0a0', 3); p.ell(x + 1, hy - 6, 3, 10, '#241726', 0); } }
  p.poly([[203, hy + 10], [213, hy + 10], [208, hy + 17]], '#e88a9a', 2);
  if (o.yawn) p.ell(208, hy + 28, 10 * o.yawn + 3, 14 * o.yawn + 2, '#7a2a3a', 3);
  else p.arc(208, hy + 20, 8, 5, 20, 160, 3);
  for (const s2 of [-1, 1]) for (const d of [-4, 4]) p.stroke([[208 + s2 * 18, hy + 16 + d], [208 + s2 * 50, hy + 12 + d * 2]], 2);
};
/** banner on a pole (300 x 600): a.o.kind 'egy' (blue/gold stripes, eye) or 'per' (red with gold winged disc); a.o.ph wave phase */
export const drawBanner = (p, t, a = {}) => {
  const kind = (a.o && a.o.style) || 'egy', ph = (a.o && a.o.ph) || 0;
  p.stroke([[60, 590], [60, 20]], 14, '#5a3a20'); p.stroke([[60, 590], [60, 20]], 8, '#8a5a30');
  const pts = []; for (let i = 0; i <= 10; i++) pts.push([66 + i * 22, 40 + 10 * Math.sin(ph * 6.28 + i * 0.6) * (i / 10)]);
  const bot = pts.map(([x, y]) => [x, y + 220]).reverse();
  const shape = [...pts, ...bot];
  p.poly(shape, kind === 'per' ? '#b8282e' : kind === 'gre' ? '#f4efe4' : '#2a5aa8', 6);
  p.clip(shape, () => {
    if (kind === 'gre') { for (const y of [70, 130, 190]) p.poly([[60, y], [300, y], [300, y + 26], [60, y + 26]], '#2a5aa8', 0); }
    else if (kind === 'egy') { for (const y of [80, 150, 220]) p.poly([[60, y], [300, y], [300, y + 22], [60, y + 22]], '#e8c040', 0); }
    else { p.ell(176, 150, 34, 34, '#e8c040', 4); p.poly([[60, 140], [140, 128], [144, 156], [60, 166]], '#e8c040', 3); p.poly([[300, 140], [212, 128], [208, 156], [300, 166]], '#e8c040', 3); }
  });
  p.poly(shape, null, 6);
  p.ell(60, 20, 14, 14, '#e8c040', 4);
};
/** heart (200 x 200), t = pop */
export const drawHeart = (p, t) => { const k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const g = p.g; g.save(); g.translate(100, 100); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-100, -100);
  const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283; pts.push([100 + 70 * Math.pow(Math.sin(a), 3), 96 - (56 * Math.cos(a) - 22 * Math.cos(2 * a) - 10 * Math.cos(3 * a) - 4 * Math.cos(4 * a))]); }
  p.poly(pts, '#e8404a', 6); g.restore(); };
/** Zzz (300 x 300), t = drift 0..1 */
export const drawZzz = (p, t) => { const g = p.g; g.fillStyle = '#ffffff'; g.strokeStyle = '#241726'; g.lineWidth = 8; g.textAlign = 'center'; g.font = '900 70px "Arial Black", Arial, sans-serif';
  [[80, 250, 0.7], [150, 170, 0.85], [220, 90, 1]].forEach(([x, y, s2], i) => { const k = ((t + i / 3) % 1); g.globalAlpha = Math.sin(k * Math.PI); g.save(); g.translate(x, y - 30 * k); g.scale(s2, s2); g.strokeText('Z', 0, 0); g.fillText('Z', 0, 0); g.restore(); }); g.globalAlpha = 1; };

/** sun with rays (240 x 240) */
export const drawSun = (p) => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; p.stroke([[120 + Math.cos(a) * 70, 120 + Math.sin(a) * 70], [120 + Math.cos(a) * 108, 120 + Math.sin(a) * 108]], 10, '#f8c030'); }
  p.ell(120, 120, 58, 58, '#ffd84a', 7); p.arc(120, 128, 24, 14, 20, 160, 5); p.dot(102, 108, 6); p.dot(138, 108, 6); };
/** moon (240 x 240) */
export const drawMoon = (p) => { p.ell(120, 120, 70, 70, '#f4efd0', 7); p.ell(150, 104, 56, 60, '#3a4a8a', 0); p.ell(96, 150, 10, 8, '#d8d0b0', 0); };

/** crown alone (300 x 240) */
export const drawCrownFx = (p) => { p.poly([[40, 210], [260, 210], [260, 90], [205, 150], [180, 40], [150, 130], [120, 40], [95, 150], [40, 90]], '#e8c040', 8);
  p.poly([[40, 210], [260, 210], [260, 180], [40, 180]], '#c8282e', 6); for (const x of [120, 180]) p.ell(x, 30, 12, 12, '#f4f0e8', 5); p.ell(150, 120, 12, 14, '#3a8ac8', 4); };
/** cradle on a 400 x 300 card (empty) */
export const drawCradle = (p) => { p.ell(200, 150, 160, 110, '#c89a5a', 8, 0, 180); p.poly([[60, 150], [340, 150], [330, 170], [70, 170]], '#a87a3a', 6);
  p.stroke([[100, 250], [300, 250]], 8, '#8a5a30'); p.arc(200, 262, 150, 30, 200, 340, 8); p.ell(200, 160, 120, 18, '#f4f0e8', 4); };
