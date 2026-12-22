// Cast for "Borrowing arrows with straw boats" (legend, Romance of the Three Kingdoms). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, headBlob, fxPuff, fxStars, fxBurst } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  // Zhuge Liang: pale robe, blue sash, black hair + small black scholar cap, thin moustache + goatee
  zhuge: { jacket: '#eef2f4', pants: '#c8d0d8', boots: '#3a3440', hat: 'hair', hair: '#1e1a1e', dress: '#eef2f4', sash: '#3a6aa8', buttons: '#3a6aa8', skin: SKINS[1], moustache: '#1e1a1e', cap: 'scholar' },
  // jealous rival commander: red robe, gold sash, gold hair crown
  zhouyu: { jacket: '#b8322e', pants: '#5a2a2a', boots: '#3a2a20', hat: 'hair', hair: '#1a1820', dress: '#b8322e', sash: '#e8c040', buttons: '#e8c040', skin: SKINS[2], cap: 'gold' },
  // the enemy warlord: dark purple robe, black tall cap with gold band, moustache
  caocao: { jacket: '#4a2a5a', pants: '#2a2030', boots: '#2a2020', hat: 'hair', hair: '#1a1820', dress: '#4a2a5a', sash: '#e8c040', buttons: '#e8c040', skin: SKINS[2], moustache: '#1e1a1e', build: 'stout', cap: 'tall' },
  archer1: { jacket: '#7a3a2a', pants: '#3a3030', boots: '#2a2020', hat: 'cap', cap: '#5a5e66', sash: '#2a2a2a', skin: SKINS[2] },
  archer2: { jacket: '#5a4a3a', pants: '#3a3030', boots: '#2a2020', hat: 'cap', cap: '#4a4e56', sash: '#7a2a22', skin: SKINS[1] },
  archer3: { jacket: '#7a3a2a', pants: '#2a2a30', boots: '#2a2020', hat: 'cap', cap: '#5a5e66', sash: '#2a2a2a', skin: SKINS[3], build: 'stout' },
  sold1: { jacket: '#3a5a8a', pants: '#2a3040', boots: '#2a2020', hat: 'cap', cap: '#2a3a5a', sash: '#c8a040', skin: SKINS[1] },
  sold2: { jacket: '#2e6a5a', pants: '#2a3040', boots: '#2a2020', hat: 'cap', cap: '#1e3a34', sash: '#c8a040', skin: SKINS[2], build: 'stout' },
  drummer: { jacket: '#3a5a8a', pants: '#2a3040', boots: '#2a2020', hat: 'cap', cap: '#b8322e', sash: '#e8c040', skin: SKINS[3] },
};

