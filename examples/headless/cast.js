// Cast for "Mike the Headless Chicken" (Fruita, Colorado 1945-1947). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, mul, shade, rad, ellPts, fxPuff, fxBurst, fxStars } from './toonbase.js';
export { fxPuff, fxBurst, fxStars };

export const OUTFITS = {
  lloyd: { jacket: '#4a6a9a', pants: '#3a4a6a', boots: '#5a3a22', hat: 'cap', cap: '#8a3a2a', buttons: '#d8c890', skin: SKINS[1], belt: '#5a3a22' },
  press: { jacket: '#6a6a72', pants: '#3a3a42', boots: '#2a2a2e', hat: 'boater', cap: '#d8c890', band: '#2a2a3a', buttons: '#c8c8d0', skin: SKINS[0] },
  t1: { jacket: '#5a7a4a', pants: '#4a4038', boots: '#3a2a1e', hat: 'bowler', cap: '#3a3030', skin: SKINS[2], moustache: '#5a3a22' },
  t2: { jacket: '#b8862a', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#2a1e18', dress: '#d8b048', skin: SKINS[3] },
  t3: { jacket: '#8a4a6a', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'cap', cap: '#3a5a7a', skin: SKINS[1] },
  t4: { jacket: '#3a6a8a', pants: '#3a3e4a', boots: '#3a2a1e', hat: 'hair', hair: '#c8a050', dress: '#6aa0c8', skin: SKINS[0] },
  t5: { jacket: '#c84a3a', pants: '#3a3a42', boots: '#2a2a2e', hat: 'slouch', cap: '#6a5a3a', skin: SKINS[2] },
  kid: { jacket: '#f08a2c', pants: '#3b5b9a', boots: '#4a2e1e', hat: 'cap', cap: '#e2453c', build: 'kid', skin: SKINS[0] },
};

/** opts: bodyFront opts + {axe (0 chop .. 1 raised), dropper, scratch, cam, coin, cheer, point, shrug} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  let axeH = null, axeA = 0;
  if (opts.axe !== undefined) {
    const k = opts.axe;
    axeH = [300 + 1.15 * tw - 0.75 * tw * k, sy + 0.3 * G.HH - 0.8 * G.HH * k];
    axeA = rad(50 - 150 * k);
    extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.3 * G.HH - 0.55 * G.HH * k], axeH];
    extra.armsL = [sL, [300 - 0.2 * tw, sy + 0.45 * G.HH - 0.7 * G.HH * k], [axeH[0] - 10 * u, axeH[1] + 12 * u]];
  }
  if (opts.dropper) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH], [522, sy + 0.28 * G.HH]];
  if (opts.scratch !== undefined) { const k = opts.scratch; extra.armsR = [sR, [300 + 1.4 * tw, sy - 0.05 * G.HH], [300 + 0.75 * tw + 4 * u * Math.sin(k * 6.28), G.hc - 0.25 * G.HH]]; }
  if (opts.cam) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.35 * G.HH], [300 + 0.55 * tw, sy + 0.12 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.35 * G.HH], [300 - 0.55 * tw, sy + 0.12 * G.HH]]; }
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.coin !== undefined) { const k = opts.coin; extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.1 * G.HH - 0.2 * G.HH * k], [300 + 1.4 * tw + 8 * u, sy - 0.1 * G.HH - 0.4 * G.HH * k]]; }
  // axe behind the body when raised, in front when chopping
  const drawAxe = () => {
    const L = 92 * u, [hx, hy] = axeH, ex = hx + Math.cos(axeA) * L, ey = hy + Math.sin(axeA) * L;
    p.band([[hx - Math.cos(axeA) * 14 * u, hy - Math.sin(axeA) * 14 * u], [ex, ey]], '#9a6a3a', 4.5 * u, 1.5 * u, 'round');
    const nx = -Math.sin(axeA), ny = Math.cos(axeA), bx = ex - Math.cos(axeA) * 6 * u, by = ey - Math.sin(axeA) * 6 * u;
    p.poly([[bx - nx * 6 * u, by - ny * 6 * u], [bx + Math.cos(axeA) * 14 * u - nx * 4 * u, by + Math.sin(axeA) * 14 * u - ny * 4 * u], [bx + Math.cos(axeA) * 16 * u + nx * 22 * u, by + Math.sin(axeA) * 16 * u + ny * 22 * u], [bx - Math.cos(axeA) * 6 * u + nx * 24 * u, by - Math.sin(axeA) * 6 * u + ny * 24 * u]], '#a8b0b8', 2.2 * u);
  };
  if (axeH && opts.axe > 0.5) drawAxe();
  bodyFront(p, o, { ...opts, ...extra });
  if (axeH && opts.axe <= 0.5) drawAxe();
  if (opts.dropper) { // glass eyedropper pointing down from the hand
    const hx = 522, hy = sy + 0.28 * G.HH;
    p.ell(hx, hy - 16 * u, 6 * u, 9 * u, '#c83a2a', 2 * u);
    p.poly([[hx - 3.5 * u, hy - 8 * u], [hx + 3.5 * u, hy - 8 * u], [hx + 2 * u, hy + 26 * u], [hx, hy + 32 * u], [hx - 2 * u, hy + 26 * u]], '#e4f2f8', 1.8 * u);
    p.poly([[hx - 2.5 * u, hy + 12 * u], [hx + 2.5 * u, hy + 12 * u], [hx + 1.5 * u, hy + 26 * u], [hx - 1.5 * u, hy + 26 * u]], '#fbf8ee', 0);
    p.dot(hx, hy, 5.5 * u);
  }
  if (opts.cam) { // boxy press camera held at the chest, flash reflector on top
    const cx = 300, cy = sy + 0.14 * G.HH;
    p.poly([[cx - 30 * u, cy - 20 * u], [cx + 30 * u, cy - 20 * u], [cx + 30 * u, cy + 22 * u], [cx - 30 * u, cy + 22 * u]], '#2e2e34', 2.2 * u);
    p.ell(cx, cy + 2 * u, 13 * u, 13 * u, '#5a6a7a', 2.2 * u); p.ell(cx - 3 * u, cy - 2 * u, 4 * u, 4 * u, '#d8e8f4', 0);
    p.stroke([[cx + 22 * u, cy - 20 * u], [cx + 22 * u, cy - 34 * u]], 2.5 * u, '#8a8a92');
    p.ell(cx + 22 * u, cy - 44 * u, 14 * u, 10 * u, '#d8dce4', 2.2 * u); p.ell(cx + 22 * u, cy - 44 * u, 5 * u, 5 * u, '#fff8d0', 0);
    for (const s of [-1, 1]) p.dot(cx + s * 30 * u, cy + 6 * u, 5.5 * u);
  }
  if (opts.coin !== undefined) { const k = opts.coin, hx = 300 + 1.4 * tw + 8 * u, hy = sy - 0.1 * G.HH - 0.4 * G.HH * k - 12 * u; p.ell(hx, hy, 9 * u, 9 * u, '#f0c840', 2 * u); p.ell(hx - 2 * u, hy - 2 * u, 3 * u, 3 * u, '#fff4b0', 0); }
};

/** chicken, side view facing right, 300 x 300 (feet at y 290). a.o: { head (default 1), walk, peck (0..1), wide, flap, metal } */
export const drawChicken = (p, t, a = {}) => {
  const o = a.o || {}, g = p.g, ph = (o.walk || 0) * 6.283, pk = o.peck || 0;
  const W = o.metal ? '#a8aeb8' : '#fbf7ee', W2 = o.metal ? '#8a9098' : '#e8e0cc', LEG = o.metal ? '#7a8088' : '#f0a830', RED = o.metal ? '#8a9098' : '#e03a2a';
  for (const [x, s2] of [[134, 1], [158, -1]]) { const dx = o.walk !== undefined ? 11 * Math.sin(ph) * s2 : 0;
    p.stroke([[x, 214], [x + dx, 284]], 6, LEG);
    p.stroke([[x + dx - 10, 288], [x + dx + 20, 288]], 5, LEG); p.stroke([[x + dx, 288], [x + dx + 10, 280]], 4, LEG); }
  g.save(); g.translate(150, 210); g.rotate(pk * 0.5); g.translate(-150, -210);
  p.poly([[70, 150], [30, 90], [52, 96], [40, 70], [74, 96], [80, 120]], W2, 5);
  p.ell(140, 175, 78, 52, W, 6);
  g.save(); g.translate(150, 160); g.rotate(-(o.flap || 0) * 1.0);
  p.ell(-6, 14, 48, 28, W2, 5); for (const d of [0, 1, 2]) p.arc(-20 + d * 14, 22, 10, 8, 20, 160, 2.5);
  g.restore();
  const nb = [196, 152], nt = [214, o.head === 0 ? 96 : 70];
  p.stroke([nb, [208, 118], nt], 40, INK); p.stroke([nb, [208, 118], nt], 30, W);
  if (o.head === 0) { // smooth neck top, no head (a clean cartoon stub)
    p.ell(nt[0], nt[1], 16, 9, W2, 4);
    p.ell(nt[0] - 2, nt[1] - 1, 7, 4, '#d8cdb4', 0);
  } else {
    const hx = 222, hy = 62;
    p.poly([[hx - 14, hy - 22], [hx - 10, hy - 40], [hx - 2, hy - 28], [hx + 4, hy - 44], [hx + 10, hy - 28], [hx + 18, hy - 38], [hx + 18, hy - 18]], RED, 3.5);
    p.ell(hx, hy, 24, 22, W, 5);
    p.poly([[hx + 18, hy - 6], [hx + 42, hy + 2], [hx + 18, hy + 8]], LEG, 3);
    p.ell(hx + 14, hy + 18, 6, 10, RED, 3);
    if (o.wide) { p.ell(hx + 5, hy - 6, 9, 11, '#ffffff', 3); p.dot(hx + 7, hy - 6, 4.5); }
    else { p.ell(hx + 5, hy - 5, 5.5, 6.5, '#ffffff', 2.5); p.dot(hx + 7, hy - 5, 3.2); }
  }
  g.restore();
};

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
/** white feather, 200 x 200; a.rot */
export const drawFeather = (p, t, a = {}) => { p.ell(100, 100, 60, 18, '#fbf7ee', 5, 0, 360, a.rot || 0); const r = rad(a.rot || 0); p.stroke([[100 - Math.cos(r) * 55, 100 - Math.sin(r) * 55], [100 + Math.cos(r) * 60, 100 + Math.sin(r) * 60]], 3, '#c8c0aa'); };
/** milk drop, 200 x 200 */
export const drawDrop = (p) => { p.poly([[100, 30], [140, 120], [100, 170], [60, 120]], '#fbfbf6', 6); p.ell(88, 110, 10, 16, '#ffffff', 0); };
/** grain kernel, 200 x 200 */
export const drawGrain = (p) => { p.ell(100, 100, 40, 26, '#e8c060', 6); };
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
/** diagram card: chicken neck with the brain stem highlighted + check mark, 500 x 500; t = pop */
export const drawStem = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(250, 250); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-250, -250);
  p.poly([[30, 30], [470, 30], [470, 470], [30, 470]], '#2e4a3e', 10);
  g.strokeStyle = '#f4f0e0'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(170, 440); g.bezierCurveTo(175, 330, 190, 250, 200, 190); g.stroke();
  g.beginPath(); g.moveTo(300, 440); g.bezierCurveTo(298, 330, 292, 250, 290, 190); g.stroke();
  g.setLineDash([16, 14]); g.beginPath(); g.moveTo(190, 150); g.lineTo(300, 150); g.stroke(); g.setLineDash([]);
  p.ell(245, 196, 34, 26, '#f6c84a', 6);
  p.stroke([[330, 140], [282, 182]], 7, '#f6c84a');
  g.fillStyle = '#f4f0e0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 50px "Arial Black", Arial, sans-serif';
  g.fillText('BRAIN', 355, 74); g.fillText('STEM', 370, 122);
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(330, 330); g.lineTo(370, 380); g.lineTo(440, 270); g.stroke();
  g.strokeStyle = '#5ad86a'; g.lineWidth = 18; g.stroke();
  g.restore();
};
/** picture-magazine cover with a headless chicken photo, 400 x 520; t = pop */
export const drawMag = (p, t) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  g.save(); g.translate(200, 260); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.rotate(-0.06); g.translate(-200, -260);
  p.poly([[30, 20], [370, 20], [370, 500], [30, 500]], '#fbf8ee', 8);
  p.poly([[50, 40], [350, 40], [350, 110], [50, 110]], '#1e2a5a', 0);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 50px "Arial Black", Arial, sans-serif'; g.fillText('WEEKLY', 200, 77);
  p.poly([[50, 125], [350, 125], [350, 400], [50, 400]], '#9ac0d8', 4);
  p.poly([[52, 330], [348, 330], [348, 398], [52, 398]], '#a88a5a', 0);
  g.save(); g.translate(62, 118); g.scale(0.9, 0.9); drawChicken(p, 0, { o: { head: 0 } }); g.restore();
  g.fillStyle = '#d43a2a'; g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillText('MIRACLE', 200, 432); g.fillText('MIKE!', 200, 474);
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
