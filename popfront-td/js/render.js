// Canvas rendering: map backgrounds, balloons, towers, projectiles, effects.
import { W, H, posAt } from './maps.js';
import { BT, sprite } from './bloons.js';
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
  const key = map.id + w; if (bgCache.has(key)) return bgCache.get(key);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.scale(w / W, h / H);
  const R = rnd(map.id.length * 977 + 13);
  const th = map.theme;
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
  const out = c; bgCache.set(key, out); return out;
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
export function drawTower(g, t, sel, time, alpha = 1) {
  const img = IMG[t.def.sprite]; const maxT = Math.max(...t.tiers), mp = t.tiers.indexOf(maxT);
  const scale = 1 + (maxT >= 5 ? 0.14 : maxT >= 3 ? 0.06 : 0) + (t.def.hero ? 0.08 : 0);
  g.save(); g.globalAlpha = alpha; g.translate(t.x, t.y);
  // footprint + tier ring
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, 6, t.def.foot * 0.95, t.def.foot * 0.45, 0, 0, 7); g.fill();
  if (maxT >= 3) { g.strokeStyle = PATHCOL[mp]; g.lineWidth = maxT >= 5 ? 4 : 2.5; g.globalAlpha = alpha * (0.6 + 0.3 * Math.sin(time * 4)); g.beginPath(); g.ellipse(0, 6, t.def.foot + 4, t.def.foot * 0.5 + 2, 0, 0, 7); g.stroke(); g.globalAlpha = alpha; }
  if (maxT >= 4) { for (let i = 0; i < (maxT >= 5 ? 8 : 4); i++) { const a = time * 1.6 + i * 6.283 / (maxT >= 5 ? 8 : 4); g.fillStyle = PATHCOL[mp]; g.globalAlpha = alpha * 0.8; g.beginPath(); g.arc(Math.cos(a) * (t.def.foot + 6), 4 + Math.sin(a) * (t.def.foot * 0.5 + 3) - 6 - Math.abs(Math.sin(a * 2)) * 6, 2.2, 0, 7); g.fill(); } g.globalAlpha = alpha; }
  if (t.def.hero) { g.strokeStyle = '#c58cff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 6, t.def.foot + 2, t.def.foot * 0.48, 0, 0, 7); g.stroke(); }
  if (img) {
    const h = 60 * scale, w = h * img.width / img.height;
    const rec = t.anim * 3.5;
    g.scale(t.face, 1);
    g.translate(-rec, 0);
    const sq = 1 + t.anim * 0.05;
    if (maxT >= 5) { g.shadowColor = PATHCOL[mp]; g.shadowBlur = 14; }
    g.imageSmoothingEnabled = false;
    g.drawImage(img, -w / 2, 8 - h * sq, w, h * sq);
    g.shadowBlur = 0;
  }
  g.restore();
}
export function drawBloon(g, b) {
  const d = BT[b.type]; const s = sprite(b.type, b.camo, b.regrow, b.fort);
  g.save(); g.translate(b.x, b.y);
  if (d.moab) g.rotate(b.ang); else g.translate(0, Math.sin((b.id + b.d * 0.05)) * 1.2);
  if (b.frozen > 0) g.filter = 'none';
  g.drawImage(s.c, -s.S / 2, -s.S / 2, s.S, s.S);
  if (d.moab && b.hp < b.maxhp) { // damage cracks
    const k = 1 - b.hp / b.maxhp; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2;
    for (let i = 0; i < Math.floor(k * 5); i++) { g.beginPath(); g.moveTo(-d.len * 0.3 + i * 12, -d.r * 0.5); g.lineTo(-d.len * 0.25 + i * 12, 0); g.lineTo(-d.len * 0.3 + i * 12 + 6, d.r * 0.4); g.stroke(); }
  }
  if (b.type === 'ceramic' && b.hp < b.maxhp) { const k = 1 - b.hp / b.maxhp; g.strokeStyle = 'rgba(40,15,0,.8)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-6, -10); g.lineTo(-1, -2); g.lineTo(-5, 4); if (k > 0.4) { g.moveTo(5, -9); g.lineTo(2, 0); g.lineTo(7, 6); } if (k > 0.7) { g.moveTo(-2, 6); g.lineTo(3, 12); } g.stroke(); }
  if (b.frozen > 0) { g.fillStyle = 'rgba(190,240,255,.55)'; g.strokeStyle = '#e8fbff'; g.lineWidth = 1.5; g.beginPath(); const r = d.r + 4; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); }
  if (b.stun > 0) { g.fillStyle = '#ffe066'; for (let i = 0; i < 3; i++) { const a = performance.now() / 200 + i * 2.1; g.beginPath(); g.arc(Math.cos(a) * d.r * 0.7, -d.r - 4 + Math.sin(a) * 3, 2.2, 0, 7); g.fill(); } }
  if (b.burnT > 0) { g.fillStyle = 'rgba(255,120,30,.7)'; g.beginPath(); g.arc(0, -d.r * 0.6, d.r * 0.35 + Math.random() * 2, 0, 7); g.fill(); }
  g.restore();
  if (d.moab) { const w = d.len * 0.7; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(b.x - w / 2, b.y - d.r - 14, w, 5); g.fillStyle = '#ff4d4d'; g.fillRect(b.x - w / 2, b.y - d.r - 14, w * b.hp / b.maxhp, 5); }
}
export function drawProj(g, p) {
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
    case 'bullet': g.fillStyle = '#ffe48a'; g.fillRect(-6, -1.5, 12, 3); break;
    default: g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill();
  }
  g.restore();
}
export function drawFx(g, f) {
  const k = f.life / f.max;
  if (f.k === 'pop') { g.strokeStyle = '#fff'; g.lineWidth = 2; const r = f.r * (1.6 - k * 0.8); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.beginPath(); g.moveTo(f.x + Math.cos(a) * r * 0.5, f.y + Math.sin(a) * r * 0.5); g.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); g.stroke(); } g.fillStyle = f.col; g.globalAlpha = k; g.beginPath(); g.arc(f.x, f.y, f.r * 0.5 * k, 0, 7); g.fill(); g.globalAlpha = 1; }
  else if (f.k === 'boom') { const r = f.r * (1.2 - k * 0.6); const rg = g.createRadialGradient(f.x, f.y, 1, f.x, f.y, r); rg.addColorStop(0, f.col || 'rgba(255,250,200,' + k + ')'); rg.addColorStop(0.5, f.col ? 'rgba(160,230,255,' + k * 0.6 + ')' : 'rgba(255,140,40,' + k * 0.8 + ')'); rg.addColorStop(1, 'rgba(120,40,0,0)'); g.fillStyle = rg; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill(); }
  else if (f.k === 'nova') { g.strokeStyle = f.col; g.globalAlpha = k; g.lineWidth = 6 * k + 1; g.beginPath(); g.arc(f.x, f.y, f.r * (1 - k * 0.7), 0, 7); g.stroke(); g.globalAlpha = 1; }
  else if (f.k === 'ring') { g.strokeStyle = f.col; g.globalAlpha = k; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, f.r + (f.R - f.r) * (1 - k), 0, 7); g.stroke(); g.globalAlpha = 1; }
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