const BLD = { adult: { a: 118, torso: 1.1, legs: 1.4 }, stout: { a: 118, torso: 1.15, legs: 1.32 }, kid: { a: 112, torso: 0.85, legs: 1.0 } };
const headAt = (o, opts) => {
  const Bd = BLD[o.build ?? 'adult'], H = headBlob(opts.seed ?? 1, Bd.a, 0), HH = 2 * H.b, u = 2 * H.a / 100;
  const torsoBot = opts.mode === 'sit' ? 975 - 0.2 * HH : 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b;
  return { H, HH, u, hc, crown, chin };
};
/** headgear drawn on top of the hair, sits low on the crown (heads with caps are never tilted) */
const drawCap = (p, o, opts) => {
  const { HH, u, crown } = headAt(o, opts), cx = 300;
  if (o.cap === 'scholar') { // small black cap over a top knot
    const yb = crown + 0.13 * HH;
    p.poly([[cx - 30 * u, yb], [cx + 30 * u, yb], [cx + 24 * u, yb - 0.3 * HH], [cx - 24 * u, yb - 0.3 * HH]], '#1e1e28', 4 * u);
    p.poly([[cx - 26 * u, yb - 0.3 * HH], [cx + 26 * u, yb - 0.3 * HH], [cx + 30 * u, yb - 0.36 * HH], [cx - 30 * u, yb - 0.36 * HH]], '#2a2a36', 3 * u);
    p.stroke([[cx - 20 * u, yb - 6 * u], [cx + 20 * u, yb - 6 * u]], 2 * u, '#5a5a6a');
  } else if (o.cap === 'gold') { // gold hair crown on a bun
    const yb = crown + 0.08 * HH;
    p.ell(cx, yb - 0.12 * HH, 20 * u, 16 * u, '#1a1820', 4 * u);
    p.poly([[cx - 22 * u, yb - 0.02 * HH], [cx + 22 * u, yb - 0.02 * HH], [cx + 18 * u, yb - 0.28 * HH], [cx, yb - 0.2 * HH], [cx - 18 * u, yb - 0.28 * HH]], '#e8c040', 4 * u);
    p.stroke([[cx - 34 * u, yb - 0.14 * HH], [cx + 34 * u, yb - 0.14 * HH]], 4 * u, '#e8c040');
  } else if (o.cap === 'tall') { // tall black cap with gold band
    const yb = crown + 0.18 * HH;
    p.poly([[cx - 34 * u, yb], [cx + 34 * u, yb], [cx + 28 * u, yb - 0.5 * HH], [cx - 28 * u, yb - 0.5 * HH]], '#1e1e28', 4 * u);
    p.poly([[cx - 34 * u, yb], [cx + 34 * u, yb], [cx + 33 * u, yb - 10 * u], [cx - 33 * u, yb - 10 * u]], '#e8c040', 3 * u);
    p.ell(cx, yb - 0.3 * HH, 8 * u, 8 * u, '#e8c040', 3 * u);
  }
};
const drawGoatee = (p, o, opts) => { const { HH, u, chin } = headAt(o, opts); p.poly([[300 - 9 * u, chin - 0.02 * HH], [300 + 9 * u, chin - 0.02 * HH], [300, chin + 0.16 * HH]], '#1e1a1e', 2 * u); };

