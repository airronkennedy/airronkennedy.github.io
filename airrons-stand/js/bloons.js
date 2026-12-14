// Enemy layer hierarchy, immunities and sprite rendering.
// Game data comes from src/data/enemies.json (Airron's Fall foes, keyed by their short code: gn, mi, ...).
// The engine still uses its original internal type keys (red ... zomg, bad, ddt) so older tower code keeps
// working; every enemy object also carries b.code (the data code) and BT[type].name for anything players see.
import EN from '../src/data/enemies.json';

// internal key -> data code
export const KEY2CODE = { red: 'gn', blue: 'mi', green: 'as', yellow: 'mo', pink: 'cm', black: 'pp', white: 'rh', purple: 'ch', lead: 'gl', zebra: 'ab', rainbow: 'tc', ceramic: 'kb', moab: 're', bfb: 'cc', ddt: 'gw', zomg: 'aw', bad: 'mc', dc: 'dc', ur: 'ur', boss: 'bs' };
export const CODE2KEY = Object.fromEntries(Object.entries(KEY2CODE).map(([k, c]) => [c, k]));
// Display and hitbox sizes (r = hit radius, len = carrier body length, h = sprite height in px).
const VIS = {
  red: { col: '#e8742b', r: 11, h: 24 }, blue: { col: '#6b6f7a', r: 11.5, h: 26 }, green: { col: '#7a8a6a', r: 12, h: 34 },
  yellow: { col: '#6a5aa0', r: 12.5, h: 32 }, pink: { col: '#ff8a3a', r: 13, h: 34 }, black: { col: '#8a4a2a', r: 11, h: 36 },
  white: { col: '#bfe6ff', r: 11, h: 36 }, purple: { col: '#a070ff', r: 12.5, h: 36 }, lead: { col: '#8c96a3', r: 13.5, h: 36 },
  zebra: { col: '#3a3a44', r: 13, h: 38 }, rainbow: { col: '#d9a04a', r: 14, h: 44 }, ceramic: { col: '#b5713a', r: 15, h: 48 },
  moab: { col: '#6a5a4a', r: 34, len: 78, h: 84 }, bfb: { col: '#7a3a32', r: 44, len: 100, h: 104 }, zomg: { col: '#c9a24a', r: 52, len: 124, h: 120 },
  ddt: { col: '#3b2a5a', r: 30, len: 70, h: 74 }, bad: { col: '#ff7a2a', r: 60, len: 150, h: 150 },
  dc: { col: '#5ab0c0', r: 64, len: 150, h: 160 }, ur: { col: '#2a2440', r: 72, len: 170, h: 184 }, boss: { col: '#2c2e3a', r: 78, len: 210, h: 210 },
};
const FINALE = { dc: 1, ur: 1 };
export const BT = {};
for (const [code, t] of Object.entries(EN.types)) {
  const key = CODE2KEY[code]; if (!key) continue;
  const v = VIS[key] || { col: '#888', r: 12, h: 30 };
  const carrier = !!(t.carrier || key === 'moab' || key === 'bfb' || key === 'zomg' || key === 'ddt' || key === 'bad' || FINALE[key]);
  const e = Object.assign({}, v, { code, name: t.name, tier: t.tier, speed: t.speed, kids: (t.kids || []).map(c => CODE2KEY[c]), imm: (t.imm || []).slice() });
  if (t.hp > 1 || carrier || key === 'lead') { e.hp = t.hp; e.fhp = t.hpFortified || t.fhp || (key === 'lead' ? 4 : carrier ? t.hp * 2 : key === 'ceramic' ? t.hp * 2 : t.hp); }
  if (carrier) { e.moab = 1; e.carrier = 1; }
  if (key === 'ceramic') e.tank = 1;
  if (key === 'ddt') { e.camo = 1; e.veiled = 1; }
  if (key === 'bad' || FINALE[key]) e.bad = 1;
  if (FINALE[key]) { e.finale = 1; e.fhp = e.hp; e.fxProfile = 'boss'; }
  BT[key] = e;
}
// Boss-mode boss (the old Boss difficulty): the Ash Sovereign.
BT.boss = Object.assign({}, VIS.boss, { code: 'bs', name: 'The Ash Sovereign', tier: 15, speed: 0.13, kids: [], imm: [], hp: 20000, fhp: 20000, moab: 1, carrier: 1, bad: 1, boss: 1, fxProfile: 'boss' });
BT.red.rbe = 1;
export const nameOf = (type) => (BT[type] && BT[type].name) || type;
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
// Images are injected by main.js (setEnemyImages) so this module stays DOM-free for the headless sim.
// Image keys: 'en_<code>'. Cinder Moth, Rime Husk and Gloamwing have no painted art yet; until
// assets/enemies/<code>.png exists they use a tinted placeholder of the Gloam Moth / Ashling art.
let EIMG = {};
export function setEnemyImages(m) { EIMG = m || {}; cache.clear(); }
export const ENEMY_ART = Object.keys(KEY2CODE).map(k => KEY2CODE[k]);
const PLACEHOLDER = { cm: ['mo', '#ff7a1a', 0.55], rh: ['as', '#9fe3ff', 0.55], gw: ['mo', '#2a1640', 0.62] };
const cache = new Map();
function enemyImage(code) {
  if (EIMG['en_' + code]) return { img: EIMG['en_' + code] };
  const ph = PLACEHOLDER[code];
  if (ph && EIMG['en_' + ph[0]]) return { img: EIMG['en_' + ph[0]], tint: ph[1], k: ph[2] };
  return null;
}
function tinted(img, col, k) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = k; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
}
function rnd7() { let s = 7; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
export function sprite(t, camo, regrow, fort) {
  const key = t + (camo ? 'c' : '') + (regrow ? 'r' : '') + (fort ? 'f' : '');
  if (cache.has(key)) return cache.get(key);
  const d = BT[t];
  const h = d.h || d.r * 2.6;
  const S = Math.ceil(Math.max(h, d.len || 0) * 1.25 + 14);
  const c = document.createElement('canvas'); c.width = c.height = S * 2;
  const g = c.getContext('2d'); g.scale(2, 2); g.translate(S / 2, S / 2); g.imageSmoothingEnabled = false;
  const im = enemyImage(d.code);
  let w = h, top = -h / 2;
  if (im) {
    const src = im.tint ? tinted(im.img, im.tint, im.k) : im.img;
    w = h * src.width / src.height; top = -h * 0.55;
    if (camo || t === 'ddt') g.globalAlpha = 0.55;
    g.drawImage(src, -w / 2, top, w, h);
    g.globalAlpha = 1;
  } else {
    // clean placeholder: a dark ash silhouette with an ember core
    g.fillStyle = 'rgba(20,14,18,.92)'; g.beginPath(); g.ellipse(0, 0, d.r * 0.9, h * 0.45, 0, 0, 7); g.fill();
    g.fillStyle = d.col; g.beginPath(); g.arc(0, -h * 0.08, d.r * 0.35, 0, 7); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, d.r * 0.9, h * 0.45, 0, 0, 7); g.stroke();
  }
  if (camo || t === 'ddt') { // Veiled: ash-haze dither over the body
    const rr = rnd7(); g.fillStyle = 'rgba(200,190,220,.28)';
    for (let i = 0; i < 26; i++) { const x = (rr() - 0.5) * w, y = top + rr() * h; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
    g.strokeStyle = 'rgba(180,160,255,.45)'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.ellipse(0, top + h / 2, w * 0.55, h * 0.55, 0, 0, 7); g.stroke(); g.setLineDash([]);
  }
  if (fort) { // Plated: rusted plate bands with rivets
    const bw = Math.max(10, w * 0.7), y1 = top + h * 0.42, th = Math.max(3, h * 0.09);
    for (const yy of d.moab ? [y1 - h * 0.18, y1 + h * 0.14] : [y1]) {
      g.fillStyle = '#7a4a2a'; g.strokeStyle = '#2a1608'; g.lineWidth = 1.2; g.fillRect(-bw / 2, yy, bw, th); g.strokeRect(-bw / 2, yy, bw, th);
      g.fillStyle = '#c98a4a'; for (let i = 0; i < 4; i++) g.fillRect(-bw / 2 + (i + 0.5) * bw / 4 - 1, yy + th / 2 - 1, 2, 2);
    }
  }
  if (regrow) { // Rekindling: small flame mark
    const hx = w * 0.32, hy = top + h * 0.15, s2 = d.moab ? 8 : 5;
    g.fillStyle = '#ff7a1a'; g.strokeStyle = '#3a1200'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(hx, hy - s2 * 1.6); g.quadraticCurveTo(hx + s2, hy - s2 * 0.2, hx + s2 * 0.6, hy + s2 * 0.6); g.quadraticCurveTo(hx, hy + s2, hx - s2 * 0.6, hy + s2 * 0.6); g.quadraticCurveTo(hx - s2, hy - s2 * 0.2, hx, hy - s2 * 1.6); g.fill(); g.stroke();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(hx, hy + s2 * 0.15, s2 * 0.35, 0, 7); g.fill();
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
