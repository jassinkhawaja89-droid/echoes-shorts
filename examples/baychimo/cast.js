// Cast for "The Baychimo" (Alaska 1931-1969). Pen API from toonbase.js, 600x1000 design canvas (soles at y = 975).
import { Pen, INK, SKINS, bodyFront, headGeom, fxPuff, fxStars } from './toonbase.js';
export { fxPuff, fxStars };

export const OUTFITS = {
  capt: { jacket: '#2a3552', pants: '#2a2e3a', boots: INK, hat: 'cap', cap: '#1e2638', buttons: '#e8c45a', skin: SKINS[1], moustache: '#d8d4cc', build: 'stout' },
  crew1: { jacket: '#3a4a6a', pants: '#3a3a44', boots: '#2a1e16', hat: 'cap', cap: '#b83a3a', buttons: '#e8e4dc', skin: SKINS[0] },
  crew2: { jacket: '#6a5038', pants: '#3a3430', boots: '#2a1e16', hat: 'cap', cap: '#3a6a8a', buttons: '#c8a040', skin: SKINS[2], moustache: '#5a3a22' },
  hunt1: { jacket: '#8a5a3a', pants: '#5a3a2a', boots: '#e8dcc8', hat: 'cap', cap: '#efe6d6', buttons: '#efe6d6', skin: SKINS[3] },
  hunt2: { jacket: '#6a4a34', pants: '#4a3426', boots: '#e8dcc8', hat: 'cap', cap: '#e4d8c4', buttons: '#e4d8c4', skin: SKINS[2] },
};

/** opts: bodyFront opts + {point, shrug, cheer, carry, bale, log} */
export const drawPerson = (p, o, opts = {}) => {
  const seed = opts.seed ?? 1, G = headGeom(seed, o.build ?? 'adult', opts.mode === 'sit' ? 'sit' : 'stand');
  const u = G.u, sy = G.chin + 0.12 * G.HH, tw = (G.tw / 2) * 2 * G.a / 1.06;
  const sR = [300 + 0.85 * tw, sy], sL = [300 - 0.85 * tw, sy];
  const extra = {};
  if (opts.point !== undefined) { const k = opts.point; extra.armsR = [sR, [300 + 1.25 * tw + 30 * u * k, sy + 0.2 * G.HH - 0.25 * G.HH * k], [300 + 1.3 * tw + 70 * u * k, sy + 0.35 * G.HH - 0.6 * G.HH * k]]; }
  if (opts.shrug) { const k = opts.shrug; extra.armsR = [sR, [300 + 1.4 * tw, sy + 0.25 * G.HH], [300 + 1.6 * tw + 10 * u, sy - 0.1 * G.HH * k]]; extra.armsL = [sL, [300 - 1.4 * tw, sy + 0.25 * G.HH], [300 - 1.6 * tw - 10 * u, sy - 0.1 * G.HH * k]]; }
  if (opts.cheer !== undefined) { const k = opts.cheer; extra.armsR = [sR, [300 + 1.35 * tw, sy - 0.1 * G.HH * k], [300 + 1.4 * tw + 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; extra.armsL = [sL, [300 - 1.35 * tw, sy - 0.1 * G.HH * k], [300 - 1.4 * tw - 10 * u, sy - 0.35 * G.HH - 0.35 * G.HH * k]]; }
  const hold = opts.carry || opts.bale;
  if (hold) { extra.armsR = [sR, [300 + 1.2 * tw, sy + 0.45 * G.HH], [300 + 0.35 * tw, sy + 0.6 * G.HH]]; extra.armsL = [sL, [300 - 1.2 * tw, sy + 0.45 * G.HH], [300 - 0.35 * tw, sy + 0.6 * G.HH]]; }
  bodyFront(p, o, { ...opts, ...extra });
  const bx = 300, by = sy + 0.6 * G.HH;
  // bundle of furs held at the chest (stays well inside the card)
  if (opts.bale) {
    p.poly([[bx - 1.15 * tw, by - 0.32 * G.HH], [bx + 1.15 * tw, by - 0.36 * G.HH], [bx + 1.2 * tw, by + 0.18 * G.HH], [bx - 1.2 * tw, by + 0.2 * G.HH]], '#8a5a34', 4 * u);
    for (const d of [-0.6, 0, 0.6]) p.stroke([[bx + d * tw - 10 * u, by - 0.28 * G.HH], [bx + d * tw + 6 * u, by + 0.14 * G.HH]], 3 * u, '#6a4024');
    p.stroke([[bx - 1.18 * tw, by - 0.05 * G.HH], [bx + 1.18 * tw, by - 0.08 * G.HH]], 5 * u, '#c8a46a');
  }
  // firewood log carried in both hands
  if (opts.log) {
    p.poly([[bx - 1.25 * tw, by - 0.12 * G.HH], [bx + 1.25 * tw, by - 0.16 * G.HH], [bx + 1.25 * tw, by + 0.06 * G.HH], [bx - 1.25 * tw, by + 0.1 * G.HH]], '#7a5232', 4 * u);
    p.ell(bx + 1.25 * tw, by - 0.05 * G.HH, 10 * u, 0.11 * G.HH, '#d8b07a', 3 * u);
  }
};

/** cluster of snowflakes, 600 x 600 (a.seed varies the pattern) */
export const drawSnow = (p, t, a = {}) => {
  const g = p.g, s = a.seed || 0;
  const R = (k) => { const x = Math.sin((k + s * 17) * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 34; i++) {
    const x = 30 + R(i) * 540, y = 30 + R(i + 50) * 540, r = 3 + R(i + 99) * 5;
    g.beginPath(); g.ellipse(x, y, r, r, 0, 0, 6.3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(120,140,170,.8)'; g.stroke();
  }
};
/** tear-off calendar sheet with a year, 360 x 300 */
export const drawYear = (p, t, a = {}) => { const g = p.g; p.poly([[20, 40], [340, 40], [340, 290], [20, 290]], '#f4efe0', 7); p.poly([[20, 40], [340, 40], [340, 100], [20, 100]], '#c8282e', 7);
  for (const x of [90, 270]) p.ell(x, 40, 12, 12, '#2a2a2a', 4);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.fillText(String((a.o && a.o.year) || 1931), 180, 198); };

export const newPen = (g) => new Pen(g);
