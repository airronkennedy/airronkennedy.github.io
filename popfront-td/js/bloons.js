// Balloon layer hierarchy, immunities and sprite rendering.
export const BT = {
  red:    { rbe: 1, speed: 1.0, col: '#e8333b', r: 11, kids: [], tier: 1 },
  blue:   { speed: 1.4, col: '#2f8fe8', r: 11.5, kids: ['red'], tier: 2 },
  green:  { speed: 1.8, col: '#43c043', r: 12, kids: ['blue'], tier: 3 },
  yellow: { speed: 3.2, col: '#f5d22c', r: 12.5, kids: ['green'], tier: 4 },
  pink:   { speed: 3.5, col: '#ff7fb6', r: 13, kids: ['yellow'], tier: 5 },
  black:  { speed: 1.8, col: '#24252b', r: 9, kids: ['pink', 'pink'], imm: ['blast'], tier: 6 },
  white:  { speed: 2.0, col: '#f1f3f6', r: 9, kids: ['pink', 'pink'], imm: ['cold'], tier: 6 },
  purple: { speed: 3.0, col: '#8b3fd9', r: 12.5, kids: ['pink', 'pink'], imm: ['magic', 'energy', 'fire', 'plasma'], tier: 6, sheen: '#ff5ce1' },
  lead:   { speed: 1.0, col: '#8c96a3', r: 13.5, kids: ['black', 'black'], imm: ['sharp', 'cold'], hp: 1, fhp: 4, tier: 7 },
  zebra:  { speed: 1.8, col: '#f1f3f6', r: 13, kids: ['black', 'white'], imm: ['blast', 'cold'], tier: 8 },
  rainbow:{ speed: 2.2, col: '#ff9933', r: 14, kids: ['zebra', 'zebra'], tier: 9 },
  ceramic:{ speed: 2.5, col: '#b5713a', r: 15, kids: ['rainbow', 'rainbow'], hp: 10, fhp: 20, tier: 10 },
  moab:   { speed: 1.0, col: '#3d7fd6', r: 34, kids: ['ceramic', 'ceramic', 'ceramic', 'ceramic'], hp: 200, fhp: 400, tier: 11, moab: 1, len: 78 },
  bfb:    { speed: 0.25, col: '#d23a32', r: 44, kids: ['moab', 'moab', 'moab', 'moab'], hp: 700, fhp: 1400, tier: 12, moab: 1, len: 100 },
  zomg:   { speed: 0.18, col: '#2c3b2a', r: 52, kids: ['bfb', 'bfb', 'bfb', 'bfb'], hp: 4000, fhp: 8000, tier: 13, moab: 1, len: 124 },
  boss:   { speed: 0.13, col: '#2c2e3a', r: 78, kids: [], hp: 20000, fhp: 20000, tier: 15, moab: 1, bad: 1, boss: 1, len: 210 },
  bad:    { speed: 0.18, col: '#4b2a6e', r: 60, kids: ['zomg', 'zomg', 'ddt', 'ddt', 'ddt'], hp: 20000, fhp: 40000, tier: 14, moab: 1, bad: 1, len: 150 },
  ddt:    { speed: 2.75, col: '#3b3f46', r: 30, kids: ['ceramic', 'ceramic', 'ceramic', 'ceramic'], hp: 400, fhp: 800, tier: 12, moab: 1, len: 70, imm: ['sharp', 'blast'], camo: 1 },
};
// red-equivalent (lives lost on leak)
const rbeMemo = {};
export function rbe(t, fort) {
  const k = t + (fort ? 'f' : '');
  if (rbeMemo[k]) return rbeMemo[k];
  const d = BT[t];
  let v = d.hp ? (fort && d.fhp ? d.fhp : d.hp) : 1;
  if (t === 'lead') v = 1;
  for (const c of d.kids) v += rbe(c, fort && BT[c].moab);
  return (rbeMemo[k] = v);
}
export const REGROW_CHAIN = {
  base: ['red', 'blue', 'green', 'yellow', 'pink'],
  black: ['black'], white: ['white'], purple: ['purple'], lead: ['black', 'lead'], zebra: ['black', 'zebra'],
  rainbow: ['black', 'zebra', 'rainbow'], ceramic: ['black', 'zebra', 'rainbow', 'ceramic'],
};
export function regrowNext(cur, origin) {
  const chain = REGROW_CHAIN.base.concat(REGROW_CHAIN[origin] || []);
  const i = chain.indexOf(cur), o = chain.indexOf(origin);
  if (i < 0 || o < 0 || i >= o) return null;
  return chain[i + 1];
}
// ---- Sprite rendering (cached offscreen canvases) ----
const cache = new Map();
function balloonBody(g, t, r, d) {
  const grd = g.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.25);
  if (t === 'rainbow') {
    const lg = g.createLinearGradient(-r, -r, r, r);
    ['#ff3b3b', '#ff9a2e', '#ffe23a', '#45d44a', '#3aa0ff', '#9a4dff'].forEach((c, i, a) => lg.addColorStop(i / (a.length - 1), c));
    g.fillStyle = lg;
  } else {
    const base = d.col;
    grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(0.18, base); grd.addColorStop(1, shade(base, -0.45));
    g.fillStyle = grd;
  }
  g.beginPath(); g.ellipse(0, 0, r * 0.88, r, 0, 0, Math.PI * 2); g.fill();
  if (d.sheen) { g.save(); g.strokeStyle = d.sheen; g.globalAlpha = 0.85; g.lineWidth = r * 0.2; g.lineCap = 'round'; g.beginPath(); g.arc(-r * 0.05, 0, r * 0.62, 3.5, 4.8); g.stroke(); g.globalAlpha = 0.5; g.lineWidth = r * 0.1; g.beginPath(); g.arc(0, 0, r * 0.7, 0.3, 1.2); g.stroke(); g.restore(); }
  if (t === 'zebra') {
    g.save(); g.clip(); g.fillStyle = '#1d1e22';
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * r * 0.34, 0, r * 0.08, r * 1.2, 0.35, 0, 7); g.fill(); }
    g.restore();
  }
  if (t === 'lead') {
    g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-r * 0.5, -r, r * 0.16, r * 2); g.restore();
  }
  if (t === 'ceramic') {
    g.save(); g.clip(); g.strokeStyle = 'rgba(80,40,10,.55)'; g.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0, 0, r * 0.88, r * (0.25 + i * 0.2), 0, 0, 7); g.stroke(); }
    g.restore();
  }
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(0, 0, r * 0.88, r, 0, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.18, r * 0.28, -0.5, 0, 7); g.fill();
  // knot
  g.fillStyle = shade(t === 'rainbow' ? '#9a4dff' : d.col, -0.3);
  g.beginPath(); g.moveTo(-3, r - 1); g.lineTo(3, r - 1); g.lineTo(0, r + 4); g.closePath(); g.fill(); g.stroke();
}
function blimp(g, t, d) {
  const L = d.len, h = d.r * 0.9;
  const lg = g.createLinearGradient(0, -h, 0, h);
  const c = d.col; lg.addColorStop(0, shade(c, 0.35)); lg.addColorStop(0.5, c); lg.addColorStop(1, shade(c, -0.5));
  g.fillStyle = lg; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 2.5;
  g.beginPath(); g.ellipse(0, 0, L / 2, h, 0, 0, 7); g.fill(); g.stroke();
  // fins
  g.fillStyle = shade(c, -0.25);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L * 0.32, s * h * 0.5); g.lineTo(-L * 0.55, s * h * 1.05); g.lineTo(-L * 0.5, s * h * 0.2); g.closePath(); g.fill(); g.stroke(); }
  // band + emblem
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-L * 0.1, -h, L * 0.06, h * 2);
  g.fillStyle = t === 'zomg' ? '#7fe36b' : t === 'ddt' ? '#111' : t === 'bad' ? '#ff3355' : 'rgba(255,255,255,.85)';
  g.beginPath(); g.arc(L * 0.16, 0, h * 0.32, 0, 7); g.fill();
  g.fillStyle = shade(c, -0.4); g.beginPath(); g.arc(L * 0.16, 0, h * 0.16, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(L * 0.05, -h * 0.55, L * 0.3, h * 0.14, 0, 0, 7); g.fill();
}
export function sprite(t, camo, regrow, fort) {
  const key = t + (camo ? 'c' : '') + (regrow ? 'r' : '') + (fort ? 'f' : '');
  if (cache.has(key)) return cache.get(key);
  const d = BT[t];
  const S = d.moab ? Math.ceil(d.len * 1.3 + 8) : Math.ceil(d.r * 2.6 + 12);
  const c = document.createElement('canvas'); c.width = c.height = S * 2;
  const g = c.getContext('2d'); g.scale(2, 2); g.translate(S / 2, S / 2);
  if (d.moab) blimp(g, t, d); else { balloonBody(g, t, d.r, d); gloss14(g, t, d.r); }
  const rr = d.moab ? d.r * 0.9 : d.r;
  if (camo || t === 'ddt') {
    g.save(); g.beginPath(); if (d.moab) g.ellipse(0, 0, d.len / 2, rr, 0, 0, 7); else g.ellipse(0, 0, rr * 0.88, rr, 0, 0, 7); g.clip();
    const cols = ['rgba(60,90,40,.55)', 'rgba(120,140,70,.5)', 'rgba(35,55,30,.55)'];
    let s = 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    g.strokeStyle = 'rgba(30,50,20,.55)'; g.lineWidth = d.moab ? 3 : 1.6; for (let i = -4; i <= 4; i++) { const yy = i * rr * 0.42; g.beginPath(); g.moveTo(-rr * 2, yy + rr * 0.25); g.lineTo(0, yy - rr * 0.1); g.lineTo(rr * 2, yy + rr * 0.25); g.stroke(); }
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 3]; g.beginPath(); g.ellipse((rnd() - 0.5) * (d.moab ? d.len : rr * 2), (rnd() - 0.5) * rr * 2, 3 + rnd() * rr * 0.4, 2 + rnd() * rr * 0.3, rnd() * 3, 0, 7); g.fill(); }
    g.restore();
  }
  if (fort) {
    g.strokeStyle = '#c9ccd2'; g.lineWidth = d.moab ? 5 : 3;
    g.beginPath(); if (d.moab) { g.moveTo(-d.len * 0.3, -rr * 0.95); g.lineTo(-d.len * 0.3, rr * 0.95); g.moveTo(d.len * 0.32, -rr * 0.8); g.lineTo(d.len * 0.32, rr * 0.8); } else { g.ellipse(0, 0, rr * 0.9, rr * 0.3, 0, 0, 7); } g.stroke();
    g.fillStyle = '#e8eaee'; for (const a of [-0.6, 0, 0.6]) { g.beginPath(); g.arc(Math.sin(a) * rr * 0.8, Math.cos(a) * rr * 0.28, 1.4, 0, 7); g.fill(); }
  }
  if (regrow) {
    const hx = d.moab ? 0 : rr * 0.55, hy = d.moab ? -rr * 0.2 : -rr * 0.05, s2 = d.moab ? 9 : 5;
    g.fillStyle = '#ff3d6e'; g.strokeStyle = '#fff'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(hx, hy + s2 * 0.9); g.bezierCurveTo(hx - s2 * 1.4, hy - s2 * 0.2, hx - s2 * 0.6, hy - s2 * 1.2, hx, hy - s2 * 0.4);
    g.bezierCurveTo(hx + s2 * 0.6, hy - s2 * 1.2, hx + s2 * 1.4, hy - s2 * 0.2, hx, hy + s2 * 0.9); g.fill(); g.stroke();
  }
  const out = { c, S };
  cache.set(key, out);
  return out;
}
export function shade(hex, p) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = (v) => Math.round(p < 0 ? v * (1 + p) : v + (255 - v) * p);
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}

