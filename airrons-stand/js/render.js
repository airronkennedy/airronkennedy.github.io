// Canvas rendering: map backgrounds, enemies, towers, projectiles, effects.
import { W, H, posAt } from './maps.js';
import { BT, sprite } from './bloons.js';
import { shade as shadeH } from './bloons.js';
import { miniPos } from './engine.js';
import { drawSceneryBg, drawSceneryAmbient, themeOf } from './scenery.js';
import { lerpPos, bloonFeel, whiteOf, motion } from './juice.js';
import { drawEnemy, ENEMY_ART as EART, preload as preloadEnemyArt } from '../src/render/enemies/index.js';
import { sfx } from './audio.js';
// Carriers, tanks and finale bosses use Package C's damage-state and phase art; state changes play a break or phase sting.
const STATEFUL = new Set(Object.keys(EART).filter(k => EART[k].states || EART[k].phases));
let artReady = false;
const onArtState = (e, i, a) => { if (i <= 0) return; if (a.phases) sfx.phase(i + 1); else sfx.carrierBreak(i); };
export const IMG = {};
export function loadImages(list) {
  return Promise.all(list.map(([k, src]) => new Promise(res => { const i = new Image(); i.onload = () => { IMG[k] = i; res(); }; i.onerror = () => res(); i.src = src; })));
}
const bgCache = new Map();
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function tree(g, x, y, r) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 6, y + r * 0.7, r, r * 0.45, 0, 0, 7); g.fill();
  const cols = ['#2f6b2a', '#3c8a33', '#4fa53f'];
  for (let i = 0; i < 3; i++) { g.fillStyle = cols[i]; g.beginPath(); g.arc(x - i * r * 0.12, y - i * r * 0.15, r * (1 - i * 0.22), 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.3, 0, 7); g.fill();
}
function rock(g, x, y, r) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 4, y + r * 0.5, r, r * 0.45, 0, 0, 7); g.fill();
  const lg = g.createLinearGradient(x, y - r, x, y + r); lg.addColorStop(0, '#b9b7ae'); lg.addColorStop(1, '#6d6a62');
  g.fillStyle = lg; g.beginPath(); g.moveTo(x - r, y + r * 0.3); g.lineTo(x - r * 0.6, y - r * 0.6); g.lineTo(x + r * 0.2, y - r * 0.8); g.lineTo(x + r, y - r * 0.1); g.lineTo(x + r * 0.8, y + r * 0.5); g.closePath(); g.fill();
}
export function drawMapBg(map, w = W, h = H) {
  const sc = drawSceneryBg(map, w, h); if (sc) return sc;
  const key = map.id + w; if (bgCache.has(key)) return bgCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.scale(w / W, h / H);
  const R = rnd(map.id.length * 977 + 13);
  const th = map.theme;
  if (th === 'harbor' || th === 'obsidian' || th === 'atoll' || th === 'frost' || th === 'astral') { drawThemed(g, map, R); light14(g, map); bgCache.set(key, c); return c; }
  // ground
  const base = th === 'citadel' ? ['#8d8676', '#7b7465'] : th === 'pond' ? ['#4f9a3c', '#3f8431'] : ['#6dbb45', '#58a63a'];
  const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, base[0]); lg.addColorStop(1, base[1]); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  const tex = IMG[th === 'citadel' ? 'g_cloister' : th === 'pond' ? 'g_fen' : null];
  if (tex) { g.globalAlpha = th === 'citadel' ? 0.55 : 0.22; g.fillStyle = g.createPattern(tex, 'repeat'); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (th === 'citadel') { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1; for (let x = 0; x < W; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  else for (let i = 0; i < 1400; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,160,.08)' : 'rgba(0,40,0,.1)'; const x = R() * W, y = R() * H; g.fillRect(x, y, 2, 5); }
  if (th === 'meadow') for (let i = 0; i < 90; i++) { g.fillStyle = ['#fff7d6', '#ffd84a', '#ff9ec7', '#c9b6ff'][i % 4]; g.beginPath(); g.arc(R() * W, R() * H, 2.2, 0, 7); g.fill(); }
  // obstacles under path (water)
  for (const o of map.obstacles) if (o.k === 'water') { const [x, y, r] = o.c; const wg = g.createRadialGradient(x, y, r * 0.2, x, y, r); wg.addColorStop(0, '#5fc6f0'); wg.addColorStop(1, '#2477b8'); g.fillStyle = '#c9b47e'; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); g.fillStyle = wg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const o of map.obstacles) if (o.k === 'water') { const [x, y, r] = o.c; g.fillStyle = '#3fa34a'; for (let i = 0; i < 3; i++) { const a = R() * 6.28, d = R() * r * 0.6; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 7, 0.4, 6.0); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); g.fill(); } }
  // track
  const tw = map.trackW;
  const ptex = IMG[th === 'citadel' ? 'g_strand' : 'g_quarry'];
  for (const p of map.built) { stroke(g, p.points, tw + 12, th === 'citadel' ? '#4a443a' : '#7a5a32'); }
  for (const p of map.built) { stroke(g, p.points, tw, th === 'citadel' ? '#b8ad95' : '#d8b97a'); }
  if (ptex) for (const p of map.built) { g.save(); g.globalAlpha = 0.35; g.strokeStyle = g.createPattern(ptex, 'repeat'); g.lineWidth = tw; g.lineJoin = g.lineCap = 'round'; line(g, p.points); g.stroke(); g.restore(); }
  for (const p of map.built) { g.save(); g.setLineDash([2, 18]); stroke(g, p.points, 3, 'rgba(255,255,255,.18)'); g.restore(); }
  // props
  for (const o of map.obstacles) {
    if (o.k === 'tree') tree(g, o.c[0], o.c[1], o.c[2]);
    else if (o.k === 'rock') rock(g, o.c[0], o.c[1], o.c[2]);
    else if (o.k === 'well') { g.fillStyle = '#5a554b'; g.beginPath(); g.arc(o.c[0], o.c[1], o.c[2], 0, 7); g.fill(); g.fillStyle = '#245f8a'; g.beginPath(); g.arc(o.c[0], o.c[1], o.c[2] * 0.62, 0, 7); g.fill(); }
    else if (o.k === 'tower') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 6, y + 8, r, 0, 7); g.fill(); g.fillStyle = '#6b6457'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#857d6e'; g.beginPath(); g.arc(x, y, r * 0.75, 0, 7); g.fill(); g.fillStyle = '#007440'; g.fillRect(x - 3, y - r * 1.2, 6, r * 0.9); }
    else if (o.r) { const [x, y, w, h] = o.r; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 6, y + 6, w, h); g.fillStyle = '#6b6457'; g.fillRect(x, y, w, h); g.fillStyle = '#7f7768'; for (let i = x; i < x + w; i += 22) g.fillRect(i, y - 6, 13, 8); if (o.k === 'keep') { g.fillStyle = '#585246'; g.fillRect(x + 20, y + 20, w - 40, h - 40); g.fillStyle = '#ffcc55'; g.fillRect(x + w / 2 - 6, y + h / 2 - 10, 12, 20); } }
  }
  if (th === 'meadow') for (let i = 0; i < 26; i++) { const x = R() * W, y = R() * H; if (map.built.every(p => nearPath(p, x, y) > 70)) tree(g, x, y, 14 + R() * 10); }
  // entry / exit arrows
  for (const p of map.built) { arrow(g, p, 30, '#ffffff'); arrow(g, p, p.length - 40, '#ffdd55'); }
  light14(g, map); const out = c; bgCache.set(key, out); return out;
}
function nearPath(p, x, y) { let m = 1e9; for (const q of p.points) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < m) m = d; } return m; }
function arrow(g, p, d, col) {
  const [x, y, a] = posAt(p, Math.max(0, Math.min(p.length, d)));
  const cx = Math.max(24, Math.min(W - 24, x)), cy = Math.max(24, Math.min(H - 24, y));
  g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = col; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(14, 0); g.lineTo(-8, -11); g.lineTo(-3, 0); g.lineTo(-8, 11); g.closePath(); g.fill(); g.stroke(); g.restore();
}
function line(g, pts) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); }
function stroke(g, pts, w, col) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; line(g, pts); g.stroke(); }
const PATHCOL = ['#ffd23a', '#4fd1ff', '#ff6b9a'];
const THEME = { glaive: ['#ffd23a', '#fff3b0'], flame: ['#ff7a1a', '#ffd27a'], spark: ['#7fe3ff', '#ffffff'], blast: ['#ff5a3a', '#ffc070'], frost: ['#9fe8ff', '#ffffff'], rune: ['#c58cff', '#fff0ff'], coin: ['#ffd23a', '#fff6c0'], brew: ['#7dff5a', '#e0ffd0'], shadow: ['#8a6bff', '#e0d8ff'] };
function orbiter(g, kind, col, x, y, a, t) {
  g.save(); g.translate(x, y);
  if (kind === 'glaive' || kind === 'shadow') { g.rotate(t * 8 + a); g.fillStyle = col; g.beginPath(); for (let i = 0; i < 4; i++) { const r = i % 2 ? 2 : 6; g.lineTo(Math.cos(i * 1.571) * r, Math.sin(i * 1.571) * r); g.lineTo(Math.cos(i * 1.571 + 0.785) * 2, Math.sin(i * 1.571 + 0.785) * 2); } g.fill(); }
  else if (kind === 'flame' || kind === 'blast') { const s = 4 + Math.sin(t * 12 + a) * 1.5; g.fillStyle = col; g.beginPath(); g.moveTo(0, -s * 1.8); g.quadraticCurveTo(s, 0, 0, s); g.quadraticCurveTo(-s, 0, 0, -s * 1.8); g.fill(); g.fillStyle = '#fff2b0'; g.beginPath(); g.arc(0, 0, s * 0.35, 0, 7); g.fill(); }
  else if (kind === 'frost') { g.rotate(a); g.fillStyle = '#e8fbff'; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -6); g.lineTo(3, 0); g.lineTo(0, 6); g.lineTo(-3, 0); g.closePath(); g.fill(); g.stroke(); }
  else if (kind === 'coin') { g.scale(Math.abs(Math.cos(t * 4 + a)), 1); g.fillStyle = '#ffd23a'; g.strokeStyle = '#9a6a00'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, 4.5, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'brew') { g.fillStyle = col; g.globalAlpha *= 0.85; g.beginPath(); g.arc(0, 0, 3 + Math.sin(t * 5 + a), 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.8; g.stroke(); }
  else { g.rotate(t * 2 + a); g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(-3.5, -3.5, 7, 7); g.fillStyle = col; g.fillRect(-1.2, -1.2, 2.4, 2.4); }
  g.restore();
}
// Attack animation layered on the tower sprite: melee swing arcs, caster glows and a muzzle glint.
function attackAnim(g, t, th, scale) {
  const k = t.anim, a = t.ang || 0, fx = t.def.fx, proj = t.eff && t.eff.proj, hy = -30 * scale;
  g.save(); g.globalCompositeOperation = 'lighter';
  if (fx === 'slash' || fx === 'glaive' || proj === 'blade') {
    const sw = (1 - k) * 2.2, r = 30 * scale; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.globalAlpha = k * (0.7 - i * 0.2); g.strokeStyle = i ? th[0] : '#ffffff'; g.lineWidth = 5 - i * 1.3; g.beginPath(); g.arc(0, hy + 8, r + i * 4, a - 1.1 + sw * 0.4, a - 1.1 + sw * 0.4 + 1.4 * k + 0.3); g.stroke(); }
  } else if (fx === 'rune' || fx === 'frost' || fx === 'spark' || fx === 'flame' || fx === 'shadow' || fx === 'brew') {
    const rg = g.createRadialGradient(Math.cos(a) * 14, hy + Math.sin(a) * 8, 1, Math.cos(a) * 14, hy + Math.sin(a) * 8, 18 * k + 4); rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, th[0]); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = k; g.fillStyle = rg; g.beginPath(); g.arc(Math.cos(a) * 14, hy + Math.sin(a) * 8, 18 * k + 4, 0, 7); g.fill();
  } else {
    g.globalAlpha = k * 0.9; g.fillStyle = th[1] || '#fff'; g.beginPath(); g.arc(Math.cos(a) * 16, hy + 6 + Math.sin(a) * 9, 3 + 4 * k, 0, 7); g.fill();
  }
  g.restore();
}
export function drawTower(g, t, sel, time, alpha = 1) {
  const img = IMG[t.def.sprite]; const maxT = Math.max(...t.tiers), mp = t.tiers.indexOf(maxT);
  const th = THEME[t.def.fx] || THEME.glaive; const pc = PATHCOL[mp];
  const scale = 1 + (maxT >= 5 ? 0.16 : maxT >= 4 ? 0.1 : maxT >= 3 ? 0.05 : 0) + (t.def.hero ? 0.08 + (t.lvl || 1) * 0.004 : 0);
  const f = t.def.foot;
  g.save(); g.globalAlpha = alpha; g.translate(t.x - (t.anim || 0) * 2.2 * (t.face || 1), t.y + (alpha === 1 ? Math.sin(time * 2.2 + (t.id || 0)) * 0.7 : 0));
  if (maxT >= 5) { const rg = g.createRadialGradient(0, -10, 4, 0, -10, f * 3.2); rg.addColorStop(0, th[0] + 'aa'); rg.addColorStop(1, th[0] + '00'); g.fillStyle = rg; g.globalAlpha = alpha * (0.55 + 0.25 * Math.sin(time * 3)); g.beginPath(); g.arc(0, -10, f * 3.2, 0, 7); g.fill(); g.globalAlpha = alpha; }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 6, f * 0.95, f * 0.45, 0, 0, 7); g.fill();
  pedestal14(g, t, f, maxT, pc, time, alpha);
  if (COS.gold && maxT >= 4) { const gg = g.createLinearGradient(-f, 0, f, 0); gg.addColorStop(0, '#8a5a00'); gg.addColorStop(0.5, '#fff0a0'); gg.addColorStop(1, '#8a5a00'); g.strokeStyle = gg; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 8, f + 10, f * 0.5 + 6, 0, 0, 7); g.stroke(); g.fillStyle = '#ffd23a'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + time * 0.5; g.beginPath(); g.arc(Math.cos(a) * (f + 10), 8 + Math.sin(a) * (f * 0.5 + 6), 2.2, 0, 7); g.fill(); } COS.drawn++; }
  if (t.def.hero) { g.strokeStyle = '#c58cff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 6, f + 2, f * 0.48, 0, 0, 7); g.stroke(); heroEvo(g, t, f, time, alpha); }
  const back = [], front = [];
  if (maxT >= 4) { const n = maxT >= 5 ? 6 : 3; for (let i = 0; i < n; i++) { const a = time * 1.8 + i * 6.283 / n; const o = { x: Math.cos(a) * (f + 12), y: -16 + Math.sin(a) * (f * 0.45 + 6), a }; (Math.sin(a) < 0 ? back : front).push(o); } }
  for (const o of back) orbiter(g, t.def.fx, th[0], o.x, o.y, o.a, time);
  if (img) {
    const h = 60 * scale, w = h * img.width / img.height;
    const ka = t.anim || 0, ke = ka * ka * (3 - 2 * ka), rec = ke * 4.5, sq = 1 + 0.09 * Math.sin(ka * Math.PI * 1.4) * ka;
    g.save(); if (alpha === 1 && ka > 0 && t.ang !== undefined) g.translate(-Math.cos(t.ang) * ke * 2.5, -Math.sin(t.ang) * ke * 1.5); g.scale(t.face * (2 - sq), 1); g.translate(-rec, 0);
    if (maxT >= 4 || (t.transform && t.transform.until > (window.__pf && window.__pf.G ? window.__pf.G.time : 0))) { g.shadowColor = t.transform ? '#7dff5a' : th[0]; g.shadowBlur = maxT >= 5 ? 16 : 9; }
    g.imageSmoothingEnabled = false;
    g.drawImage(img, -w / 2, 8 - h * sq, w, h * sq);
    g.restore();
  }
  for (const o of front) orbiter(g, t.def.fx, th[0], o.x, o.y, o.a, time);
  if (alpha === 1 && (t.anim || 0) > 0.12) attackAnim(g, t, th, scale);
  if (maxT >= 5) { // crown badge
    const y = -66 * scale - 4 + Math.sin(time * 3) * 2; g.fillStyle = pc; g.strokeStyle = '#2a1a00'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-8, y + 5); g.lineTo(-8, y - 2); g.lineTo(-4, y + 1); g.lineTo(0, y - 5); g.lineTo(4, y + 1); g.lineTo(8, y - 2); g.lineTo(8, y + 5); g.closePath(); g.fill(); g.stroke();
  }
  if (t.brew && window.__pf && window.__pf.G && t.brew.until > window.__pf.G.time) { for (let i = 0; i < 3; i++) { const yy = -((time * 30 + i * 18) % 54); g.fillStyle = 'rgba(125,255,90,' + (1 + yy / 54) + ')'; g.beginPath(); g.arc(Math.sin(time * 3 + i * 2) * 10, yy - 10, 2.5, 0, 7); g.fill(); } }
  g.restore();
}
// Body transform shared by the sprite and its hit flash: profile-driven movement
// (walk bob, armored march, stealth hover, carrier lumber) plus facing toward travel.
function bodyXf(g, b, d) {
  const mo = motion(b); g.translate(mo[0], mo[1]);
  g.rotate(mo[2]); if (b.ang !== undefined && Math.cos(b.ang) < -0.2) g.scale(-1, 1);
}
// Visual wrapper: render interpolation between sim steps, hit flash and squash.
export function drawBloon(g, b) {
  const ip = lerpPos(b), fl = bloonFeel(b), ox = b.x, oy = b.y;
  if (ip) { b.x = ip[0]; b.y = ip[1]; }
  const d = BT[b.type], boss = b.type === 'boss';
  g.save();
  if (!boss && fl > 0) { g.translate(b.x, b.y); g.scale(1 + 0.12 * fl, 1 - 0.1 * fl); g.translate(-b.x, -b.y); }
  drawBloon0(g, b);
  if (fl > 0 && !boss && d) {
    const s = sprite(b.type, b.camo, b.regrow, b.fort);
    g.translate(b.x, b.y); bodyXf(g, b, d);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = fl * 0.75; g.drawImage(whiteOf(s.c), -s.S / 2, -s.S / 2, s.S, s.S);
  }
  g.restore(); b.x = ox; b.y = oy;
}
function drawBloon0(g, b) {
  const d = BT[b.type]; const s = sprite(b.type, b.camo, b.regrow, b.fort);
  if (!artReady) { artReady = true; try { preloadEnemyArt(); } catch (e) {} }
  g.save(); g.translate(b.x, b.y);
  bodyXf(g, b, d);
  if (b.frozen > 0) g.filter = 'none';
  const big = STATEFUL.has(d.code) && b.type !== 'boss';
  if (!(big && drawEnemy(g, b, 0, EART[d.code].size * 0.5, { T: performance.now() / 1000, onState: onArtState }))) g.drawImage(s.c, -s.S / 2, -s.S / 2, s.S, s.S);
  if (COS.royal && d.moab) { g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, (d.len || 80) * 0.42, d.r * 0.55, 0, 0, 7); g.stroke(); g.fillStyle = '#ffd23a'; g.strokeStyle = '#5a3a00'; g.lineWidth = 1.5; const cy = -d.r * 0.2; g.beginPath(); g.moveTo(-9, cy + 6); g.lineTo(-9, cy - 2); g.lineTo(-4, cy + 2); g.lineTo(0, cy - 6); g.lineTo(4, cy + 2); g.lineTo(9, cy - 2); g.lineTo(9, cy + 6); g.closePath(); g.fill(); g.stroke(); COS.drawn++; }
  if (b.type === 'ceramic' && !big && b.hp < b.maxhp) { const k = 1 - b.hp / b.maxhp; g.strokeStyle = 'rgba(40,15,0,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-1, -2); g.lineTo(-5, 4); if (k > 0.4) { g.moveTo(5, -9); g.lineTo(2, 0); g.lineTo(7, 6); } if (k > 0.7) { g.moveTo(-2, 6); g.lineTo(3, 12); } g.stroke(); }
  if (b.frozen > 0) { g.fillStyle = 'rgba(190,240,255,.55)'; g.strokeStyle = '#e8fbff'; g.lineWidth = 1.5; g.beginPath(); const r = d.r + 4; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
  if (b.stun > 0) { g.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = performance.now() / 200 + i * 2.1; g.beginPath(); g.arc(Math.cos(a) * d.r * 0.7, -d.r - 4 + Math.sin(a) * 3, 2.2, 0, 7); g.fill(); } }
  if (b.sticky) { g.fillStyle = '#222'; g.beginPath(); g.arc(0, -d.r * 0.5, 7, 0, 7); g.fill(); g.fillStyle = Math.sin(performance.now() / 60) > 0 ? '#ff3030' : '#ffd23a'; g.beginPath(); g.arc(0, -d.r * 0.5, 2.5, 0, 7); g.fill(); }
  if (b.gold) { g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, d.r * 0.95, 0, 7); g.stroke(); }
  if (b.burnT > 0) { g.fillStyle = b.burnSrc && b.burnSrc.burnCol === 'acid' ? 'rgba(120,255,80,.7)' : 'rgba(255,120,30,.7)'; g.beginPath(); g.arc(0, -d.r * 0.6, d.r * 0.35 + Math.random() * 2, 0, 7); g.fill(); }
  g.restore();
  if (d.moab) { const w = (d.len || d.r * 2.2) * 0.7; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(b.x - w / 2, b.y - d.r - 14, w, 5); g.fillStyle = '#ff4d4d'; g.fillRect(b.x - w / 2, b.y - d.r - 14, w * b.hp / b.maxhp, 5); }
}
const TRAIL = { glob: '#9be05a', thorn: '#9bd06a', tornado: '#e6eef6', vdart: '#b48aff', laser: '#ff4d6d', plasma: '#7df1ff', sunbeam: '#ffe27a', jav: '#fff3b0', bolt: '#d8e0ea', arc: '#9fefff', bomb: '#ffb02e', mini: '#ffb02e', missile: '#ffcf70', orb: '#d79cff', spirit: '#9dffb0', fireball: '#ff8a1e', flame: '#ff8a1e', ice: '#cff3ff', bullet: '#ffe48a', potion: '#7dff5a', shuriken: '#b9a8ff', flash: '#ffffff', shard: '#dff8ff', blade: '#ffffff' };
export function drawProj(g, p) {
  const tc = TRAIL[p.kind] || '#fff', tl = p.kind === 'blade' ? 0.02 : 0.045 + (p.tier >= 3 ? 0.03 : 0);
  if (p.vx !== undefined) { const lg = g.createLinearGradient(p.x - p.vx * tl, p.y - p.vy * tl, p.x, p.y); lg.addColorStop(0, tc + '00'); lg.addColorStop(1, tc + (p.tier >= 3 ? 'dd' : '88')); g.strokeStyle = lg; g.lineWidth = (p.tier >= 4 ? 5 : p.tier >= 3 ? 3.5 : 2) * (p.size || 1); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x - p.vx * tl, p.y - p.vy * tl); g.lineTo(p.x, p.y); g.stroke(); }
  if (p.tier >= 4) { g.fillStyle = tc + '55'; g.beginPath(); g.arc(p.x, p.y, 9 * (p.size || 1), 0, 7); g.fill(); }
  g.save(); g.translate(p.x, p.y); g.rotate(p.ang || 0); const s = p.size || 1;
  switch (p.kind) {
    case 'jav': g.strokeStyle = '#6b4a2a'; g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(-12 * s, 0); g.lineTo(8 * s, 0); g.stroke(); g.fillStyle = p.crit ? '#ff5a3a' : '#d9dde3'; g.beginPath(); g.moveTo(14 * s, 0); g.lineTo(7 * s, -3.5 * s); g.lineTo(7 * s, 3.5 * s); g.fill(); break;
    case 'blade': g.rotate(performance.now() / 40); g.fillStyle = '#e8edf3'; g.strokeStyle = '#59606b'; g.lineWidth = 1; for (let i = 0; i < 2; i++) { g.rotate(Math.PI); g.beginPath(); g.moveTo(0, 0); g.lineTo(9, -2); g.lineTo(0, 3); g.fill(); g.stroke(); } break;
    case 'bolt': case 'shard': g.strokeStyle = p.kind === 'shard' ? '#cfefff' : '#3b2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 0); g.lineTo(7, 0); g.stroke(); g.fillStyle = '#c9d0d8'; g.beginPath(); g.moveTo(10, 0); g.lineTo(5, -3); g.lineTo(5, 3); g.fill(); break;
    case 'arc': g.strokeStyle = '#bff3ff'; g.lineWidth = 2; g.shadowColor = '#6fe0ff'; g.shadowBlur = 10; g.beginPath(); g.moveTo(-10, 0); for (let i = -6; i <= 10; i += 4) g.lineTo(i, (Math.random() - 0.5) * 7); g.stroke(); break;
    case 'bomb': case 'mini': g.fillStyle = '#222'; g.beginPath(); g.arc(0, 0, (p.kind === 'mini' ? 4 : 7) * s, 0, 7); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(-3, -3, 2, 0, 7); g.fill(); break;
    case 'missile': g.fillStyle = '#ddd'; g.fillRect(-9, -3, 16, 6); g.fillStyle = '#d33'; g.beginPath(); g.moveTo(11, 0); g.lineTo(7, -3); g.lineTo(7, 3); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.arc(-11, 0, 3 + Math.random() * 2, 0, 7); g.fill(); break;
    case 'orb': case 'spirit': { const c = p.kind === 'spirit' ? '#9dffb0' : '#c070ff'; const rg = g.createRadialGradient(0, 0, 1, 0, 0, 9); rg.addColorStop(0, '#fff'); rg.addColorStop(0.4, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); break; }
    case 'fireball': case 'flame': { const rg = g.createRadialGradient(0, 0, 1, 0, 0, p.kind === 'flame' ? 10 : 12); rg.addColorStop(0, '#fff6a0'); rg.addColorStop(0.45, '#ff8a1e'); rg.addColorStop(1, 'rgba(255,40,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); break; }
    case 'ice': g.fillStyle = '#d8f6ff'; g.strokeStyle = '#6fc6e8'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-6, -5); g.lineTo(-2, 0); g.lineTo(-6, 5); g.closePath(); g.fill(); g.stroke(); break;
    case 'potion': g.rotate(performance.now() / 90); g.fillStyle = '#7dff5a'; g.strokeStyle = '#1d4d14'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 2, 6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c9b48a'; g.fillRect(-2, -8, 4, 5); g.fillStyle = '#fff'; g.beginPath(); g.arc(-2, 0, 1.6, 0, 7); g.fill(); break;
    case 'shuriken': g.rotate(performance.now() / 30); g.fillStyle = p.tier >= 5 ? '#ffd23a' : '#cfd6e0'; g.strokeStyle = '#2b2f3a'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 2.2 : 8; g.lineTo(Math.cos(i * 0.785) * r, Math.sin(i * 0.785) * r); } g.closePath(); g.fill(); g.stroke(); break;
    case 'flash': g.fillStyle = '#333'; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 2.5 + Math.random() * 2, 0, 7); g.fill(); break;
    case 'vdart': g.fillStyle = '#c9a8ff'; g.fillRect(-6, -1.5, 12, 3); break;
    case 'laser': g.fillStyle = '#ff4d6d'; g.fillRect(-10, -1.8, 20, 3.6); g.fillStyle = '#fff'; g.fillRect(-8, -0.6, 16, 1.2); break;
    case 'plasma': { const rg = g.createRadialGradient(0, 0, 1, 0, 0, 8); rg.addColorStop(0, '#fff'); rg.addColorStop(0.4, '#7df1ff'); rg.addColorStop(1, 'rgba(0,120,255,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(0, 0, 11, 6, 0, 0, 7); g.fill(); break; }
    case 'sunbeam': { g.fillStyle = 'rgba(255,200,60,.55)'; g.fillRect(-16 * s, -4 * s, 30 * s, 8 * s); g.fillStyle = '#fff6c0'; g.fillRect(-14 * s, -1.6 * s, 28 * s, 3.2 * s); break; }
    case 'glob': { g.fillStyle = '#8fd14f'; g.strokeStyle = '#3d6b1c'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 6 * s, 4.5 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-2 * s, -1.5 * s, 1.5 * s, 0, 7); g.fill(); break; }
    case 'thorn': g.fillStyle = '#6a9a2a'; g.strokeStyle = '#24400f'; g.lineWidth = 1; g.beginPath(); g.moveTo(7 * s, 0); g.lineTo(-5 * s, -2.5 * s); g.lineTo(-5 * s, 2.5 * s); g.closePath(); g.fill(); g.stroke(); break;
    case 'tornado': { g.rotate(-p.ang); const tt = performance.now() / 70; for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(225,235,245,' + (0.8 - i * 0.12) + ')'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(Math.sin(tt + i) * 2 * s, (-12 + i * 6) * s, (15 - i * 2.4) * s, (4.2 - i * 0.45) * s, 0, tt + i, tt + i + 4.6); g.stroke(); } break; }
    case 'bullet': g.fillStyle = '#ffe48a'; g.fillRect(-6, -1.5, 12, 3); break;
    default: g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill();
  }
  g.restore();
}
export function drawFx(g, f) {
  if ((f.k === 'pop' || f.k === 'pop2') && f.pf) return;
  if (f.k === 'crate') return drawCrate(g, f);
  if (f.k === 'beam2') return drawBeam2(g, f);
  if (f.k === 'pop2' || f.k === 'muzzle' || f.k === 'crit') return fx14(g, f);
  const k = f.life / f.max;
  if (f.k === 'pop' && COS.neon) { const kk = f.life / f.max, rr = f.r * (2.2 - kk * 1.2); g.save(); g.globalAlpha = kk; g.lineWidth = 2.5; ['#22f0ff', '#ff3ad8', '#ffd23a'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(f.x, f.y, rr * (0.6 + i * 0.25), 0, 7); g.stroke(); }); g.restore(); COS.drawn++; }
  if (f.k === 'pop') { g.strokeStyle = '#fff'; g.lineWidth = 2; const r = f.r * (1.6 - k * 0.8); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(f.x + Math.cos(a) * r * 0.5, f.y + Math.sin(a) * r * 0.5); g.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); g.stroke(); } g.fillStyle = f.col; g.globalAlpha = k; g.beginPath(); g.arc(f.x, f.y, f.r * 0.5 * k, 0, 7); g.fill(); g.globalAlpha = 1; }
  else if (f.k === 'boom') { const r = f.r * (1.2 - k * 0.6); const rg = g.createRadialGradient(f.x, f.y, 1, f.x, f.y, r); rg.addColorStop(0, f.col || 'rgba(255,250,200,' + k + ')'); rg.addColorStop(0.5, f.col ? 'rgba(160,230,255,' + k * 0.6 + ')' : 'rgba(255,140,40,' + k * 0.8 + ')'); rg.addColorStop(1, 'rgba(120,40,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill(); }
  else if (f.k === 'dash') { g.save(); g.globalAlpha = k; g.strokeStyle = '#ff9af0'; g.shadowColor = '#ff5ce1'; g.shadowBlur = 16; g.lineCap = 'round'; g.lineWidth = 12 * k + 2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3 * k + 1; g.stroke(); g.restore(); }
  else if (f.k === 'portal') { g.save(); g.translate(f.x, f.y); g.globalAlpha = Math.min(1, k * 2); const rg = g.createRadialGradient(0, 0, 4, 0, 0, 70); rg.addColorStop(0, 'rgba(10,0,20,.95)'); rg.addColorStop(0.6, 'rgba(120,50,200,.6)'); rg.addColorStop(1, 'rgba(200,140,255,0)'); g.fillStyle = rg; g.scale(1, 0.55); g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.strokeStyle = '#d79cff'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 30 + i * 14, f.life * 4 + i, f.life * 4 + i + 3.6); g.stroke(); } g.restore(); }
  else if (f.k === 'nova') { g.strokeStyle = f.col; g.globalAlpha = k; g.lineWidth = 6 * k + 1; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - k * 0.7), 0, 7); g.stroke(); g.globalAlpha = 1; }
  else if (f.k === 'ring') { g.strokeStyle = f.col; g.globalAlpha = k; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, f.r + (f.R - f.r) * (1 - k), 0, 7); g.stroke(); g.globalAlpha = 1; }
  else if (f.k === 'spark') { const t = 1 - k; g.fillStyle = f.col; g.globalAlpha = k; g.beginPath(); g.arc(f.x + f.vx * t * 0.5, f.y + f.vy * t * 0.5 + 120 * t * t, 2.5, 0, 7); g.fill(); g.globalAlpha = 1; }
  else if (f.k === 'hit') { g.strokeStyle = f.col; g.globalAlpha = k; g.lineWidth = 2; const r = 4 + (1 - k) * 10; for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.4; g.beginPath(); g.moveTo(f.x + Math.cos(a) * r * 0.4, f.y + Math.sin(a) * r * 0.4); g.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); g.stroke(); } g.globalAlpha = 1; }
  else if (f.k === 'brewfly') { const t = 1 - k, x = f.x + (f.x2 - f.x) * t, y = f.y + (f.y2 - f.y) * t - Math.sin(t * Math.PI) * 50; g.fillStyle = '#7dff5a'; g.strokeStyle = '#1d4d14'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.stroke(); }
  else if (f.k === 'coinfly') { const t = 1 - k, x = f.x + (150 - f.x) * t, y = f.y + (20 - f.y) * t; g.fillStyle = '#ffd23a'; g.strokeStyle = '#9a6a00'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8 * k + 3, 0, 7); g.fill(); g.stroke(); }
  else if (f.k === 'callout') { const y = f.y - (1 - k) * 26; g.globalAlpha = Math.min(1, k * 3); g.font = '900 18px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#111'; g.fillStyle = f.col; g.strokeText(f.txt, f.x, y); g.fillText(f.txt, f.x, y); g.globalAlpha = 1; }
  else if (f.k === 'hole') { const r = 34 * Math.sin(k * Math.PI); const rg = g.createRadialGradient(f.x, f.y, 1, f.x, f.y, r + 1); rg.addColorStop(0, '#000'); rg.addColorStop(0.6, 'rgba(60,20,110,.9)'); rg.addColorStop(1, 'rgba(160,90,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, r + 1, 0, 7); g.fill(); g.strokeStyle = 'rgba(200,160,255,' + k + ')'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, r * 0.8, k * 9, k * 9 + 4); g.stroke(); }
  else if (f.k === 'bolt') { g.save(); g.strokeStyle = '#e6f6ff'; g.shadowColor = '#7dc8ff'; g.shadowBlur = 10; g.lineWidth = 2.5 * k + 0.5; g.beginPath(); g.moveTo(f.x, f.y); for (let i = 1; i < 6; i++) { const u = i / 6; g.lineTo(f.x + (f.x2 - f.x) * u + (Math.random() - 0.5) * 14, f.y + (f.y2 - f.y) * u + (Math.random() - 0.5) * 14); } g.lineTo(f.x2, f.y2); g.stroke(); g.restore(); }
  else if (f.k === 'vine') { g.strokeStyle = '#5fbf3a'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = i * 1.256; g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(f.x + Math.cos(a + 1) * 14, f.y + Math.sin(a + 1) * 14, f.x + Math.cos(a) * 26 * (1 - k * 0.5), f.y + Math.sin(a) * 26 * (1 - k * 0.5)); g.stroke(); } }
  else if (f.k === 'meteor') { if (k > 0.55) { const u = (k - 0.55) / 0.45; const mx = f.x - u * 90, my = f.y - u * 240; const tg = g.createLinearGradient(mx, my, mx - 40, my - 100); tg.addColorStop(0, 'rgba(255,200,80,.9)'); tg.addColorStop(1, 'rgba(255,80,0,0)'); g.strokeStyle = tg; g.lineWidth = 9; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx - 40, my - 100); g.stroke(); g.fillStyle = '#ffe9a0'; g.beginPath(); g.arc(mx, my, 8, 0, 7); g.fill(); } else { const u = 1 - k / 0.55; const rg = g.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r * (0.4 + u * 0.7)); rg.addColorStop(0, 'rgba(255,240,170,' + (1 - u) + ')'); rg.addColorStop(0.5, 'rgba(255,130,30,' + (0.8 * (1 - u)) + ')'); rg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, f.r * (0.4 + u * 0.7), 0, 7); g.fill(); } }
  else if (f.k === 'tracer') { g.strokeStyle = 'rgba(255,240,170,' + k + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); }
  else if (f.k === 'rain') { g.strokeStyle = 'rgba(230,230,255,' + k + ')'; g.lineWidth = 2; g.beginPath(); g.moveTo(f.x - 20 * k, f.y - 60 * k); g.lineTo(f.x, f.y); g.stroke(); }
  else if (f.k === 'text' || f.k === 'coin') { const y = f.y - (1 - k) * 30; g.globalAlpha = Math.min(1, k * 2); if (f.k === 'coin') { g.fillStyle = '#ffd23a'; g.strokeStyle = '#a3730d'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, y, 8, 0, 7); g.fill(); g.stroke(); } g.font = '900 16px system-ui, sans-serif'; g.lineWidth = 4; g.strokeStyle = '#2a1a00'; g.fillStyle = f.col || '#ffe066'; const txt = f.txt || '+$' + f.val; g.textAlign = 'center'; g.strokeText(txt, f.x, y - 12); g.fillText(txt, f.x, y - 12); g.globalAlpha = 1; }
}
export function drawOverlayFx(g, f) {
  const k = f.life / f.max;
  if (f.k === 'flash') { g.fillStyle = f.col; g.globalAlpha = k; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (f.k === 'banner') { g.globalAlpha = Math.min(1, k * 3); g.font = '900 38px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 8; g.strokeStyle = '#123'; g.fillStyle = '#fff'; g.strokeText(f.txt, W / 2, 120); g.fillText(f.txt, W / 2, 120); g.globalAlpha = 1; }
}
export function drawPhoenix(g, p, time) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.ang + Math.PI / 2);
  const rg = g.createRadialGradient(0, 0, 2, 0, 0, 34); rg.addColorStop(0, 'rgba(255,240,160,.95)'); rg.addColorStop(0.5, 'rgba(255,120,20,.6)'); rg.addColorStop(1, 'rgba(255,40,0,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill();
  const fl = Math.sin(time * 14) * 8; g.fillStyle = '#ff7a1a';
  g.beginPath(); g.moveTo(0, -16); g.quadraticCurveTo(-30, -6 + fl, -36, 10); g.quadraticCurveTo(-14, 2, 0, 12); g.quadraticCurveTo(14, 2, 36, 10); g.quadraticCurveTo(30, -6 + fl, 0, -16); g.fill();
  g.fillStyle = '#fff2a8'; g.beginPath(); g.ellipse(0, 0, 5, 12, 0, 0, 7); g.fill(); g.restore();
}

export function drawCoin(g, c, time) {
  const y = c.y - Math.abs(Math.sin(time * 5 + c.x)) * 3;
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(c.x, c.y + 8, 8, 3, 0, 0, 7); g.fill();
  g.save(); g.translate(c.x, y); g.scale(0.6 + 0.4 * Math.abs(Math.cos(time * 3 + c.x)), 1);
  const big = c.val >= 70; g.fillStyle = big ? '#ffcf3a' : '#ffd23a'; g.strokeStyle = '#9a6a00'; g.lineWidth = 2;
  if (big) { g.beginPath(); g.moveTo(-11, 5); g.lineTo(-7, -5); g.lineTo(7, -5); g.lineTo(11, 5); g.closePath(); g.fill(); g.stroke(); }
  else { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(-3, -3, 2.5, 0, 7); g.fill(); }
  g.restore();
}
export function drawField(g, f) {
  if (f.fk === 'ctrap') { drawTrap(g, f); return; }
  if (f.fk === 'mfire') { drawFirePool(g, f); return; }
  const k = Math.min(1, f.life / Math.min(1, f.max || 1));
  if (f.fk === 'acid') { const rg = g.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r); rg.addColorStop(0, 'rgba(150,255,90,' + 0.7 * k + ')'); rg.addColorStop(1, 'rgba(40,160,20,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const a = performance.now() / 400 + i * 2; g.strokeStyle = 'rgba(220,255,200,' + 0.6 * k + ')'; g.beginPath(); g.arc(f.x + Math.cos(a) * f.r * 0.5, f.y + Math.sin(a) * f.r * 0.4, 2.5, 0, 7); g.stroke(); } }
  else if (f.fk === 'pile') { const n = Math.max(1, Math.min(9, Math.ceil(f.pierce / Math.max(1, f.maxp) * 9))); const tier = f.tier || 0; const col = tier >= 5 ? '#9fe8ff' : f.mine ? '#ff8a5a' : tier >= 3 ? '#ffd27a' : '#c9ccd4'; for (let i = 0; i < n; i++) { const a = i * 2.4 + f.x * 0.1, r = (i % 3) * 4; const x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(x + 1, y + 2, 3, 0, 7); g.fill(); g.fillStyle = col; g.strokeStyle = '#3a3f4a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 3.5, y + 2); g.lineTo(x - 3.5, y + 2); g.closePath(); g.fill(); g.stroke(); } if (f.mine) { g.fillStyle = Math.sin(performance.now() / 120) > 0 ? '#ff3030' : '#601010'; g.beginPath(); g.arc(f.x, f.y, 2.5, 0, 7); g.fill(); } }
  else if (f.fk === 'fallout') { const tm = performance.now() / 1000; const rg = g.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r); rg.addColorStop(0, 'rgba(210,255,120,' + 0.55 * k + ')'); rg.addColorStop(0.7, 'rgba(120,230,60,' + 0.3 * k + ')'); rg.addColorStop(1, 'rgba(60,160,20,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.strokeStyle = 'rgba(220,255,140,' + 0.7 * k + ')'; g.lineWidth = 2; g.setLineDash([8, 8]); g.beginPath(); g.arc(f.x, f.y, f.r * (0.85 + 0.05 * Math.sin(tm * 4)), tm, tm + 6.2); g.stroke(); g.setLineDash([]); }
  else if (f.fk === 'blades') { const tm = performance.now() / 1000; g.save(); g.translate(f.x, f.y); g.globalAlpha = k; for (let i = 0; i < 6; i++) { const a = tm * 9 + i * 1.047; g.save(); g.rotate(a); g.fillStyle = i % 2 ? '#ffd0ff' : '#ffffff'; g.shadowColor = '#ff7ae6'; g.shadowBlur = 8; g.beginPath(); g.moveTo(f.r * 0.25, -3); g.lineTo(f.r * 0.95, 0); g.lineTo(f.r * 0.25, 3); g.closePath(); g.fill(); g.restore(); } g.strokeStyle = 'rgba(255,150,240,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.stroke(); g.restore(); }
  else if (f.fk === 'foam') { g.save(); g.globalAlpha = Math.min(1, k * 1.5); for (let i = 0; i < 9; i++) { const a = i * 2.4 + f.x, r = (i % 3) * f.r * 0.3; g.fillStyle = i % 2 ? 'rgba(255,255,255,.85)' : 'rgba(200,240,255,.8)'; g.beginPath(); g.arc(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.7, 5 + (i % 3) * 2, 0, 7); g.fill(); } g.restore(); }
  else if (f.fk === 'btrap') { const w = f.big ? 46 : 30, h = f.big ? 34 : 22; g.save(); g.translate(f.x, f.y); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h); g.fillStyle = f.big ? '#3a3226' : '#4a4f5a'; g.strokeStyle = f.big ? '#ffd23a' : '#1d2027'; g.lineWidth = 2; g.fillRect(-w / 2, -h / 2, w, h); g.strokeRect(-w / 2, -h / 2, w, h); g.fillStyle = '#1d2027'; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-w / 2 + 3 + i * (w - 6) / 4 - 3, -h / 2); g.lineTo(-w / 2 + 3 + i * (w - 6) / 4, -h / 2 + 6); g.lineTo(-w / 2 + 3 + i * (w - 6) / 4 + 3, -h / 2); g.fill(); } g.fillStyle = '#0b0d12'; g.fillRect(-w / 2 + 3, h / 2 - 7, w - 6, 4); g.fillStyle = '#ffd23a'; g.fillRect(-w / 2 + 3, h / 2 - 7, (w - 6) * Math.min(1, f.fill / f.cap), 4); g.restore(); }
  else if (f.fk === 'briar') { g.strokeStyle = '#4a7a22'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.x; g.beginPath(); g.moveTo(f.x, f.y); g.quadraticCurveTo(f.x + Math.cos(a + 0.6) * 10, f.y + Math.sin(a + 0.6) * 10, f.x + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r); g.stroke(); } g.fillStyle = '#7a4a22'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + f.x; g.beginPath(); g.arc(f.x + Math.cos(a) * f.r * 0.6, f.y + Math.sin(a) * f.r * 0.6, 1.8, 0, 7); g.fill(); } }
  else if (f.fk === 'spikes') { g.fillStyle = 'rgba(60,60,70,' + k + ')'; for (let i = 0; i < 6; i++) { const a = i * 1.047 + f.x; const x = f.x + Math.cos(a) * f.r * 0.6, y = f.y + Math.sin(a) * f.r * 0.6; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 3.5, y + 2.5); g.lineTo(x - 3.5, y + 2.5); g.closePath(); g.fill(); } }
  else { const rg = g.createRadialGradient(f.x, f.y, 2, f.x, f.y, f.r); rg.addColorStop(0, 'rgba(255,220,90,.75)'); rg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, f.r * (0.9 + Math.random() * 0.15), 0, 7); g.fill(); }
}
export function drawAmbient(g, map, time) {
  if (themeOf(map)) return;
  if (map.theme === 'frost' || map.theme === 'astral') ambient13(g, map, time);
  if (map.theme === 'obsidian') { for (const o of map.obstacles) if (o.k === 'lava') { const [x, y, r] = o.c; g.fillStyle = 'rgba(255,170,50,' + (0.1 + 0.08 * Math.sin(time * 2 + x)) + ')'; g.beginPath(); g.arc(x, y, r * 1.3, 0, 7); g.fill(); } for (let i = 0; i < 30; i++) { const x = (i * 1337.7) % W, ph = (time * 0.22 + i * 0.137) % 1, y = H - ph * H; g.fillStyle = 'rgba(255,' + (120 + (i % 5) * 22) + ',40,' + (0.65 * (1 - ph)) + ')'; g.fillRect(x + Math.sin(time + i) * 12, y, 2.5, 2.5); } const pulse = 0.22 + 0.12 * Math.sin(time * 3); const cg = g.createRadialGradient(W / 2, H / 2, 4, W / 2, H / 2, 95); cg.addColorStop(0, 'rgba(255,200,90,' + pulse + ')'); cg.addColorStop(1, 'rgba(255,90,0,0)'); g.fillStyle = cg; g.beginPath(); g.arc(W / 2, H / 2, 95, 0, 7); g.fill(); }
  if (map.theme === 'harbor') { g.fillStyle = 'rgba(255,255,255,.22)'; for (const o of map.obstacles) if (o.k === 'canal') { const [x, y, w, h] = o.r; for (let i = 0; i < 14; i++) { const u = (time * 0.04 + i * 0.0714) % 1; const px = w > h ? x + u * w : x + 8 + ((i * 37) % (w - 24)), py = w > h ? y + 8 + ((i * 23) % (h - 16)) : y + u * h; g.fillRect(px, py, w > h ? 16 : 2, w > h ? 2 : 14); } } for (const o of map.obstacles) if (o.k === 'boat') { const [x, y, r] = o.c; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y + 4, r * (1.1 + 0.08 * Math.sin(time * 2 + x)), r * 0.45, 0, 0, 7); g.stroke(); } }
  for (const o of map.obstacles) {
    if (o.k === 'tree') { const [x, y, r] = o.c, sw = Math.sin(time * 1.3 + x * 0.05) * r * 0.06; g.fillStyle = 'rgba(120,200,90,.35)'; g.beginPath(); g.arc(x - r * 0.25 + sw, y - r * 0.35, r * 0.45, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.arc(x - r * 0.35 + sw * 1.5, y - r * 0.45, r * 0.22, 0, 7); g.fill(); }
    if (map.theme === 'citadel' && (o.k === 'tower' || o.k === 'keep')) {
      const pts = o.c ? [[o.c[0], o.c[1] - o.c[2] * 0.8]] : [[o.r[0] + 10, o.r[1] + 10], [o.r[0] + o.r[2] - 10, o.r[1] + 10], [o.r[0] + 10, o.r[1] + o.r[3] - 10], [o.r[0] + o.r[2] - 10, o.r[1] + o.r[3] - 10]];
      for (const [x, y] of pts) { const fl = 0.75 + Math.sin(time * 17 + x) * 0.12 + Math.random() * 0.1; const rg = g.createRadialGradient(x, y, 1, x, y, 26 * fl); rg.addColorStop(0, 'rgba(255,220,120,.9)'); rg.addColorStop(0.3, 'rgba(255,140,40,.45)'); rg.addColorStop(1, 'rgba(255,100,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 26 * fl, 0, 7); g.fill(); }
    }
  }
}

export function drawVines(g, G, tm) {
  g.save();
  for (const p of G.map.built) {
    const pts = p.points;
    g.strokeStyle = 'rgba(52,110,30,.8)'; g.lineWidth = 5; g.setLineDash([14, 6]); g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(120,190,60,.85)'; g.lineWidth = 2; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0] + 6 * Math.sin(i * 0.5), q[1] + 6 * Math.cos(i * 0.5)) : g.moveTo(q[0], q[1])); g.stroke();
    let acc = 0;
    for (let i = 1; i < pts.length; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc < 22) continue; acc = 0; const q = pts[i], sw = Math.sin(tm * 2 + i) * 1.2; g.fillStyle = i % 3 ? '#7a4a22' : '#c2e870'; g.beginPath(); g.moveTo(q[0] + sw, q[1] - 7); g.lineTo(q[0] + 3, q[1]); g.lineTo(q[0] - 3, q[1]); g.closePath(); g.fill(); if (i % 2) { g.fillStyle = '#4f9a2a'; g.beginPath(); g.ellipse(q[0] + 7, q[1] + 3, 4, 2, 0.6, 0, 7); g.fill(); } }
  }
  g.restore();
}
export function drawParagonAura(g, t, tm) {
  g.save(); g.translate(t.x, t.y);
  const rg = g.createRadialGradient(0, -12, 4, 0, -12, 85); rg.addColorStop(0, 'rgba(255,230,140,.5)'); rg.addColorStop(0.5, 'rgba(197,140,255,.28)'); rg.addColorStop(1, 'rgba(197,140,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, -12, 85, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) { const R = 62 - i * 10; g.strokeStyle = 'hsla(' + ((tm * 80 + i * 120) % 360) + ',95%,65%,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 4, R, R * 0.42, 0, tm * (i + 1), tm * (i + 1) + 4.2); g.stroke(); }
  g.restore();
}
export function drawParagon(g, t, tm, gt) {
  g.save(); g.translate(t.x, t.y);
  const e = t.eff || t.base;
  if (e.orbit) { const o = e.orbit; for (let i = 0; i < o.n; i++) { const a = gt * 2.4 + i * 6.283 / o.n; g.save(); g.translate(Math.cos(a) * o.r, -10 + Math.sin(a) * o.r * 0.8); g.rotate(tm * 12); g.shadowColor = '#ffd23a'; g.shadowBlur = 10; g.fillStyle = '#ffe9a8'; g.strokeStyle = '#7a4a00'; g.lineWidth = 1.2; g.beginPath(); for (let j = 0; j < 3; j++) { const b = j * 2.094; g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(b + 0.5) * 9, Math.sin(b + 0.5) * 9, Math.cos(b) * 14, Math.sin(b) * 14); g.quadraticCurveTo(Math.cos(b - 0.3) * 5, Math.sin(b - 0.3) * 5, 0, 0); } g.fill(); g.stroke(); g.restore(); } }
  const y = -96 + Math.sin(tm * 3) * 2; const grd = g.createLinearGradient(-14, y - 8, 14, y + 6); grd.addColorStop(0, '#ffd23a'); grd.addColorStop(0.5, '#ff7ad9'); grd.addColorStop(1, '#7df1ff'); g.fillStyle = grd; g.strokeStyle = '#2a1040'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-14, y + 7); g.lineTo(-14, y - 3); g.lineTo(-8, y + 2); g.lineTo(-4, y - 9); g.lineTo(0, y + 1); g.lineTo(4, y - 9); g.lineTo(8, y + 2); g.lineTo(14, y - 3); g.lineTo(14, y + 7); g.closePath(); g.fill(); g.stroke();
  const bx = 24, by = -34; g.fillStyle = '#1a0f2a'; g.strokeStyle = '#ffd23a'; g.lineWidth = 2.5; g.beginPath(); for (let j = 0; j < 6; j++) { const a = j * 1.047 + 0.52; g.lineTo(bx + Math.cos(a) * 15, by + Math.sin(a) * 15); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffe9a8'; g.font = '900 12px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(t.degree), bx, by + 1);
  g.restore();
}

