// Enemy art for Airron's Stand (Package C): sprite table, damage states, boss phases, modifier overlays.
// Sprites are Airron Kennedy's own Airron's Fall foes (assets/enemies/<code>.png, the engine's flat set) or derived
// from them by assets/enemies/build_art.py (damage states in assets/enemies/<code>/stateN.png, boss phases phaseN.png).
// The engine reads the flat <code>.png; drawEnemy() adds damage states, phases and modifier overlays. Paths are relative to the site root; call setRoot('../') from airrons-stand/.
const IMG = new Map(); let ROOT = '../';
export function setRoot(r) { ROOT = r; }
function img(p) { if (typeof Image === 'undefined') return null; let im = IMG.get(p); if (!im) { im = new Image(); im.src = ROOT + p; IMG.set(p, im); } return im.complete && im.naturalWidth ? im : null; }
const F = 'airrons-stand/assets/enemies/', E = 'airrons-stand/assets/enemies/';
const st = (id, n) => Array.from({ length: n }, (_, i) => E + id + '/state' + i + '.png');
const ph = (id) => [1, 2, 3].map(i => E + id + '/phase' + i + '.png');
// size = drawn height in px at 1x; profile = FX_PROFILES key in js/juice.js (BT[code].fxProfile).
export const ENEMY_ART = {
  gn: { name: 'Ember Gnat', sprite: F + 'gn.png', size: 26, profile: 'ash' },
  mi: { name: 'Soot Mite', sprite: F + 'mi.png', size: 28, profile: 'ash' },
  as: { name: 'Ashling', sprite: F + 'as.webp', size: 34, profile: 'ash' },
  mo: { name: 'Gloam Moth', sprite: F + 'mo.png', size: 32, profile: 'moth' },
  cm: { name: 'Cinder Moth', sprite: E + 'cm.png', size: 32, profile: 'moth', vfx: 'cinder' },
  pp: { name: 'Pyre Pilgrim', sprite: F + 'pp.png', size: 38, profile: 'ash' },
  rh: { name: 'Rime Husk', sprite: E + 'rh.png', size: 38, profile: 'husk', vfx: 'rime' },
  ch: { name: 'Choir Husk', sprite: F + 'ch.png', size: 38, profile: 'husk' },
  gl: { name: 'Grave Lancer', sprite: F + 'gl.png', size: 42, profile: 'armored' },
  ab: { name: 'Ash Brute', sprite: F + 'ab.webp', size: 44, profile: 'armored' },
  tc: { name: 'Tithe Collector', sprite: F + 'tc.png', size: 44, profile: 'ash' },
  kb: { name: 'Knellbearer', states: st('kb', 2), size: 50, profile: 'bell', plate: 'tank' },
  re: { name: 'Reliquary Engine', states: st('re', 4), size: 78, profile: 'carrier', plate: 'carrier' },
  cc: { name: 'Charnel Colossus', states: st('cc', 4), size: 96, profile: 'carrier', plate: 'carrier' },
  gw: { name: 'Gloamwing', states: st('gw', 4), size: 84, profile: 'gloam', plate: 'carrier', vfx: 'gloam' },
  aw: { name: 'Ashen Warlord', states: st('aw', 4), size: 108, profile: 'carrier', plate: 'carrier' },
  mc: { name: 'Matron of Cinders', states: st('mc', 4), size: 120, profile: 'carrier', plate: 'carrier', vfx: 'gown' },
  dc: { name: 'The Drowned Cardinal', phases: ph('dc'), size: 124, profile: 'boss', vfx: 'crozier' },
  ur: { name: 'The Unlit Regnant', phases: ph('ur'), size: 150, profile: 'boss', vfx: 'unlit' },
};
export const PLATE = { small: E + 'plated/small.png', tank: E + 'plated/tank.png', carrier: E + 'plated/carrier.png' };
export const fxProfileOf = (code) => (ENEMY_ART[code] || {}).profile || 'ash';
const frac = (e) => Math.max(0, Math.min(1, (e.hp ?? 1) / (e.maxhp || e.maxHp || e.fhp || e.hp || 1)));
export const codeOf = (e) => e.code || e.type;
export function stateIndex(e) { const a = ENEMY_ART[codeOf(e)]; if (!a) return 0;
  if (a.phases) { const f = frac(e); return f > 0.66 ? 0 : f > 0.33 ? 1 : 2; }
  if (a.states) { const n = a.states.length; return Math.min(n - 1, Math.floor((1 - frac(e)) * n)); } return 0; }