/** opts: bodyFront opts + {fan (0..1 raised), point, cheer, bow (0..1), draw, scroll (0..1 held out), carry (straw bundle), drum (beat phase 0..1), shrug} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.shrug) { extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * opts.shrug]]; }
  // feather fan in the right hand: k 0 at the chest, 1 raised beside the head
  const fk = opts.fan, fx = 300 + 1.2 * tw + 10 * u * (fk ?? 0), fy = sy + 0.45 * G.HH - 0.75 * G.HH * (fk ?? 0);
  if (fk !== undefined) extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.32 * G.HH - 0.3 * G.HH * fk], [fx, fy]];
  // bow in the left hand (k 1 raised); draw 0..1 pulls the string back with the right hand
  const bk = opts.bow, dr = opts.draw ?? 0, bwx = 300 - 1.25 * tw - 14 * u, bwy = sy + 0.55 * G.HH - (bk ?? 0) * 0.75 * G.HH;
  const nock = [bwx + 30 * u + 70 * u * dr, bwy];
  if (bk !== undefined) { extra.armsL = [sL, [300 - 1.35 * tw, sy + 0.3 * G.HH - 0.4 * G.HH * bk], [bwx, bwy]]; extra.armsR = [sR, [300 + 1.1 * tw, sy + 0.3 * G.HH - 0.45 * G.HH * bk], nock]; }
  // scroll held out in the right hand
  const sk = opts.scroll, scx = 300 + 1.25 * tw + 30 * u * (sk ?? 0), scy = sy + 0.4 * G.HH - 0.15 * G.HH * (sk ?? 0);
  if (sk !== undefined) extra.armsR = [sR, [300 + 1.3 * tw, sy + 0.32 * G.HH], [scx, scy]];
  if (opts.carry) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.2 * tw, sy + 0.62 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.2 * tw, sy + 0.62 * G.HH]]; }
  // drumsticks: alternate arms up and down
  const dp = opts.drum;
  const dR = dp !== undefined ? Math.max(0, Math.sin(dp * 6.283)) : 0, dL = dp !== undefined ? Math.max(0, -Math.sin(dp * 6.283)) : 0;
  const hR = [300 + 1.0 * tw, sy + 0.55 * G.HH - 0.6 * G.HH * dR], hL = [300 - 1.0 * tw, sy + 0.55 * G.HH - 0.6 * G.HH * dL];
  if (dp !== undefined) { extra.armsR = [sR, [300 + 1.35 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * dR], hR]; extra.armsL = [sL, [300 - 1.35 * tw, sy + 0.3 * G.HH - 0.2 * G.HH * dL], hL]; }
  bodyFront(p, o, { ...opts, ...extra });
  if (o.cap) drawCap(p, o, opts);
  if (o.cap === 'scholar') drawGoatee(p, o, opts);
  if (fk !== undefined) { // white feather fan: blades fanning up from the handle
    p.stroke([[fx, fy + 6 * u], [fx + 4 * u, fy - 22 * u]], 5 * u, '#6a4a2a');
    const pts = []; for (let i = 0; i <= 8; i++) { const a = -2.3 + i * 0.2; pts.push([fx + 4 * u + Math.cos(a) * 62 * u, fy - 22 * u + Math.sin(a) * 62 * u]); }
    p.poly([[fx + 4 * u, fy - 22 * u], ...pts], '#f8f6f0', 4 * u);
    for (let i = 1; i < 8; i++) { const a = -2.3 + i * 0.2; p.stroke([[fx + 4 * u, fy - 22 * u], [fx + 4 * u + Math.cos(a) * 58 * u, fy - 22 * u + Math.sin(a) * 58 * u]], 1.5 * u, '#b8b4a8'); }
  }
  if (bk !== undefined) { const L = 0.5 * G.HH, cxb = bwx, cyb = bwy;
    const top = [cxb, cyb - L], bot = [cxb, cyb + L];
    p.stroke([top, [cxb - 22 * u, cyb - L * 0.4], [cxb - 22 * u, cyb + L * 0.4], bot], 8 * u, '#8a5a2a');
    p.stroke([top, dr > 0.05 ? nock : [cxb + 3 * u, cyb], bot], 1.5 * u, '#f4f0e6');
    if (dr > 0.05) { p.stroke([[nock[0], nock[1]], [cxb - 34 * u, cyb]], 3 * u, '#8a6a3a'); p.poly([[cxb - 34 * u, cyb - 5 * u], [cxb - 46 * u, cyb], [cxb - 34 * u, cyb + 5 * u]], '#9aa0a8', 2 * u); } }
  if (sk !== undefined) { // rolled scroll, horizontal, inside the card
    p.poly([[scx - 34 * u, scy - 12 * u], [scx + 34 * u, scy - 12 * u], [scx + 34 * u, scy + 12 * u], [scx - 34 * u, scy + 12 * u]], '#f4ecd4', 3 * u);
    for (const s of [-1, 1]) p.ell(scx + s * 36 * u, scy, 6 * u, 15 * u, '#8a5a2a', 3 * u);
    p.stroke([[scx - 4 * u, scy - 12 * u], [scx - 4 * u, scy + 12 * u]], 4 * u, '#b8282e');
  }
  if (opts.carry) { // straw bundle in the arms
    const bx = 300, by = sy + 0.5 * G.HH;
    p.poly([[bx - 70 * u, by - 18 * u], [bx + 70 * u, by - 24 * u], [bx + 74 * u, by + 14 * u], [bx - 66 * u, by + 20 * u]], '#e8c060', 4 * u);
    for (let i = 0; i < 6; i++) p.stroke([[bx - 60 * u + i * 22 * u, by - 14 * u], [bx - 56 * u + i * 22 * u, by + 14 * u]], 2 * u, '#b8902a');
    for (const s of [-1, 1]) p.ell(300 + s * 0.3 * tw, sy + 0.62 * G.HH, 9 * u, 9 * u, o.skin, 3 * u);
  }
  if (dp !== undefined) for (const [h, s] of [[hR, 1], [hL, -1]]) { p.stroke([[h[0], h[1]], [h[0] + s * 10 * u, h[1] + 40 * u]], 5 * u, '#6a4a2a'); p.ell(h[0] + s * 10 * u, h[1] + 42 * u, 6 * u, 6 * u, '#b8322e', 2 * u); }
};

/** straw soldier dummy, 300 x 500 (base at y 495): body bundle, bamboo hat, stick arms; a.k = number of arrows stuck in it; a.o.col jacket */
export const drawStraw = (p, t, a = {}) => {
  const seed = a.seed || 1, R = (i) => { const x = Math.sin((seed * 13 + i) * 91.7) * 43758.5; return x - Math.floor(x); };
  p.stroke([[150, 495], [150, 380]], 10, '#6a4a2a');
  p.stroke([[40, 230], [260, 222]], 10, '#7a5a30');
  for (const x of [40, 260]) for (let i = 0; i < 4; i++) p.stroke([[x, 226], [x + (x < 150 ? -16 : 16), 210 + i * 10]], 3, '#c8a040');
  p.poly([[100, 170], [200, 170], [214, 300], [196, 400], [104, 400], [86, 300]], '#e8c060', 6);
  for (let i = 0; i < 9; i++) p.stroke([[104 + i * 11, 180], [100 + i * 12, 396]], 2, '#b8902a');
  for (const y of [300, 370]) p.stroke([[90, y], [210, y - 4]], 7, '#8a5a2a');
  p.poly([[96, 200], [204, 200], [208, 268], [92, 268]], a.o && a.o.col ? a.o.col : '#3a5a8a', 5);
  p.ell(150, 132, 40, 42, '#f0d070', 6);
  for (let i = 0; i < 5; i++) p.stroke([[124 + i * 13, 100], [122 + i * 13, 168]], 1.5, '#c8a040');
  p.dot(136, 128, 5); p.dot(164, 128, 5); p.stroke([[138, 148], [150, 154], [162, 148]], 3);
  p.poly([[78, 108], [222, 108], [150, 56]], '#b88a3a', 6);
  p.stroke([[96, 100], [204, 100]], 2, '#7a5a20');
  const n = Math.min(40, Math.round(a.k || 0));
  for (let i = 0; i < n; i++) {
    const x = 98 + R(i) * 104, y = 110 + R(i + 50) * 290, L = 70 + R(i + 90) * 25, ang = -0.25 - R(i + 130) * 0.35;
    const ex = Math.max(16, x - Math.cos(ang) * L), ey = y + Math.sin(ang) * L;
    p.stroke([[x, y], [ex, ey]], 7, INK); p.stroke([[x, y], [ex, ey]], 3.5, '#a87a40');
    p.poly([[ex, ey], [ex - 12, ey - 9], [ex - 5, ey + 1]], '#f4f0e6', 2.5); p.poly([[ex, ey], [ex - 12, ey + 9], [ex - 5, ey - 1]], '#c8282e', 2.5);
  }
};