function drawThemed(g, map, R) {
  const th = map.theme, tw = map.trackW;
  if (th === 'frost') drawFrost(g, map, R, tw);
  else if (th === 'astral') drawAstral(g, map, R, tw);
  else if (th === 'atoll') drawAtoll(g, map, R, tw);
  else if (th === 'harbor') {
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#a8a090'); lg.addColorStop(1, '#8a8274'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 26) for (let x = ((y / 26) % 2) * 22 - 22; x < W; x += 44) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; g.fillRect(x + 1, y + 1, 42, 24); }
    g.fillStyle = 'rgba(40,90,40,.25)'; for (let i = 0; i < 120; i++) g.fillRect(R() * W, R() * H, 3, 2);
    for (const o of map.obstacles) if (o.k === 'canal') { const [x, y, w, h] = o.r; g.fillStyle = '#4e463b'; g.fillRect(x - 7, y - 7, w + 14, h + 14); g.fillStyle = '#6a6052'; g.fillRect(x - 4, y - 4, w + 8, h + 8); }
    for (const o of map.obstacles) if (o.k === 'canal') { const [x, y, w, h] = o.r; const hz = w > h; const wg = g.createLinearGradient(x, y, hz ? x : x + w, hz ? y + h : y); wg.addColorStop(0, '#174f7c'); wg.addColorStop(0.5, '#2a86c4'); wg.addColorStop(1, '#14466f'); g.fillStyle = wg; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const px = x + R() * w, py = y + R() * h; g.beginPath(); if (hz) { g.moveTo(px, py); g.lineTo(px + 12, py); } else { g.moveTo(px, py); g.lineTo(px, py + 12); } g.stroke(); } }
    for (const o of map.obstacles) if (o.k === 'pier') { const [x, y, w, h] = o.r; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 4, y + 4, w, h); g.fillStyle = '#6b4626'; g.fillRect(x, y, w, h); g.fillStyle = '#a2723f'; for (let i = x + 2; i < x + w - 2; i += 9) g.fillRect(i, y + 2, 7, h - 4); }
    for (const o of map.obstacles) if (o.k === 'boat') { const [x, y, r] = o.c; g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(3, 5, r, r * 0.4, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a1a'; g.beginPath(); g.ellipse(0, 0, r, r * 0.4, 0, 0, 7); g.fill(); g.fillStyle = '#c99a5a'; g.beginPath(); g.ellipse(0, 0, r * 0.8, r * 0.27, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 1.1); g.stroke(); g.fillStyle = '#f2ead8'; g.beginPath(); g.moveTo(2, -r * 1.05); g.lineTo(r * 0.7, -r * 0.25); g.lineTo(2, -r * 0.2); g.closePath(); g.fill(); g.restore(); }
    for (const p of map.built) stroke(g, p.points, tw + 12, '#3e2a18');
    for (const p of map.built) stroke(g, p.points, tw, '#b8874f');
    for (const p of map.built) { g.save(); g.setLineDash([3, 8]); stroke(g, p.points, tw - 2, 'rgba(70,45,20,.5)'); g.restore(); }
    for (const p of map.built) { g.save(); g.setLineDash([10, 30]); stroke(g, p.points, tw + 8, 'rgba(40,26,12,.55)'); g.restore(); }
    for (const o of map.obstacles) {
      if (o.k === 'crate') { const [x, y, w, h] = o.r; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + 4, y + 5, w, h); g.fillStyle = '#a8733d'; g.fillRect(x, y, w, h); g.strokeStyle = '#5a3a1a'; g.lineWidth = 2.5; g.strokeRect(x + 1, y + 1, w - 2, h - 2); g.beginPath(); g.moveTo(x + 2, y + 2); g.lineTo(x + w - 2, y + h - 2); g.moveTo(x + w - 2, y + 2); g.lineTo(x + 2, y + h - 2); g.stroke(); }
      else if (o.k === 'bollard') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(x + 3, y + 4, r, 0, 7); g.fill(); g.fillStyle = '#2b2f36'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#56606c'; g.beginPath(); g.arc(x - r * 0.25, y - r * 0.25, r * 0.5, 0, 7); g.fill(); }
    }
  } else {
    const lg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 760); lg.addColorStop(0, '#3e2626'); lg.addColorStop(1, '#141113'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2;
    for (let y = 0; y < H + 50; y += 46) for (let x = -30; x < W + 60; x += 56) { const ox = x + (Math.floor(y / 46) % 2) * 28; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.52; g.lineTo(ox + Math.cos(a) * 30, y + Math.sin(a) * 27); } g.closePath(); g.stroke(); }
    for (let i = 0; i < 46; i++) { let x = R() * W, y = R() * H; g.strokeStyle = 'rgba(255,' + ((90 + R() * 80) | 0) + ',20,' + (0.25 + R() * 0.35) + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 44; y += (R() - 0.5) * 44; g.lineTo(x, y); } g.stroke(); }
    for (const o of map.obstacles) if (o.k === 'lava') { const [x, y, r] = o.c; g.fillStyle = '#1a0f0c'; g.beginPath(); g.arc(x, y, r + 10, 0, 7); g.fill(); const lgr = g.createRadialGradient(x, y, 2, x, y, r); lgr.addColorStop(0, '#fff0a0'); lgr.addColorStop(0.35, '#ffb020'); lgr.addColorStop(0.8, '#e0420c'); lgr.addColorStop(1, '#6a1404'); g.fillStyle = lgr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(40,10,4,.55)'; for (let k = 0; k < 5; k++) { const a = R() * 6.28, d = R() * r * 0.7; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 6 + R() * 6, 3 + R() * 3, R() * 3, 0, 7); g.fill(); } }
    const cg = g.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, 170); cg.addColorStop(0, 'rgba(255,150,40,.8)'); cg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = cg; g.beginPath(); g.arc(W / 2, H / 2, 170, 0, 7); g.fill();
    for (const p of map.built) stroke(g, p.points, tw + 12, '#0d0a0a');
    for (const p of map.built) stroke(g, p.points, tw, '#5e524b');
    for (const p of map.built) { g.save(); g.setLineDash([2, 14]); stroke(g, p.points, 3, 'rgba(255,140,60,.35)'); g.restore(); }
    const core = map.obstacles.find(o => o.k === 'core');
    if (core) { const [x, y, r] = core.c; const lgr = g.createRadialGradient(x, y, 2, x, y, r); lgr.addColorStop(0, '#fff6c0'); lgr.addColorStop(0.5, '#ff9a20'); lgr.addColorStop(1, '#a02a06'); g.fillStyle = '#120b0a'; g.beginPath(); g.arc(x, y, r + 8, 0, 7); g.fill(); g.fillStyle = lgr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,170,60,.75)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 22, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,120,30,.5)'; g.beginPath(); g.arc(x, y, r + 40, 0, 7); g.stroke(); }
    for (const o of map.obstacles) if (o.k === 'basalt') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.arc(x + 5, y + 6, r, 0, 7); g.fill(); g.fillStyle = '#2a2528'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#3f383b'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.047; g.lineTo(x + Math.cos(a) * r * 0.6, y - 4 + Math.sin(a) * r * 0.6); } g.closePath(); g.fill(); }
  }
  for (const p of map.built) { arrow(g, p, 30, '#ffffff'); arrow(g, p, p.length - 40, '#ffdd55'); }
}
export function drawBoss(g, b) {
  const tm = performance.now() / 1000, L = 210, Hh = 92, tier = b.bossTier || 1;
  const tc = b.phantom ? '#d79cff' : b.vortex ? '#7df1ff' : ['#ffd23a', '#ff8a2a', '#ff3a3a', '#c58cff', '#7df1ff'][tier - 1];
  if (b.phantom) { g.save(); g.translate(b.x, b.y); g.rotate(b.ang); for (let i = 3; i >= 1; i--) { g.fillStyle = 'rgba(150,90,230,' + (0.18 - i * 0.04) + ')'; g.beginPath(); g.ellipse(-i * 46 - Math.sin(tm * 3 + i) * 6, Math.sin(tm * 2 + i) * 8, 110 - i * 10, 44 - i * 4, 0, 0, 7); g.fill(); } g.restore(); }
  if (b.vortex) { g.save(); g.translate(b.x, b.y); for (let i = 0; i < 3; i++) { g.strokeStyle = ['rgba(125,241,255,.55)', 'rgba(230,246,255,.4)', 'rgba(58,160,255,.5)'][i]; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 120 + i * 18, tm * (2 + i) + i, tm * (2 + i) + i + 2.2); g.stroke(); } g.restore(); }
  g.save(); g.translate(b.x, b.y); g.rotate(b.ang);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(8, 18, L * 0.52, Hh * 0.5, 0, 0, 7); g.fill();
  g.fillStyle = '#1b1b24'; g.strokeStyle = '#000'; g.lineWidth = 3;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L * 0.3, s * Hh * 0.3); g.lineTo(-L * 0.6, s * Hh * 0.78); g.lineTo(-L * 0.66, s * Hh * 0.66); g.lineTo(-L * 0.5, s * Hh * 0.16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = tc; g.fillRect(-L * 0.6, s * Hh * 0.62 - 3, 14, 6); g.fillStyle = '#1b1b24'; }
  const hg = g.createLinearGradient(0, -Hh / 2, 0, Hh / 2); if (b.phantom) { hg.addColorStop(0, '#7a5aa8'); hg.addColorStop(0.45, '#2e1a48'); hg.addColorStop(1, '#0c0614'); } else if (b.vortex) { hg.addColorStop(0, '#8fdcf0'); hg.addColorStop(0.45, '#2f6f8e'); hg.addColorStop(1, '#0d2230'); } else { hg.addColorStop(0, '#62667a'); hg.addColorStop(0.45, '#2c2e3a'); hg.addColorStop(1, '#121319'); }
  g.fillStyle = hg; g.beginPath(); g.ellipse(0, 0, L / 2, Hh / 2, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { const x = i * L * 0.12, yy = Hh / 2 * Math.sqrt(Math.max(0, 1 - (x / (L / 2)) ** 2)); g.beginPath(); g.moveTo(x, -yy); g.lineTo(x, yy); g.stroke(); }
  g.beginPath(); g.ellipse(0, 0, L / 2 * 0.97, Hh * 0.2, 0, 0, 7); g.stroke();
  g.fillStyle = '#9aa0b4'; for (let i = -3; i <= 2; i++) for (const s of [-1, 1]) { g.beginPath(); g.arc(i * L * 0.12 + L * 0.06, s * Hh * 0.31, 2.3, 0, 7); g.fill(); }
  g.fillStyle = tc; for (let i = 0; i < tier; i++) g.fillRect(-L * 0.4 + i * 9, -Hh * 0.08, 5, Hh * 0.16);
  g.fillStyle = '#8a8fa3'; g.strokeStyle = '#000'; g.lineWidth = 3; g.beginPath(); g.moveTo(L / 2 - 8, -14); g.lineTo(L / 2 + 28, 0); g.lineTo(L / 2 - 8, 14); g.closePath(); g.fill(); g.stroke();
  const pulse = 0.75 + 0.25 * Math.sin(tm * 5), cx = L * 0.14;
  const cg = g.createRadialGradient(cx, 0, 2, cx, 0, 34); cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.3, tc); cg.addColorStop(1, 'rgba(255,40,40,0)');
  g.globalAlpha = pulse; g.fillStyle = cg; g.beginPath(); g.arc(cx, 0, 34, 0, 7); g.fill(); g.globalAlpha = 1;
  g.fillStyle = '#0c0c10'; g.beginPath(); g.arc(cx, 0, 14, 0, 7); g.fill(); g.fillStyle = tc; g.beginPath(); g.arc(cx, 0, 8.5 * pulse, 0, 7); g.fill();
  const dm = 1 - b.hp / b.maxhp; if (dm > 0.2) { g.strokeStyle = 'rgba(255,120,40,.9)'; g.lineWidth = 2; for (let i = 0; i < Math.floor(dm * 9); i++) { const x = -L * 0.36 + i * 22, y = (i % 2 ? -1 : 1) * Hh * 0.24; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 8, y + 6); g.lineTo(x + 3, y + 14); g.stroke(); } }
  g.restore();
}
export function drawDrones(g, t, gt) {
  const n = t.eff.drones;
  for (let i = 0; i < n; i++) { const a = gt * 2 + i * 6.283 / n; const x = t.x + Math.cos(a) * 34, y = t.y - 40 + Math.sin(a) * 12;
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(0, 42, 8, 3, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(180,230,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -2, 13, 3.5, 0, 0, 7); g.stroke();
    g.fillStyle = '#2c3446'; g.strokeStyle = '#0a0d14'; g.lineWidth = 1.5; g.beginPath(); for (let k = 0; k < 6; k++) { const b = k * 1.047; g.lineTo(Math.cos(b) * 8, Math.sin(b) * 6); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7df1ff'; g.shadowColor = '#7df1ff'; g.shadowBlur = 8; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); }
}

// ---------- M6 ----------
function drawTrap(g, f) {
  const t = performance.now() / 1000;
  g.save(); g.translate(f.x, f.y);
  g.fillStyle = 'rgba(20,60,80,.55)'; g.beginPath(); g.arc(0, 0, f.r, 0, 7); g.fill();
  g.strokeStyle = '#7df1ff'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, f.r - 2, 0, 7); g.stroke();
  g.rotate(t * 0.8); g.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(Math.cos(a) * (f.r - 9), Math.sin(a) * (f.r - 9)); g.lineTo(Math.cos(a) * (f.r - 3), Math.sin(a) * (f.r - 3)); g.stroke(); }
  g.rotate(-t * 0.8);
  g.fillStyle = '#dffbff'; g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = '#0b3a4a'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill();
  g.font = '900 10px system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#7df1ff'; g.fillText(String(f.n), 0, f.r + 11);
  g.restore();
}
export function drawHull(g, t, tm) {
  g.save(); g.translate(t.x, t.y + 6);
  g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const r = 30 + ((tm * 18 + i * 12) % 24); g.globalAlpha = 1 - ((tm * 18 + i * 12) % 24) / 24; g.beginPath(); g.ellipse(0, 4, r, r * 0.42, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
  g.fillStyle = '#5a3418'; g.strokeStyle = '#2a1608'; g.lineWidth = 3; g.beginPath(); g.moveTo(-32, -4); g.lineTo(32, -4); g.lineTo(22, 12); g.lineTo(-22, 12); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a5a2a'; g.fillRect(-28, -6, 56, 5);
  g.fillStyle = '#1a1a22'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 20, 3, 3, 0, 7); g.fill(); }
  g.restore();
}
export function drawPlane(g, x, y, ang, ace) {
  g.save(); g.translate(x, y + 18); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, 14, 5, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(ang);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-30, -6); g.moveTo(-14, 6); g.lineTo(-30, 6); g.stroke();
  g.fillStyle = ace ? '#ffd23a' : '#d8e2ee'; g.strokeStyle = '#1a2233'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(16, 0); g.lineTo(-12, -4); g.lineTo(-12, 4); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(4, 0); g.lineTo(-6, -15); g.lineTo(-10, -15); g.lineTo(-6, 0); g.lineTo(-10, 15); g.lineTo(-6, 15); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = ace ? '#c0392b' : '#3a7bd5'; g.beginPath(); g.arc(4, 0, 2.5, 0, 7); g.fill();
  g.restore();
}

