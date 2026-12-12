// Cast for "Violet Jessop: Miss Unsinkable" (1911-1916). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars, fxBurst, fxSplash } from './toonbase.js';
export { fxPuff, fxStars, fxBurst, fxSplash };

export const OUTFITS = {
  vio: { jacket: '#2a2e4a', pants: '#2a2e4a', boots: INK, hat: 'hair', hair: '#5a3a24', dress: '#2a2e4a', skin: SKINS[0], apron: '#f8f6f0', maid: true },
  vioN: { jacket: '#6a8ab8', pants: '#6a8ab8', boots: INK, hat: 'hair', hair: '#5a3a24', dress: '#6a8ab8', skin: SKINS[0], apron: '#f8f6f0', cross: true, veil: true },
  vioNS: { jacket: '#6a8ab8', pants: '#6a8ab8', boots: INK, hat: 'hair', hair: '#5a3a24', skin: SKINS[0], veil: true },
  sail1: { jacket: '#2a3a5a', pants: '#2a2e3a', boots: '#2a1e16', hat: 'cap', cap: '#1e2638', buttons: '#e8c45a', skin: SKINS[1], moustache: '#6a4a30' },
  sail2: { jacket: '#e8e4d8', pants: '#3a4a6a', boots: '#2a1e16', hat: 'cap', cap: '#2a4a7a', skin: SKINS[2] },
  pass1: { jacket: '#6a4a3a', pants: '#3a3430', boots: INK, hat: 'bowler', buttons: '#c8a040', skin: SKINS[0], moustache: '#4a3020' },
  pass2: { jacket: '#9a4a5a', pants: '#3a3040', boots: '#2a1e1e', hat: 'bonnet', dress: '#9a4a5a', skin: SKINS[3] },
};