/** flying arrow streak, 300 x 60, points right */
export const drawArrow = (p) => {
  for (let i = 0; i < 3; i++) p.stroke([[70 - i * 6, 22 + i * 8], [0, 22 + i * 8]], 2, 'rgba(255,255,255,.55)');
  p.stroke([[30, 30], [250, 30]], 9, INK); p.stroke([[30, 30], [250, 30]], 4.5, '#a87a40');
  p.poly([[248, 18], [290, 30], [248, 42]], '#9aa0a8', 4);
  p.poly([[34, 30], [18, 14], [56, 30]], '#f4f0e6', 3); p.poly([[34, 30], [18, 46], [56, 30]], '#c8282e', 3);
};

/** fog band, 600 x 220: soft white cloud strip with a faint outline (a.seed varies the bumps, a.o.col) */
export const drawFog = (p, t, a = {}) => {
  const seed = a.seed || 1, R = (i) => { const x = Math.sin((seed * 7 + i) * 51.3) * 43758.5; return x - Math.floor(x); };
  const col = (a.o && a.o.col) || '#e8eef2';
  for (let i = 0; i < 7; i++) p.ell(60 + i * 80, 130 - R(i) * 30, 70 + R(i + 9) * 30, 46 + R(i + 3) * 24, col, 0);
  p.poly([[10, 140], [590, 140], [590, 200], [10, 200]], col, 0);
};