function drawAtoll(g, map, R, tw) {
  const lg = g.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, 820); lg.addColorStop(0, '#46e3d8'); lg.addColorStop(0.55, '#1fb3c8'); lg.addColorStop(1, '#0c6c98'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { g.fillStyle = ['rgba(255,120,150,.16)', 'rgba(255,200,120,.15)', 'rgba(120,255,200,.12)'][i % 3]; g.beginPath(); g.arc(R() * W, R() * H, 6 + R() * 16, 0, 7); g.fill(); }
  g.lineWidth = 1.6; for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H; g.strokeStyle = 'rgba(255,255,255,' + (0.05 + R() * 0.12) + ')'; g.beginPath(); g.arc(x, y, 6 + R() * 10, 3.6, 5.8); g.stroke(); }
  for (const o of map.obstacles) if (o.k === 'island') { const [x, y, r] = o.c;
    const sh = g.createRadialGradient(x, y, r * 0.8, x, y, r + 46); sh.addColorStop(0, 'rgba(190,255,245,.85)'); sh.addColorStop(1, 'rgba(190,255,245,0)'); g.fillStyle = sh; g.beginPath(); g.arc(x, y, r + 46, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(x + 5, y + 7, r, r * 0.96, 0, 0, 7); g.fill();
    const sg = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 8, x, y, r); sg.addColorStop(0, '#fbeec0'); sg.addColorStop(1, '#e0bd74'); g.fillStyle = sg; g.beginPath(); for (let k = 0; k <= 36; k++) { const a = k / 36 * 6.283, rr = r * (0.96 + 0.04 * Math.sin(k * 2.3 + x)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();
    for (let k = 0; k < 26; k++) { const a = R() * 6.283; g.fillStyle = ['#ff7a8a', '#ffb05a', '#ff5ad0'][k % 3]; g.beginPath(); g.arc(x + Math.cos(a) * (r + 6), y + Math.sin(a) * (r + 6), 3 + R() * 3, 0, 7); g.fill(); }
    const gg = g.createRadialGradient(x, y, 4, x, y, r * 0.6); gg.addColorStop(0, '#7fd35a'); gg.addColorStop(1, '#4fa83a'); g.fillStyle = gg; g.beginPath(); g.ellipse(x, y, r * 0.58, r * 0.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(30,90,30,.35)'; for (let k = 0; k < 30; k++) { const a = R() * 6.283, d = R() * r * 0.5; g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 3, 2); }
  }
  for (const p of map.built) { for (let d = 0; d < p.length; d += 34) { const q = posAt(p, d); const nx = -Math.sin(q[2]), ny = Math.cos(q[2]); for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(q[0] + nx * s * (tw / 2 + 3) + 2, q[1] + ny * s * (tw / 2 + 3) + 3, 4, 0, 7); g.fill(); g.fillStyle = '#4a2c14'; g.beginPath(); g.arc(q[0] + nx * s * (tw / 2 + 3), q[1] + ny * s * (tw / 2 + 3), 4, 0, 7); g.fill(); } } }
  for (const p of map.built) stroke(g, p.points, tw + 10, '#5a3a1e');
  for (const p of map.built) stroke(g, p.points, tw, '#c99760');
  for (const p of map.built) { g.save(); g.setLineDash([2, 7]); stroke(g, p.points, tw - 2, 'rgba(95,58,26,.55)'); g.restore(); }
  for (const p of map.built) { g.save(); g.setLineDash([22, 10]); stroke(g, p.points, 3, 'rgba(255,235,190,.35)'); g.restore(); }
  for (const o of map.obstacles) {
    if (o.k === 'palm') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 8, y + 6, r * 1.4, r * 0.6, 0, 0, 7); g.fill(); g.strokeStyle = '#7a5228'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y + r); g.quadraticCurveTo(x + 4, y, x + 2, y - r); g.stroke(); g.fillStyle = '#2f9a3a'; for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.3; g.beginPath(); g.ellipse(x + 2 + Math.cos(a) * r * 0.9, y - r + Math.sin(a) * r * 0.55, r * 0.95, r * 0.32, a, 0, 7); g.fill(); } g.fillStyle = '#6b3f1a'; g.beginPath(); g.arc(x + 2, y - r + 3, 3.5, 0, 7); g.fill(); }
    else if (o.k === 'rock2') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + 3, y + 4, r, r * 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#8a8f96'; g.beginPath(); g.ellipse(x, y, r, r * 0.75, 0, 0, 7); g.fill(); g.fillStyle = '#b4b9c0'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.3, 0, 0, 7); g.fill(); }
  }
}

