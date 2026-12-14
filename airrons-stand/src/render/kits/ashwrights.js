// Ashwright tower VFX and upgrade looks (Package C). Ground layers first, then the keeper, then events.
import { drawKeeper, drawFxList, glow, rgba, PAINT } from './_common.js';
// Reads only values the kits leave in t.state, so render never imports kit code.
const C = 'airrons-stand/assets/chars/';
// paths: [accessory, color] per path, matching each path's identity in TOWERS.md.
export const LOOK = {
  pell:   { sprite: C + 'pell.png',   glow: '#ff7a2a', paths: [['steam', '#ffb070'], ['drip', '#2a1a10'], ['embers', '#ff9040']] }, // boiler, tar, distance
  tovik:  { sprite: C + 'tovik.png',  glow: '#ffa050', paths: [['rings', '#ff9a40'], ['embers', '#ff5a20'], ['halo', '#ffd27a']] },
  orlan:  { sprite: C + 'orlan.png',  glow: '#d8a060', paths: [['hook', '#c8a070'], ['bell', '#e8c890'], ['embers', '#ff7a30']] },
  twen:   { sprite: C + 'twen.png',   glow: '#c07040', paths: [['bricks', '#b0643a'], ['wall', '#8a7a6a'], ['coins', '#ffd25a']] },
  joryn:  { sprite: C + 'joryn.png',  glow: '#a06030', paths: [['drip', '#3a2412'], ['heal', '#9cf0a0'], ['embers', '#ff7a30']] },
  talvek: { sprite: C + 'talvek.png', glow: '#ffe2a0', paths: [['lantern', '#ffe2a0'], ['embers', '#ff9a40'], ['halo', '#cfc8ff']] },
  taren:  { sprite: C + 'taren.png',  glow: '#9a7cff', paths: [['lantern', '#9a7cff'], ['drip', '#5a7a34'], ['steam', '#a08cd0']] },
  grieve: { sprite: C + 'grieve.png', glow: '#9fe8ff', paths: [['motes', '#9fe8ff'], ['orbit', '#ff9a40'], ['moss', '#5a9a50']] },
  ylaen:  { sprite: C + 'ylaen.png',  glow: '#ffcf70', paths: [['orbit', '#ffcf70'], ['motes', '#ffe0a0'], ['trail', '#ffb060']] },
};
function ground(t, g) { const st = t.state || {}, T = st.time || 0, s = t.eff || t.stats || {};
  switch (t.kitId || t.id) {
    case 'pell': for (const p of st.pools || []) { const a = Math.min(1, p.life * 2); g.fillStyle = 'rgba(28,16,10,' + 0.75 * a + ')'; g.beginPath(); ell(g, p.x, p.y, p.r, p.r * 0.45, 0, 0, 6.283); g.fill(); glow(g, p.x, p.y, p.r * 0.8, '#ff6a20', 0.35 * a); for (let i = 0; i < 3; i++) { const q = (T * 1.3 + i * 0.37) % 1; g.fillStyle = 'rgba(255,150,60,' + (1 - q) * a + ')'; g.beginPath(); g.arc(p.x + Math.sin(i * 2.3) * p.r * 0.5, p.y + Math.cos(i * 1.7) * p.r * 0.2, 1.5 + q * 2, 0, 6.283); g.fill(); } } break;
    case 'tovik': for (const r of st.rings || []) { const k = r.age / r.hold; g.strokeStyle = 'rgba(200,170,130,0.8)'; g.lineWidth = 3; g.beginPath(); ell(g, r.x, r.y, r.r, r.r * 0.45, 0, 0, 6.283); g.stroke(); g.strokeStyle = 'rgba(255,140,50,0.95)'; g.beginPath(); ell(g, r.x, r.y, r.r, r.r * 0.45, 0, -Math.PI / 2, -Math.PI / 2 + k * 6.283); g.stroke(); } break;
    case 'orlan': { const R = s.range || 110, p = (T * 0.25) % 1; g.strokeStyle = 'rgba(216,160,96,' + 0.25 * (1 - p) + ')'; g.lineWidth = 2; g.beginPath(); ell(g, t.x, t.y, R * p, R * p * 0.45, 0, 0, 6.283); g.stroke(); break; }
    case 'twen': for (const a of st.allies || []) if (a.life > 0 && a.max) { const k = Math.max(0, a.hp / a.max); g.fillStyle = '#6a5c50'; g.fillRect(a.x - 14, a.y - 10, 28, 12); g.fillStyle = '#8a7a6a'; for (let i = 0; i < 4; i++) g.fillRect(a.x - 13 + i * 7, a.y - 9 + (i % 2) * 5, 6, 4); g.fillStyle = 'rgba(255,170,80,0.9)'; g.fillRect(a.x - 14, a.y - 14, 28 * k, 2); }
      for (let i = 0; i < (st.pile || 0); i++) { const bx = t.x - 22 + (i % 5) * 7, by = t.y + 10 - Math.floor(i / 5) * 4; g.fillStyle = '#7a6a5c'; g.fillRect(bx, by, 6, 3.5); g.fillStyle = '#9a8a7a'; g.fillRect(bx, by, 6, 1); } break;
    case 'joryn': for (const p of st.patches || []) { const ps = { k: p.k || 0, set: !!p.set }; g.fillStyle = ps.set ? 'rgba(14,10,8,0.85)' : 'rgba(70,44,24,' + (0.6 + ps.k * 0.25) + ')'; g.beginPath(); ell(g, p.x, p.y, 22, 10, 0, 0, 6.283); g.fill(); if (ps.set) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); ell(g, p.x - 6, p.y - 3, 6, 2, 0, 0, 6.283); g.fill(); } } break;
    case 'talvek': { const R = s.lanternGlobal ? 160 : (s.lantern || 120), fl = 0.9 + 0.1 * Math.sin(T * 7); glow(g, t.x, t.y - 10, R * fl, '#ffd890', 0.16); if (st.fx && st.fx.length) for (const f of st.fx) if (f.type === 'swing') { const k = f.age / f.life; g.strokeStyle = 'rgba(255,170,80,' + (1 - k) + ')'; g.lineWidth = 4; g.beginPath(); g.arc(t.x, t.y - 12, (s.range || 100) * 0.6, st.swingA - 1.2 + k * 2.4, st.swingA - 0.4 + k * 2.4); g.stroke(); } break; }
    case 'taren': { const b = st.bonus || 0; if (b) glow(g, t.x + 8, t.y - 22, 6 + b * 3, '#9a7cff', 0.15 + b * 0.06); break; }
    case 'grieve': for (const a of st.allies || []) if (a.life > 0) { glow(g, a.x, a.y - 10, 14, '#9fe8ff', 0.5); g.fillStyle = 'rgba(200,240,255,0.85)'; g.beginPath(); ell(g, a.x, a.y - 10, 5, 9, 0, 0, 6.283); g.fill(); }
      for (const c of st.cpos || []) { glow(g, c.x, c.y, 9, '#ff9a40', 0.9); g.fillStyle = '#fff0c0'; g.fillRect(c.x - 1.5, c.y - 1.5, 3, 3); } break;
    case 'ylaen': { const R = s.range || 220, rot = t.angle || 0; g.save(); g.translate(t.x, t.y); g.rotate(rot); g.setLineDash([6, 8]); g.strokeStyle = 'rgba(255,207,112,0.22)'; g.lineWidth = 1.5; g.beginPath(); ell(g, 0, 0, R, R * 0.45, 0, 0, 6.283); g.stroke(); g.restore(); g.setLineDash([]);
      for (const p of st.trail || []) glow(g, p.x, p.y, 5, '#ffb060', 0.5 * Math.min(1, p.life));
      const bonus = st.bonus || 0; for (const c of st.cpos || []) { glow(g, c.x, c.y, 12 + bonus, '#ffcf70', 0.95); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(c.x, c.y, 3 + Math.min(4, bonus * 0.4), 0, 6.283); g.fill(); } break; }
  } }
const lookOf = (t) => LOOK[t.kitId || (t.def && t.def.id) || t.id];
// gallery: everything incl. the sprite. Engine: drawUnder below the tower sprite, drawOver above it.
export function draw(t, g) { const look = lookOf(t); if (!look) return; ground(t, g); drawKeeper(t, g, look); drawFxList(t, g); }
export function drawUnder(t, g) { const look = lookOf(t); if (!look || !t.state) return; ground(t, g); drawKeeper(t, g, look, 'under'); }
export function drawOver(t, g) { const look = lookOf(t); if (!look || !t.state) return; drawKeeper(t, g, look, 'over'); drawFxList(t, g); }
// Clamped ellipse: animated radii can dip below zero for a frame.
function ell(g, x, y, a, b, r, s0, s1) { g.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, s0, s1); }