/** comic speech bubble with text, 600 x 400; t = pop 0..1; a.txt lines split by | ; a.o.tail ('left'|'right') */
export const drawSpeech = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const o = a.o || {}, lines = String(a.txt || 'HELLO!').split('|');
  g.save(); g.translate(300, 200); g.scale(0.3 + 0.7 * k, 0.3 + 0.7 * k); g.translate(-300, -200);
  const tl = o.tail === 'left';
  p.poly(tl ? [[150, 270], [70, 380], [230, 290]] : [[450, 270], [530, 380], [370, 290]], '#ffffff', 8);
  p.ell(300, 180, 280, 140, '#ffffff', 9);
  p.poly(tl ? [[160, 262], [80, 368], [222, 280]] : [[440, 262], [520, 368], [378, 280]], '#ffffff', 0);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = lines.length > 1 ? 66 : 96;
  g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  const wmax = Math.max(...lines.map((L) => g.measureText(L).width)); if (wmax > 460) { fs = Math.floor(fs * 460 / wmax); g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  lines.forEach((L, i) => g.fillText(L, 300, 180 + (i - (lines.length - 1) / 2) * fs * 1.12));
  g.restore();
};

/** text board, 500 x 260: a.txt "BIG|sub"; t = pop; a.o.bg */
export const drawSignT = (p, t, a = {}) => {
  const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const o = a.o || {};
  const [big, sub] = String(a.txt || '').split('|');
  g.save(); g.translate(250, 130); const s = 0.4 + 0.6 * k; g.scale(s, s); g.translate(-250, -130);
  p.poly([[20, 20], [480, 14], [486, 246], [14, 240]], o.bg || '#f4ecd4', 8);
  p.poly([[20, 20], [480, 14], [481, 44], [19, 50]], '#b8282e', 6);
  g.fillStyle = o.fg || INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = o.fs || 110; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  const w = g.measureText(big).width; if (w > 430) { fs = Math.floor(fs * 430 / w); g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.fillText(big, 250, sub ? 124 : 140);
  if (sub) { g.font = '900 40px "Arial Black", Arial, sans-serif'; g.fillStyle = o.subc || '#b8282e'; g.fillText(sub, 250, 206); }
  g.restore();
};
/** onomatopoeia word, 600 x 300 (a.txt); t = 0..1 pop then hold */
export const drawWord = (p, t, a = {}) => { const g = p.g, k = t < 0.25 ? 0.4 + 0.6 * (t / 0.25) * 1.12 : 1; const w = a.txt || 'BOOM!';
  g.save(); g.translate(300, 150); g.rotate(-0.08); g.scale(k, k); let fs = 150; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; const mw = g.measureText(w).width; if (mw > 520) { fs = Math.floor(fs * 520 / mw); g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(w, 0, 0); g.fillStyle = (a.o && a.o.col) || '#ff8a2a'; g.fillText(w, 0, 0); g.fillStyle = '#ffd84a'; g.fillText(w, -4, -6); g.restore(); };
/** impact burst, 500 x 500 */
export const drawBurst = (p, t) => fxBurst(p, t, '#fff3b0', 10, 40, 200);

export const newPen = (g) => new Pen(g);