// ---------- M8: Skywing airfield, aircraft, shock arcs ----------
export function drawPad(g, t, tm) {
  g.save(); g.translate(t.x, t.y + 6);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.roundRect(-40, -12, 82, 30, 8); g.fill();
  g.fillStyle = '#3c4049'; g.strokeStyle = '#1d2027'; g.lineWidth = 2; g.beginPath(); g.roundRect(-42, -15, 84, 28, 8); g.fill(); g.stroke();
  g.strokeStyle = '#f2f2e6'; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(-34, -1); g.lineTo(34, -1); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 6; i++) { const on = Math.floor(tm * 3 + i) % 6 === 0; g.fillStyle = on ? '#ffe27a' : '#6a5a2a'; g.beginPath(); g.arc(-35 + i * 14, -12, 1.8, 0, 7); g.fill(); g.beginPath(); g.arc(-35 + i * 14, 10, 1.8, 0, 7); g.fill(); }
  g.restore();
}
export function drawAce(g, t, tm) {
  const e = t.eff || t.base, x = t.ax, y = t.ay, ang = t.aang || 0;
  if (e.doom) {
    g.save(); g.translate(x + 10, y + 34); g.globalAlpha = 0.28; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, 70, 22, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(x, y); g.rotate(ang);
    const gl = 0.6 + 0.4 * Math.sin(tm * 8);
    for (const s of [-1, 1]) { g.fillStyle = 'rgba(255,140,40,' + gl * 0.6 + ')'; g.beginPath(); g.ellipse(-62, s * 18, 16, 6, 0, 0, 7); g.fill(); }
    g.fillStyle = '#2b2f3d'; g.strokeStyle = '#0b0c12'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(66, 0); g.lineTo(10, -16); g.lineTo(-20, -74); g.lineTo(-44, -76); g.lineTo(-38, -18); g.lineTo(-58, -14); g.lineTo(-58, 14); g.lineTo(-38, 18); g.lineTo(-44, 76); g.lineTo(-20, 74); g.lineTo(10, 16); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-6, -22); g.lineTo(-28, -66); g.moveTo(-6, 22); g.lineTo(-28, 66); g.stroke();
    g.fillStyle = '#4a5066'; g.beginPath(); g.ellipse(4, 0, 44, 13, 0, 0, 7); g.fill(); g.stroke();
    for (const yy of [-34, 0, 34]) { g.fillStyle = '#ff5a2a'; g.shadowColor = '#ff8a2a'; g.shadowBlur = 10; g.beginPath(); g.arc(-10, yy, 5, 0, 7); g.fill(); g.shadowBlur = 0; }
    g.fillStyle = '#7df1ff'; g.beginPath(); g.ellipse(30, 0, 9, 5, 0, 0, 7); g.fill();
    g.restore(); return;
  }
  const mp = t.tiers ? t.tiers.indexOf(Math.max(...t.tiers)) : 0, mx = t.tiers ? Math.max(...t.tiers) : 0;
  const body = mx < 3 ? '#d8e2ee' : ['#ffd23a', '#e04a3a', '#9fb4c8'][mp], sc = 1.25 + mx * 0.08;
  g.save(); g.translate(x + 4, y + 22); g.globalAlpha = 0.25; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, 16 * sc, 6 * sc, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
  g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, -15); g.lineTo(-34, -15); g.moveTo(-8, 15); g.lineTo(-34, 15); g.stroke();
  g.fillStyle = body; g.strokeStyle = '#1a2233'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(18, 0); g.lineTo(-12, -4); g.lineTo(-12, 4); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(6, 0); g.lineTo(-6, -17); g.lineTo(-11, -17); g.lineTo(-7, 0); g.lineTo(-11, 17); g.lineTo(-6, 17); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(-16, -6); g.lineTo(-17, 6); g.closePath(); g.fill(); g.stroke();
  if (mx >= 5) { g.fillStyle = '#ffffff'; g.shadowColor = body; g.shadowBlur = 12; g.beginPath(); g.arc(-12, 0, 3, 0, 7); g.fill(); g.shadowBlur = 0; }
  g.fillStyle = '#3a7bd5'; g.beginPath(); g.arc(6, 0, 2.6, 0, 7); g.fill();
  g.restore();
}
export function drawShock(g, t, tm, col) {
  g.save(); g.strokeStyle = col || '#7df1ff'; g.shadowColor = col || '#3aa0ff'; g.shadowBlur = 10; g.lineWidth = 2;
  for (let i = 0; i < 3; i++) { const a0 = tm * 6 + i * 2.1; g.beginPath(); for (let j = 0; j <= 6; j++) { const a = a0 + j * 0.25, r = 26 + (j % 2 ? 6 : -4); g.lineTo(t.x + Math.cos(a) * r, t.y - 20 + Math.sin(a) * r * 0.8); } g.stroke(); }
  g.restore();
}

