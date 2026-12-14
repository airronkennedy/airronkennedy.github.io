// Game feel: capped particle bursts, hit flash, squash, smooth screen shake and render interpolation.
// Everything here is visual only and runs on real elapsed time, so it is frame-rate independent.
import { W, H } from './maps.js';
import { BT } from './bloons.js';
import { sfx } from './audio.js';

const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () => !!(RM && RM.matches);

// ---------- interpolation between fixed simulation steps ----------
let alpha = 1;
export function snapBloons(G) { for (const b of G.bloons) { b._px = b.x; b._py = b.y; } }
export function setAlpha(a) { alpha = Math.max(0, Math.min(1, a)); }
export function lerpPos(b) {
  if (b._px === undefined) return null;
  const dx = b.x - b._px, dy = b.y - b._py; if (dx * dx + dy * dy > 3600) return null; // teleports snap
  return [b._px + dx * alpha, b._py + dy * alpha];
}

// ---------- particles ----------
const P = []; let last = 0, cap = 260;
const now = () => performance.now() / 1000;
function add(p) { if (P.length >= cap) P.shift(); P.push(p); }
export function setLow(low) { cap = low ? 90 : 260; }
// Called once per frame from the renderer. Returns elapsed seconds since the last frame.
export function frame(paused) { hitBudget = 14; const t = now(), dt = last ? Math.min(0.05, t - last) : 0; last = t; if (paused) return 0; for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.life -= dt; if (p.life <= 0) { P.splice(i, 1); continue; } p.vx *= Math.pow(p.drag || 0.9, dt * 10); p.vy *= Math.pow(p.drag || 0.9, dt * 10); p.vy += (p.grav || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += (p.spin || 0) * dt; } return dt; }
// ---------- enemy effect profiles ----------
// Any enemy type can reference a profile by setting fxProfile on its BT entry (bloons.js);
// otherwise TYPE_PROFILE maps the current types to the closest profile, and Camo units use stealth.
// hitFx / deathFx pick the particle recipe, hitSfx / deathSfx pick the sound in audio.js,
// move picks the movement style in motion().
export const FX_PROFILES = {
  creature: { hitFx: 'flesh', deathFx: 'creature', hitSfx: 'flesh', deathSfx: 'creature', move: 'walk', ichor: '#3a1a14' },
  armored: { hitFx: 'spark', deathFx: 'shatter', hitSfx: 'clang', deathSfx: 'shatter', move: 'march', ichor: '#8a8f99' },
  stealth: { hitFx: 'wisp', deathFx: 'dissolve', hitSfx: 'shimmer', deathSfx: 'dissolve', move: 'hover', ichor: '#b48aff' },
  carrier: { hitFx: 'spark', deathFx: 'breakup', hitSfx: 'thud', deathSfx: 'breakup', move: 'lumber', ichor: '#5a4a3a' },
  boss: { hitFx: 'spark', deathFx: 'bossdeath', hitSfx: 'thud', deathSfx: 'boss', move: 'lumber', ichor: '#ff7a3a' },
  // Airron's Stand enemy families (Package C, src/render/enemies ENEMY_ART[code].profile).
  ash: { hitFx: 'flesh', deathFx: 'creature', hitSfx: 'flesh', deathSfx: 'ash', move: 'walk', ichor: '#4a3a30' },
  moth: { hitFx: 'wisp', deathFx: 'dissolve', hitSfx: 'papery', deathSfx: 'moth', move: 'hover', ichor: '#d89a50' },
  husk: { hitFx: 'spark', deathFx: 'shatter', hitSfx: 'clang', deathSfx: 'husk', move: 'march', ichor: '#a8d0f0' },
  bell: { hitFx: 'spark', deathFx: 'shatter', hitSfx: 'bellshell', deathSfx: 'bell', move: 'march', ichor: '#b08a50' },
  gloam: { hitFx: 'wisp', deathFx: 'breakup', hitSfx: 'shimmer', deathSfx: 'carrierbreak', move: 'hover', ichor: '#7a50c0' },
};
// Engine keys keep their legacy names; each maps to its Airron's Stand family (code in comments, ENEMY_ART in src/render/enemies).
export const TYPE_PROFILE = { red: 'ash' /* gn */, blue: 'ash' /* mi */, green: 'ash' /* as */, yellow: 'moth' /* mo */, pink: 'moth' /* cm */, black: 'ash' /* pp */, white: 'husk' /* rh */, zebra: 'armored' /* ab */, rainbow: 'ash' /* tc */, purple: 'husk' /* ch */, lead: 'armored' /* gl */, ceramic: 'bell' /* kb */, moab: 'carrier', bfb: 'carrier', zomg: 'carrier', ddt: 'gloam' /* gw */, bad: 'carrier', boss: 'boss', dc: 'boss', ur: 'boss', bs: 'boss' };
export function profileKey(type, b) { const d = BT[type]; if (d && d.fxProfile) return d.fxProfile; if (b && b.camo && !(d && d.moab) && !(d && (d.boss || d.finale)) && type !== 'boss') return 'stealth'; return TYPE_PROFILE[type] || (d && d.moab ? 'carrier' : 'creature'); }
export function profileOf(type, b) { return FX_PROFILES[profileKey(type, b)] || FX_PROFILES.creature; }

