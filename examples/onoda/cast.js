// Cast for "Hiroo Onoda: the soldier who kept fighting" (Lubang 1944-1974). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars, fxBurst };

export const OUTFITS = {
  onoda: { jacket: '#6e6c3e', pants: '#5e5c34', boots: '#3a2e1e', hat: 'cap', cap: '#5a5830', buttons: '#c8b060', skin: SKINS[1], rifle: true },
  onodaOld: { jacket: '#7a7448', pants: '#6a643c', boots: '#3a2e1e', hat: 'cap', cap: '#646034', buttons: '#a89a60', skin: SKINS[3], rifle: true, moustache: '#3a2a20' },
  onodaNR: { jacket: '#7a7448', pants: '#6a643c', boots: '#3a2e1e', hat: 'cap', cap: '#646034', buttons: '#a89a60', skin: SKINS[3], moustache: '#3a2a20' },
  major: { jacket: '#5a5a30', pants: '#4e4e2a', boots: INK, hat: 'cap', cap: '#4e4e28', buttons: '#e8c45a', sash: '#c8a040', skin: SKINS[1], moustache: '#2a1e18', build: 'stout' },
  majorOld: { jacket: '#6a6a74', pants: '#4a4a54', boots: INK, hat: 'hair', hair: '#d8d4cc', buttons: '#2a2a34', skin: SKINS[1], moustache: '#d0ccc4', build: 'stout' },
  hiker: { jacket: '#c84a3a', pants: '#3a5a8a', boots: '#5a3a22', hat: 'cap', cap: '#2a4a7a', buttons: '#f4f0e8', skin: SKINS[0] },
}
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
  // glass jar with a pink brain held up in the right hand (k 0..1 raise); stays inside the card
  const jx = 300 + 1.2 * tw + 16 * u, jy = sy + 0.42 * G.HH - 0.5 * G.HH * (opts.jar ?? 0);
  if (opts.jar !== undefined) extra.armsR = [sR, [300 + 1.35 * tw + 4 * u, sy + 0.3 * G.HH - 0.15 * G.HH * opts.jar], [jx, jy]];
  // cardboard box of jars carried in front with both arms
  const bx = 300, by = sy + 0.6 * G.HH;
  if (opts.jarbox) { extra.armsR = [sR, [300 + 1.25 * tw, sy + 0.4 * G.HH], [300 + 0.95 * tw, by]]; extra.armsL = [sL, [300 - 1.25 * tw, sy + 0.4 * G.HH], [300 - 0.95 * tw, by]]; }
  if (opts.salute !== undefined) { const k = opts.salute; extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.25 * G.HH - 0.25 * G.HH * k], [300 - 1.25 * tw + 0.65 * tw * k, sy + 0.5 * G.HH - 1.15 * G.HH * k]]; }
  if (opts.pointL !== undefined) { const k = opts.pointL; extra.armsL = [sL, [300 - 1.25 * tw - 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 - 1.3 * tw - 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.books) extra.armsL = [sL, [300 - 1.3 * tw, sy + 0.35 * G.HH], [300 - 0.9 * tw, sy + 0.62 * G.HH]];
  if (opts.pack) { const px = 300, py = sy + 0.35 * G.HH; p.poly([[px - 1.45 * tw, py - 0.35 * G.HH], [px + 1.45 * tw, py - 0.35 * G.HH], [px + 1.5 * tw, py + 0.75 * G.HH], [px - 1.5 * tw, py + 0.75 * G.HH]], '#4a7a4a', 4 * u);
    p.ell(px, py - 0.42 * G.HH, 1.3 * tw, 0.14 * G.HH, '#c8a050', 3.5 * u); }
  bodyFront(p, o, { ...opts, ...extra });
  if (opts.pack) for (const s2 of [-1, 1]) p.stroke([[300 + s2 * 0.75 * tw, sy - 0.02 * G.HH], [300 + s2 * 0.6 * tw, sy + 0.55 * G.HH]], 7 * u, '#2a4a2a');
  if (opts.books) { const bx2 = 300 - 1.0 * tw, by2 = sy + 0.62 * G.HH; [['#7a4a2a', 0], ['#2a5a4a', 1], ['#9a6a3a', 2]].forEach(([c, i]) => p.poly([[bx2 - 30 * u, by2 - i * 14 * u], [bx2 + 30 * u, by2 - i * 14 * u - 2 * u], [bx2 + 30 * u, by2 - i * 14 * u - 14 * u], [bx2 - 30 * u, by2 - i * 14 * u - 12 * u]], c, 3 * u)); }
  if (opts.jar !== undefined) jarAt(p, jx, jy - 30 * u, u * 0.95);
  if (opts.jarbox) { const w = 1.05 * tw, h = 0.42 * G.HH, j = opts.jarbox % 1;
    for (const [dx, i] of [[-0.55, 0], [0, 1], [0.55, 2]]) { const lift = 6 * u * Math.max(0, Math.sin(j * 6.28 + i * 2)); p.poly([[bx + dx * w - 16 * u, by - h * 0.5 - 14 * u - lift], [bx + dx * w + 16 * u, by - h * 0.5 - 14 * u - lift], [bx + dx * w + 16 * u, by - h * 0.5 + 4 * u], [bx + dx * w - 16 * u, by - h * 0.5 + 4 * u]], '#9aa0aa', 3 * u); }
    p.poly([[bx - w, by - h * 0.5], [bx + w, by - h * 0.5], [bx + w * 0.95, by + h * 0.5], [bx - w * 0.95, by + h * 0.5]], '#c89a5a', 4 * u);
    p.stroke([[bx - w * 0.6, by], [bx + w * 0.6, by]], 3 * u, '#9a7040'); }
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

/** glass jar with a pink brain inside, centred at (x, y), unit u (about 50u tall) */
export const jarAt = (p, x, y, u) => {
  const w = 22 * u, h = 28 * u;
  p.poly([[x - w, y - h + 6 * u], [x + w, y - h + 6 * u], [x + w, y + h - 6 * u], [x + w - 6 * u, y + h], [x - w + 6 * u, y + h], [x - w, y + h - 6 * u]], '#d6eef0', 4 * u);
  p.poly([[x - w + 3 * u, y - h + 16 * u], [x + w - 3 * u, y - h + 16 * u], [x + w - 3 * u, y + h - 5 * u], [x - w + 7 * u, y + h - 3 * u], [x - w + 3 * u, y + h - 6 * u]], '#e6f2d2', 0);
  p.ell(x, y + 6 * u, 15 * u, 12 * u, '#f29ab0', 3 * u);
  p.stroke([[x - 9 * u, y + 2 * u], [x - 3 * u, y + 7 * u], [x - 8 * u, y + 12 * u]], 2 * u, '#c86a84');
  p.stroke([[x + 2 * u, y - 2 * u], [x + 8 * u, y + 4 * u], [x + 3 * u, y + 10 * u]], 2 * u, '#c86a84');
  p.stroke([[x, y - 5 * u], [x, y + 17 * u]], 2 * u, '#c86a84');
  p.poly([[x - w - 2 * u, y - h - 2 * u], [x + w + 2 * u, y - h - 2 * u], [x + w + 2 * u, y - h + 8 * u], [x - w - 2 * u, y - h + 8 * u]], '#9aa0aa', 3.5 * u);
  p.stroke([[x + w - 7 * u, y - h + 14 * u], [x + w - 7 * u, y + h - 12 * u]], 3 * u, '#ffffff');
};
/** jar fx card 300 x 360, pops in with t (0..1), a.o.wob = wobble angle in degrees */
export const drawJar = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const s = k < 1 ? 0.2 + 0.8 * (1 - (1 - k) ** 3) * (1 + 0.15 * Math.sin(k * Math.PI)) : 1;
  g.save(); g.translate(150, 330); g.rotate(((a.o && a.o.wob) || 0) * Math.PI / 180); g.scale(s, s); g.translate(-150, -330);
  jarAt(p, 150, 190, 4.6); g.restore();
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

export const newPen = (g) => new Pen(g);
/** warm light rays behind the jar, 500 x 500 (solid, no ink) */
export const drawGlow = (p, t) => { const g = p.g;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (i % 2) * 0.08, r1 = i % 2 ? 190 : 240, w = 0.11;
    g.beginPath(); g.moveTo(250, 250); g.lineTo(250 + r1 * Math.cos(a - w), 250 + r1 * Math.sin(a - w)); g.lineTo(250 + r1 * Math.cos(a + w), 250 + r1 * Math.sin(a + w)); g.closePath();
    g.fillStyle = i % 2 ? '#ffe680' : '#fff4b8'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#f0c040'; g.stroke(); }
  g.beginPath(); g.arc(250, 250, 80, 0, 6.3); g.fillStyle = '#fff8d0'; g.fill(); };

/** leaflet, 300 x 220: "WAR IS OVER" */
export const drawLeaflet = (p) => { const g = p.g; p.poly([[20, 20], [280, 26], [276, 200], [24, 194]], '#f4efe0', 6);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 46px "Arial Black", Arial, sans-serif'; g.fillText('WAR IS', 150, 80); g.fillText('OVER', 150, 140); };
/** calendar page with a year, 360 x 300; a.o.year */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1945), 180, 198); };