// ---------- M9: hero evolutions, Ironclad turret, beams ----------
export const HEROFX = { lv10: 0, lv20: 0 };
function heroEvo(g, t, f, time, alpha) {
  const lv = t.lvl || 1; if (lv < 10) return;
  HEROFX.lv10++;
  const pulse = 0.55 + 0.45 * Math.sin(time * 4);
  const sil = g.createLinearGradient(-f, 0, f, 0); sil.addColorStop(0, '#9aa6b8'); sil.addColorStop(0.5, '#ffffff'); sil.addColorStop(1, '#9aa6b8');
  g.strokeStyle = sil; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 6, f + 7, f * 0.48 + 4, 0, 0, 7); g.stroke();
  g.fillStyle = '#e6ecf5'; for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; const x = Math.cos(a) * (f + 7), y = 6 + Math.sin(a) * (f * 0.48 + 4); g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 3, y); g.lineTo(x, y + 4); g.lineTo(x - 3, y); g.closePath(); g.fill(); }
  g.globalAlpha = alpha * pulse * 0.8; g.strokeStyle = '#9fefff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 6, f + 12 + pulse * 4, f * 0.48 + 7 + pulse * 2, 0, 0, 7); g.stroke(); g.globalAlpha = alpha;
  if (lv < 20) return;
  HEROFX.lv20++;
  const rg = g.createRadialGradient(0, -24, 6, 0, -24, f * 3.4); rg.addColorStop(0, 'rgba(255,226,122,.55)'); rg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = rg; g.globalAlpha = alpha * (0.7 + 0.3 * pulse); g.beginPath(); g.arc(0, -24, f * 3.4, 0, 7); g.fill(); g.globalAlpha = alpha;
  g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.shadowColor = '#ffd23a'; g.shadowBlur = 12; g.beginPath(); g.ellipse(0, 6, f + 16, f * 0.48 + 9, 0, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(0, -68, 13, 4, 0, 0, 7); g.stroke(); g.shadowBlur = 0;
  for (let i = 0; i < 6; i++) { const a = time * 1.6 + i * 1.047, x = Math.cos(a) * (f + 20), y = -22 + Math.sin(a) * (f * 0.5 + 10); g.fillStyle = i % 2 ? '#fff4c0' : '#ffd23a'; g.save(); g.translate(x, y); g.rotate(time * 3 + i); g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 1.6 : 4.2, b = j * 0.785; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.restore(); }
}
export function drawGun(g, t, tm) {
  const ang = t.gang ?? -Math.PI / 2, n = (t.eff && t.eff.barrels) || 1, big = t.paragon ? 1.4 : 1;
  g.save(); g.translate(t.x, t.y - 22);
  g.fillStyle = '#2a2e36'; g.strokeStyle = '#0b0d12'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 13 * big, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#8a929f'; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.arc(Math.cos(a) * 9 * big, Math.sin(a) * 9 * big, 1.4, 0, 7); g.fill(); }
  const angs = t.bang && t.bang.length ? t.bang : null;
  for (let i = 0; i < Math.min(n, 6); i++) { g.save(); g.rotate(angs ? angs[i % angs.length] : ang); const off = angs ? 0 : (i - (Math.min(n, 6) - 1) / 2) * 5 * big; const rec = (t.anim || 0) * 4; g.fillStyle = t.paragon ? '#5a1a22' : '#3c424e'; g.strokeStyle = '#0b0d12'; g.lineWidth = 1.5; g.fillRect(6 - rec, off - 3 * big, 26 * big, 6 * big); g.strokeRect(6 - rec, off - 3 * big, 26 * big, 6 * big); g.fillStyle = t.paragon ? '#ff3a4a' : '#ffb02e'; g.fillRect(28 * big - rec, off - 2, 4, 4); g.restore(); }
  g.fillStyle = t.paragon ? '#ff3a4a' : '#ffd23a'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
  g.restore();
}
export function drawBeams(g, G, tm, sel) {
  for (const t of G.towers) {
    const v = t.beamVis; if (v && v.until > G.time) { g.save(); g.lineCap = 'round'; g.globalAlpha = 0.35; g.strokeStyle = v.col; g.lineWidth = v.w * 2.2; g.beginPath(); g.moveTo(v.x0, v.y0); g.lineTo(v.x1, v.y1); g.stroke(); g.globalAlpha = 0.9; g.shadowColor = v.col; g.shadowBlur = 18; g.lineWidth = v.w * (0.9 + 0.15 * Math.sin(tm * 40)); g.stroke(); g.strokeStyle = '#ffffff'; g.shadowBlur = 0; g.lineWidth = Math.max(2, v.w * 0.3); g.stroke(); g.restore(); }
    if (t.def.gun && (t.mode || 0) % 3 === 1 && t.lockX !== undefined) { g.save(); g.globalAlpha = t === sel ? 0.95 : 0.5; g.strokeStyle = '#ff5a5a'; g.lineWidth = 2; g.beginPath(); g.arc(t.lockX, t.lockY, 14, 0, 7); g.moveTo(t.lockX - 22, t.lockY); g.lineTo(t.lockX - 6, t.lockY); g.moveTo(t.lockX + 6, t.lockY); g.lineTo(t.lockX + 22, t.lockY); g.moveTo(t.lockX, t.lockY - 22); g.lineTo(t.lockX, t.lockY - 6); g.moveTo(t.lockX, t.lockY + 6); g.lineTo(t.lockX, t.lockY + 22); g.stroke(); g.restore(); }
  }
}
export function previewRing(g, t, r) { g.save(); g.setLineDash([10, 7]); g.lineDashOffset = -performance.now() / 40; g.strokeStyle = '#5ff0ff'; g.lineWidth = 3; g.shadowColor = '#5ff0ff'; g.shadowBlur = 8; g.beginPath(); g.arc(t.x, t.y, Math.min(r, 1500), 0, 7); g.stroke(); g.restore(); }

// ---------- M10: cosmetics, sentries, overclock badges ----------
export const COS = { neon: false, gold: false, star: false, royal: false, drawn: 0 };
export function drawStar(g, p, tm) { if (!['jav', 'bolt', 'shard', 'bullet', 'shuriken', 'thorn'].includes(p.kind)) return; const s = 3 + Math.sin(tm * 20 + p.x) * 1.2; g.save(); g.translate(p.x - p.vx * 0.012, p.y - p.vy * 0.012); g.rotate(tm * 6); g.fillStyle = '#fffbe0'; g.shadowColor = '#ffe27a'; g.shadowBlur = 8; g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * 0.35 : s * 1.5, a = j * 0.785; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore(); COS.drawn++; }
export function drawSentries(g, G, tm) {
  for (const s of G.sentries || []) {
    const sc = s.mega ? 1.9 : 1, blink = s.boom && s.life < 1.5 && Math.sin(tm * 24) > 0;
    g.save(); g.translate(s.x, s.y); g.scale(sc, sc);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 4, 12, 4, 0, 0, 7); g.fill();
    g.strokeStyle = '#2a2e36'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, -6); g.lineTo(-9, 4); g.moveTo(0, -6); g.lineTo(9, 4); g.moveTo(0, -6); g.lineTo(0, 5); g.stroke();
    if (s.mega) { g.shadowColor = s.col; g.shadowBlur = 12; }
    g.fillStyle = blink ? '#ffffff' : s.col; g.strokeStyle = '#11141a'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -10, 6.5, 0, 7); g.fill(); g.stroke(); g.shadowBlur = 0;
    g.save(); g.translate(0, -10); g.rotate(s.ang || 0); g.fillStyle = '#3c424e'; g.fillRect(3, -2, 10, 4); g.restore();
    g.restore();
  }
}
export function drawBoost(g, t, tm, gt) {
  if (t.overclock > gt) { g.save(); g.translate(t.x, t.y - 26); g.rotate(tm * 1.5); g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.shadowColor = '#ffd23a'; g.shadowBlur = 10; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.stroke(); g.fillStyle = '#ffd23a'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * 0.5236); g.fillRect(28, -3, 7, 6); g.restore(); } g.restore(); }
  const n = t.ubStacks || t.selfStacks; if (n) { const lab = (t.ubStacks ? 'UB ' : 'OC ') + n; g.save(); g.font = '800 11px system-ui, sans-serif'; const w = g.measureText(lab).width + 10; g.fillStyle = t.ubStacks >= 10 || t.selfStacks >= 10 ? '#ffd23a' : '#1d2d50'; g.strokeStyle = '#ffd23a'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(t.x + 12, t.y - 70, w, 16, 6); g.fill(); g.stroke(); g.fillStyle = t.ubStacks >= 10 || t.selfStacks >= 10 ? '#1a1200' : '#ffe27a'; g.fillText(lab, t.x + 17, t.y - 58); g.restore(); }
}

// ---------- M11: Windrider, colorblind symbols ----------
export function drawHelipad(g, t, tm) {
  g.save(); g.translate(t.x, t.y + 8);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 4, 42, 17, 0, 0, 7); g.fill();
  g.fillStyle = '#3a3f48'; g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 40, 16, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#f2f2e6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, -2); g.lineTo(-22, -2); g.moveTo(-26, -7); g.lineTo(-26, 3); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * 0.785, on = Math.floor(tm * 4 + i) % 8 === 0; g.fillStyle = on ? '#7dff8a' : '#2a6a3a'; g.beginPath(); g.arc(Math.cos(a) * 34, Math.sin(a) * 13, 1.8, 0, 7); g.fill(); }
  g.restore();
}
function heliBody(g, x, y, ang, sc, body, tm) {
  g.save(); g.translate(x + 8 * sc, y + 26 * sc); g.globalAlpha = 0.22; g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, 26 * sc, 9 * sc, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(x, y); g.rotate(ang); g.scale(sc, sc);
  g.fillStyle = shadeH(body, -0.25); g.strokeStyle = '#14161c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-8, -3); g.lineTo(-38, -2); g.lineTo(-38, 2); g.lineTo(-8, 4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = body; g.beginPath(); g.roundRect(-42, -9, 8, 18, 2); g.fill(); g.stroke();
  const tr = tm * 40; g.strokeStyle = 'rgba(230,240,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-38 + Math.cos(tr) * 7, Math.sin(tr) * 7); g.lineTo(-38 - Math.cos(tr) * 7, -Math.sin(tr) * 7); g.stroke();
  g.strokeStyle = '#22252c'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-10, 13); g.lineTo(16, 13); g.moveTo(-10, -13); g.lineTo(16, -13); g.stroke();
  const grd = g.createLinearGradient(0, -12, 0, 12); grd.addColorStop(0, shadeH(body, 0.35)); grd.addColorStop(1, shadeH(body, -0.35));
  g.fillStyle = grd; g.strokeStyle = '#14161c'; g.lineWidth = 2; g.beginPath(); g.ellipse(2, 0, 21, 11.5, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(140,220,255,.92)'; g.beginPath(); g.ellipse(13, 0, 8, 6.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(15, -2.5, 3, 2, 0, 0, 7); g.fill();
  g.restore();
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.fillStyle = 'rgba(220,235,255,.13)'; g.beginPath(); g.arc(0, 0, 31, 0, 7); g.fill();
  const ra = tm * 26; g.strokeStyle = 'rgba(28,32,40,.88)'; g.lineWidth = 3.6; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = ra + i * 1.5708; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 31, Math.sin(a) * 31); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 29, ra, ra + 1.2); g.stroke();
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, 0, 3.8, 0, 7); g.fill();
  g.restore();
}
export function drawHeli(g, t, tm, sel) {
  if (t.hx === undefined) return; const e = t.eff || t.base, mt = Math.max(...t.tiers), mp = t.tiers.indexOf(mt);
  const body = t.paragon ? '#3a2a6a' : mt >= 4 && mp === 0 ? '#4a5a2a' : mt >= 4 && mp === 1 ? '#7a6a3a' : mt >= 4 && mp === 2 ? '#2a4a72' : '#c0392b';
  const sc = t.paragon ? 1.9 : mt >= 5 ? 1.45 : mt >= 4 ? 1.25 : mt >= 3 ? 1.1 : 1;
  if (sel && (t.mode || 0) % 3 === 2 && t.lockX !== undefined) { g.save(); g.strokeStyle = '#ffd23a'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.arc(t.lockX, t.lockY, 16, 0, 7); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(t.lockX - 22, t.lockY); g.lineTo(t.lockX + 22, t.lockY); g.moveTo(t.lockX, t.lockY - 22); g.lineTo(t.lockX, t.lockY + 22); g.stroke(); g.restore(); }
  if (e.rotor) { g.save(); g.strokeStyle = 'rgba(255,110,70,.5)'; g.lineWidth = 2; g.setLineDash([6, 5]); g.lineDashOffset = -tm * 60; g.beginPath(); g.arc(t.hx, t.hy, e.rotor.r, 0, 7); g.stroke(); g.restore(); }
  if (e.shove) { g.save(); g.fillStyle = 'rgba(120,200,255,.08)'; g.beginPath(); g.arc(t.hx, t.hy, e.shove.r, 0, 7); g.fill(); g.restore(); }
  if (t.minisOn) for (let i = 0; i < t.minisOn; i++) { const q = miniPos(t, i, t.minisOn); heliBody(g, q[0], q[1], t.hang || 0, t.paragon ? 0.95 : 0.55, t.paragon ? '#5a3a9a' : '#2a4a72', tm + i * 0.3); }
  heliBody(g, t.hx, t.hy, t.hang || 0, sc, body, tm);
  if (t.paragon) { g.save(); g.strokeStyle = 'rgba(197,140,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(t.hx, t.hy, 66 + Math.sin(tm * 4) * 4, 0, 7); g.stroke(); g.restore(); }
}
export function drawMarines(g, G, tm) {
  for (const m of G.marines || []) {
    g.save(); g.translate(m.x, m.y); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0, 12, 14, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#3d5a2a'; g.strokeStyle = '#14161c'; g.lineWidth = 2; g.beginPath(); g.roundRect(-7, -6, 14, 17, 4); g.fill(); g.stroke();
    g.fillStyle = '#e0b48a'; g.beginPath(); g.arc(0, -11, 6, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a3a1e'; g.beginPath(); g.arc(0, -12.5, 6.8, 3.14, 0); g.fill();
    g.rotate(m.ang || 0); g.fillStyle = '#1d1f24'; g.fillRect(2, -2, 22, 4); g.restore();
    const f = Math.max(0, (m.until - G.time) / 30); g.strokeStyle = '#ffd23a'; g.lineWidth = 3; g.beginPath(); g.arc(m.x, m.y, 20, -1.57, -1.57 + 6.283 * f); g.stroke();
  }
}
function drawCrate(g, f) {
  const p = 1 - f.life / f.max, y = f.y - 60 * (1 - Math.min(1, p * 1.6));
  g.save(); g.globalAlpha = Math.min(1, f.life * 2); g.translate(f.x, y);
  if (p < 0.62) { g.fillStyle = '#e8e2d0'; g.strokeStyle = '#5a5040'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, -26, 18, 3.14, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-18, -26); g.lineTo(-7, -6); g.moveTo(18, -26); g.lineTo(7, -6); g.stroke(); }
  g.fillStyle = '#a8763a'; g.strokeStyle = '#4a2e10'; g.lineWidth = 2; g.beginPath(); g.rect(-11, -8, 22, 17); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-11, -8); g.lineTo(11, 9); g.moveTo(11, -8); g.lineTo(-11, 9); g.stroke();
  g.restore();
}
export const SYM = { on: false, drawn: 0 };
const SYMS = { red: 'circle', blue: 'tri', green: 'square', yellow: 'diamond', pink: 'star', black: 'hex', white: 'cross', purple: 'plus', lead: 'bar', zebra: 'stripes', rainbow: 'ring', ceramic: 'oct' };
export function drawSym(g, b) {
  if (b.dead || b.type === 'boss') return; const d = BT[b.type];
  g.save(); g.translate(b.x, b.y); g.lineWidth = 2.2; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.lineJoin = 'round';
  if (d.moab) { const r = 13; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#000'; g.font = '900 15px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText({ moab: 'M', bfb: 'B', zomg: 'Z', ddt: 'D', bad: 'X' }[b.type] || '?', 0, 1); }
  else {
    const r = Math.max(5.5, d.r * 0.5), s = SYMS[b.type]; g.beginPath();
    const poly = (pts) => { pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
    const plus = (rot) => { const w = r * 0.36, P = [[-w, -r], [w, -r], [w, -w], [r, -w], [r, w], [w, w], [w, r], [-w, r], [-w, w], [-r, w], [-r, -w], [-w, -w]]; poly(P.map(([x, y]) => [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)])); };
    if (s === 'circle') g.arc(0, 0, r * 0.85, 0, 7);
    else if (s === 'tri') poly([[0, -r], [r * 0.95, r * 0.75], [-r * 0.95, r * 0.75]]);
    else if (s === 'square') g.rect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5);
    else if (s === 'diamond') poly([[0, -r], [r, 0], [0, r], [-r, 0]]);
    else if (s === 'star') { const P = []; for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, q = i % 2 ? r * 0.45 : r; P.push([Math.cos(a) * q, Math.sin(a) * q]); } poly(P); }
    else if (s === 'hex' || s === 'oct') { const n = s === 'hex' ? 6 : 8, P = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (n === 8 ? 0.39 : 0); P.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(P); }
    else if (s === 'cross') plus(0.785); else if (s === 'plus') plus(0);
    else if (s === 'bar') g.rect(-r, -r * 0.32, r * 2, r * 0.64);
    else if (s === 'stripes') { g.rect(-r, -r * 0.75, r * 2, r * 0.5); g.rect(-r, r * 0.25, r * 2, r * 0.5); }
    else if (s === 'ring') { g.arc(0, 0, r, 0, 7); g.moveTo(r * 0.45, 0); g.arc(0, 0, r * 0.45, 0, 7, true); }
    g.fill('evenodd'); g.stroke();
    if (b.camo) { g.setLineDash([3, 3]); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 5, 0, 7); g.stroke(); }
  }
  g.restore(); SYM.drawn++;
}