// Movement offset for an enemy, driven by its profile. Uses path distance (walk/march/lumber)
// or real time (hover), so it is independent of frame rate. Returns [dx, dy, rot].
export function motion(b) {
  const P = profileOf(b.type, b), d = b.d || 0, id = b.id || 0;
  switch (P.move) {
    case 'walk': { const ph = d * 0.16 + id; return [Math.sin(ph * 0.5) * 0.8, -Math.abs(Math.sin(ph)) * 2.6 + 1, Math.sin(ph) * 0.07]; }
    case 'march': { const ph = d * 0.11 + id; return [0, -Math.abs(Math.sin(ph)) * 1.6 + 0.6, Math.sin(ph) * 0.03]; }
    case 'hover': { const t = now() * 2.2 + id; return [Math.sin(t * 0.6) * 1.5, Math.sin(t) * 3 - 3, Math.sin(t * 0.8) * 0.05]; }
    case 'lumber': { const ph = d * 0.05 + id; return [0, Math.sin(ph) * 1.2, Math.sin(ph * 0.5) * 0.025]; }
  }
  return [0, 0, 0];
}

function dark(col, k) { const m = /^#?([0-9a-f]{6})$/i.exec(col || ''); if (!m) return col || '#333'; const n = parseInt(m[1], 16); const r = (n >> 16) * k | 0, g = (n >> 8 & 255) * k | 0, b = (n & 255) * k | 0; return 'rgb(' + r + ',' + g + ',' + b + ')'; }
export function deathFx(x, y, col, r, pk) {
  const P = FX_PROFILES[pk] || FX_PROFILES.creature; r = r || 12;
  if (P.deathFx === 'creature') {
    for (let i = 0; i < 6; i++) { const a = Math.random() * 6.283, sp = 70 + Math.random() * 120; add({ k: 'drop', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, grav: 520, drag: 0.85, rot: 0, life: 0.3 + Math.random() * 0.2, max: 0.5, col: i % 2 ? P.ichor : dark(col, 0.45), s: 2 + Math.random() * 1.6 }); }
    for (let i = 0; i < 3; i++) add({ k: 'ash', x: x + (Math.random() - 0.5) * r, y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 30, drag: 0.7, grav: -10, rot: 0, life: 0.45, max: 0.45, s: r * 0.5 });
    add({ k: 'stain', x, y: y + r * 0.5, vx: 0, vy: 0, rot: Math.random() * 3, life: 1.2, max: 1.2, s: r * 0.6, col: dark(col, 0.3) });
  } else if (P.deathFx === 'shatter') {
    for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, sp = 140 + Math.random() * 160; add({ k: 'plate', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70, grav: 600, drag: 0.85, rot: a, spin: (Math.random() - 0.5) * 24, life: 0.45 + Math.random() * 0.2, max: 0.65, col: i % 3 ? '#9aa1ab' : dark(col, 0.8), s: 3 + Math.random() * 3 }); }
    impact(x, y, '#fff2c0'); impact(x, y, '#ffd27a');
    add({ k: 'ring', x, y, vx: 0, vy: 0, rot: 0, life: 0.2, max: 0.2, s: r * 2, col: '#e8eef8' });
  } else if (P.deathFx === 'dissolve') {
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; add({ k: 'wisp', x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6, vx: Math.cos(a) * 20, vy: -40 - Math.random() * 40, drag: 0.8, grav: -40, rot: a, spin: 4, life: 0.6 + Math.random() * 0.3, max: 0.9, col: i % 2 ? '#c9a4ff' : '#7df1ff', s: 3 + Math.random() * 2 }); }
    add({ k: 'ghost', x, y, vx: 0, vy: -30, drag: 0.9, rot: 0, life: 0.4, max: 0.4, s: r * 1.1, col: '#b48aff' });
  } else if (P.deathFx === 'breakup' || P.deathFx === 'bossdeath') {
    const boss = P.deathFx === 'bossdeath', n = boss ? 18 : 12;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = 120 + Math.random() * 220; add({ k: 'chunk', x: x + (Math.random() - 0.5) * r, y: y + (Math.random() - 0.5) * r * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, grav: 520, drag: 0.88, rot: a, spin: (Math.random() - 0.5) * 10, life: 0.7 + Math.random() * 0.5, max: 1.2, col: i % 3 ? '#4a3c30' : dark(col, 0.7), s: 5 + Math.random() * (boss ? 9 : 6) }); }
    blast(x, y, r * (boss ? 1.6 : 1.1), boss ? '#ffb04a' : null);
    if (boss) { add({ k: 'pillar', x, y, vx: 0, vy: 0, rot: 0, life: 1.1, max: 1.1, s: r * 1.4 }); setTimeout(() => blast(x + r * 0.6, y - r * 0.3, r, '#ffd27a'), 180); setTimeout(() => blast(x - r * 0.5, y + r * 0.2, r * 1.2, '#ff8a3a'), 360); kick(10); }
    else kick(Math.min(7, r / 8));
  }
}
export function hitFx(x, y, pk) {
  const P = FX_PROFILES[pk] || FX_PROFILES.creature;
  if (P.hitFx === 'flesh') { for (let i = 0; i < 2; i++) { const a = Math.random() * 6.283, sp = 50 + Math.random() * 60; add({ k: 'drop', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, grav: 500, drag: 0.85, rot: 0, life: 0.2, max: 0.2, col: P.ichor, s: 1.6 }); } }
  else if (P.hitFx === 'spark') impact(x, y, '#ffe9a8');
  else if (P.hitFx === 'wisp') add({ k: 'wisp', x, y, vx: 0, vy: -30, drag: 0.8, rot: 0, spin: 3, life: 0.3, max: 0.3, col: '#c9a4ff', s: 2.5 });
}
export function impact(x, y, col) { for (let i = 0; i < 3; i++) { const a = Math.random() * 6.283, sp = 90 + Math.random() * 90; add({ k: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.7, rot: a, life: 0.14 + Math.random() * 0.08, max: 0.22, col: col || '#fff6d0', s: 1.6 }); } }
export function blast(x, y, r, col) {
  for (let i = 0; i < 10; i++) { const a = Math.random() * 6.283, sp = r * (1 + Math.random() * 2); add({ k: 'smoke', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, drag: 0.6, grav: -30, rot: 0, life: 0.6 + Math.random() * 0.4, max: 1, s: r * (0.25 + Math.random() * 0.2) }); }
  for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283, sp = 200 + Math.random() * 220; add({ k: 'ember', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, grav: 380, drag: 0.85, rot: 0, life: 0.45 + Math.random() * 0.3, max: 0.75, col: col || '#ffb04a', s: 2 }); }
  add({ k: 'ring', x, y, vx: 0, vy: 0, rot: 0, life: 0.3, max: 0.3, s: r * 1.5, col: col || '#ffe0a0' });
}
export function drawParticles(g) {
  for (const p of P) {
    const k = p.life / p.max;
    if (p.k === 'drop') { g.globalAlpha = Math.min(1, k * 2); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); g.globalAlpha = 1; continue; }
    if (p.k === 'ash') { g.save(); g.globalAlpha = 0.4 * k; g.fillStyle = '#5a524c'; g.beginPath(); g.arc(p.x, p.y, p.s * (1.5 - k * 0.5), 0, 7); g.fill(); g.restore(); continue; }
    if (p.k === 'stain') { g.save(); g.globalAlpha = 0.35 * Math.min(1, k * 2); g.fillStyle = p.col; g.translate(p.x, p.y); g.rotate(p.rot); g.beginPath(); g.ellipse(0, 0, p.s * 1.3, p.s * 0.55, 0, 0, 7); g.fill(); g.restore(); continue; }
    if (p.k === 'plate' || p.k === 'chunk') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, k * 2.5); g.fillStyle = p.col; if (p.k === 'plate') { g.beginPath(); g.moveTo(-p.s, -p.s * 0.5); g.lineTo(p.s, -p.s * 0.2); g.lineTo(p.s * 0.4, p.s * 0.6); g.lineTo(-p.s * 0.7, p.s * 0.4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-p.s * 0.8, -p.s * 0.45, p.s * 1.2, 1); } else { g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-p.s / 2, p.s * 0.15, p.s, p.s * 0.18); } g.restore(); continue; }
    if (p.k === 'wisp') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.8; g.fillStyle = p.col; g.beginPath(); g.arc(p.x + Math.sin(p.rot) * 4, p.y, p.s * (0.6 + k * 0.6), 0, 7); g.fill(); g.restore(); continue; }
    if (p.k === 'ghost') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k * 0.5; g.strokeStyle = p.col; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, p.s * (1.6 - k * 0.6), 0, 7); g.stroke(); g.restore(); continue; }
    if (p.k === 'pillar') { g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(p.x - p.s, 0, p.x + p.s, 0); lg.addColorStop(0, 'rgba(255,200,120,0)'); lg.addColorStop(0.5, 'rgba(255,235,190,' + (0.7 * k) + ')'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(p.x - p.s, 0, p.s * 2, p.y + 20); g.restore(); continue; }
    if (p.k === 'shard') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, k * 2); g.fillStyle = p.col; g.beginPath(); g.moveTo(-p.s, -p.s * 0.6); g.lineTo(p.s, 0); g.lineTo(-p.s * 0.5, p.s * 0.7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 0.6, 1); g.restore(); }
    else if (p.k === 'flash') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(p.x, p.y, p.s * (1.2 - k * 0.4), 0, 7); g.fill(); g.restore(); }
    else if (p.k === 'ring') { g.save(); g.globalAlpha = k * 0.85; g.strokeStyle = p.col; g.lineWidth = 1 + 3 * k; g.beginPath(); g.arc(p.x, p.y, p.s * (1 - k * 0.65), 0, 7); g.stroke(); g.restore(); }
    else if (p.k === 'spark' || p.k === 'ember') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.strokeStyle = p.col; g.lineWidth = p.s; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); g.stroke(); g.restore(); }
    else if (p.k === 'smoke') { g.save(); g.globalAlpha = 0.35 * k; g.fillStyle = '#4a4248'; g.beginPath(); g.arc(p.x, p.y, p.s * (1.6 - k * 0.6), 0, 7); g.fill(); g.restore(); }
  }
}
export function particleCount() { return P.length; }