export function artPath(e) { const a = ENEMY_ART[codeOf(e)]; if (!a) return null; const i = stateIndex(e); return a.phases ? a.phases[i] : a.states ? a.states[i] : a.sprite; }
export function preload() { for (const a of Object.values(ENEMY_ART)) for (const p of a.states || a.phases || [a.sprite]) img(p); for (const p of Object.values(PLATE)) img(p); }

// Veiled: ash-haze dither through the sprite silhouette, drawn at 40% alpha.
let bayer = null, off = null;
function haze(g) { if (!bayer) { bayer = document.createElement('canvas'); bayer.width = bayer.height = 4; const b = bayer.getContext('2d'), M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; for (let i = 0; i < 16; i++) { const v = M[i] / 16; b.fillStyle = v < 0.5 ? 'rgba(190,180,200,' + (0.9 - v) + ')' : 'rgba(40,36,50,' + v * 0.6 + ')'; b.fillRect(i % 4, i >> 2, 1, 1); } } return g.createPattern(bayer, 'repeat'); }
export function drawVeiled(g, im, x, y, w, h, T) {
  if (typeof document === 'undefined') return; if (!off) off = document.createElement('canvas');
  const W = Math.ceil(w) + 2, H = Math.ceil(h) + 2; if (off.width < W || off.height < H) { off.width = Math.max(off.width, W); off.height = Math.max(off.height, H); }
  const o = off.getContext('2d'); o.clearRect(0, 0, off.width, off.height); o.globalCompositeOperation = 'source-over'; o.drawImage(im, 1, 1, w, h);
  o.globalCompositeOperation = 'source-atop'; o.save(); o.translate((T * 6) % 4, (T * 3) % 4); o.fillStyle = haze(o); o.fillRect(-4, -4, W + 8, H + 8); o.restore();
  g.save(); g.globalAlpha *= 0.4; g.drawImage(off, 0, 0, W, H, x - 1, y - 1, W, H); g.restore(); }
// Rekindling: ember pulse ring plus a small flame icon over the head.
export function drawRekindling(g, x, y, sz, T) {
  const p = (T * 1.2) % 1; g.strokeStyle = 'rgba(255,140,50,' + (0.7 * (1 - p)) + ')'; g.lineWidth = 2; g.beginPath(); ell(g, x, y - sz * 0.4, sz * (0.3 + p * 0.35), sz * (0.3 + p * 0.35) * 0.8, 0, 0, 6.283); g.stroke();
  const fx = x + sz * 0.3, fy = y - sz * 0.95, s = 5 + Math.sin(T * 10) * 0.6; flame(g, fx, fy, s, '#ff7a20'); flame(g, fx, fy + 1.5, s * 0.55, '#ffe080'); }
function flame(g, x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s * 1.6); g.quadraticCurveTo(x + s, y - s * 0.2, x, y + s * 0.6); g.quadraticCurveTo(x - s, y - s * 0.2, x, y - s * 1.6); g.fill(); }
export function drawPlated(g, e, x, y, sz) { const a = ENEMY_ART[codeOf(e)] || {}; const kind = a.plate || (e.carrier ? 'carrier' : e.tank ? 'tank' : 'small'); const im = img(PLATE[kind]); if (!im) return;
  const w = sz * (kind === 'small' ? 0.9 : 0.8); g.drawImage(im, x - w / 2, y - sz * 0.92, w, w); }