// ---------- M12: Siegeborn, Solenne ----------
function drawBeam2(g, f) { g.save(); g.globalAlpha = Math.max(0, f.life / f.max); g.strokeStyle = f.col; g.lineWidth = f.w || 4; g.shadowColor = f.col; g.shadowBlur = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); g.restore(); }
export function drawCrater(g, c) { g.save(); g.globalAlpha = Math.min(1, c.life / 1.5) * 0.55; g.translate(c.x, c.y); const gr = g.createRadialGradient(0, 0, 2, 0, 0, c.r); gr.addColorStop(0, 'rgba(20,12,8,.95)'); gr.addColorStop(0.6, 'rgba(55,32,18,.6)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, c.r, c.r * 0.7, 0, 0, 7); g.fill(); g.restore(); }
export function drawFirePool(g, f) {
  const tm = performance.now() / 1000, k = Math.min(1, f.life / 0.8); g.save(); g.translate(f.x, f.y); g.globalAlpha = 0.88 * k;
  const gr = g.createRadialGradient(0, 0, 4, 0, 0, f.r); gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(0.35, 'rgba(255,140,30,.85)'); gr.addColorStop(0.8, 'rgba(200,40,10,.55)'); gr.addColorStop(1, 'rgba(120,20,0,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, f.r, f.r * 0.72, 0, 0, 7); g.fill();
  for (let i = 0; i < 11; i++) { const a = i * 0.571 + tm * 0.6, rr = f.r * 0.6 * (0.35 + 0.65 * ((i * 37) % 10) / 10), x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.7, h = 10 + 8 * Math.sin(tm * 9 + i * 1.7); g.fillStyle = i % 2 ? 'rgba(255,205,70,.92)' : 'rgba(255,110,20,.88)'; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x, y - h * 1.7, x + 5, y); g.fill(); }
  g.restore();
}
export function drawCarriage(g, t, tm) {
  const ang = t.gang ?? -1.2, sc = t.paragon ? 1.3 : 1; g.save(); g.translate(t.x, t.y + 6); g.scale(sc, sc);
  g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 8, 40, 13, 0, 0, 7); g.fill();
  const bar = t.paragon ? 3 : 1, rec = (t.anim || 0) * 6;
  for (let i = 0; i < bar; i++) { g.save(); g.translate((i - (bar - 1) / 2) * 13, -6); g.rotate(Math.cos(ang) < 0 ? -2.25 : -0.9); g.fillStyle = t.paragon ? '#5a4a8a' : '#3a3f48'; g.strokeStyle = '#14161c'; g.lineWidth = 2; g.beginPath(); g.roundRect(-6 - rec, -7, 36, 14, 5); g.fill(); g.stroke(); g.fillStyle = '#c9a04a'; g.fillRect(12 - rec, -7, 4, 14); g.fillStyle = '#111'; g.beginPath(); g.ellipse(30 - rec, 0, 3, 7, 0, 0, 7); g.fill(); g.restore(); }
  g.fillStyle = '#5a4430'; g.strokeStyle = '#1a120a'; g.lineWidth = 2; g.beginPath(); g.roundRect(-30, -4, 60, 13, 4); g.fill(); g.stroke();
  for (const sx of [-22, 22]) { g.fillStyle = '#2a2622'; g.beginPath(); g.arc(sx, 10, 9, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#6a5a3a'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const a = k * 0.785; g.beginPath(); g.moveTo(sx + Math.cos(a) * 7, 10 + Math.sin(a) * 7); g.lineTo(sx - Math.cos(a) * 7, 10 - Math.sin(a) * 7); g.stroke(); } g.strokeStyle = '#1a120a'; g.lineWidth = 2; g.fillStyle = '#c9a04a'; g.beginPath(); g.arc(sx, 10, 2.5, 0, 7); g.fill(); }
  g.restore();
}
export function drawShells(g, G, tm, sel) {
  for (const t of G.towers) if (t.def.mortar && t.lockX !== undefined) {
    const p = 0.5 + 0.5 * Math.sin(tm * 5), on = t === sel, R = Math.min(170, (t.eff && t.eff.splash) || 40);
    g.save(); g.translate(t.lockX, t.lockY); g.strokeStyle = 'rgba(255,170,40,' + (on ? 0.95 : 0.6) + ')'; g.lineWidth = on ? 3 : 2; g.setLineDash([8, 6]); g.lineDashOffset = -tm * 30; g.beginPath(); g.arc(0, 0, R * (0.92 + 0.08 * p), 0, 7); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(0, 0, 10 + 4 * p, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + tm * 0.8; g.beginPath(); g.moveTo(Math.cos(a) * 15, Math.sin(a) * 15); g.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); g.stroke(); }
    g.fillStyle = 'rgba(255,150,30,' + (0.18 + 0.18 * p) + ')'; g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); g.restore();
  }
  for (const s of G.shells || []) { if (s.p < 0) continue; const p = Math.min(1, s.p), x = s.x0 + (s.x - s.x0) * p, y = s.y0 + (s.y - s.y0) * p, h = Math.sin(Math.PI * p) * (80 + Math.hypot(s.x - s.x0, s.y - s.y0) * 0.25);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y, 6, 3, 0, 0, 7); g.fill(); g.fillStyle = s.big ? '#ffb02e' : '#2a2a2e'; g.strokeStyle = '#ffd27a'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - h, s.big ? 8 : 6, 0, 7); g.fill(); g.stroke(); }
}
export function drawStance(g, t, tm, gt) {
  const nova = t.novaT > gt, lunar = t.stance === 1, cols = nova ? ['#ffd23a', '#9fd8ff'] : lunar ? ['#9fd8ff', '#e6f6ff'] : ['#ffd23a', '#ff8a2a'];
  g.save(); g.translate(t.x, t.y + 4);
  if (!lunar || nova) { g.fillStyle = 'rgba(255,210,60,.22)'; g.beginPath(); g.ellipse(0, 0, 32, 13, 0, 0, 7); g.fill(); }
  if (lunar || nova) { g.fillStyle = 'rgba(160,210,255,.24)'; g.beginPath(); g.ellipse(0, 0, 27, 11, 0, 0, 7); g.fill(); }
  for (let i = 0; i < (nova ? 2 : 1); i++) { g.save(); g.strokeStyle = cols[i]; g.globalAlpha = 0.85; g.lineWidth = 3; g.setLineDash(lunar && !nova ? [14, 8] : [4, 6]); g.lineDashOffset = tm * (i ? -40 : 40); g.beginPath(); g.ellipse(0, 0, 36 + i * 9, 15 + i * 4, 0, 0, 7); g.stroke(); g.restore(); }
  if (t.eclipseT > gt) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 48 + 4 * Math.sin(tm * 8), 19, 0, 0, 7); g.stroke(); }
  g.restore();
  g.save(); g.translate(t.x + 24, t.y - 56);
  if (!lunar || nova) { g.fillStyle = '#ffd23a'; g.shadowColor = '#ffb02e'; g.shadowBlur = 8; g.beginPath(); g.arc(0, 0, 6, 0, 7); g.fill(); g.strokeStyle = '#ffd23a'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i * 0.785 + tm; g.beginPath(); g.moveTo(Math.cos(a) * 8.5, Math.sin(a) * 8.5); g.lineTo(Math.cos(a) * 12, Math.sin(a) * 12); g.stroke(); } }
  if (lunar || nova) { g.translate(nova ? -30 : 0, 0); g.shadowColor = '#9fd8ff'; g.shadowBlur = 8; g.fillStyle = '#e6f3ff'; g.beginPath(); g.arc(0, 0, 7.5, 0, 7); g.arc(3.5, -2.5, 6.2, 0, 7, true); g.fill('evenodd'); }
  g.restore();
}