// Turns new engine fx entries into juice once, without touching gameplay code.
export function scanFx(G) {
  let pops = 0;
  for (const f of G.fx) {
    if (f._j) continue; f._j = 1;
    if (f.k === 'pop') { if (pops++ < 10) deathFx(f.x, f.y, f.col || '#888888', f.r, f.pf || 'creature'); }
    else if (f.k === 'hit') { if (!f.pf) impact(f.x, f.y, f.col); }
    else if (f.k === 'boom') { blast(f.x, f.y, f.r || 40, f.col); if ((f.r || 0) >= 70) kick(Math.min(8, f.r / 14)); }
  }
}

// ---------- screen shake (smooth, decaying, respects reduced motion) ----------
let extra = 0;
export function kick(a) { extra = Math.max(extra, a); }
export function shakeOffset(G, dt, low) {
  extra = Math.max(0, extra - dt * 24);
  if (reducedMotion()) return [0, 0];
  const m = Math.min(Math.max(G.shake || 0, extra), 10) * (low ? 0.5 : 1); if (m < 0.05) return [0, 0];
  const t = now() * 38; return [(Math.sin(t) + Math.sin(t * 1.7 + 1.3) * 0.5) * m * 0.55, (Math.cos(t * 1.3) + Math.sin(t * 2.3 + 0.7) * 0.5) * m * 0.55];
}

// ---------- hit flash and squash for bloons ----------
const white = new WeakMap();
export function whiteOf(c) { let w = white.get(c); if (w) return w; w = document.createElement('canvas'); w.width = c.width; w.height = c.height; const g = w.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w.width, w.height); white.set(c, w); return w; }
let hitBudget = 14;
export function bloonFeel(b) {
  const t = now();
  if (b._lt !== undefined && (b._lt !== b.type || (b._lh !== undefined && b.hp < b._lh))) {
    b._fl = t;
    // multi-hit units (armor, carriers, bosses) get an impact effect and sound on every damaging hit
    if (b._lt === b.type && hitBudget > 0) { hitBudget--; const pk = profileKey(b.type, b); hitFx(b.x, b.y, pk); sfx.hit && sfx.hit(FX_PROFILES[pk].hitSfx); }
  }
  b._lt = b.type; b._lh = b.hp;
  return b._fl ? Math.max(0, 1 - (t - b._fl) / 0.12) : 0;
}