/** opts: bodyFront opts + {point, shrug, cheer, carry, tray, baby, brush, reach, fist, cross} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  if (opts.cross) { extra.armsR = [sR, [300 + 1.1 * tw, sy + 0.4 * G.HH], [300 - 0.5 * tw, sy + 0.38 * G.HH]]; extra.armsL = [sL, [300 - 1.1 * tw, sy + 0.42 * G.HH], [300 + 0.5 * tw, sy + 0.4 * G.HH]]; }
  const hold = opts.carry || opts.tray || opts.baby;
  const hy = sy + (opts.mode === 'sit' ? 0.5 : 0.48) * G.HH;
  if (hold) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.42 * G.HH], [300 + 0.45 * tw, hy]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.42 * G.HH], [300 - 0.45 * tw, hy]]; }
  // right hand reaching out to the side (k 0..1), stays inside the card
  if (opts.reach !== undefined) { const k = opts.reach; extra.armsR = [sR, [300 + 1.3 * tw + 14 * u * k, sy + 0.3 * G.HH - 0.1 * G.HH * k], [300 + 1.35 * tw + 46 * u * k, sy + 0.45 * G.HH - 0.35 * G.HH * k]]; }
  // closed fist raised to the chest (secret object, nothing visible)
  if (opts.fist !== undefined) { const k = opts.fist; extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.42 * G.HH], [300 + 0.5 * tw + 20 * u * (1 - k), sy + 0.3 * G.HH]]; }
  // toothbrush raised in the right hand: k 0..1, brush stays inside the card
  const bx = 300 + 1.2 * tw + 12 * u, by = sy + 0.35 * G.HH - 0.55 * G.HH * (opts.brush ?? 0);
  if (opts.brush !== undefined) extra.armsR = [sR, [300 + 1.32 * tw + 4 * u, sy + 0.28 * G.HH - 0.2 * G.HH * opts.brush], [bx, by]];
  bodyFront(p, o, { ...opts, ...extra });
  const hc = G.hc, A2 = G.a, B2 = G.b;
  // hair bun on top
  if (o.maid) p.ell(300, hc - 1.02 * B2, 0.3 * A2, 0.2 * B2, o.hair, 4 * u);
  // white stewardess cap: a frilled band sitting low on the hair
  if (o.maid) { p.poly([[300 - 0.62 * A2, hc - 0.72 * B2], [300 + 0.62 * A2, hc - 0.72 * B2], [300 + 0.55 * A2, hc - 0.92 * B2], [300 - 0.55 * A2, hc - 0.92 * B2]], '#ffffff', 3.5 * u);
    for (let i = -2; i <= 2; i++) p.ell(300 + i * 0.24 * A2, hc - 0.93 * B2, 0.11 * A2, 0.07 * B2, '#ffffff', 2.5 * u); }
  // nurse veil: white kerchief over the top of the head with a small red cross
  if (o.veil) { p.poly([[300 - 1.04 * A2, hc - 0.2 * B2], [300 - 0.95 * A2, hc - 0.75 * B2], [300 - 0.5 * A2, hc - 1.05 * B2], [300 + 0.5 * A2, hc - 1.05 * B2], [300 + 0.95 * A2, hc - 0.75 * B2], [300 + 1.04 * A2, hc - 0.2 * B2], [300 + 1.12 * A2, hc + 0.55 * B2], [300 + 0.92 * A2, hc + 0.5 * B2], [300 + 0.8 * A2, hc - 0.45 * B2], [300 - 0.8 * A2, hc - 0.45 * B2], [300 - 0.92 * A2, hc + 0.5 * B2], [300 - 1.12 * A2, hc + 0.55 * B2]], '#ffffff', 3.5 * u);
    const cy = hc - 0.78 * B2, s = 0.06 * A2; p.poly([[300 - s, cy - 3 * s], [300 + s, cy - 3 * s], [300 + s, cy - s], [300 + 3 * s, cy - s], [300 + 3 * s, cy + s], [300 + s, cy + s], [300 + s, cy + 3 * s], [300 - s, cy + 3 * s], [300 - s, cy + s], [300 - 3 * s, cy + s], [300 - 3 * s, cy - s], [300 - s, cy - s]], '#d8282e', 0); }
  // apron over the skirt (and a red cross on it for the nurse)
  if (o.apron && opts.mode !== 'sit' && opts.mode !== 'fall') { const t0 = sy + 0.78 * G.HH, b0 = 975 - 0.42 * G.HH;
    p.poly([[300 - 0.55 * tw, t0], [300 + 0.55 * tw, t0], [300 + 0.85 * tw, b0], [300 - 0.85 * tw, b0]], o.apron, 3 * u);
    if (o.cross) { const cx = 300, cy = t0 + 0.35 * (b0 - t0), s = 0.12 * tw; p.poly([[cx - s, cy - 3 * s], [cx + s, cy - 3 * s], [cx + s, cy - s], [cx + 3 * s, cy - s], [cx + 3 * s, cy + s], [cx + s, cy + s], [cx + s, cy + 3 * s], [cx - s, cy + 3 * s], [cx - s, cy + s], [cx - 3 * s, cy + s], [cx - 3 * s, cy - s], [cx - s, cy - s]], '#d8282e', 1.5 * u); } }
  // silver tray with a teapot and cups, held at the chest
  if (opts.tray) { const ty = hy - 6 * u, w = 1.15 * tw;
    p.ell(300 - 0.35 * tw, ty - 22 * u, 22 * u, 20 * u, '#f4f0e8', 3.5 * u); p.stroke([[300 - 0.35 * tw + 20 * u, ty - 28 * u], [300 - 0.35 * tw + 36 * u, ty - 38 * u]], 4 * u, '#f4f0e8');
    p.ell(300 - 0.35 * tw, ty - 44 * u, 7 * u, 5 * u, '#f4f0e8', 3 * u);
    for (const d of [0.3, 0.75]) p.poly([[300 + d * tw - 10 * u, ty - 22 * u], [300 + d * tw + 10 * u, ty - 22 * u], [300 + d * tw + 7 * u, ty - 6 * u], [300 + d * tw - 7 * u, ty - 6 * u]], '#ffffff', 3 * u);
    p.ell(300, ty, w, 9 * u, '#c8ccd4', 4 * u); }
  // baby bundle held at the chest
  if (opts.baby) { const yb = hy - 12 * u;
    p.ell(300, yb, 0.85 * tw, 0.24 * G.HH, '#f4ecdc', 4 * u);
    p.ell(300 - 0.42 * tw, yb - 0.06 * G.HH, 0.3 * tw, 0.12 * G.HH, '#ffe2c2', 3 * u);
    p.dot(300 - 0.5 * tw, yb - 0.07 * G.HH, 2.2 * u); p.dot(300 - 0.34 * tw, yb - 0.07 * G.HH, 2.2 * u);
    p.stroke([[300 - 0.47 * tw, yb - 0.02 * G.HH], [300 - 0.37 * tw, yb - 0.02 * G.HH]], 2 * u);
    p.stroke([[300 - 0.05 * tw, yb - 0.1 * G.HH], [300 + 0.6 * tw, yb + 0.12 * G.HH]], 2.5 * u, '#c8b89a'); }
  // toothbrush: handle + bristles, pointing up from the hand
  if (opts.brush !== undefined) {
    p.stroke([[bx, by + 10 * u], [bx + 5 * u, by - 72 * u]], 9 * u, '#3a9ad8');
    p.poly([[bx - 4 * u, by - 72 * u], [bx + 20 * u, by - 72 * u], [bx + 20 * u, by - 96 * u], [bx - 4 * u, by - 96 * u]], '#ffffff', 4 * u);
    for (let i = 0; i < 4; i++) p.stroke([[bx + i * 6 * u, by - 96 * u], [bx + i * 6 * u, by - 108 * u]], 4 * u, '#ffffff');
    p.dot(bx, by, 5.5 * u);
  }
};

/** tear-off calendar sheet with a year, 360 x 300, pops in with t */
export const drawYear = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return;
  const s = 0.3 + 0.7 * (1 - (1 - k) ** 3); g.save(); g.translate(180, 165); g.scale(s, s); g.translate(-180, -165);
  p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1911), 180, 198); g.restore(); };
/** sparkle ring, 300 x 300 */
export const drawSpark = (p, t) => { const k = Math.min(1, Math.max(0, t));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = 40 + 90 * k, x = 150 + r * Math.cos(a), y = 150 + r * Math.sin(a), s = 18 * (1 - k) + 5;
    p.poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], i % 2 ? '#fff4a0' : '#ffffff', 3); } };
/** big mark ("!" or "?"), 300 x 400, pops with t */
export const drawMark = (p, t, a = {}) => { const g = p.g, k = Math.min(1, Math.max(0, t)); if (k <= 0) return; const s = 0.4 + 0.6 * k, ch = (a.o && a.o.ch) || '!';
  g.save(); g.translate(150, 200); g.scale(s, s); g.translate(-150, -200); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 300px "Arial Black", Arial, sans-serif';
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(ch, 150, 210); g.fillStyle = (a.o && a.o.col) || '#ffd23a'; g.fillText(ch, 150, 210); g.restore(); };

export const newPen = (g) => new Pen(g);