function gloss14(g, t, r) {
  g.save(); g.beginPath(); g.ellipse(0, 0, r * 0.88, r, 0, 0, 7); g.clip();
  const bl = g.createLinearGradient(0, r * 0.2, 0, r); bl.addColorStop(0, 'rgba(255,180,90,0)'); bl.addColorStop(1, 'rgba(255,190,110,.28)'); g.fillStyle = bl; g.fillRect(-r, 0, r * 2, r);
  if (t === 'lead') { const ml = g.createLinearGradient(-r, -r, r, r); ml.addColorStop(0.3, 'rgba(255,255,255,0)'); ml.addColorStop(0.45, 'rgba(255,255,255,.45)'); ml.addColorStop(0.55, 'rgba(255,255,255,0)'); g.fillStyle = ml; g.fillRect(-r, -r, r * 2, r * 2); }
  if (t === 'purple') { const ir = g.createLinearGradient(-r, r, r, -r); ir.addColorStop(0, 'rgba(80,255,240,.25)'); ir.addColorStop(0.5, 'rgba(255,120,240,.1)'); ir.addColorStop(1, 'rgba(255,240,120,.28)'); g.fillStyle = ir; g.fillRect(-r, -r, r * 2, r * 2); }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.ellipse(-r * 0.36, -r * 0.48, r * 0.2, r * 0.12, -0.6, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-r * 0.12, -r * 0.66, r * 0.06, 0, 7); g.fill();
}