function auraG(g, x, y, r, inner, outer) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
const h1 = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
function signature(g, a, e, x, y, sz, T, phase) {
  switch (a.vfx) {
    case 'cinder': for (let i = 0; i < 3; i++) { const q = (T * 1.5 + h1(i + (e.id || 0))) % 1; g.fillStyle = 'rgba(255,150,50,' + (1 - q) + ')'; g.fillRect(x + (h1(i) - 0.5) * sz * 0.8, y - sz * 0.4 + q * sz * 0.5, 2, 2); } break;
    case 'rime': g.fillStyle = 'rgba(220,240,255,0.6)'; for (let i = 0; i < 3; i++) { const q = (T * 0.7 + i / 3) % 1; g.fillRect(x + (h1(i + 5) - 0.5) * sz * 0.6, y - sz + q * sz, 1.5, 1.5); } break;
    case 'gloam': auraG(g, x, y - sz * 0.5, sz * 0.7, 'rgba(120,70,200,' + (0.18 + 0.08 * Math.sin(T * 3)) + ')', 'rgba(120,70,200,0)'); break;
    case 'gown': { const low = frac(e) < 0.5, n = low ? 10 : 4; for (let i = 0; i < n; i++) { const q = (T * (0.6 + h1(i) * 0.5) + h1(i + 3)) % 1; g.fillStyle = 'rgba(255,' + (120 + (h1(i + 7) * 80 | 0)) + ',40,' + (1 - q) + ')'; const s = low ? 3 : 2; g.fillRect(x + (h1(i + 1) - 0.5) * sz * 0.5, y - q * sz * 0.9, s, s); } break; }
    case 'crozier': { const k = 0.5 + 0.5 * Math.sin(T * 2.5), r = sz * (0.12 + phase * 0.05); auraG(g, x + sz * 0.22, y - sz * 0.78, r * (1 + k * 0.5), 'rgba(140,240,225,' + (0.5 + 0.2 * phase) + ')', 'rgba(140,240,225,0)'); break; }
    case 'unlit': auraG(g, x, y - sz * 0.5, sz * (0.75 + phase * 0.15), 'rgba(8,2,18,' + (0.45 + phase * 0.15) + ')', 'rgba(8,2,18,0)');
      if (phase >= 2) { g.strokeStyle = 'rgba(170,120,255,' + (0.4 + 0.3 * Math.sin(T * 4)) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - sz * 0.55, sz * 0.5, 0, 6.283); g.stroke(); } break;
  } }
// Draws one enemy at (x, y) = feet. opts: { T time s, dx, dy, rot (from juice.motion), white (hit flash 0..1), onState(e, i) }.
export function drawEnemy(g, e, x, y, opts) {
  opts = opts || {}; const a = ENEMY_ART[codeOf(e)]; if (!a) return false; const T = opts.T || 0, sz = a.size * (opts.scale || 1);
  const si = stateIndex(e); if (e._artState !== undefined && e._artState !== si && opts.onState) opts.onState(e, si, a); e._artState = si;
  const im = img(artPath(e)); if (!im) return false; const behind = a.vfx === 'unlit' || a.vfx === 'gloam' || a.vfx === 'crozier';
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); ell(g, x, y + 1, sz * 0.3, sz * 0.08, 0, 0, 6.283); g.fill();
  if (behind && !((e.veiled || e.camo) && a.vfx !== 'unlit')) signature(g, a, e, x, y, sz, T, si);
  if (im) { const h = sz, w = h * im.naturalWidth / im.naturalHeight, X = x + (opts.dx || 0), Y = y + (opts.dy || 0);
    g.save(); if (opts.rot) { g.translate(X, Y - h / 2); g.rotate(opts.rot); g.translate(-X, -(Y - h / 2)); }
    if (e.veiled || e.camo) drawVeiled(g, im, X - w / 2, Y - h, w, h, T); else g.drawImage(im, X - w / 2, Y - h, w, h);
    g.restore(); }
  if (!behind && !(e.veiled || e.camo)) signature(g, a, e, x, y, sz, T, si);
  if (e.plated || e.fort) drawPlated(g, e, x, y, sz);
  if (e.rekindling || e.regrow) drawRekindling(g, x, y, sz, T);
  return true;
}
// Clamped ellipse: animated radii can dip below zero for a frame.
function ell(g, x, y, a, b, r, s0, s1) { g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, s0, s1); }