// ---------- M13: frost / astral themes, removables, beasts, totems, guardian ----------
function rrect13(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawFrost(g, map, R, tw) {
  const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#eef6fc'); lg.addColorStop(1, '#c3d6e8'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? 'rgba(255,255,255,.6)' : 'rgba(110,140,180,.12)'; g.fillRect(R() * W, R() * H, 2, 2); }
  for (const side of [0, 1]) { g.fillStyle = '#8c9db3'; g.beginPath(); g.moveTo(0, side ? H : 0); for (let x = 0; x <= W; x += 40) g.lineTo(x, side ? H - 14 - R() * 16 : 14 + R() * 16); g.lineTo(W, side ? H : 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(0, side ? H - 10 : 10); for (let x = 0; x <= W; x += 40) g.lineTo(x, side ? H - 8 - R() * 6 : 8 + R() * 6); g.lineTo(W, side ? H - 10 : 10); g.lineTo(W, side ? H : 0); g.lineTo(0, side ? H : 0); g.fill(); }
  for (const o of map.obstacles) if (o.k === 'river') { const [x, y, w, h] = o.r; g.fillStyle = '#7d97b0'; g.fillRect(x - 7, y, w + 14, h); const rg = g.createLinearGradient(x, 0, x + w, 0); rg.addColorStop(0, '#9fcfe8'); rg.addColorStop(0.5, '#dff4fd'); rg.addColorStop(1, '#9fcfe8'); g.fillStyle = rg; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.4; for (let i = 0; i < 22; i++) { let px = x + R() * w, py = R() * h; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 3; k++) { px = Math.max(x, Math.min(x + w, px + (R() - 0.5) * 24)); py += R() * 26; g.lineTo(px, py); } g.stroke(); } }
  for (const o of map.obstacles) if (o.k === 'water') { const [x, y, r] = o.c; g.fillStyle = '#e8f6ff'; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); const wg = g.createRadialGradient(x, y, r * 0.2, x, y, r); wg.addColorStop(0, '#3f8fc8'); wg.addColorStop(1, '#1d5a8f'); g.fillStyle = wg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 4; i++) { const a = R() * 6.28; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, 8, 4, a, 0, 7); g.fill(); } }
  for (const p of map.built) stroke(g, p.points, tw + 12, '#7f93a8');
  for (const p of map.built) stroke(g, p.points, tw, '#f4f8fb');
  for (const p of map.built) { g.save(); g.setLineDash([3, 16]); stroke(g, p.points, 3, 'rgba(110,140,175,.45)'); g.restore(); }
  for (const o of map.obstacles) {
    if (o.k === 'snow') { const [x, y, r] = o.c; g.fillStyle = 'rgba(90,120,160,.3)'; g.beginPath(); g.ellipse(x + 5, y + 7, r, r * 0.65, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, 7); g.fill(); g.fillStyle = '#dbe9f5'; g.beginPath(); g.ellipse(x + r * 0.2, y + r * 0.2, r * 0.7, r * 0.4, 0, 0, 7); g.fill(); }
    else if (o.k === 'pine') { const [x, y, r] = o.c; g.fillStyle = 'rgba(60,80,110,.3)'; g.beginPath(); g.ellipse(x + 6, y + r * 0.7, r, r * 0.35, 0, 0, 7); g.fill(); for (let k = 0; k < 3; k++) { const yy = y + r * 0.6 - k * r * 0.55, ww = r * (1 - k * 0.25); g.fillStyle = '#2f5a4a'; g.beginPath(); g.moveTo(x - ww, yy); g.lineTo(x, yy - r * 0.9); g.lineTo(x + ww, yy); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - ww * 0.5, yy - r * 0.45); g.lineTo(x, yy - r * 0.9); g.lineTo(x + ww * 0.5, yy - r * 0.45); g.closePath(); g.fill(); } }
  }
  if (g.getTransform().a !== 1) for (const o of map.obstacles) if (o.rem) remDraw(g, o, 0, false);
}
function drawAstral(g, map, R, tw) {
  const lg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 780); lg.addColorStop(0, '#2c1858'); lg.addColorStop(0.6, '#140b33'); lg.addColorStop(1, '#06041a'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 7; i++) { const x = R() * W, y = R() * H, r = 120 + R() * 160, ng = g.createRadialGradient(x, y, 4, x, y, r); ng.addColorStop(0, ['rgba(160,90,255,.22)', 'rgba(60,200,255,.16)', 'rgba(255,110,200,.14)'][i % 3]); ng.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = ng; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 420; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + R() * 0.7) + ')'; const s = R() < 0.1 ? 2.2 : 1.2; g.fillRect(R() * W, R() * H, s, s); }
  for (const d of map.deco || []) { const [x, y, w, h] = d; g.fillStyle = 'rgba(0,0,0,.45)'; rrect13(g, x + 8, y + 12, w, h, 18); g.fill(); const pg = g.createLinearGradient(0, y, 0, y + h); pg.addColorStop(0, '#5a4a8a'); pg.addColorStop(1, '#2e2452'); g.fillStyle = pg; rrect13(g, x, y, w, h, 18); g.fill(); g.strokeStyle = 'rgba(185,139,255,.75)'; g.lineWidth = 3; g.stroke(); g.strokeStyle = 'rgba(185,139,255,.25)'; g.lineWidth = 1.5; for (let k = 1; k < 7; k++) { g.beginPath(); g.moveTo(x + k * w / 7, y + 8); g.lineTo(x + k * w / 7, y + h - 8); g.stroke(); } }
  for (const o of map.obstacles) if (o.k === 'void') { const [x, y, r] = o.c; const vg = g.createRadialGradient(x, y, 2, x, y, r); vg.addColorStop(0, '#000000'); vg.addColorStop(0.7, '#12052a'); vg.addColorStop(1, '#5b2cb0'); g.fillStyle = vg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(185,139,255,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.stroke(); for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(120,200,255,' + (0.5 - k * 0.12) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * (0.35 + k * 0.2), k, k + 3.6); g.stroke(); } }
  for (const p of map.built) stroke(g, p.points, tw + 20, 'rgba(150,110,255,.22)');
  for (const p of map.built) stroke(g, p.points, tw + 10, '#170e30');
  for (const p of map.built) stroke(g, p.points, tw, '#4a3f72');
  for (const p of map.built) { g.save(); g.setLineDash([4, 14]); stroke(g, p.points, 3, 'rgba(200,170,255,.5)'); g.restore(); }
  for (const o of map.obstacles) if (o.k === 'rune') { const [x, y, r] = o.c; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + 3, y + 5, r, r * 0.6, 0, 0, 7); g.fill(); g.fillStyle = '#3a3358'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#7df1ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - r * 0.6); g.lineTo(x - r * 0.4, y + r * 0.4); g.lineTo(x + r * 0.4, y + r * 0.4); g.closePath(); g.stroke(); }
  if (g.getTransform().a !== 1) for (const o of map.obstacles) if (o.rem) remDraw(g, o, 0, false);
}
function ambient13(g, map, time) {
  if (map.theme === 'frost') { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 60; i++) { const ph = (time * 0.07 + i * 0.0167) % 1, x = (i * 211.3 + Math.sin(time * 0.8 + i) * 30) % W, y = ph * H; g.beginPath(); g.arc(x, y, 1.2 + (i % 3) * 0.6, 0, 7); g.fill(); } }
  else { for (let i = 0; i < 36; i++) { const ph = (time * 0.05 + i * 0.0278) % 1, x = (i * 353.7) % W + Math.sin(time + i) * 10, y = H - ph * H; g.fillStyle = (i % 2 ? 'rgba(185,139,255,' : 'rgba(125,241,255,') + (0.7 * (1 - ph)) + ')'; g.fillRect(x, y, 2.4, 2.4); } for (const o of map.obstacles) if (o.k === 'rune') { const a = 0.25 + 0.2 * Math.sin(time * 2 + o.c[0]); const rg = g.createRadialGradient(o.c[0], o.c[1], 2, o.c[0], o.c[1], o.c[2] * 2.4); rg.addColorStop(0, 'rgba(125,241,255,' + a + ')'); rg.addColorStop(1, 'rgba(125,241,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(o.c[0], o.c[1], o.c[2] * 2.4, 0, 7); g.fill(); } }
}
function remDraw(g, o, tm, hl) {
  const [x, y, r] = o.c; g.save();
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 5, y + r * 0.6, r * 1.05, r * 0.42, 0, 0, 7); g.fill();
  if (o.k === 'obelisk') {
    const h = r * 2.6, w = r * 0.85, by = y + r * 0.55;
    const lg = g.createLinearGradient(x - w, 0, x + w, 0); lg.addColorStop(0, '#1b1030'); lg.addColorStop(0.5, '#44307a'); lg.addColorStop(1, '#140b24');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x - w, by); g.lineTo(x - w * 0.65, by - h); g.lineTo(x, by - h - r * 0.5); g.lineTo(x + w * 0.65, by - h); g.lineTo(x + w, by); g.closePath(); g.fill(); g.strokeStyle = '#8a6cff'; g.lineWidth = 2; g.stroke();
    const a = 0.55 + 0.35 * Math.sin(tm * 3 + x); const rg = g.createRadialGradient(x, by - h * 0.5, 2, x, by - h * 0.5, r * 1.7); rg.addColorStop(0, 'rgba(170,120,255,' + (0.35 * a) + ')'); rg.addColorStop(1, 'rgba(170,120,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, by - h * 0.5, r * 1.7, 0, 7); g.fill();
    g.strokeStyle = 'rgba(200,165,255,' + a + ')'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, by - h * 0.85); g.lineTo(x - 6, by - h * 0.6); g.lineTo(x + 6, by - h * 0.42); g.lineTo(x, by - h * 0.18); g.stroke();
  } else {
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, rr = r * (0.82 + 0.18 * Math.sin(i * 2.7 + x)); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85); } g.closePath();
    const lg = g.createLinearGradient(x - r, y - r, x + r, y + r); lg.addColorStop(0, '#f4fcff'); lg.addColorStop(0.45, '#a9dcf5'); lg.addColorStop(1, '#4a86b0'); g.fillStyle = lg; g.fill(); g.strokeStyle = '#2f6a90'; g.lineWidth = 2; g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.2); g.lineTo(x - r * 0.1, y - r * 0.55); g.lineTo(x + r * 0.3, y - r * 0.1); g.moveTo(x - r * 0.1, y - r * 0.55); g.lineTo(x - r * 0.05, y + r * 0.4); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.12, 0, 7); g.fill();
  }
  if (hl) { g.strokeStyle = 'rgba(255,230,120,' + (0.6 + 0.3 * Math.sin(tm * 6)) + ')'; g.lineWidth = 3; g.setLineDash([6, 5]); g.beginPath(); g.arc(x, y, r + 9, 0, 7); g.stroke(); g.setLineDash([]); }
  g.restore();
}
export function drawRemovables(g, G, tm, hover) {
  if (!G.cleared) return;
  for (const o of G.map.obstacles) { if (!o.rem || G.cleared.includes(o.rid)) continue; const hl = !!hover && Math.hypot(hover[0] - o.c[0], hover[1] - o.c[1]) < o.c[2] + 8; remDraw(g, o, tm, hl);
    if (hl) { const c = G.sandbox ? 0 : o.rem, txt = c ? 'Clear for $' + c : 'Clear (free)', ok = G.cash >= c; g.save(); g.font = '800 13px system-ui, sans-serif'; const w = g.measureText(txt).width + 20, x = o.c[0], y = o.c[1] - o.c[2] - (o.k === 'obelisk' ? o.c[2] * 2 : 0) - 20; g.fillStyle = 'rgba(14,10,24,.9)'; rrect13(g, x - w / 2, y - 12, w, 24, 8); g.fill(); g.strokeStyle = ok ? '#ffd23a' : '#ff6a6a'; g.lineWidth = 2; g.stroke(); g.fillStyle = ok ? '#ffe9a8' : '#ff9a9a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + 1); g.restore(); } }
  for (const s of G.shards || []) { const k = (G.time - s.born) / 0.9; if (k >= 1) continue; g.save(); g.globalAlpha = 1 - k; g.fillStyle = s.col; g.strokeStyle = s.obelisk ? '#2a1850' : '#2f6a90'; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const a = i * 0.628 + s.seed, d = s.r * (0.3 + k * 2.2), px = s.x + Math.cos(a) * d, py = s.y + Math.sin(a) * d * 0.8 - 30 * k + 60 * k * k, z = s.r * 0.32 * (1 - k * 0.5); g.save(); g.translate(px, py); g.rotate(a + k * 8); g.beginPath(); g.moveTo(0, -z); g.lineTo(z * 0.7, z * 0.6); g.lineTo(-z * 0.7, z * 0.4); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); }
}
const SKYC = [null, ['#8a5a2b', '#d9b48a'], ['#8d8a80', '#eee8d6'], ['#c8962a', '#fff0b0'], ['#2a2a30', '#e0e0e0'], ['#6a3cc8', '#ffd27a'], ['#ff7a3a', '#ffe9a8']];
const SEAC = [null, '#9fb3c0', '#7d8c99', '#1b1d24', '#1f6a70', '#23385c', '#3a2a7a'];
const LANDC = [null, ['#6a8f3a', '#c8e08a'], ['#4f7a52', '#b0d8a8'], ['#7a4a2a', '#e0b080'], ['#5a2a2a', '#e08a6a'], ['#7a2a12', '#ffb070'], ['#c84a1a', '#ffe0a0']];
function glow13(g, x, y, r, c) { const rg = g.createRadialGradient(x, y, 2, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function drawSky(g, B, tm, t) {
  const lv = Math.min(B.lv, 6), s = 7 + lv * 3.4 + (lv >= 5 ? 8 : 0), c = SKYC[lv], f = Math.sin(tm * (lv >= 5 ? 6 : 11) + t.id);
  g.save(); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(B.x, B.y + 36, s * 1.4, s * 0.38, 0, 0, 7); g.fill();
  g.translate(B.x, B.y); if (lv >= 5) glow13(g, 0, 0, s * 2.6, 'rgba(255,215,130,.4)'); g.scale(B.face, 1);
  g.fillStyle = c[0]; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(s * 0.3, 0); g.quadraticCurveTo(-s * 0.1, sd * s * (1 + f * 0.4), -s * 0.6, sd * s * (1.9 + f * 0.7)); g.lineTo(-s * 0.9, sd * s * 0.25); g.closePath(); g.fill(); }
  g.fillStyle = c[1]; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-s * 0.2, sd * s * 0.4); g.lineTo(-s * 0.55, sd * s * (1.5 + f * 0.6)); g.lineTo(-s * 0.75, sd * s * 0.4); g.closePath(); g.fill(); }
  g.fillStyle = c[0]; g.beginPath(); g.ellipse(0, 0, s * 0.95, s * 0.42, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-s * 0.85, 0); g.lineTo(-s * 1.55, -s * 0.38); g.lineTo(-s * 1.55, s * 0.38); g.closePath(); g.fill();
  g.fillStyle = c[1]; g.beginPath(); g.arc(s * 0.82, 0, s * 0.36, 0, 7); g.fill();
  g.fillStyle = '#ffcc33'; g.beginPath(); g.moveTo(s * 1.1, -s * 0.12); g.lineTo(s * 1.5, 0); g.lineTo(s * 1.1, s * 0.12); g.closePath(); g.fill();
  g.fillStyle = '#111'; g.beginPath(); g.arc(s * 0.95, -s * 0.13, Math.max(1.2, s * 0.07), 0, 7); g.fill();
  if (B.carry) { g.strokeStyle = '#ffcc33'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-2, s * 0.3); g.lineTo(-5, s + 10); g.moveTo(4, s * 0.3); g.lineTo(6, s + 10); g.stroke(); }
  g.restore();
}
function drawSea(g, B, tm, t) {
  const lv = Math.min(B.lv, 6), s = 9 + lv * 3.6 + (lv >= 5 ? 10 : 0), ch = B.act > 0, sw = Math.sin(tm * 6 + t.id) * 0.12;
  g.save(); g.translate(B.x, B.y);
  g.fillStyle = 'rgba(40,130,190,.45)'; g.beginPath(); g.ellipse(0, 2, s * 1.8, s * 0.75, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(190,240,255,.65)'; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const rr = s * (1.1 + ((tm * 0.8 + i * 0.5) % 1) * 0.9); g.beginPath(); g.ellipse(0, 2, rr * 1.5, rr * 0.55, 0, 0, 7); g.stroke(); }
  if (lv >= 5) glow13(g, 0, 0, s * 2.4, 'rgba(120,170,255,.35)');
  g.scale(B.face, 1); g.fillStyle = SEAC[lv];
  g.beginPath(); g.ellipse(0, 0, s * 1.3, s * 0.45, sw, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-s * 1.1, 0); g.lineTo(-s * 1.85, -s * 0.6); g.lineTo(-s * 1.6, 0); g.lineTo(-s * 1.85, s * 0.6); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-s * 0.25, -s * 0.35); g.lineTo(s * 0.1, -s * 1.1); g.lineTo(s * 0.45, -s * 0.35); g.closePath(); g.fill();
  if (lv === 3) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(s * 0.55, -s * 0.14, s * 0.22, s * 0.1, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(0, s * 0.25, s * 0.85, s * 0.15, 0, 0, 7); g.fill(); }
  else { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(0, s * 0.22, s * 0.9, s * 0.13, 0, 0, 7); g.fill(); }
  g.fillStyle = lv >= 4 ? '#7df1ff' : '#ffffff'; g.beginPath(); g.arc(s * 0.85, -s * 0.12, Math.max(1.5, s * 0.08), 0, 7); g.fill();
  if (ch) { g.fillStyle = '#4a0f1a'; g.beginPath(); g.moveTo(s * 1.2, 0); g.arc(s * 1.2, 0, s * 0.55, -0.75, 0.75); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { const xx = s * 1.3 + i * s * 0.1; g.beginPath(); g.moveTo(xx, -s * 0.3); g.lineTo(xx + s * 0.05, -s * 0.12); g.lineTo(xx + s * 0.1, -s * 0.3); g.fill(); g.beginPath(); g.moveTo(xx, s * 0.3); g.lineTo(xx + s * 0.05, s * 0.12); g.lineTo(xx + s * 0.1, s * 0.3); g.fill(); } }
  g.restore();
}
function drawLand(g, B, tm, t, gt) {
  const lv = Math.min(B.lv, 6), s = 8 + lv * 3.4 + (lv >= 4 ? 6 : 0), c = LANDC[lv], st = Math.sin(tm * 10 + t.id), stomp = B.stompT > gt;
  g.save(); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(B.x, B.y + s * 0.95, s * 1.6, s * 0.36, 0, 0, 7); g.fill();
  g.translate(B.x, B.y - (stomp ? Math.abs(Math.sin(tm * 18)) * 8 : 0)); if (lv >= 5) glow13(g, 0, 0, s * 2.2, 'rgba(255,150,80,.35)'); g.scale(B.face, 1);
  g.fillStyle = c[0];
  g.beginPath(); g.moveTo(-s * 0.6, -s * 0.15); g.quadraticCurveTo(-s * 1.6, -s * 0.25 + st * 2, -s * 2.15, s * 0.1); g.lineTo(-s * 0.6, s * 0.35); g.closePath(); g.fill();
  g.fillRect(-s * 0.4 + st * s * 0.1, s * 0.15, s * 0.3, s * 0.8); g.fillRect(s * 0.1 - st * s * 0.1, s * 0.15, s * 0.3, s * 0.8);
  g.beginPath(); g.ellipse(0, 0, s * 0.95, s * 0.55, -0.15, 0, 7); g.fill();
  g.fillStyle = c[1]; g.beginPath(); g.ellipse(s * 0.1, s * 0.2, s * 0.6, s * 0.24, -0.1, 0, 7); g.fill();
  if (lv >= 3) { g.fillStyle = c[1]; for (let i = 0; i < 5; i++) { const xx = -s * 0.7 + i * s * 0.32; g.beginPath(); g.moveTo(xx, -s * 0.42); g.lineTo(xx + s * 0.12, -s * 0.72); g.lineTo(xx + s * 0.24, -s * 0.42); g.closePath(); g.fill(); } }
  g.fillStyle = c[0]; g.beginPath(); g.ellipse(s * 0.98, -s * 0.58, s * 0.58, s * 0.36, -0.2, 0, 7); g.fill();
  const jo = B.act > 0 || stomp ? 0.55 : 0.12; g.beginPath(); g.moveTo(s * 0.7, -s * 0.42); g.lineTo(s * 1.55, -s * 0.42 + jo * s * 0.6); g.lineTo(s * 0.75, -s * 0.22); g.closePath(); g.fill();
  if (jo > 0.2) { g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const xx = s * (1.0 + i * 0.16); g.beginPath(); g.moveTo(xx, -s * 0.45); g.lineTo(xx + s * 0.05, -s * 0.32); g.lineTo(xx + s * 0.1, -s * 0.45); g.fill(); } }
  g.fillStyle = '#ffe066'; g.beginPath(); g.arc(s * 1.08, -s * 0.7, Math.max(1.5, s * 0.08), 0, 7); g.fill();
  g.strokeStyle = c[0]; g.lineWidth = Math.max(2, s * 0.12); g.beginPath(); g.moveTo(s * 0.6, -s * 0.05); g.lineTo(s * 0.85, s * 0.2); g.stroke();
  g.restore();
}
export function drawBeasts(g, G, tm) {
  for (const t of G.towers) { if (!t.bst) continue; if (t.bst.sea) drawSea(g, t.bst.sea, tm, t); if (t.bst.land) drawLand(g, t.bst.land, tm, t, G.time); if (t.bst.sky) drawSky(g, t.bst.sky, tm, t); if (t.rampT > G.time) for (const k of ['sky', 'sea', 'land']) { const B = t.bst[k]; if (B) { g.strokeStyle = 'rgba(255,120,60,' + (0.5 + 0.3 * Math.sin(tm * 12)) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(B.x, B.y, 34, 0, 7); g.stroke(); } } }
}
const TCOL13 = { storm: '#ffe066', frost: '#8fe3ff', valor: '#ff9a5a' };
export function drawTotems(g, G, tm) {
  for (const k of G.totems || []) {
    const col = TCOL13[k.kind], surge = k.t.surgeT > G.time, grow = Math.min(1, (G.time - k.born) * 3);
    g.save(); g.translate(k.x, k.y);
    if (k.kind === 'valor') { g.strokeStyle = 'rgba(255,154,90,.35)'; g.lineWidth = 2; g.setLineDash([5, 7]); g.beginPath(); g.arc(0, 0, 140, 0, 7); g.stroke(); g.setLineDash([]); }
    if (k.pulse > 0) { g.strokeStyle = col; g.globalAlpha = k.pulse / 0.3 * 0.6; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, k.kind === 'frost' ? 125 * (1 - k.pulse / 0.3 * 0.5) : 40, 0, 7); g.stroke(); g.globalAlpha = 1; }
    g.scale(grow, grow);
    glow13(g, 0, -20, surge ? 52 : 32, col + (surge ? 'cc' : '88'));
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(2, 4, 13, 4, 0, 0, 7); g.fill();
    g.fillStyle = '#5a3a22'; g.fillRect(-8, -36, 16, 40); g.fillStyle = '#7a5232'; g.fillRect(-8, -36, 6, 40);
    g.fillStyle = col; g.fillRect(-8, -30, 16, 3); g.fillRect(-8, -16, 16, 3); g.fillStyle = '#1a0f08'; g.fillRect(-5, -26, 3, 4); g.fillRect(2, -26, 3, 4); g.fillRect(-4, -11, 8, 2);
    g.fillStyle = col; g.strokeStyle = '#1a0f08'; g.lineWidth = 1.5; g.beginPath();
    if (k.kind === 'storm') { g.moveTo(3, -56); g.lineTo(-7, -42); g.lineTo(0, -42); g.lineTo(-3, -32); g.lineTo(8, -46); g.lineTo(1, -46); g.closePath(); }
    else if (k.kind === 'frost') { g.moveTo(0, -56); g.lineTo(9, -45); g.lineTo(0, -34); g.lineTo(-9, -45); g.closePath(); }
    else { g.moveTo(0, -56); g.quadraticCurveTo(10, -46, 6, -36); g.lineTo(-6, -36); g.quadraticCurveTo(-10, -46, 0, -56); g.closePath(); }
    g.fill(); g.stroke();
    g.restore();
  }
}
export function drawGuards(g, G, tm) {
  for (const q of G.guards || []) {
    g.save(); g.translate(q.x, q.y); glow13(g, 0, -24, 80, 'rgba(160,225,255,.5)');
    const sw = Math.sin(tm * 8) * 0.5; g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(0, 8, 34, 10, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(200,240,255,.9)'; g.lineCap = 'round'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(-9, -10); g.lineTo(-12 - sw * 10, 8); g.moveTo(9, -10); g.lineTo(12 + sw * 10, 8); g.stroke();
    g.fillStyle = 'rgba(190,235,255,.85)'; g.beginPath(); g.ellipse(0, -32, 20, 28, 0, 0, 7); g.fill();
    g.lineWidth = 8; g.beginPath(); g.moveTo(-17, -46); g.lineTo(-34, -24 + sw * 18); g.moveTo(17, -46); g.lineTo(34, -24 - sw * 18); g.stroke();
    g.beginPath(); g.arc(0, -68, 13, 0, 7); g.fill();
    g.lineWidth = 3; g.beginPath(); g.moveTo(-8, -78); g.lineTo(-16, -94); g.lineTo(-22, -92); g.moveTo(-16, -94); g.lineTo(-12, -102); g.moveTo(8, -78); g.lineTo(16, -94); g.lineTo(22, -92); g.moveTo(16, -94); g.lineTo(12, -102); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-5, -69, 2.5, 0, 7); g.arc(5, -69, 2.5, 0, 7); g.fill();
    g.restore();
  }
}

// ---------- M14: studio visual overhaul helpers ----------
function light14(g, map) {
  const th = map.theme;
  const warm = { meadow: 'rgba(255,236,170,.20)', pond: 'rgba(255,236,170,.18)', citadel: 'rgba(255,226,170,.20)', harbor: 'rgba(255,240,200,.16)', atoll: 'rgba(255,250,210,.18)', obsidian: 'rgba(255,140,60,.14)', frost: 'rgba(230,245,255,.20)', astral: 'rgba(190,150,255,.14)' }[th] || 'rgba(255,240,200,.16)';
  const cool = { obsidian: 'rgba(20,0,10,.30)', astral: 'rgba(5,0,25,.30)', frost: 'rgba(40,70,120,.20)' }[th] || 'rgba(10,30,60,.22)';
  const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, warm); lg.addColorStop(0.5, 'rgba(0,0,0,0)'); lg.addColorStop(1, cool); g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (const o of map.obstacles) if (o.c && ['tree', 'rock', 'tower', 'basalt', 'palm', 'pine', 'snow', 'rune', 'boat', 'bollard', 'well'].includes(o.k)) { const [x, y, r] = o.c; const sg = g.createRadialGradient(x + r * 0.5, y + r * 0.7, 2, x + r * 0.5, y + r * 0.7, r * 1.5); sg.addColorStop(0, 'rgba(0,0,0,.16)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sg; g.beginPath(); g.arc(x + r * 0.5, y + r * 0.7, r * 1.5, 0, 7); g.fill(); }
  for (const p of map.built) { g.save(); g.globalAlpha = 0.16; g.translate(-1, -1.5); stroke(g, p.points, 2, '#ffffff'); g.restore(); }
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
export function drawPortals14(g, G, tm) {
  const fx = !G.lowFx;
  G.map.built.forEach(p => {
    let d0 = 0; while (d0 < p.length) { const q = posAt(p, d0); if (q[0] > 6 && q[0] < W - 6 && q[1] > 6 && q[1] < H - 6) break; d0 += 6; }
    let d1 = p.length; while (d1 > 0) { const q = posAt(p, d1); if (q[0] > 6 && q[0] < W - 6 && q[1] > 6 && q[1] < H - 6) break; d1 -= 6; }
    for (const [d, col, entry] of [[d0, '125,241,255', true], [d1, '255,110,80', false]]) {
      const q = posAt(p, d), a = q[2] + Math.PI / 2; g.save(); g.translate(q[0], q[1]); g.rotate(a);
      const pul = 0.6 + 0.3 * Math.sin(tm * 3 + d);
      const rg = g.createRadialGradient(0, 0, 2, 0, 0, 46); rg.addColorStop(0, 'rgba(' + col + ',' + (0.55 * pul) + ')'); rg.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(0, 0, 46, 22, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(' + col + ',.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, G.map.trackW * 0.62, 9, 0, 0, 7); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, G.map.trackW * 0.62, 9, 0, tm * 2, tm * 2 + 2); g.stroke();
      g.restore();
      if (entry && fx) for (let i = 0; i < 3; i++) { const u = ((tm * 0.7 + i / 3) % 1), c = posAt(p, d + 14 + u * 110); g.save(); g.translate(c[0], c[1]); g.rotate(c[2]); g.globalAlpha = Math.sin(u * Math.PI) * 0.75; g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, -8); g.lineTo(3, 0); g.lineTo(-5, 8); g.stroke(); g.restore(); }
    }
  });
}
export function ambient14(g, map, tm, low) {
  if (drawSceneryAmbient(g, map, tm, low)) return;
  const th = map.theme, n = low ? 0.4 : 1;
  if (th === 'meadow' || th === 'pond' || th === 'citadel') {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (low ? 2 : 4); i++) { const x = ((i * 380 + tm * 14) % (W + 600)) - 300, a = 0.05 + 0.03 * Math.sin(tm * 0.7 + i); const lg = g.createLinearGradient(x, 0, x + 160, 0); lg.addColorStop(0, 'rgba(255,240,190,0)'); lg.addColorStop(0.5, 'rgba(255,240,190,' + a + ')'); lg.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(x, -10); g.lineTo(x + 160, -10); g.lineTo(x + 420, H + 10); g.lineTo(x + 260, H + 10); g.closePath(); g.fill(); }
    g.restore();
    for (let i = 0; i < 44 * n; i++) { const ph = (tm * 0.03 + i * 0.0227) % 1, x = (i * 293.1 + Math.sin(tm * 0.6 + i) * 24) % W, y = (i * 157.7 + ph * 220) % H; g.fillStyle = th === 'citadel' ? 'rgba(255,240,210,' + (0.35 + 0.3 * Math.sin(tm * 2 + i)) + ')' : 'rgba(255,250,180,' + (0.45 + 0.35 * Math.sin(tm * 2 + i)) + ')'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
    for (const o of map.obstacles) if (o.k === 'water') { const [x, y, r] = o.c; g.save(); g.beginPath(); g.arc(x, y, r - 2, 0, 7); g.clip(); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); for (let s = 0; s <= 12; s++) { const xx = x - r + s * r / 6, yy = y - r + k * r / 3 + Math.sin(tm * 1.6 + s * 0.9 + k) * 4; s ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore(); }
    if (th === 'citadel') for (const o of map.obstacles) if (o.k === 'tower') { const [x, y, r] = o.c; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - r * 0.2); g.lineTo(x, y - r - 26); g.stroke(); g.fillStyle = '#d83a3a'; g.beginPath(); g.moveTo(x, y - r - 26); for (let s = 0; s <= 6; s++) g.lineTo(x + s * 5, y - r - 26 + Math.sin(tm * 6 + s * 0.8) * 2.5); for (let s = 6; s >= 0; s--) g.lineTo(x + s * 5, y - r - 12 + Math.sin(tm * 6 + s * 0.8) * 2.5); g.closePath(); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 14, y - r - 19 + Math.sin(tm * 6 + 2.2) * 2.5, 2.5, 0, 7); g.fill(); }
  } else if (th === 'harbor' || th === 'atoll') {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70 * n; i++) { const x = (i * 211.7) % W, y = (i * 97.3) % H, a = Math.max(0, Math.sin(tm * 2.2 + i * 1.7)); if (a < 0.6) continue; g.fillStyle = 'rgba(255,255,255,' + ((a - 0.6) * 1.6) + ')'; g.beginPath(); g.ellipse(x, y, 5, 1.2, 0.3, 0, 7); g.fill(); }
    g.restore();
    for (const o of map.obstacles) if (o.k === 'island') { const [x, y, r] = o.c; for (let k = 0; k < 2; k++) { const u = (tm * 0.25 + k * 0.5) % 1; g.strokeStyle = 'rgba(255,255,255,' + (0.45 * (1 - u)) + ')'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r + 4 + u * 22, 0, 7); g.stroke(); } }
  } else if (th === 'obsidian') {
    for (const o of map.obstacles) if (o.k === 'lava' || o.k === 'core') { const [x, y, r] = o.c, a = 0.18 + 0.12 * Math.sin(tm * 2.4 + x * 0.01); const rg = g.createRadialGradient(x, y, r * 0.5, x, y, r * 2.2); rg.addColorStop(0, 'rgba(255,120,30,' + a + ')'); rg.addColorStop(1, 'rgba(255,60,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, r * 2.2, 0, 7); g.fill(); }
  } else if (th === 'frost') {
    for (const o of map.obstacles) if (o.k === 'water') { const [x, y, r] = o.c; for (let k = 0; k < 5; k++) { const a = Math.max(0, Math.sin(tm * 2 + k * 1.9 + x)); if (a < 0.5) continue; const px = x + Math.cos(k * 1.3) * r * 0.6, py = y + Math.sin(k * 1.3) * r * 0.6, s = 3 + a * 4; g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(px - s, py); g.lineTo(px + s, py); g.moveTo(px, py - s); g.lineTo(px, py + s); g.stroke(); } }
    for (let i = 0; i < 30 * n; i++) { const ph = (tm * 0.12 + i * 0.033) % 1, x = (i * 137.3 + tm * 40) % W, y = ph * H; g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  } else if (th === 'astral') {
    for (let i = 0; i < 3; i++) { const x = (i * 470 + tm * 9) % (W + 400) - 200, y = 120 + i * 230 + Math.sin(tm * 0.3 + i) * 30, rg = g.createRadialGradient(x, y, 4, x, y, 170); rg.addColorStop(0, ['rgba(185,139,255,.12)', 'rgba(125,241,255,.10)', 'rgba(255,110,200,.09)'][i]); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.ellipse(x, y, 240, 110, 0.3, 0, 7); g.fill(); }
    for (let i = 0; i < 90 * n; i++) { const a = Math.max(0, Math.sin(tm * 1.8 + i * 2.3)); if (a < 0.55) continue; const x = (i * 331.7) % W, y = (i * 191.3) % H, s = (a - 0.55) * 9; g.strokeStyle = 'rgba(255,255,255,' + a + ')'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke(); }
  }
}
export function halos14(g, G, tm) {
  for (const t of G.towers) {
    if (t.overclock > G.time) { g.save(); g.translate(t.x, t.y + 4); g.rotate(tm * 1.5); g.strokeStyle = 'rgba(255,210,60,.85)'; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath(); g.arc(0, 0, t.def.foot + 12, 0, 7); g.stroke(); g.setLineDash([]); for (let i = 0; i < 10; i++) { const a = i * 0.628; g.fillStyle = '#ffd23a'; g.fillRect(Math.cos(a) * (t.def.foot + 15) - 2, Math.sin(a) * (t.def.foot + 15) - 2, 4, 4); } g.restore(); }
    if (t.brew && t.brew.until > G.time) { const rg = g.createRadialGradient(t.x, t.y - 10, 4, t.x, t.y - 10, t.def.foot * 2.2); rg.addColorStop(0, 'rgba(80,255,160,.35)'); rg.addColorStop(0.6, 'rgba(255,210,80,.15)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(t.x, t.y - 10, t.def.foot * 2.2, 0, 7); g.fill(); for (let i = 0; i < 4; i++) { const u = (tm * 0.8 + i * 0.25) % 1; g.fillStyle = 'rgba(140,255,180,' + (1 - u) + ')'; g.beginPath(); g.arc(t.x + Math.sin(i * 2 + tm) * 10, t.y - 10 - u * 34, 2.5, 0, 7); g.fill(); } }
    if (t.def.id === 'wenna') { const a = 0.18 + 0.06 * Math.sin(tm * 2.5 + t.id); const rg = g.createRadialGradient(t.x, t.y - 14, 4, t.x, t.y - 14, 70); rg.addColorStop(0, 'rgba(255,200,110,' + a + ')'); rg.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = rg; g.beginPath(); g.arc(t.x, t.y - 14, 70, 0, 7); g.fill(); }
  }
  for (const k of G.totems || []) { g.save(); g.strokeStyle = 'rgba(185,139,255,.55)'; g.lineWidth = 2; g.setLineDash([3, 7]); g.lineDashOffset = -tm * 30; g.beginPath(); g.moveTo(k.t.x, k.t.y - 20); g.lineTo(k.x, k.y - 30); g.stroke(); g.restore(); }
}
function pedestal14(g, t, f, maxT, pc, time, alpha) {
  const para = !!t.paragon;
  g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(2, 9, f + 9, f * 0.5 + 6, 0, 0, 7); g.fill();
  const rim = para ? '#ffe9a8' : maxT >= 5 ? '#fff0a0' : maxT >= 4 ? '#e8b540' : maxT >= 3 ? '#d8dde6' : '#6a4a2a';
  const top = para ? '#2a1a50' : maxT >= 5 ? '#5a4a7a' : maxT >= 4 ? '#6e6658' : maxT >= 3 ? '#8b8f98' : '#9a7a52';
  const side = para ? '#140a2a' : maxT >= 3 ? '#4a4c52' : '#5a3e22';
  g.fillStyle = side; g.beginPath(); g.ellipse(0, 8, f + 6, f * 0.5 + 4, 0, 0, 7); g.fill();
  const lg = g.createLinearGradient(-f, 0, f, 0); lg.addColorStop(0, top); lg.addColorStop(0.4, shadeH(top, 0.25)); lg.addColorStop(1, shadeH(top, -0.2)); g.fillStyle = lg; g.beginPath(); g.ellipse(0, 5, f + 4, f * 0.5 + 2, 0, 0, 7); g.fill();
  if (maxT < 3 && !para) { g.strokeStyle = 'rgba(40,24,10,.5)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * f * 0.38, 5 - (f * 0.5) * Math.sqrt(Math.max(0, 1 - (i * 0.38 * f / (f + 4)) ** 2))); g.lineTo(i * f * 0.38, 5 + (f * 0.5) * Math.sqrt(Math.max(0, 1 - (i * 0.38 * f / (f + 4)) ** 2))); g.stroke(); } }
  g.strokeStyle = rim; g.lineWidth = maxT >= 4 || para ? 3 : 2; g.beginPath(); g.ellipse(0, 5, f + 4, f * 0.5 + 2, 0, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 5, f + 2, f * 0.5, 0, 3.4, 5.9); g.stroke();
  if (maxT >= 3) { g.strokeStyle = pc; g.lineWidth = maxT >= 5 ? 3.5 : 2.5; g.globalAlpha = alpha * (0.6 + 0.3 * Math.sin(time * 4)); g.beginPath(); g.ellipse(0, 5, f + 8, f * 0.5 + 5, 0, 0, 7); g.stroke(); g.globalAlpha = alpha; for (let i = 0; i < maxT; i++) { const a = Math.PI / 2 + (i - (maxT - 1) / 2) * 0.32; g.fillStyle = pc; g.beginPath(); g.arc(Math.cos(a) * (f + 4), 5 + Math.sin(a) * (f * 0.5 + 2), 2, 0, 7); g.fill(); } }
  if (maxT >= 4 && !para) { g.save(); g.globalAlpha = alpha * 0.8; g.strokeStyle = maxT >= 5 ? pc : '#e8b540'; g.lineWidth = 1.5; g.setLineDash([4, 6]); g.lineDashOffset = -time * 20; g.beginPath(); g.ellipse(0, 5, f + 13, f * 0.5 + 8, 0, 0, 7); g.stroke(); g.restore(); }
  if (maxT >= 5 && !para) { const rg = g.createRadialGradient(0, 5, 2, 0, 5, f + 14); rg.addColorStop(0, pc + '55'); rg.addColorStop(1, pc + '00'); g.fillStyle = rg; g.beginPath(); g.ellipse(0, 5, f + 14, f * 0.5 + 9, 0, 0, 7); g.fill(); }
  if (para) { for (let k = 0; k < 2; k++) { g.save(); g.globalAlpha = alpha * 0.9; g.strokeStyle = k ? '#7df1ff' : '#ff6ad8'; g.lineWidth = 2; g.setLineDash([10, 6]); g.lineDashOffset = (k ? 1 : -1) * time * 40; g.beginPath(); g.ellipse(0, 5, f + 12 + k * 6, f * 0.5 + 7 + k * 3, 0, 0, 7); g.stroke(); g.restore(); } for (let i = 0; i < 6; i++) { const a = time * 1.4 + i * 1.047; g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(Math.cos(a) * (f + 15), 5 + Math.sin(a) * (f * 0.5 + 9), 2.2, 0, 7); g.fill(); } }
}
function thruster14(g, d, b) {
  const L = (d.len || 80) / 2, tm = performance.now() / 1000, fl = 0.75 + 0.25 * Math.sin(tm * 30 + b.id);
  for (const oy of [-d.r * 0.32, d.r * 0.32]) { const x = -L - 2; const lg = g.createLinearGradient(x, 0, x - 26 * fl, 0); lg.addColorStop(0, 'rgba(255,255,220,.95)'); lg.addColorStop(0.3, 'rgba(255,170,60,.85)'); lg.addColorStop(1, 'rgba(255,60,20,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(x, oy - 5); g.quadraticCurveTo(x - 28 * fl, oy, x, oy + 5); g.closePath(); g.fill(); g.fillStyle = '#2a2e36'; g.fillRect(x - 1, oy - 6, 6, 12); g.fillStyle = 'rgba(255,200,120,.9)'; g.fillRect(x - 1, oy - 3, 2, 6); }
}
function dmg14(g, d, b) {
  const k = b.hp / b.maxhp, L = (d.len || 80) / 2, r = d.r * 0.85, tm = performance.now() / 1000;
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * L * 0.25, -r * 0.8); g.quadraticCurveTo(i * L * 0.27, 0, i * L * 0.25, r * 0.8); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * L * 0.25, -r * 0.72, 1.1, 0, 7); g.fill(); }
  if (k < 0.66) { g.strokeStyle = 'rgba(20,10,5,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-L * 0.35, -r * 0.55); g.lineTo(-L * 0.2, -r * 0.1); g.lineTo(-L * 0.3, r * 0.3); g.moveTo(L * 0.2, -r * 0.4); g.lineTo(L * 0.1, 0); g.stroke(); g.fillStyle = 'rgba(60,40,20,.35)'; g.beginPath(); g.ellipse(L * 0.3, r * 0.3, 8, 4, 0.4, 0, 7); g.fill(); }
  if (k < 0.33) { g.strokeStyle = 'rgba(10,5,0,.85)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-L * 0.6, r * 0.2); g.lineTo(-L * 0.45, -r * 0.3); g.lineTo(-L * 0.55, -r * 0.7); g.moveTo(L * 0.45, -r * 0.6); g.lineTo(L * 0.3, -r * 0.1); g.lineTo(L * 0.5, r * 0.5); g.moveTo(0, r * 0.7); g.lineTo(L * 0.05, r * 0.2); g.stroke();
    for (let i = 0; i < 4; i++) { const u = (tm * 0.9 + i * 0.25 + b.id * 0.13) % 1; g.fillStyle = 'rgba(70,70,75,' + (0.5 * (1 - u)) + ')'; g.beginPath(); g.arc(-L * 0.2 - u * 40, -r * 0.4 - u * 28, 5 + u * 12, 0, 7); g.fill(); }
    if (Math.sin(tm * 17 + b.id) > 0.7) { g.fillStyle = '#ffe680'; g.beginPath(); g.arc(L * 0.3, -r * 0.1, 3, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.moveTo(L * 0.3 - 6, -r * 0.1); g.lineTo(L * 0.3 + 6, -r * 0.1); g.stroke(); } }
}
function bossDmg14(g, b) {
  if (!b.maxhp) return; const k = b.hp / b.maxhp, tm = performance.now() / 1000; if (k >= 0.66) return;
  g.save(); g.translate(b.x, b.y); g.rotate(b.ang);
  g.strokeStyle = 'rgba(10,5,0,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, -20); g.lineTo(-30, 4); g.lineTo(-44, 26); g.moveTo(40, -24); g.lineTo(26, 0); g.stroke();
  if (k < 0.33) for (let i = 0; i < 6; i++) { const u = (tm * 0.8 + i / 6) % 1; g.fillStyle = 'rgba(60,60,66,' + (0.55 * (1 - u)) + ')'; g.beginPath(); g.arc(-20 - u * 70, -10 - u * 40 + (i % 2) * 20, 8 + u * 18, 0, 7); g.fill(); }
  g.restore();
}
function fx14(g, f) {
  const k = f.life / f.max;
  if (f.k === 'pop2') { const r = f.r * (0.6 + (1 - k) * 1.6); g.save(); g.globalAlpha = k; g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.stroke(); g.fillStyle = f.col; for (let i = 0; i < 6; i++) { const a = i * 1.047 + f.r, d = r * 1.1; g.save(); g.translate(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + (1 - k) * 8); g.rotate(a + (1 - k) * 4); g.beginPath(); g.moveTo(0, -3); g.quadraticCurveTo(4, 0, 0, 4); g.quadraticCurveTo(-3, 0, 0, -3); g.fill(); g.restore(); } g.restore(); return; }
  if (f.k === 'muzzle') { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.globalAlpha = k; const lg = g.createRadialGradient(10, 0, 1, 10, 0, 16); lg.addColorStop(0, 'rgba(255,255,230,1)'); lg.addColorStop(0.4, 'rgba(255,200,90,.8)'); lg.addColorStop(1, 'rgba(255,120,40,0)'); g.fillStyle = lg; g.beginPath(); g.moveTo(2, -6); g.lineTo(26, 0); g.lineTo(2, 6); g.closePath(); g.fill(); g.beginPath(); g.arc(8, 0, 7, 0, 7); g.fill(); g.restore(); return; }
  if (f.k === 'crit') { const y = f.y - (1 - k) * 34; g.save(); g.globalAlpha = Math.min(1, k * 3); g.font = '900 ' + (f.big ? 22 : 17) + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = 'rgba(30,8,0,.9)'; g.strokeText(f.txt, f.x, y); const lg = g.createLinearGradient(0, y - 14, 0, y + 4); lg.addColorStop(0, '#fff6c0'); lg.addColorStop(1, f.col || '#ff9a2a'); g.fillStyle = lg; g.fillText(f.txt, f.x, y); g.restore(); }
}
